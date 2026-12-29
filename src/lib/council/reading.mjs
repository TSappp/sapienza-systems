// Balance each pairing separately. Preserve the original flips on any saved ballot.
export function balancedFlips(cases, random = Math.random) {
  const groups = new Map();
  for (const { pair } of cases) {
    const key = JSON.stringify(pair.map((p) => p.model).sort());
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(pair);
  }
  const flips = new Map();
  for (const pairs of groups.values()) {
    for (let i = pairs.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    const model = pairs[0][0].model;
    const start = random() < 0.5 ? 0 : 1;
    pairs.forEach((pair, i) => {
      const index = pair[0].model === model ? 0 : 1;
      flips.set(pair, (index + start + i) % 2);
    });
  }
  return cases.map(({ pair }) => flips.get(pair));
}

export function verdict(pick, first, second) {
  const reviewer = first === second ? "Tie" : first > second ? "A" : "B";
  const comparable = (pick === "A" || pick === "B") && reviewer !== "Tie";
  return { reviewer, agree: comparable ? reviewer === pick : null };
}
