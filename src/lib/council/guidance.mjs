// Choose fixed checks by the task. No question text, model names or ballot data enter the instructions.
export function guidance({ question, note, prompt }) {
  const task = [question, prompt].join(" ");
  const context = [task, note].join(" ");
  const protectTest =
    /\b(?:thought experiment|test|isolate|distinguish|counterexample|rival explanation|disprove|falsify|show .*? wrong)\b/i.test(
      task
    );
  const checks = [];
  if (/\b(?:motives?|motivations?|vanity|self[- ]interest|thought experiment)\b/i.test(task))
    checks.push(
      "Isolate the disputed motive or feature. Hold benefits and other incentives constant. Distinguish pleasure in the result from pride in oneself when relevant."
    );
  if (/\b(?:laugh|funn(?:y|ier)|humou?r|jokes?|comic|satire|roast)\b/i.test(task))
    checks.push(
      "Let a joke in the speaker’s own style expose the premise. Keep the sharpest test even if a different draft has the funniest line."
    );
  if (
    /\b(?:capacity|queue|backlog|throughput|bottleneck|unfinished|\d+ [a-z]+ (?:per|an) hour)\b/i.test(
      context
    )
  )
    checks.push(
      "Balance initial stock plus actual arrivals against completions and remaining work. Capacity caps output and adds no demand. Check the result against total available work."
    );
  if (
    /\b(?:\d{1,2}:\d\d|deadline|commut\w*|departure|pick[- ]?up|travel time|catch the|minutes? (?:before|after|away))\b/i.test(
      context
    )
  )
    checks.push(
      "Work backward including buffers. Distinguish the exact cutoff from a natural request, recompute both differences and say why the commitment matters. Explore a different means only conditionally if allowed. State the time it must reliably meet."
    );
  if (
    /\b(?:volunteers?|study (?:found|shows?|suggests?)|causal effect|confound\w*|effectiveness|rival explanation|control group|randomi[sz]\w*)\b/i.test(
      context
    )
  )
    checks.push(
      "Measure the claimed outcome directly. Identify likely confounders such as selection and practice. Give a feasible comparison that separates the strongest rival cause. Explain which result would change the claim."
    );
  if (
    /\b(?:(?:should|do|would) I sign|sign (?:it|the|a)|endorse|promise|consent|permission|polite\w*|release me)\b/i.test(
      task
    )
  )
    checks.push(
      "Separate the outward act from what it commits someone to. Test the strongest competing interpretation with one concrete change."
    );
  checks.push(
    "Make the method vivid and the conclusion plain. Check the strongest objection and one overlooked option against fixed constraints. Judge accuracy and how well the test discriminates independently of wit or polish."
  );
  return { checks, protectTest };
}

// The standard service accepts bounded history, including the Council's reading preferences.
// Give real conversation and any explicit reader preferences priority over optional guidance.
export function standardContext(data) {
  let history = data.history;
  for (const check of guidance(data).checks) {
    const next =
      history +
      (history === data.history ? "\nCouncil answer preferences for this round. " : " ") +
      check;
    if (next.length <= 3200) history = next;
  }
  return { ...data, history };
}
