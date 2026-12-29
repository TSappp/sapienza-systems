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
  Storytelling:
    "Use one short scene that makes a decisive premise visible. Keep the conclusion easy to find.",
  Humor:
    "When humor fits, let a specific joke expose the flaw in a premise. Keep the reasoning clear.",
  "Thought experiment":
    "In thought experiments change just the disputed feature. Spell out what stays fixed and why the contrast matters.",
  Confounders:
    "Name the most credible rival cause and design a comparison that separates it from the proposed cause.",
};
export function learn(votes) {
  const counts = new Map();
  for (const { reason, pick, marks } of votes) {
    // A reason and a rating about the same quality are one signal per case.
    const qualities = new Set();
    if (
      (pick === "A" || pick === "B") &&
      typeof reason === "string" &&
      Object.hasOwn(priorities, reason)
    )
      qualities.add(reason);
    for (const [name, side] of Object.entries(marks || {})) {
      if ((side === "A" || side === "B") && Object.hasOwn(priorities, name)) qualities.add(name);
    }
    for (const name of qualities) counts.set(name, (counts.get(name) || 0) + 1);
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
