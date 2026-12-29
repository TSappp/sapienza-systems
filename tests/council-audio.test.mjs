import test from "node:test";
import assert from "node:assert/strict";
import { automaticCast, chapters, phrases } from "../src/lib/council/narration.mjs";
const good = { fit: 3, support: 3, action: 3, challenge: 2 };
const sample = {
  result: {
    answer: "My first sentence. Here is another.",
    why: "A concrete reason.",
    test: "Change one fact.",
  },
  review: {
    kept: true,
    before: good,
    after: { ...good, support: 0 },
    reason: "It needs stronger evidence.",
  },
  proposal: { dissent: "An objection survives.", uncertain: "What else is known?" },
  views: [
    { id: "a", answer: "One.", why: "Reason." },
    { id: "b", answer: "Two.", why: "Evidence." },
  ],
  edges: [{ from: "b", to: "a", challenge: "Why?", reply: "A reply." }],
};
test("The listener can navigate from a reviewed answer through individual challenges", () => {
  const items = chapters(sample, (id) => id);
  assert.deepEqual(
    items.map((c) => c.speaker),
    ["", "", "", "", "a", "b", "b", "a"]
  );
  assert.deepEqual(items[0].lines, ["My first sentence.", "Here is another."]);
  assert.equal(items.at(-1).title, "a · Reply");
  const words = "Careful speech matters ".repeat(28).trim();
  const split = phrases(words);
  assert.ok(split.every((x) => x.length < 176));
  assert.equal(split.join(" "), words);
});
test("Unverified recommendations are withheld in the audio player", () => {
  const items = chapters({ ...sample, review: { ...sample.review, kept: false } }, (id) => id);
  assert.equal(items[0].title, "Review");
  assert.doesNotMatch(JSON.stringify(items), /My first sentence/);
  const caution = chapters(
    { ...sample, review: { ...sample.review, before: { ...good, challenge: 1 } } },
    (id) => id
  );
  assert.match(caution[0].lines[0], /provisional/);
});
test("The automatic cast favors local speaking voices and excludes remote services", () => {
  const v = (name) => ({ name, localService: true, lang: "en-US" });
  const input = [
    v("Bells"),
    { ...v("Reader"), localService: false },
    v("Moira"),
    v("Daniel"),
    v("Samantha"),
  ];
  assert.deepEqual(
    automaticCast(input).map((v) => v.name),
    ["Samantha", "Daniel", "Moira"]
  );
  assert.deepEqual(automaticCast([input[1]]), []);
});
