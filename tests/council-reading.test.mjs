import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { balancedFlips, verdict } from "../src/lib/council/reading.mjs";
import { learn, personalize } from "../src/lib/council/preferences.mjs";
import { guidance, standardContext } from "../src/lib/council/guidance.mjs";
import { resolve } from "../src/lib/council/judge.mjs";

const cases = JSON.parse(readFileSync("src/app/council/blind/cases.json", "utf8"));
test("Each engine gets equal exposure on the left and right within each pairing", () => {
  for (const fixed of [0, 0.1, 0.51, 0.99]) {
    const rows = cases.map((c, i) => ({ pair: i % 2 ? c.pair.toReversed() : c.pair }));
    const flips = balancedFlips(rows, () => fixed);
    const counts = new Map();
    rows.forEach(({ pair }, i) => {
      assert.ok([0, 1].includes(flips[i]));
      const key = JSON.stringify(pair.map((x) => x.model).sort());
      counts.set(
        key,
        (counts.get(key) || 0) + (pair[flips[i]].model < pair[1 - flips[i]].model ? 1 : -1)
      );
    });
    assert.deepEqual([...counts.values()], [0, 0]);
  }
});
test("Separate an undecided case from disagreement, including a reviewer tie", () => {
  for (const pick of ["Tie", "Unsure", "Split", "Neither"])
    assert.equal(verdict(pick, 11, 7).agree, null);
  assert.equal(verdict("B", 11, 11).agree, null);
  assert.equal(verdict("B", 11, 7).agree, false);
  assert.equal(verdict("B", 7, 11).agree, true);
});
test("A quality counts at most once per case and needs an explicit preference", () => {
  const a = {
    pick: "B",
    reason: "Voice",
    marks: { Voice: "B", Clarity: "Tie", "Thought experiment": "A", intruder: "B" },
  };
  const b = {
    pick: "Split",
    marks: { Voice: "A", Clarity: "A", "Thought experiment": "B", intruder: "A" },
  };
  assert.deepEqual(learn([a]), []);
  assert.deepEqual(learn([a, b]), ["Voice", "Thought experiment"]);
  assert.deepEqual(learn([a, { pick: "Neither", marks: { Voice: "Unsure" } }]), []);
  assert.doesNotMatch(personalize("", learn([a, b])), /intruder|Split|marks|votes/);
});
test("Each case activates a relevant check without inserting the answer into the prompt", () => {
  const examples = [
    /competing interpretation/,
    /actual arrivals/,
    /confounders/,
    /cutoff/,
    /other incentives/,
    /outward act/,
  ];
  cases.forEach((c, i) => {
    const checks = guidance(c).checks.join(" ");
    assert.match(checks, examples[i]);
    assert.doesNotMatch(checks, /6:02|12:30|volunteers|printer|Diogenes|Claude|Astra|GPT/);
    const data = { ...c, history: "Prior words.", prompt: "" };
    const context = standardContext(data);
    assert.match(context.history, examples[i]);
    assert.ok(context.history.startsWith(data.history));
    assert.deepEqual({ ...context, history: data.history }, data);
  });
  assert.match(guidance(cases[4]).checks.join(" "), /joke/);
  assert.doesNotMatch(guidance(cases[3]).checks.join(" "), /joke/);
});
test("Follow-up checks respect the history budget and preserve the user's words", () => {
  const data = {
    question: "What if I say yes?",
    prompt: "Test my motives. Make me laugh.",
    note: "",
    history: "a".repeat(3200),
  };
  assert.equal(guidance(data).protectTest, true);
  assert.deepEqual(standardContext(data), data);
  assert.match(standardContext({ ...data, history: "" }).history, /joke/);
  assert.doesNotMatch(guidance({ ...data, prompt: "" }).checks.join(" "), /joke/);
});
test("A polished rewrite cannot displace a stronger requested test on a sound answer", () => {
  const a = { fit: 2, support: 2, challenge: 2, action: 3 };
  const b = { fit: 3, support: 3, challenge: 3, action: 2 };
  for (const reverse of [false, true]) {
    const compare = (base, protect) =>
      resolve(
        "original",
        "revision",
        { first: reverse ? b : base, second: reverse ? base : b, reason: "review" },
        reverse,
        protect
      );
    assert.equal(compare(a, true).result, "original");
    assert.equal(compare(a, false).result, "revision");
    assert.equal(compare({ ...a, support: 0 }, true).result, "revision");
    assert.equal(compare({ ...a, action: 2 }, true).result, "revision");
  }
});

test("Ordinary references to time and learning do not import a queue or research design", () => {
  const { checks } = guidance({
    question: "I have an hour to study philosophy. Where should I start?",
  });
  assert.doesNotMatch(checks.join(" "), /arrivals|confounders/);
});
