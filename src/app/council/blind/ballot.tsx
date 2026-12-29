"use client";
import { useEffect, useState } from "react";
import { learn, preferencesKey, priorities } from "@/lib/council/preferences.mjs";
import { balancedFlips, verdict } from "@/lib/council/reading.mjs";
import { member } from "@/lib/council/types";
import cases from "./cases.json";
import { Face, Seal } from "../library";

const key = "sapienza.council.reading.v1";
const options = ["A", "B", "Tie", "Split", "Neither", "Unsure"] as const;
type PickName = (typeof options)[number];
const ratings = ["A", "B", "Tie", "Unsure"] as const;
type Marks = Record<string, (typeof ratings)[number]>;
type Vote = { pick: PickName; reason: string; marks?: Marks };
const extra: Record<string, (keyof typeof priorities)[]> = {
  promise: ["Objections", "Thought experiment"],
  print: ["Storytelling", "Precision", "Practicality"],
  audition: ["Confounders", "Precision", "Practicality"],
  studio: ["Precision", "Practicality", "Originality"],
  gift: ["Humor", "Thought experiment", "Storytelling"],
  work: ["Objections", "Thought experiment", "Practicality"],
};
function valid(v: Vote) {
  return (
    options.includes(v?.pick) &&
    typeof v.reason === "string" &&
    (v.reason === "" || Object.hasOwn(priorities, v.reason)) &&
    (v.marks === undefined ||
      (!!v.marks &&
        typeof v.marks === "object" &&
        Object.entries(v.marks).every(
          ([k, x]) => Object.hasOwn(priorities, k) && ratings.includes(x)
        )))
  );
}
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
      d.votes.every(valid)
    )
      return d;
  } catch {}
  return { flips: balancedFlips(cases), votes: [] };
}
function reading(p: Card, label: string, reveal = false) {
  const a = p.position;
  return (
    <article className="passage" key={label}>
      <h2>
        <span>{label}</span>
        {reveal ? p.model : "Answer " + label}
      </h2>
      <p className="first-line">{a.answer}</p>
      <p>{a.why}</p>
      <div className="reading-check">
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
  const { reviewer, agree } = verdict(v.pick, a.total, b.total);
  const label = (pick: string) =>
    pick === "A" ? "A · " + a.model : pick === "B" ? "B · " + b.model : pick;
  return {
    reviewer: label(reviewer),
    mine: label(v.pick),
    agree,
    qualities: Object.entries(v.marks || {}).map(([k, pick]) => k + " · " + label(pick)),
    scores: [a, b].map((p, j) => (j ? "B" : "A") + " · " + p.model + " · " + p.total + "/12"),
  };
}

export default function Ballot() {
  const [d, set] = useState<State | null>(null);
  const [choice, choose] = useState<PickName | null>(null);
  const [reason, why] = useState("");
  const [marks, mark] = useState<Marks>({});
  const [rating, expand] = useState(false);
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
  const comparable = d ? d.votes.map((_, n) => result(n, d).agree).filter((x) => x !== null) : [];
  const decisive = choice === "A" || choice === "B";
  function record() {
    if (!d || !choice) return;
    const next = {
      ...d,
      votes: [...d.votes, { pick: choice, reason: decisive ? reason : "", marks }],
    };
    set(next);
    choose(null);
    mark({});
    expand(false);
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
        ...result(n, d).scores,
        ...(d.votes[n].reason ? ["Reason · " + d.votes[n].reason] : []),
        ...result(n, d).qualities,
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
          <a href="/council">
            <Seal />
            The Council
          </a>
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
              Six real AI comparisons. Some answers contain mistakes. Model names and grades stay
              hidden until the sixth vote. Judge what you feel qualified to assess.
            </p>
            <section className="question">
              <details key={current.id} className="advisers">
                <summary>
                  <span className="method-faces" aria-hidden>
                    {current.ids.map((id) => (
                      <Face key={id} id={id} />
                    ))}
                  </span>
                  {current.ids.map((id) => member(id)?.name).join(" & ")} · About the method
                </summary>
                {current.ids.map((id) => {
                  const person = member(id);
                  return (
                    person && (
                      <div key={id}>
                        <b>{person.lens}</b> · {person.method}{" "}
                        <a href={person.link} target="_blank" rel="noopener noreferrer">
                          Read about {person.name} ↗
                        </a>
                      </div>
                    )
                  );
                })}
              </details>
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
                  <button
                    key={p}
                    aria-pressed={p === choice}
                    onClick={() => {
                      choose(p);
                      if (p === "Split") expand(true);
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
              {decisive && (
                <>
                  <p>What mattered most? (optional)</p>
                  <div className="choices reasons" role="group" aria-label="Your reason">
                    {[
                      ...new Set([
                        "Precision",
                        "Voice",
                        "Clarity",
                        "Objections",
                        "Originality",
                        "Practicality",
                        ...extra[current.id],
                      ]),
                    ].map((r) => (
                      <button
                        key={r}
                        aria-pressed={reason === r}
                        onClick={() => why(reason === r ? "" : r)}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <div className="qualities">
                <button
                  className="show-marks"
                  aria-expanded={rating}
                  onClick={() => expand(!rating)}
                >
                  {rating ? "Hide individual ratings −" : "Rate individual qualities +"}
                </button>
                {rating && (
                  <>
                    <p>
                      Which answer did each part better? Skip any row. Choose Unsure if you don’t
                      know the adviser’s work.
                    </p>
                    {["Clarity", "Voice", ...extra[current.id]].map((name) => (
                      <div key={name} className="quality">
                        <b>{name}</b>
                        <div className="choices" role="group" aria-label={name}>
                          {ratings.map((side) => (
                            <button
                              key={side}
                              aria-label={name + " · " + side}
                              aria-pressed={marks[name] === side}
                              onClick={() => {
                                const next = { ...marks };
                                if (next[name] === side) delete next[name];
                                else next[name] = side;
                                mark(next);
                              }}
                            >
                              {side}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
              <button disabled={!choice} onClick={record} className="forum-go">
                {i === cases.length - 1 ? "Reveal the results" : "Save & continue"}{" "}
                <span aria-hidden>→</span>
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
              {comparable.length
                ? `You and Codex agreed on ${comparable.filter(Boolean).length} of ${comparable.length} cases where you both chose a winner.`
                : "No cases with two decisive votes."}{" "}
              Only A and B count toward agreement. Codex graded fit, support, objections and
              testability from 0 to 3 before the models were revealed. Voice and humor have no
              separate points.
            </p>
            <section className="vote summary">
              <h2>Your priorities</h2>
              {selected.length ? (
                <p>
                  You highlighted {selected.join(" and ").toLowerCase()} in at least two cases
                  through your reasons or individual ratings. Apply these preferences to add short
                  guidance to future Council questions on this browser.
                </p>
              ) : (
                <p>No quality stood out in two cases. Your consultation settings are unchanged.</p>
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
                    <span>
                      {r.agree === null
                        ? d.votes[n].pick
                        : r.agree
                          ? "Same vote"
                          : "Different votes"}{" "}
                      ＋
                    </span>
                  </summary>
                  <p>
                    <b>You</b> · {r.mine}
                    {d.votes[n].reason && " · " + d.votes[n].reason}
                    <br />
                    <b>Codex</b> · {r.reviewer}
                  </p>
                  {r.qualities.length > 0 && (
                    <ul>
                      {r.qualities.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                  <p>{c.check}</p>
                  <p>
                    <b>Original review{c.ranking.length > 2 ? " of all three submissions" : ""}</b>{" "}
                    · {c.reason}
                  </p>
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
              The first four pairs compare GPT-OSS with Claude Opus. I also graded Astra on those
              questions. The last two pairs compare Astra with Opus. Each model ran once per case.
              You can read the submitted answers even when the original reviewer advised caution.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
