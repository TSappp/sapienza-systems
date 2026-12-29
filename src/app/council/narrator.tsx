import { useEffect, useRef, useState } from "react";
import type { Person, Round } from "@/lib/council/types";
import { chapters, automaticCast } from "@/lib/council/narration.mjs";
import { Face } from "./library";
import { Glyph } from "./salon";
type Chapter = { title: string; speaker: string; lines: string[] };
export function Narrator({
  round,
  person,
  duck,
}: {
  round: Round;
  person: (id: string) => Person;
  duck: (active: boolean) => void;
}) {
  const [menu, show] = useState(false);
  const [speaking, active] = useState(false);
  const [rate, pace] = useState(1);
  const [message, notify] = useState("");
  const [position, locate] = useState([0, 0]);
  const [voices, list] = useState<SpeechSynthesisVoice[]>([]);
  const [voice, select] = useState("");
  const generation = useRef(0);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    function collect() {
      list(
        synth
          .getVoices()
          .filter((v) => v.localService)
          .sort((a, b) => Number(b.default) - Number(a.default))
      );
    }
    collect();
    synth.addEventListener("voiceschanged", collect);
    function halt() {
      generation.current++;
      if (utterance.current) synth.cancel();
      utterance.current = null;
      active(false);
      duck(false);
    }
    window.addEventListener("pagehide", halt);
    return () => {
      halt();
      window.removeEventListener("pagehide", halt);
      synth.removeEventListener("voiceschanged", collect);
    };
  }, [duck]);
  const sections: Chapter[] = chapters(round, (id: string) => person(id).name);
  const [index, line] = position;
  function cancel() {
    generation.current++;
    if (utterance.current) window.speechSynthesis.cancel();
    utterance.current = null;
    active(false);
    duck(false);
  }
  function play(chapter = index, phrase = line, speed = rate, chosen = voice) {
    cancel();
    show(true);
    notify("");
    const synth = window.speechSynthesis;
    const local = voices.length ? voices : synth?.getVoices().filter((v) => v.localService) || [];
    if (!synth || !window.SpeechSynthesisUtterance || !local.length) {
      notify("No device voice is available. Enable a system voice or read the transcript below.");
      return;
    }
    const preferred = local.find((v) => v.voiceURI === chosen);
    const pool: SpeechSynthesisVoice[] = automaticCast(local);
    const id = generation.current;
    function say(part: number, chunk: number) {
      if (id !== generation.current) return;
      if (!sections[part]) {
        cancel();
        locate([0, 0]);
        return;
      }
      const { speaker, lines } = sections[part];
      locate([part, chunk]);
      const u = new SpeechSynthesisUtterance(lines[chunk]);
      const actor = speaker ? round.ids.indexOf(speaker) + 1 : 0;
      u.voice = preferred ?? pool[actor % pool.length] ?? local[0];
      u.lang = u.voice.lang;
      u.rate = speed;
      utterance.current = u;
      u.onend = () => {
        if (id !== generation.current) return;
        utterance.current = null;
        if (chunk + 1 < lines.length) say(part, chunk + 1);
        else say(part + 1, 0);
      };
      u.onerror = () => {
        if (id === generation.current) {
          cancel();
          notify("Playback stopped. Try another device voice.");
        }
      };
      try {
        synth.speak(u);
      } catch {
        cancel();
        notify("Playback unavailable on this device.");
      }
    }
    active(true);
    duck(true);
    say(chapter, phrase);
  }
  function seek(i: number) {
    locate([i, 0]);
    if (speaking) play(i, 0);
  }
  if (!menu)
    return (
      <button className="listen" onClick={() => play()}>
        <Glyph name="listen" /> Listen
      </button>
    );
  return (
    <section className="narrator" aria-label="Listen to the consultation">
      <div className="listen-head">
        <button aria-label="Previous section" onClick={() => seek(index - 1)} disabled={!index}>
          <Glyph name="previous" />
        </button>
        <button
          className="voice-play"
          aria-label={speaking ? "Pause reading" : "Play reading"}
          onClick={() => (speaking ? cancel() : play())}
        >
          <Glyph name={speaking ? "pause" : "play"} />
        </button>
        <button
          aria-label="Next section"
          onClick={() => seek(index + 1)}
          disabled={index >= sections.length - 1}
        >
          <Glyph name="next" />
        </button>
        <select
          aria-label="Reading section"
          value={index}
          onChange={(e) => seek(Number(e.target.value))}
        >
          {sections.map((c, i) => (
            <option key={i} value={i}>
              {i + 1}. {c.title}
            </option>
          ))}
        </select>
        <button
          aria-label="Close player"
          onClick={() => {
            cancel();
            show(false);
            locate([0, 0]);
          }}
        >
          <Glyph name="close" />
        </button>
      </div>
      {message ? (
        <p role="status">{message}</p>
      ) : (
        <div className="now-speaking">
          {sections[index].speaker && <Face id={sections[index].speaker} />}
          <p className="cue">{sections[index].lines[line]}</p>
        </div>
      )}
      <div className="voice-tools">
        <select
          aria-label="Device voice"
          value={voice}
          onChange={(e) => {
            select(e.target.value);
            if (speaking) play(index, line, rate, e.target.value);
          }}
        >
          <option value="">Device voices · Auto</option>
          {voices.map((v, i) => (
            <option key={v.voiceURI + i} value={v.voiceURI}>
              {v.name} · {v.lang}
            </option>
          ))}
        </select>
        <select
          aria-label="Reading speed"
          value={rate}
          onChange={(e) => {
            const speed = Number(e.target.value);
            pace(speed);
            if (speaking) play(index, line, speed);
          }}
        >
          {[0.8, 1, 1.15, 1.3, 1.5].map((x) => (
            <option key={x} value={x}>
              {x}×
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
