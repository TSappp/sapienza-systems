import { test } from "node:test";
import assert from "node:assert/strict";
import { gateway, eligibility, model } from "../src/lib/council/gateway.mjs";

function service(...results) {
  const seen = [];
  const client = gateway("placeholder", new AbortController().signal, async (url, init) => {
    assert.ok(url.startsWith("https://ai-gateway.vercel.sh/v1/"));
    assert.equal(init.headers.Authorization, "Bearer placeholder");
    assert.equal(init.redirect, "error");
    assert.equal(init.cache, "no-store");
    seen.push(init.body ? JSON.parse(init.body) : null);
    const result = results.shift();
    assert.ok(result, "unexpected request");
    return Response.json(result, { status: result.status || 200 });
  });
  return { ...client, seen };
}
const fresh = { balance: "0", total_used: "0" };
const ready = { balance: "4.99", total_used: "0.01" };
const answer = { model, choices: [{ message: { content: '{"ok":true}' }, finish_reason: "stop" }] };
const turn = {
  name: "review",
  schema: { type: "object" },
  messages: [{ role: "user", content: "test" }],
  maxTokens: 99999,
};
test("Gateway requires a valid balance and reserves room for a full consultation", () => {
  assert.equal(eligibility(ready), "ready");
  assert.equal(eligibility(fresh), "new");
  for (const info of [
    null,
    {},
    { balance: "NaN", total_used: 0 },
    { balance: "0.24", total_used: 4.76 },
    { balance: 6, total_used: 0 },
    { ...ready, token_pass: {} },
    { balance: 0, total_used: 5 },
  ]) {
    assert.ok(!["ready", "new"].includes(eligibility(info)));
  }
});
test("A new team gets one generic activation check, with no case data", async () => {
  const client = service(fresh, answer, ready);
  await client.available();
  assert.equal(client.seen.length, 3);
  assert.deepEqual(client.seen[1].messages, [
    { role: "user", content: "Return only the word ready." },
  ]);
  assert.equal(client.seen[1].max_completion_tokens, 12);
});
test("A blocked card or exhausted balance does not start a consultation", async () => {
  const unverified = service(fresh, {
    status: 403,
    error: { type: "customer_verification_required", details: "sensitive provider detail" },
  });
  await assert.rejects(unverified.available(), { message: "verification" });
  const low = service({ balance: "0", total_used: "5.00" });
  await assert.rejects(low.available(), { message: "credits" });
  assert.equal(low.seen.length, 1);
});
test("The model, strict schema and completion ceiling are fixed on the server", async () => {
  const client = service(ready, answer);
  await client.available();
  assert.equal(await client.complete({ ...turn, model: "another-model" }), '{"ok":true}');
  const call = client.seen.at(-1);
  assert.equal(call.model, "openai/gpt-5.2");
  assert.equal(call.max_completion_tokens, 2300);
  assert.equal(call.response_format.json_schema.strict, true);
  assert.equal(call.reasoning_effort, "low");
});
test("Refusals, truncated output and unexpected models cannot become successful trials", async () => {
  for (const [reply, reason] of [
    [{ choices: [{ message: { refusal: "private" }, finish_reason: "stop" }] }, "declined"],
    [{ choices: [{ message: { content: "partial" }, finish_reason: "length" }] }, "incomplete"],
    [{ ...answer, model: "unexpected" }, "model"],
    [{ status: 429 }, "capacity"],
    [{ status: 402 }, "credits"],
  ]) {
    await assert.rejects(service(reply).complete(turn), { message: reason });
  }
});
test("Unexpectedly long loops stop at a bounded request count", async () => {
  const client = service(...Array(16).fill(answer));
  for (let i = 0; i < 16; i++) await client.complete(turn);
  await assert.rejects(client.complete(turn), { message: "capacity" });
  assert.equal(client.seen.length, 16);
});
