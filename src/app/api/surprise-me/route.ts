import { COOKIE, fits, tokenFor } from "@/lib/surprise-door.mjs";

// POST { password }. The right one sets a cookie, which src/proxy.ts looks for.
const WINDOW = 10 * 60_000;
const TRIES = 15;
const misses = new Map<string, number[]>();
const answer = (body: object, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

export async function POST(request: Request) {
  let password: unknown;
  try {
    const text = await request.text();
    if (text.length < 500) password = JSON.parse(text)?.password;
  } catch {}
  if (typeof password !== "string") return answer({ error: "bad request" }, 400);

  const who = request.headers.get("x-real-ip") ?? "unknown";
  const now = Date.now();
  for (const [k, times] of misses) if (now - times[times.length - 1] > WINDOW) misses.delete(k);
  const recent = (misses.get(who) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= TRIES) return answer({ error: "wait" }, 429);

  const token = tokenFor(password);
  if (!fits(token)) {
    misses.set(who, [...recent, now]);
    return answer({ error: "wrong" }, 401);
  }
  misses.delete(who);
  return answer({ ok: true }, 200, {
    "Set-Cookie": `${COOKIE}=${token}; Path=/surprise-me; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax`,
  });
}
