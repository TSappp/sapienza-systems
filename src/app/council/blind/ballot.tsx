"use client";
import { useEffect, useState } from "react";
import { learn, preferencesKey, priorities } from "@/lib/council/preferences.mjs";
import cases from "./cases.json";

const key = "sapienza.council.reading.v1";
const options = ["A", "B", "Tie", "Neither"] as const;
type PickName = (typeof options)[number];
type Vote = { pick: PickName; reason: string };
type Card = (typeof cases)[number]["pair"][number];
type State = { flips: number[]; votes: Vote[] };
function load(): State {
  try {
    const d = JSON.parse(localStorage.getItem(key) || "null");
    if (
      Array.isArray(d?.flips) &&
      d.flips.length === cases.length &&
      d.flips.every((x: number) => x === 0 || x === 1) &&
      Array.isArray(d.votes) &&
      d.votes.length <= cases.length &&
      d.votes.every((v: Vote) => options.includes(v?.pick) && Object.hasOwn(priorities, v.reason))
    )
      return d;
  } catch {}
  return { flips: cases.map(() => (Math.random() < 0.5 ? 0 : 1)), votes: [] };
}
function reading(p: Card, label: string, reveal = false) {
  const a = p.position;
  return (
    <article className="passage" key={label}>
      <h3>
        <span>{label}</span>
        {reveal ? p.model : "Answer " + label}
      </h3>
      <p className="first-line">{a.answer}</p>
      <p>{a.why}</p>
      <div className="check">
        <b>Try this</b>
        <p>{a.test}</p>
        <p>
          <strong>Support</strong> · {a.supports}
        </p>
        <p>
          <strong>Reconsider</strong> · {a.reconsider}
        </p>
      </div>
      {reveal && (
        <small>
          Codex · {p.total}/12 · {p.points.join(" / ")}
        </small>
      )}
    </article>
  );
}
function ordered(i: number, flips: number[]) {
  const pair = cases[i].pair;
  return [pair[flips[i]], pair[1 - flips[i]]];
}
function result(i: number, d: State) {
  const [a, b] = ordered(i, d.flips);
  const v = d.votes[i];
  const reviewer = a.total === b.total ? "Tie" : a.total > b.total ? "A" : "B";
  const label = (pick: string) =>
    pick === "A" ? "A · " + a.model : pick === "B" ? "B · " + b.model : pick;
  return { reviewer: label(reviewer), mine: label(v.pick), agree: v.pick === reviewer };
}

export default function Ballot() {
  const [d, set] = useState<State | null>(null);
  const [choice, choose] = useState<PickName | null>(null);
  const [reason, why] = useState("");
  const [error, warn] = useState("");
  const [used, applied] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const data = load();
      set(data);
      try {
        localStorage.setItem(key, JSON.stringify(data));
        applied(!!localStorage.getItem(preferencesKey));
      } catch {
        warn("This browser cannot save your progress. Keep this tab open.");
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const i = d?.votes.length || 0;
  const current = cases[i];
  const selected = d ? learn(d.votes) : [];
  function record() {
    if (!d || !choice || !reason) return;
    const next = { ...d, votes: [...d.votes, { pick: choice, reason }] };
    set(next);
    choose(null);
    why("");
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      warn("Progress is available for this visit only.");
    }
    window.scrollTo(0, 0);
    document.getElementById("reading-title")?.focus();
  }
  function setPreferences() {
    try {
      if (used) localStorage.removeItem(preferencesKey);
      else localStorage.setItem(preferencesKey, JSON.stringify(selected));
      applied(!used);
    } catch {
      warn("This browser could not save preferences.");
    }
  }
  function download() {
    if (!d) return;
    const rows = cases.map((c, n) =>
      [
        c.title,
        "Your choice · " + result(n, d).mine,
        "Reason · " + d.votes[n].reason,
        "Codex · " + result(n, d).reviewer,
        "Check · " + c.check,
      ].join("\n")
    );
    const url = URL.createObjectURL(
      new Blob(
        [
          [
            "Council blind reading · Edition 1",
            ...rows,
            "Repeated priorities · " + (selected.join(", ") || "None"),
          ].join("\n\n"),
        ],
        { type: "text/plain" }
      )
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "Council-blind-reading.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <main className="council readings">
      <div className="cap">
        <div className="reading-width">
          <a href="/council">← The Council</a>
          <span>Blind reading &nbsp; / &nbsp; 01</span>
        </div>
      </div>
      <div className="reading-width">
        {error && <p role="alert">{error}</p>}
        {!d ? (
          <p>Preparing the readings…</p>
        ) : current ? (
          <>
            <div className="index">
              <b className="mini">
                Case {i + 1} of {cases.length} · {current.title}
              </b>
              <div aria-hidden>
                {cases.map((c, n) => (
                  <span key={c.id} className={n <= i ? "active" : ""} />
                ))}
              </div>
            </div>
            <h1 tabIndex={-1} id="reading-title">
              Which answer would you <em>keep?</em>
            </h1>
            <p className="caption">
              Six real AI comparisons. Some answers contain mistakes. Names and Codex’s grades stay
              hidden until you finish.
            </p>
            <section className="question">
              <p>{current.question}</p>
              <span>{current.note}</span>
            </section>
            <div className="read-grid">
              {ordered(i, d.flips).map((x, n) => reading(x, n ? "B" : "A"))}
            </div>
            <section className="vote">
              <h2>Your verdict</h2>
              <div className="choices" role="group" aria-label="Your verdict">
                {options.map((p) => (
                  <button key={p} aria-pressed={p === choice} onClick={() => choose(p)}>
                    {p}
                  </button>
                ))}
              </div>
              <p>What mattered most?</p>
              <div className="choices reasons" role="group" aria-label="Your reason">
                {Object.keys(priorities).map((r) => (
                  <button key={r} aria-pressed={reason === r} onClick={() => why(r)}>
                    {r}
                  </button>
                ))}
              </div>
              <button disabled={!choice || !reason} onClick={record} className="forum-go">
                {i === cases.length - 1 ? "Reveal the results" : "Save & continue"} <span aria-hidden>→</span>
              </button>
              <small>Votes stay in this browser. No new AI calls or credit use.</small>
            </section>
          </>
        ) : (
          <>
            <div className="index">
              <b className="mini">Results · {cases.length} readings</b>
            </div>
            <h1 tabIndex={-1} id="reading-title">
              Where we <em>agree.</em>
            </h1>
            <p className="caption">
              You and Codex picked the same verdict in{" "}
              {cases.filter((_, n) => result(n, d).agree).length} of {cases.length} comparisons.
              Codex graded fit, evidence, objections and testability from 0 to 3 before the models
              were revealed.
            </p>
            <section className="vote summary">
              <h2>Your priorities</h2>
              {selected.length ? (
                <p>
                  You picked {selected.join(" and ").toLowerCase()} at least twice in decisive
                  votes. Apply these preferences to add short guidance to future Council questions
                  on this browser.
                </p>
              ) : (
                <p>
                  No priority repeated in two decisive votes. Your consultation settings are
                  unchanged.
                </p>
              )}
              <div className="choices">
                {(used || selected.length > 0) && (
                  <button onClick={setPreferences}>
                    {used ? "Remove preferences" : "Apply my preferences"}
                  </button>
                )}
                <button onClick={download}>Download votes</button>
                <a href="/council">Ask the Council →</a>
              </div>
              <small>
                {used ? "Preferences active. " : ""}Only selected guidance goes to the models. Your
                votes stay here.
              </small>
            </section>
            {cases.map((c, n) => {
              const r = result(n, d);
              return (
                <details key={c.id} className="reveal">
                  <summary>
                    <b>
                      {n + 1}. {c.title}
                    </b>
                    <span>{r.agree ? "Same vote" : "Different votes"} ＋</span>
                  </summary>
                  <p>
                    <b>You</b> · {r.mine} · {d.votes[n].reason}
                    <br />
                    <b>Codex</b> · {r.reviewer}
                  </p>
                  <p>{c.check}</p>
                  <p>{c.reason}</p>
                  <small>
                    All grades · {c.ranking.map((x) => x.model + " " + x.score + "/12").join(" · ")}
                  </small>
                  <section className="question">
                    <p>{c.question}</p>
                    {c.note}
                  </section>
                  <div className="read-grid">
                    {ordered(n, d.flips).map((x, j) => reading(x, j ? "B" : "A", true))}
                  </div>
                </details>
              );
            })}
            <p className="caption">
              Four cases compare the standard and premium Council. The last two compare premium
              models. Each used one run per model. The samples show the submitted result fields,
              even when the original reviewer recommended caution.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
