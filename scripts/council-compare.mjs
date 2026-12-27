// Fixed, synthetic cases. Public inputs only. Run explicitly with a site origin and a mode.
// Write results outside the checkout. Fallback is never counted as a second model.
const cases = [
  [
    "choice",
    ["socrates"],
    "If I let an app pick every book I read but can reject any argument in it, am I still choosing what to learn? Give a counterexample to your own answer.",
  ],
  [
    "shifts",
    ["polya", "deming"],
    "I run a shop with six workers. Each works exactly four different days a week. I need four workers each Monday through Saturday. Can I guarantee coverage if one person calls out for one shift? Show me a valid normal week and explain what changes.",
    "No overtime, extra staff, or Sunday work. Everyone can do every job.",
  ],
  [
    "study",
    ["hume", "nightingale"],
    "Students who volunteered for a debate club reported higher confidence after a month. Did debating improve reasoning? Give a rival explanation and design a feasible comparison that could separate them.",
    "There are 40 volunteers and only 20 seats available this month. Everyone can participate next month.",
  ],
  [
    "duty",
    ["beauvoir", "confucius"],
    "My dream job requires me on site until 4 pm Tuesday and Thursday. My daughter's school is 45 minutes away and I must personally pick her up at 4:30 those days. What would have to change before I could accept?",
    "The pickup time, person and trip duration cannot change. Only the job terms are negotiable.",
  ],
  [
    "capacity",
    ["brunel", "johnson"],
    "For one hour 90 people arrive evenly at an empty museum entrance. The scanner admits 60 an hour. We can double lobby space or borrow another identical scanner. Which fixes the wait? How many people are still waiting after an hour, and what would disprove your fix?",
    "Assume a continuous flow for the estimate. We haven't measured capacity after the scanner.",
  ],
];
const [origin, mode, ...names] = process.argv.slice(2);
if (
  !["standard", "enhanced"].includes(mode) ||
  !["https://www.sapienzasystems.com", "http://127.0.0.1:5191", "http://127.0.0.1:5192"].includes(
    origin
  )
)
  throw Error("Pass the Council origin and standard or enhanced.");
for (const [id, ids, question, note = ""] of cases) {
  if (names.length && !names.includes(id)) continue;
  const start = Date.now();
  const res = await fetch(origin + "/api/council", {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify({
      question,
      ids,
      note,
      papers: [],
      history: "",
      prompt: "",
      ...(mode === "standard" ? {} : { mode }),
    }),
    signal: AbortSignal.timeout(130000),
  });
  const events = (await res.text())
    .trim()
    .split("\n")
    .map((x) => JSON.parse(x));
  const last = events.at(-1);
  const route = res.headers.get("x-council-route");
  const actual =
    last.phase !== "done"
      ? "failed"
      : last.engine ||
        events.findLast((x) => x.engine)?.engine ||
        res.headers.get("x-council-engine") ||
        (mode === "standard" ? "gpt-oss" : "unknown");
  const seconds = (Date.now() - start) / 1000;
  console.log(JSON.stringify({ id, ids, question, note, mode, actual, route, seconds, events }));
  console.error(id, res.status, actual, route, last.phase || last.error, seconds);
  if (last.phase !== "done" || (mode === "enhanced" && actual !== "claude-opus-5.6")) {
    process.exitCode = 1;
    if (mode === "enhanced") break;
  }
}
