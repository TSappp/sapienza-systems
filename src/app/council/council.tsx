"use client";
import { useState, useRef } from "react";
import {
  member,
  sorted,
  type Round,
  type Entry,
  type Case,
  type Person,
} from "@/lib/council/types";
import { Face, Picker, Library, Modal, Seal, Sources } from "./library";
import { examples, fail, post, blank, brief, history } from "./utils";
import { personalize, preferencesKey } from "@/lib/council/preferences.mjs";
import { Evening, Gallery, Glyph, Progress, Screening } from "./salon";
import { Narrator } from "./narrator";
function context(rounds: Round[]) {
  const facts = history(rounds);
  try {
    return personalize(facts, JSON.parse(localStorage.getItem(preferencesKey) || "[]"));
  } catch {
    return facts;
  }
}

const phases: Record<string, string> = {
  repair: "Reworking a weakness the reviewer found",
  panel: "Choosing three contrasting methods",
  opening: "Considering the question independently",
  exchange: "Testing each other’s premises",
  revision: "Building a stronger alternative",
  review: "Comparing both answers against the same criteria",
};
const storageKey = "sapienza.council.v1";
const read = (): Entry[] => {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "[]");
  } catch {
    return [];
  }
};
type WindowName = "picker" | "library" | "notebook" | "method" | null;
const names = {
  picker: "Choose your thinkers",
  library: "Add context",
  notebook: "Your notebook",
  method: "How the Council works",
};
export default function Council({ draft }: { draft: string }) {
  const [duck, lower] = useState(false);
  const [s, set] = useState<Case>(() => ({ ...blank(), question: draft }));
  const [modal, open] = useState<WindowName>(null);
  const [rounds, log] = useState<Round[]>([]);
  const [partial, recover] = useState<Round | null>(null);
  const [pending, stream] = useState<Round | null>(null);
  const [phase, stage] = useState("");
  const [problem, report] = useState("");
  const [follow, write] = useState("");
  const [target, address] = useState("");
  const [saved, list] = useState<Entry[]>([]);
  const [notice, toast] = useState("");
  const stop = useRef<AbortController | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const update = (data: Partial<Case>) => {
    set({ ...s, ...data });
    open(null);
  };
  const session = !!(pending || rounds.length);
  const latest = pending || rounds[rounds.length - 1];
  const person = (id: string) => member(id, s.guest)!;
  const reset = (entry?: Entry) => {
    set(entry?.subject ?? blank());
    log(entry?.rounds ?? []);
    recover(null);
    open(null);
    toast("");
    report("");
    write("");
    address("");
    window.scrollTo(0, 0);
  };
  function save(entries: Entry[]) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(entries));
      list(entries);
      toast("Saved on this device.");
    } catch {
      toast("Unable to save. Download the brief instead.");
    }
  }
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([brief({ subject: s, rounds })], { type: "text/plain;charset=utf-8" })
    );
    link.download = "Council-brief.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  async function ask(prompt = "", only = "") {
    if (phase || stop.current) return;
    report("");
    toast("");
    recover(null);
    if (s.question.trim().length < 3) {
      report("Give the Council a question first.");
      input.current?.focus();
      return;
    }
    const ctl = new AbortController();
    stop.current = ctl;
    let round: Round = { ids: only ? [only] : s.ids, views: [], edges: [], prompt };
    stage(round.ids.length ? "opening" : "panel");
    stream(round);
    window.scrollTo(0, 0);
    try {
      if (!round.ids.length) {
        const panel = await (await post("/panel", { question: s.question }, ctl.signal)).json();
        round = { ...round, ids: panel.ids };
        set({ ...s, ...panel });
        stream(round);
        stage("opening");
      }
      const previous = rounds.at(-1)?.result;
      if (previous && !prompt)
        round = { ...round, prompt: "Test the previous answer against a new objection." };
      const data = {
        mode: s.mode ?? "standard",
        question: s.question,
        ids: round.ids,
        guest: s.guest,
        note: s.note,
        papers: s.papers,
        prompt,
        previous,
        history: context(rounds),
      };
      const res = await post("", data, ctl.signal);
      if (res.headers.get("X-Council-Engine") === "gpt-oss")
        round = { ...round, engine: "gpt-oss" };
      const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        const lines = (buffer + chunk.value).split("\n");
        buffer = lines.pop()!;
        for (const line of lines) {
          if (!line) continue;
          const evt = JSON.parse(line);
          if (evt.restart) round = { ids: round.ids, views: [], edges: [], prompt: round.prompt };
          if (evt.engine) round = { ...round, engine: evt.engine };
          if (evt.error) throw new Error(evt.error);
          if (evt.readings) round = { ...round, readings: evt.readings };
          if (evt.view) round = { ...round, views: [...round.views, evt.view] };
          if (evt.edge) round = { ...round, edges: [...round.edges, evt.edge] };
          if (evt.proposal) round = { ...round, proposal: evt.proposal, base: evt.base };
          if (evt.result)
            round = { ...round, result: evt.result, review: evt.review, earlier: evt.earlier };
          if (evt.phase && evt.phase !== "done") stage(evt.phase);
          stream(round);
        }
      }
      if (!round.result) throw new Error("incomplete");
      log([...rounds, round]);
      write("");
      address("");
      if (window.scrollY < 200) window.scrollTo(0, 0);
    } catch (e) {
      if (!ctl.signal.aborted) {
        report(fail(e));
        if (round.views.length) recover(round);
      }
    } finally {
      stage("");
      stream(null);
      stop.current = null;
    }
  }
  const askOne = (id: string) => {
    address(id);
    const t = document.getElementById("reply");
    t?.focus();
    t?.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };
  return (
    <div className="council">
      <div className="cap" role="banner">
        <div className="mast">
          <a className="wordmark" href="/council">
            <Seal />
            <span>
              The Council<i> of Philosophers</i>
            </span>
          </a>
          <nav aria-label="Council" className="toplinks">
            <button className="about" onClick={() => open("method")}>
              How it works
            </button>
            <button
              className="nav-notes"
              aria-label="Notebook"
              onClick={() => {
                list(read());
                open("notebook");
              }}
            >
              <Glyph name="notebook" />
              <span>Notebook</span>
            </button>
            <Evening duck={duck} />
            <a
              className="forum-watch"
              href="/council/index.html"
              target={session || s.question ? "_blank" : undefined}
              rel="noopener"
            >
              <Glyph name="play" size={15} /> Watch debates
            </a>
          </nav>
        </div>
      </div>
      {!session ? (
        <main className="home">
          <section className="portico">
            <div className="invitation">
              <div className="flourish" aria-hidden>
                ✧ <span>✦</span> ✧
              </div>
              <h1>
                What’s on <em>your mind?</em>
              </h1>
              <p>
                Ask one thinker or bring philosophers, engineers and mathematicians together to
                debate your question.
              </p>
            </div>
            <form
              className="desk"
              onSubmit={(e) => {
                e.preventDefault();
                ask();
              }}
            >
              <textarea
                aria-label="Your question"
                ref={input}
                value={s.question}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) ask();
                }}
                onChange={(e) => set({ ...s, question: e.target.value })}
                placeholder="Ask about a decision, an idea, or a dilemma…"
                maxLength={3000}
              />
              {!!s.ids.length && (
                <div className="roster">
                  {s.ids.map((id) => (
                    <button
                      type="button"
                      key={id}
                      aria-label={"Remove " + person(id).name}
                      onClick={() => update({ ids: s.ids.filter((x) => x !== id) })}
                    >
                      <Face id={id} />
                      {person(id).name} ×
                    </button>
                  ))}
                </div>
              )}
              <div className="deskbar">
                <button type="button" onClick={() => open("picker")}>
                  <svg
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.55"
                    aria-hidden="true"
                  >
                    <circle cx="9" cy="8" r="3.5" />
                    <path d="M2 21a7 7 0 0 1 14 0M15 5a3.5 3.5 0 0 1 0 7m2 2q5 1 5 7" />
                  </svg>
                  {s.ids.length ? "Edit panel" : "Choose thinkers"}
                </button>
                <button type="button" onClick={() => open("library")}>
                  <Glyph name="paper" size={19} />
                  {s.note || s.papers.length
                    ? "Context (" + (s.papers.length + Number(!!s.note)) + ")"
                    : "Add context"}
                </button>
                <button className="forum-go" type="submit">
                  {s.ids.length === 1 ? "Ask " + person(s.ids[0]).name : "Ask the Council"}{" "}
                  <span>→</span>
                </button>
              </div>
              <div className="inference">
                <label>
                  <select
                    aria-label="Consultation model"
                    value={s.mode ?? "standard"}
                    onChange={(e) =>
                      set({ ...s, mode: e.target.value === "standard" ? "standard" : "enhanced" })
                    }
                  >
                    <option value="standard">Standard · GPT-OSS</option>
                    <option value="enhanced">Premium · Claude Opus 5.6</option>
                  </select>
                </label>
                <span>{s.mode === "enhanced" ? "Shared credits · GPT-OSS fallback" : "Free"}</span>
              </div>
            </form>
          </section>
          <div className="salon-body">
            {problem && <p role="alert">{problem}</p>}
            {partial && (
              <details className="archive room">
                <summary>Read partial responses</summary>
                <Transcript r={partial} person={person} />
              </details>
            )}
            <Gallery
              ids={s.ids}
              all={() => open("picker")}
              pick={(id) => {
                if (s.ids.length >= 5 && !s.ids.includes(id)) {
                  open("picker");
                  return;
                }
                update({
                  ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id],
                });
                input.current?.focus({ preventScroll: true });
                input.current?.scrollIntoView({ block: "center" });
              }}
            />
            <div className="discover">
              <section className="prompts">
                <h2>
                  Questions to <em>start with</em>
                </h2>
                <div className="examples">
                  {examples.map(([tag, q]) => (
                    <button
                      key={tag}
                      onClick={() => {
                        update({ question: q });
                        input.current?.focus();
                      }}
                    >
                      <b>{tag}</b>
                      <span>{q}</span>
                      <i>↗</i>
                    </button>
                  ))}
                </div>
              </section>
              <Screening />
            </div>
            <footer className="fine">
              <span>AI interpretations · Leave out sensitive details.</span>
              <button onClick={() => open("method")}>How it works</button>
              <a href="/council/blind">Compare answers blind</a>
            </footer>
          </div>
        </main>
      ) : (
        <main className="page room">
          <div className="pairing">
            <small>Round {rounds.length + Number(!!pending)} · AI interpretations</small>
            {phase ? (
              <button onClick={() => stop.current?.abort()}>Stop</button>
            ) : (
              <button onClick={() => reset()}>＋ New question</button>
            )}
          </div>
          <Question key={s.question} text={s.question} />
          {s.framing && <p className="frame">{s.framing}</p>}
          <div className="lineup">
            {s.ids.map((id) => (
              <button
                key={id}
                disabled={!!phase}
                onClick={() => askOne(id)}
                title="Ask this thinker"
              >
                <Face id={id} />
                <span>
                  {person(id).name}
                  <small>{person(id).lens}</small>
                </span>
              </button>
            ))}
          </div>
          {rounds.slice(0, pending ? rounds.length : -1).map((r, i) => (
            <details key={i} className="archive">
              <summary>
                Round {i + 1} · {r.prompt || "First answer"}
              </summary>
              <Outcome r={r} />
              <Transcript r={r} person={person} />
            </details>
          ))}
          {latest.prompt && <p className="prompt">{latest.prompt}</p>}
          {phase && <Progress phase={phase} text={phases[phase]} />}
          {latest.result && (
            <>
              <div className="room-audio">
                <Narrator
                  key={rounds.length + s.question}
                  round={latest}
                  person={person}
                  duck={lower}
                />
              </div>
              <Outcome r={latest} />
              <div className="tools">
                <button
                  onClick={() =>
                    save(
                      [
                        { subject: s, rounds },
                        ...read().filter((x) => x.subject.question !== s.question),
                      ].slice(0, 15)
                    )
                  }
                >
                  Save to notebook
                </button>
                <button onClick={download}>Download brief ↓</button>
                <button onClick={() => ask()}>Try to improve this answer ↗</button>
                <small role="status">{notice}</small>
              </div>
            </>
          )}
          {problem && <p role="alert">{problem}</p>}
          {partial && (
            <details className="archive room">
              <summary>Read partial responses</summary>
              <Transcript r={partial} person={person} />
            </details>
          )}
          {!phase && (
            <form
              className="follow"
              onSubmit={(e) => {
                e.preventDefault();
                ask(follow, target);
              }}
            >
              <label htmlFor="reply">Push back or add a fact</label>
              <textarea
                id="reply"
                maxLength={1200}
                value={follow}
                required
                minLength={3}
                onChange={(e) => write(e.target.value)}
                placeholder={latest.proposal?.uncertain || s.clarification || "What did we miss?"}
              />
              <div className="pairing">
                <select
                  aria-label="Who should reply?"
                  value={target}
                  onChange={(e) => address(e.target.value)}
                >
                  <option value="">
                    {s.ids.length === 1 ? person(s.ids[0]).name : "Whole panel"}
                  </option>
                  {s.ids.length > 1 &&
                    s.ids.map((id) => (
                      <option value={id} key={id}>
                        {person(id).name}
                      </option>
                    ))}
                </select>
                <button className="forum-go">Ask again →</button>
              </div>
            </form>
          )}
          <Transcript r={latest} person={person} challenge={!phase ? askOne : undefined} />
          {!phase && <Sources subject={s} />}
        </main>
      )}
      {modal && (
        <Modal title={names[modal]} close={() => open(null)}>
          {modal === "picker" ? (
            <Picker subject={s} apply={update} />
          ) : modal === "library" ? (
            <Library subject={s} apply={update} />
          ) : modal === "notebook" ? (
            <>
              <p>
                Save up to 15 discussions in this browser. Anyone with access to this browser
                profile can open them.
              </p>
              {saved.length === 0 ? (
                <p>Your notebook is empty.</p>
              ) : (
                saved.map((e, i) => (
                  <div className="row" key={i}>
                    <button onClick={() => reset(e)} disabled={!!phase}>
                      {e.subject.question}
                      <small>{e.rounds.length} rounds · Resume →</small>
                    </button>
                    <button
                      aria-label="Remove saved discussion"
                      onClick={() => {
                        if (confirm("Remove this discussion from this browser?"))
                          save(saved.filter((x) => x !== e));
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))
              )}
            </>
          ) : (
            <Method />
          )}
        </Modal>
      )}
    </div>
  );
}
function Question({ text }: { text: string }) {
  const [open, expand] = useState(false);
  const long = text.length > 166;
  const preview = text.slice(0, 148).replace(/\s+\S*$/u, "");
  return (
    <div className={text.length > 110 ? "long-question" : undefined}>
      <h1 id="asked">{long && !open ? preview + "…" : text}</h1>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls="asked"
          onClick={() => expand(!open)}
        >
          {open ? "Show less" : "Read full question"}
        </button>
      )}
    </div>
  );
}
function Method() {
  return (
    <>
      <h3>One question, different methods</h3>
      <p>
        Choose one thinker for a conversation or up to five for a debate. By default three are
        chosen for your question. Each answers independently before seeing anyone else’s proposal.
        Then each challenges a premise and answers an objection. A solo thinker faces a
        counterexample.
      </p>
      <h3>Keep the better answer</h3>
      <p>
        The first thinker’s proposal sets a baseline. A new question gets a fresh baseline with the
        prior discussion as context. Choose “Try to improve” to keep the last answer as the baseline
        instead. A chair combines ideas. A fresh AI request grades both options in shuffled order. A
        tie keeps the baseline. A weak score can trigger one more revision using the critique. A
        tight time budget stops the loop. You can inspect the scores and dissent. Shared model blind
        spots remain possible.
      </p>
      <h3>Your evidence and memory</h3>
      <p>
        Premium tries Anthropic’s Claude Opus 5.6 through Vercel AI Gateway while shared credits are
        available. If it cannot complete a round, GPT-OSS on Cloudflare Workers AI can restart it.
        Standard runs consultations on Cloudflare’s 120B and 20B models. Panel selection and guest
        profiles always use Cloudflare. Your question, notes, selected abstracts and recent
        discussion go to the services used. The latest answer and recent exchanges travel into the
        next round. We don’t train a model on your feedback. If you apply your blind review
        preferences, subsequent rounds include a short style request. Saving is optional and uses
        local browser storage. Searches send the terms to academic indexes or Wikipedia.
      </p>
      <p>
        These are speculative AI interpretations. Check important claims against original sources.
        Seek a qualified professional for consequential decisions.
      </p>
    </>
  );
}
function Outcome({ r }: { r: Round }) {
  const a = r.result!,
    j = r.review!,
    p = r.proposal!;
  const mark = j.kept ? j.before : j.after;
  const withhold = mark.fit === 0 || mark.support === 0;
  return (
    <>
      <div className="finding">
        {(r.ids.length !== r.views.length || r.edges.length !== r.views.length) && (
          <small>
            Partial panel · {r.views.length} of {r.ids.length} answered and {r.edges.length}{" "}
            exchanges completed.
          </small>
        )}
        <b className="mini">
          {r.ids.length === 1 ? "The reply" : "The Council’s answer"}
          {r.engine && " · " + (r.engine === "claude-opus-5.6" ? "Claude Opus 5.6" : "GPT-OSS")}
        </b>
        {withhold ? (
          <>
            <h2>No recommendation cleared review.</h2>
            <p>{j.reason}</p>
            <p>
              <strong>Question to resolve · </strong>
              {p.uncertain}
            </p>
          </>
        ) : (
          <h2>{a.answer}</h2>
        )}
        {r.readings?.map((x) => (
          <div key={x.index} className="reading">
            <strong>Evidence from excerpt [{x.index}]</strong>
            <p>{x.finding}</p>
            <p>
              <i>Limit · </i>
              {x.limit}
            </p>
          </div>
        ))}
        {withhold && (
          <p>
            <strong>Unverified proposal · </strong>
            {a.answer}
          </p>
        )}
        {!withhold && Math.min(...Object.values(mark)) < 2 && (
          <p className="provisional">
            <strong>Provisional.</strong> The reviewer still found a weak point. Read the objections
            before acting.
          </p>
        )}
        <p>{a.why}</p>
        <div className="trial">
          <b>{withhold ? "Proposed test for discussion" : "Put it to the test"}</b>
          <p>{a.test}</p>
          {a.supports && (
            <p>
              <strong>Supports this view · </strong>
              {a.supports}
            </p>
          )}
          {a.reconsider && (
            <p>
              <strong>Reason to reconsider · </strong>
              {a.reconsider}
            </p>
          )}
        </div>
        <p>
          <strong>Still disputed · </strong>
          {p.dissent}
        </p>
      </div>
      <details className="review">
        <summary>{j.kept ? "Baseline retained" : "Revision accepted"} · See why</summary>
        {r.earlier && (
          <>
            <p>
              <strong>First review · </strong>
              {r.earlier.review.reason}
            </p>
            <p>The Council made one more attempt to address this weakness.</p>
          </>
        )}
        <p>{j.reason}</p>
        <p>
          <strong>Proposed change · </strong>
          {p.imported}
        </p>
        <table>
          <thead>
            <tr>
              <th>AI review</th>
              <th>Baseline</th>
              <th>Revision</th>
            </tr>
          </thead>
          <tbody>
            {(["fit", "support", "challenge", "action"] as const).map((k, i) => (
              <tr key={k}>
                <td>{["Fits the question", "Support", "Handles objections", "Testability"][i]}</td>
                <td>{j.before[k]}</td>
                <td>{j.after[k]}</td>
              </tr>
            ))}
            <tr>
              <th>Total / 12</th>
              <th>{sorted(j.before)}</th>
              <th>{sorted(j.after)}</th>
            </tr>
          </tbody>
        </table>
        <small>
          A revision needs a higher total with no loss in fit or support. Premium can also protect
          the score on a test you requested. These scores are judgments.
        </small>
        <p>
          <strong>{j.kept ? "Alternative" : "Baseline"} · </strong>
          {j.kept ? p.candidate.answer : r.base?.answer}
        </p>
      </details>
    </>
  );
}
function Transcript({
  r,
  person,
  challenge,
}: {
  r: Round;
  person: (id: string) => Person;
  challenge?: (id: string) => void;
}) {
  return (
    <div className="records">
      {!!r.views.length && (
        <h2>{r.ids.length === 1 ? "First thoughts" : "Independent positions"}</h2>
      )}
      {r.views.map((v) => (
        <div className="message" key={v.id}>
          <div className="speaker">
            <Face id={v.id} />
            <div>
              <strong>{person(v.id).name}</strong>
              <small>{person(v.id).lens}</small>
            </div>
            {challenge && <button onClick={() => challenge(v.id)}>Ask directly ↗</button>}
          </div>
          <p>
            <strong>{v.answer}</strong> {v.why}
          </p>
          <p>
            <i>Assumption · </i>
            {v.premise}
          </p>
          <p>{v.test}</p>
        </div>
      ))}
      {!!r.edges.length && <h2>Cross-examination</h2>}
      {r.edges.map((e) => (
        <div key={e.from} className="argument">
          <div className="speaker">
            <Face id={e.from} />
            <strong>
              {e.from === e.to ? "Counterexample" : person(e.from).name + " → " + person(e.to).name}
            </strong>
          </div>
          <p>{e.challenge}</p>
          <div className="rebuttal">
            <div className="speaker">
              <Face id={e.to} />
              <strong>{person(e.to).name}</strong>
            </div>
            <p>{e.reply}</p>
          </div>
          <i>{e.shift}</i>
        </div>
      ))}
    </div>
  );
}
