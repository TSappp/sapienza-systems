import { useEffect, useRef, useState } from "react";
import people from "@/lib/council/people.json";
import { Face } from "./library";

const paths = {
  notebook:
    "M5 3h14a1 1 0 0 1 1 1v16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm-2 15a2 2 0 0 1 2-2h15M8 3v13m6-13v7l2-2 2 2V3",
  next: "M4 12h16m-7-7 7 7-7 7",
  previous: "M20 12H4m7-7-7 7 7 7",
  play: "M6 4 20 12 6 20Z",
  pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  waves: "M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4",
  quiet: "M11 5 6 9H3v6h3l5 4ZM16 9l6 6m0-6-6 6",
  listen: "M3 16v-3a9 9 0 0 1 18 0v3M3 14h4v7H5a2 2 0 0 1-2-2ZM21 14h-4v7h2a2 2 0 0 0 2-2Z",
  add: "M5 12h14M12 5v14",
  check: "m4 12 5 5L20 6",
  close: "m5 5 14 14M19 5 5 19",
  paper:
    "M21 11.5 12 20.5a6 6 0 0 1-8.5-8.5l9.3-9.3a4 4 0 0 1 5.7 5.7l-9.3 9.3a2 2 0 0 1-2.8-2.8l8.6-8.6",
  spark: "m10 4 2.6 7.4L20 14l-7.4 2.6L10 24l-2.6-7.4L0 14l7.4-2.6ZM19 1v6m-3-3h6",
};
export function Glyph({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={name === "play" || name === "pause" ? "currentColor" : "none"}
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Evening({ duck }: { duck: boolean }) {
  const sound = useRef<HTMLAudioElement>(null);
  const [on, toggle] = useState(false);
  const [error, failed] = useState(false);
  useEffect(() => {
    const el = sound.current!;
    const stop = () => el.pause();
    const hidden = () => {
      if (document.hidden) stop();
    };
    window.addEventListener("pagehide", stop);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("pagehide", stop);
      document.removeEventListener("visibilitychange", hidden);
      stop();
    };
  }, []);
  useEffect(() => {
    const el = sound.current!;
    const target = duck ? 0.16 : 0.68;
    const start = el.volume;
    const t = performance.now();
    let frame = 0;
    function ramp(now: number) {
      const fraction = Math.min(1, Math.max(0, (now - t) / 420));
      el.volume = Math.max(0, Math.min(1, start + (target - start) * fraction));
      if (fraction < 1) frame = requestAnimationFrame(ramp);
    }
    frame = requestAnimationFrame(ramp);
    return () => cancelAnimationFrame(frame);
  }, [duck]);
  return (
    <div className="evening">
      <audio
        ref={sound}
        src="/council/evening.mp3"
        preload="none"
        loop
        onPlaying={() => toggle(true)}
        onPause={() => toggle(false)}
        onError={() => {
          toggle(false);
          failed(true);
        }}
      />
      <button
        type="button"
        aria-label="Evening ambience"
        aria-pressed={on}
        title={on ? "Mute evening ambience" : "Listen to the waves and fire"}
        onClick={() => {
          const el = sound.current!;
          failed(false);
          if (!el.paused) el.pause();
          else void el.play().catch(() => failed(true));
        }}
      >
        <Glyph name={on ? "waves" : "quiet"} size={19} />
      </button>
      {error && <small role="status">Sound unavailable</small>}
    </div>
  );
}

const first = [
  "socrates",
  "beauvoir",
  "nietzsche",
  "lovelace",
  "confucius",
  "hopper",
  "diogenes",
  "arendt",
];
const members = [
  ...first.map((id) => people.find((p) => p.id === id)!),
  ...people.filter((p) => !first.includes(p.id)),
];
export function Gallery({
  ids,
  pick,
  all,
}: {
  ids: string[];
  pick: (id: string) => void;
  all: () => void;
}) {
  const strip = useRef<HTMLDivElement>(null);
  function page(step: number) {
    const el = strip.current!;
    const unit =
      (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
    const end = el.scrollWidth - el.clientWidth;
    const edge = step > 0 ? el.scrollLeft >= end - 5 : el.scrollLeft <= 5;
    const distance = unit * Math.max(1, Math.floor((el.clientWidth + 14) / unit));
    el.scrollTo({
      left: edge ? (step === 1 ? 0 : end) : el.scrollLeft + step * distance,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  return (
    <section className="gallery" aria-label="Thinker portraits">
      <div className="rail-head">
        <h2>
          Meet the <em>thinkers</em>
        </h2>
        <div>
          <button onClick={all} className="see-all">
            Browse all {people.length}
            <Glyph name="next" size={16} />
          </button>
          <button className="round" aria-label="Previous thinkers" onClick={() => page(-1)}>
            <Glyph name="previous" />
          </button>
          <button className="round" aria-label="Next thinkers" onClick={() => page(1)}>
            <Glyph name="next" />
          </button>
        </div>
      </div>
      <div className="portrait-strip" ref={strip}>
        {members.map((p) => {
          const active = ids.includes(p.id);
          return (
            <button
              key={p.id}
              aria-pressed={active}
              aria-label={(active ? "Remove " : ids.length === 0 ? "Ask " : "Add ") + p.name}
              onClick={() => pick(p.id)}
              title={p.lens}
            >
              <span className="painting">
                <Face id={p.id} />
                <i>
                  <Glyph name={active ? "check" : "add"} size={16} />
                </i>
              </span>
              <strong>{p.name}</strong>
              <small>{p.field}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function Screening() {
  return (
    <a className="screen-promo" href="/council/index.html">
      <div>
        <b className="mini">The screening room</b>
        <h2>
          Council <em>Unhinged</em>
        </h2>
        <p>
          Two philosophers. Three mouse jurors.
          <br />
          Give your own verdict.
        </p>
        <span>
          <Glyph name="play" size={15} />
          Watch debates
        </span>
      </div>
    </a>
  );
}
export function Progress({ phase, text }: { phase: string; text: string }) {
  const [seconds, tick] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => tick(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);
  const steps = ["panel", "opening", "exchange", "revision", "review"];
  const index = phase === "repair" ? 3 : Math.max(0, steps.indexOf(phase));
  return (
    <div className="progress">
      <div>
        <span role="status">{text}…</span>
        <time>
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
        </time>
      </div>
      <ol>
        {["Panel", "Positions", "Debate", "Revision", "Review"].map((label, i) => (
          <li
            key={label}
            aria-current={i === index ? "step" : undefined}
            className={i < index ? "passed" : ""}
          >
            {label}
          </li>
        ))}
      </ol>
    </div>
  );
}
