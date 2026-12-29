// Both options get the same rubric in a fresh request. Model scores are judgments, not probabilities.
export function resolve(before, after, review, reverse, protectTest = false) {
  const a = reverse ? review.second : review.first;
  const b = reverse ? review.first : review.second;
  const total = (x) => x.fit + x.support + x.challenge + x.action;
  // When a discriminating test is part of the request, a stronger summary cannot buy a worse test.
  const weakerTest = protectTest && a.fit > 0 && a.support > 0 && b.action < a.action;
  const kept =
    weakerTest ||
    total(b) <= total(a) ||
    b.fit < a.fit ||
    b.support < a.support ||
    !b.fit ||
    !b.support;
  const reason = weakerTest
    ? "The revision scored lower on the requested test. " + review.reason
    : review.reason;
  return {
    result: kept ? before : after,
    review: { kept, before: a, after: b, reason },
  };
}
export function pairs(ids) {
  if (!ids.length || new Set(ids).size !== ids.length) throw Error("Duplicate or missing panelist");
  return ids.map((from, i) => ({ from, to: ids[(i + 1) % ids.length] }));
}

// Check explicitly written arithmetic statements. Never execute model-authored code.
export function discrepancies(text) {
  const normalized = text
    .replace(/[×✕]/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/[\u202f\u00a0]/g, " ");
  const issues = [];
  for (const m of normalized.matchAll(
    /(?<![.\d,/+*%-])(\d+(?:\.\d+)?(?:\s*[-+*/]\s*\d+(?:\.\d+)?)+)\s*=\s*(-?\d+(?:\.\d+)?)(?![\d,%]|\.\d|\s*[-+*/]\s*\d)/g
  )) {
    const parts = m[1].split(/\s*([-+*/])\s*/);
    let sum = 0,
      term = Number(parts[0]);
    for (let i = 1; i < parts.length; i += 2) {
      const n = Number(parts[i + 1]);
      if (parts[i] === "*") term *= n;
      else if (parts[i] === "/") term /= n;
      else {
        sum += term;
        term = parts[i] === "-" ? -n : n;
      }
    }
    const value = sum + term;
    if (!Number.isFinite(value) || Math.abs(value - Number(m[2])) > 1e-7) issues.push(m[0]);
  }
  return issues;
}
