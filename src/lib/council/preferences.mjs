// Only these fixed instructions may be carried into a later round.
// No raw ballot, model choice, or rating is sent with a question.
export const preferencesKey = "sapienza.council.preferences.v1";
export const priorities = {
  Precision:
    "Check every number and constraint against the original facts. Never assume a measurement was taken.",
  Originality: "Give me one unexpected but defensible angle that would change the decision.",
  Voice:
    "Show a distinctive intellectual method at work in the first sentence. Use a vivid, original example.",
  Objections:
    "Take the best counterargument seriously. Explain exactly what would change your conclusion.",
  Practicality:
    "Make the next action specific and achievable. Include the smallest necessary change and what to do if it fails.",
  Clarity: "Put the answer first. Prefer a short concrete explanation to abstract language.",
};
export function learn(votes) {
  const counts = new Map();
  for (const { reason, pick } of votes) {
    if ((pick === "A" || pick === "B") && Object.hasOwn(priorities, reason))
      counts.set(reason, (counts.get(reason) || 0) + 1);
  }
  return Array.from(counts)
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([r]) => r);
}
export function personalize(history, selected) {
  if (!Array.isArray(selected)) return history;
  const guidance = selected
    .filter((key) => typeof key === "string" && Object.hasOwn(priorities, key))
    .slice(0, 2)
    .map((key) => priorities[key]);
  if (!guidance.length) return history;
  return (history + "\nThe asker prefers: " + guidance.join(" ")).slice(-3200);
}
