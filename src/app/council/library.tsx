import { useState, useEffect, useRef, type ReactNode } from "react";
import people from "@/lib/council/people.json";
import { member, type Person, type Case, type Reading } from "@/lib/council/types";
import { post, fail } from "./utils";
const more = people.filter((p) => p.field !== "Philosophy");
export function Face({ id }: { id: string }) {
  const i = more.findIndex((p) => p.id === id);
  return (
    <span
      aria-hidden="true"
      className="face"
      style={
        id === "guest"
          ? {}
          : i === -1
            ? { backgroundImage: "url(/council/faces/" + id + ".webp)" }
            : {
                backgroundImage: "url(/council/faces/atlas.webp)",
                backgroundSize: "400% 300%",
                backgroundPosition: ((i % 4) * 100) / 3 + "% " + Math.floor(i / 4) * 50 + "%",
              }
      }
    >
      {id === "guest" ? "✦" : ""}
    </span>
  );
}
export function Seal() {
  return (
    <svg
      viewBox="0 0 60 60"
      width="42"
      height="42"
      aria-hidden="true"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.8"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse
          key={i}
          cx="30"
          cy="18"
          rx="8"
          ry="15"
          transform={"rotate(" + 45 * i + " 30 30)"}
        />
      ))}
      <circle cx="30" cy="30" r="4" fill="currentColor" />
    </svg>
  );
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-labelledby="sheet-title"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="forum-sheet">
        <div className="pairing">
          <h2 id="sheet-title">{title}</h2>
          <button className="xc" aria-label="Close" onClick={close}>
            ×
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Bio({ person: p }: { person: Person }) {
  return (
    <div className="bio">
      <span>{p.era}</span>
      <p>{p.method}</p>
      <a href={p.link} rel="noopener noreferrer" target="_blank">
        {p.work} ↗
      </a>
      <small>
        {p.field === "Guest" ? "AI reading of a Wikipedia introduction" : "Background reading"}
      </small>
    </div>
  );
}
const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export function Picker({
  subject: s,
  apply,
}: {
  subject: Case;
  apply: (data: Partial<Case>) => void;
}) {
  const [ids, choose] = useState(s.ids);
  const [guest, invite] = useState(s.guest);
  const [filter, setFilter] = useState("All");
  const [q, search] = useState("");
  const [error, warn] = useState("");
  const [loading, busy] = useState(false);
  const all = guest ? [guest, ...people] : people;
  const rows = all.filter(
    (p) =>
      (filter === "All" || p.field === filter) &&
      norm(p.name + " " + p.lens + " " + p.work).includes(norm(q.trim()))
  );
  const pick = (id: string) =>
    choose(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  async function find() {
    busy(true);
    warn("");
    try {
      const p = await (await post("/guest", { name: q })).json();
      invite(p);
      search("");
      setFilter("All");
      if (!ids.includes("guest") && ids.length < 5) choose([...ids, "guest"]);
    } catch (e) {
      warn(fail(e));
    } finally {
      busy(false);
    }
  }
  return (
    <>
      <p>
        Choose one for a conversation, or up to five to debate. Leave the list empty for automatic
        selection.
      </p>
      <input
        type="search"
        placeholder="Search by name, idea or work"
        aria-label="Find a thinker"
        value={q}
        maxLength={85}
        onChange={(e) => {
          search(e.target.value);
          warn("");
        }}
      />
      <div className="filters">
        {["All", "Philosophy", "Engineering", "Mathematics", "Strategy"].map((k) => (
          <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {k}
          </button>
        ))}
      </div>
      {ids.length > 0 && (
        <div className="roster">
          {ids.map((id) => (
            <button key={id} onClick={() => pick(id)}>
              {member(id, guest)?.name} ×
            </button>
          ))}
        </div>
      )}
      {q.trim().length > 1 && (
        <div className="invite">
          <button disabled={loading} onClick={find}>
            {loading ? "Looking up…" : "Look beyond the 68 for “" + q + "” ↗"}
          </button>
          <small>
            Searches English Wikipedia for a documented thinker by article title. One guest per
            panel.
          </small>
          {error && <p role="alert">{error}</p>}
        </div>
      )}
      <div className="directory">
        {rows.map((p) => (
          <div key={p.id} className="row">
            <Face id={p.id} />
            <details open={p.id === "guest"}>
              <summary>
                <strong>{p.name}</strong> ⌄<small>{p.lens}</small>
              </summary>
              <Bio person={p} />
            </details>
            <button
              className="add"
              aria-label={(ids.includes(p.id) ? "Remove " : "Add ") + p.name}
              disabled={ids.length === 5 && !ids.includes(p.id)}
              aria-pressed={ids.includes(p.id)}
              onClick={() => pick(p.id)}
            >
              {ids.includes(p.id) ? "✓" : "+"}
            </button>
          </div>
        ))}
      </div>
      <div className="pin pairing">
        <button onClick={() => choose([])}>Clear</button>
        <button
          className="forum-go"
          onClick={() => apply({ ids, guest: ids.includes("guest") ? guest : undefined })}
        >
          {!ids.length
            ? "Choose automatically"
            : ids.length === 1
              ? "Ask one thinker"
              : "Use this panel (" + ids.length + ")"}
        </button>
      </div>
    </>
  );
}
export function Library({
  subject: s,
  apply,
}: {
  subject: Case;
  apply: (data: Partial<Case>) => void;
}) {
  const [note, write] = useState(s.note);
  const [q, search] = useState("");
  const [papers, select] = useState<Reading[]>(s.papers);
  const [list, show] = useState<Reading[]>([]);
  const [state, tell] = useState("");
  async function find() {
    tell("Looking up papers…");
    try {
      const result: Reading[] = await (await post("/papers", { query: q })).json();
      show(result);
      tell(result.length ? "" : "No abstracts found. Try a different term.");
    } catch {
      tell("Search unavailable. You can still add notes.");
    }
  }
  return (
    <>
      <label>
        What should they take into account?
        <textarea
          placeholder="Your constraints, a recent result, or a passage to examine…"
          value={note}
          maxLength={1700}
          rows={5}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <h3>Research library</h3>
      <p>
        Search OpenAlex or Crossref with keywords. Only the search terms go to the catalogues. Pick
        up to two abstract excerpts for the Council to read.
      </p>
      <form
        className="pairing"
        onSubmit={(e) => {
          e.preventDefault();
          find();
        }}
      >
        <input
          type="search"
          required
          minLength={3}
          maxLength={150}
          aria-label="Research keywords"
          placeholder="e.g. working hours and productivity"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <button className="forum-go" disabled={state.startsWith("Looking")}>
          Search
        </button>
      </form>
      <small role="status">{state}</small>
      {[...papers, ...list.filter((x) => !papers.some((y) => y.doi === x.doi))].map((p) => {
        const on = papers.some((x) => x.doi === p.doi);
        return (
          <div className="row" key={p.doi}>
            <details>
              <summary>
                {p.title} ({p.year}) ⌄
              </summary>
              <p>{p.abstract}</p>
              <a href={"https://doi.org/" + p.doi} target="_blank" rel="noreferrer">
                Read source ↗
              </a>
            </details>
            <button
              className="add"
              aria-label={(on ? "Remove " : "Attach ") + p.title}
              disabled={!on && papers.length >= 2}
              aria-pressed={on}
              onClick={() => select(on ? papers.filter((x) => x.doi !== p.doi) : [...papers, p])}
            >
              {on ? "✓" : "+"}
            </button>
          </div>
        );
      })}
      <div className="pin pairing">
        <button
          onClick={() => {
            write("");
            select([]);
          }}
        >
          Clear
        </button>
        <button className="forum-go" onClick={() => apply({ note, papers })}>
          Use this context
        </button>
      </div>
    </>
  );
}
export function Sources({ subject: s }: { subject: Case }) {
  return (
    <details className="sources">
      <summary>Methods &amp; sources</summary>
      <p>
        These are AI interpretations. Background links explain a thinker’s work. They cannot verify
        what a person would say today.
      </p>
      {s.ids.map((id) => (
        <div className="row" key={id}>
          <Face id={id} />
          <div>
            <strong>{member(id, s.guest)?.name}</strong>
            <Bio person={member(id, s.guest)!} />
          </div>
        </div>
      ))}
      {s.note && <p>Notes · {s.note}</p>}
      {s.papers.map((p, i) => (
        <div key={p.doi}>
          <a href={"https://doi.org/" + p.doi} target="_blank" rel="noreferrer">
            [{i + 1}] {p.title} ↗
          </a>
          <p>{p.abstract}</p>
        </div>
      ))}
    </details>
  );
}
