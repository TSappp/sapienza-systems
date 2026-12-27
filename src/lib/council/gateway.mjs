// The public request cannot supply a model, a token, an endpoint or a token budget.
export const model = "anthropic/claude-opus-5.6";
const root = "https://ai-gateway.vercel.sh/v1/";
// The production key has a separate non-renewing budget. Stop early if the team's
// existing balance falls to its reserve even if the key still has room.
const reserve = 20.25;
export function eligibility(info) {
  if (
    !info ||
    info.token_pass ||
    !/^[0-9]+(\.[0-9]+)?$/.test(String(info.balance)) ||
    !/^[0-9]+(\.[0-9]+)?$/.test(String(info.total_used))
  )
    return "unknown";
  const balance = Number(info.balance);
  const used = Number(info.total_used);
  if (!Number.isFinite(used) || !Number.isFinite(balance)) return "unknown";
  return balance >= reserve ? "ready" : "low";
}
export function gateway(token, signal, send = fetch) {
  async function request(path, data, ms) {
    const res = await send(root + path, {
      method: data ? "POST" : "GET",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      signal: AbortSignal.any([signal, AbortSignal.timeout(ms)]),
      cache: "no-store",
      redirect: "error",
      ...(data ? { body: JSON.stringify(data) } : {}),
    });
    if (!res.ok) {
      if (
        res.status === 403 &&
        /customer_verification_required|verification required/i.test(await res.text())
      )
        throw Error("verification");
      throw Error(
        { 401: "auth", 402: "credits", 403: "access", 429: "capacity" }[res.status] || "provider"
      );
    }
    return res.json();
  }
  async function available() {
    const state = eligibility(await request("credits", null, 3500));
    if (state !== "ready") throw Error("credits");
  }
  let calls = 0;
  async function complete({ messages, schema, name, maxTokens }) {
    if (++calls > 16) throw Error("capacity");
    const data = await request(
      "chat/completions",
      {
        model,
        messages,
        reasoning_effort: "low",
        max_completion_tokens: Math.min(maxTokens, 2300),
        response_format: { type: "json_schema", json_schema: { name, strict: true, schema } },
      },
      26000
    );
    const result = data.choices?.[0];
    if (result?.message?.refusal || result?.finish_reason === "content_filter")
      throw Error("declined");
    if (result?.finish_reason !== "stop" || !result.message?.content) throw Error("incomplete");
    if (data.model !== model) throw Error("model");
    return result.message.content;
  }
  return { available, complete };
}
