import { member, type Case, type Entry, type Round } from "@/lib/council/types";
export const blank = (): Case => ({ question: "", ids: [], note: "", papers: [] });
export const examples = [
  ["Life", "Should I take a job I believe in if it means seeing less of my family?"],
  ["Business", "Can my six-person repair shop switch to a four-day week and still cover Fridays?"],
  ["Philosophy", "If a machine remembers my whole life, what part of me is missing?"],
  ["Engineering", "Our new train runs twice as fast. Why are people still late?"],
  [
    "Research",
    "How could I test whether classroom debate changes minds or just rewards confidence?",
  ],
];
export const fail = (e: unknown) => {
  const code = e instanceof Error ? e.message : "";
  if (["busy", "capacity"].includes(code))
    return "The Council has reached a short-term limit. Please try again in a few minutes.";
  if (
    [
      "credits",
      "auth",
      "activation",
      "permissions",
      "verification",
      "access",
      "configuration",
      "unavailable_model",
    ].includes(code)
  )
    return "The hosted model is unavailable. Your draft is still here.";
  if (code === "guest")
    return "No clear match for a documented thinker. Try the full English Wikipedia title, including a middle name or qualifier.";
  if (code === "input" || code === "size")
    return "Check the name or question and shorten any long notes.";
  if (code === "declined") return "The model declined that request. Try a different question.";
  return "That request was interrupted. Your work is still here. Please try again.";
};
export async function post(path: string, data: unknown, signal?: AbortSignal) {
  const r = await fetch("/api/council" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal,
  });
  if (!r.ok) throw new Error((await r.json()).error);
  return r;
}
export const history = (rounds: Round[]) =>
  rounds
    .slice(-5)
    .map((r) =>
      [
        r.prompt,
        r.result?.answer,
        r.proposal?.dissent,
        r.views.map((v) => v.id + " → " + v.answer).join(" "),
      ].join("\n")
    )
    .join("\n")
    .slice(-3200);
export function brief({ subject: s, rounds }: Entry) {
  const name = (id: string) => member(id, s.guest)?.name;
  return [
    s.question,
    s.note,
    ...rounds.flatMap((r, i) => [
      "Round " + (i + 1),
      r.engine && (r.engine === "claude-opus-5.6" ? "Claude Opus 5.6" : "GPT-OSS"),
      r.prompt,
      r.review &&
      Math.min(
        (r.review.kept ? r.review.before : r.review.after).fit,
        (r.review.kept ? r.review.before : r.review.after).support
      ) === 0
        ? "No recommendation cleared review. Unverified proposal follows."
        : "Review the result against its assumptions.",
      ...(r.readings || []).map(
        (x) => "Excerpt [" + x.index + "] " + x.finding + " Limit · " + x.limit
      ),
      r.result?.answer,
      r.result?.why,
      r.result?.test,
      r.result?.supports && "Supports this view · " + r.result.supports,
      r.result?.reconsider && "Reason to reconsider · " + r.result.reconsider,
      r.proposal?.dissent,
      r.review?.reason,
      ...r.views.map((v) => [name(v.id), v.answer, v.why, v.premise, v.test].join("\n")),
      ...r.edges.map((e) =>
        [name(e.from) + " → " + name(e.to), e.challenge, e.reply, e.shift].join("\n")
      ),
    ]),
    ...s.ids.map((id) => {
      const p = member(id, s.guest);
      return p?.name + " · " + p?.work + " · " + p?.link;
    }),
    ...s.papers.map((p, i) => "[" + (i + 1) + "] " + p.title + " https://doi.org/" + p.doi),
    "AI interpretations by The Council · https://www.sapienzasystems.com/council",
  ]
    .filter(Boolean)
    .join("\n\n");
}
