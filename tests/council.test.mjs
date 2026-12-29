import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve, pairs } from "../src/lib/council/judge.mjs";
const people = JSON.parse(readFileSync("src/lib/council/people.json", "utf8"));
test("Every adviser has a method, reading and portrait", () => {
  assert.equal(people.length, 68);
  assert.equal(new Set(people.map((p) => p.id)).size, 68);
  assert.equal(new Set(people.map((p) => p.method)).size, 68);
  assert.equal(people.filter((p) => p.field === "Philosophy").length, 56);
  for (const p of people) {
    assert.ok(p.name && p.work && p.lens && p.method.length > 40);
    assert.equal(new URL(p.link).protocol, "https:");
    assert.ok(
      existsSync("public/council/faces/" + (p.field === "Philosophy" ? p.id : "atlas") + ".webp")
    );
  }
});
test("Every adviser challenges and responds once at each table size", () => {
  for (let size = 1; size <= 5; size++) {
    const ids = people.slice(0, size).map((p) => p.id);
    const edges = pairs(ids);
    assert.deepEqual(
      edges.map((x) => x.from),
      ids
    );
    assert.deepEqual(edges.map((x) => x.to).sort(), [...ids].sort());
    assert.equal(
      edges.some((e) => e.from === e.to),
      size === 1
    );
  }
  assert.throws(() => pairs(["kant", "kant"]));
});
const base = { fit: 2, support: 2, challenge: 1, action: 1 };
const strong = { ...base, challenge: 3, action: 3 };
function compare(change, reverse = false) {
  return resolve(
    "A",
    "B",
    { first: reverse ? change : base, second: reverse ? base : change, reason: "test" },
    reverse
  );
}
test("Review retains ties and blocks a support or relevance regression despite higher totals", () => {
  for (const reverse of [false, true]) {
    for (const change of [base, { ...strong, support: 1 }, { ...strong, fit: 1 }])
      assert.equal(compare(change, reverse).result, "A");
    assert.equal(compare(strong, reverse).result, "B");
    assert.deepEqual(compare(strong, reverse).review.before, base);
  }
});
test("The active screening room has all ten recordings and its artwork", () => {
  const root = "public/council/";
  const html = readFileSync(root + "index.html", "utf8");
  const js = readFileSync(root + html.match(/council-[a-f0-9]{12}\.js/)[0], "utf8");
  const css = readFileSync(root + html.match(/council-[a-f0-9]{12}\.css/)[0], "utf8");
  const portraits = css.match(/[\w-]+-[a-f0-9]{12}\.webp/g);
  assert.equal(portraits.length, 12);
  for (const file of [...portraits, "balcony.webp", "portico.webp", "evening.mp3"])
    assert.ok(existsSync(root + file));
  for (const item of [
    "humility",
    "moon",
    "dog",
    "the-tip",
    "the-shift",
    "the-bell",
    "happiness",
    "free-will",
    "lying",
    "ice",
  ]) {
    const filename = js.match(new RegExp(item + "-[a-f0-9]{12}\\.json"))[0];
    const lines = JSON.parse(readFileSync(root + filename, "utf8"));
    assert.equal(lines.length, 8);
    assert.ok(lines.every((t) => t.hz === 24000 && t.pcm.length > 0 && t.phones.length > 0));
  }
});
import { discrepancies } from "../src/lib/council/judge.mjs";
test("Arithmetic discrepancies are caught before a revision is accepted", () => {
  assert.equal(discrepancies("6 × 4 = 24. Need 5 × 4 + 4 = 24.").length, 0);
  assert.equal(discrepancies("5 × 4 + 4 = 28 slots").length, 1);
  assert.equal(discrepancies("2 + 3 * 4 = 14, and 3 ÷ 0 = 2").length, 1);
});
