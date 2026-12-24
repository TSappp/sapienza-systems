import { createDecipheriv, createHmac, createPrivateKey, createPublicKey, diffieHellman, hkdfSync, timingSafeEqual } from "node:crypto";
import { gunzipSync } from "node:zlib";
import locked from "./locked.json";

// The Bartender Trainer's locked recipes. This repository is public, so locked.json is encrypted. The key and
// the two passwords are environment variables on Vercel, and a list leaves here only for the right password:
//   TRAINER_KEY, TRAINER_FALL_PASSWORD (fall), TRAINER_LIBRARY_PASSWORD (library)
// POST { password } opens the lists that password fits. POST { tokens } checks a device that opened them before.

type Id = keyof typeof locked;
const IDS = Object.keys(locked) as Id[];
const WINDOW = 10 * 60_000;
const TRIES = 10;
const misses = new Map<string, number[]>();

const tidy = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
const passwordFor = (id: Id) =>
  tidy((id === "fall" ? process.env.TRAINER_FALL_PASSWORD : process.env.TRAINER_LIBRARY_PASSWORD) ?? "");
const answer = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const sign = (key: string, text: string) => createHmac("sha256", key).update(text).digest();
const same = (key: string, a: string, b: string) => timingSafeEqual(sign(key, a), sign(key, b));
// Changing a password changes the token, which closes the list on devices that used the old one.
const tokenFor = (key: string, id: Id) => sign(key, `token:${id}:${passwordFor(id)}`).toString("base64url");

function open(key: string, id: Id): { lists: object; art: object } {
  const box = locked[id];
  const secret = diffieHellman({
    privateKey: createPrivateKey({ key: Buffer.from(key, "base64url"), type: "pkcs8", format: "der" }),
    publicKey: createPublicKey({ key: Buffer.from(box.from, "base64"), type: "spki", format: "der" }),
  });
  const cipher = createDecipheriv(
    "aes-256-gcm",
    Buffer.from(hkdfSync("sha256", secret, "", `trainer:${id}`, 32)),
    Buffer.from(box.iv, "base64"),
    { authTagLength: 16 },
  );
  cipher.setAuthTag(Buffer.from(box.tag, "base64"));
  const raw = Buffer.concat([cipher.update(Buffer.from(box.data, "base64")), cipher.final()]);
  return JSON.parse(gunzipSync(raw).toString("utf8"));
}

export async function POST(request: Request) {
  const key = (process.env.TRAINER_KEY ?? "").trim();
  const ready = IDS.filter((id) => passwordFor(id).length >= 8);
  if (!key || !ready.length) return answer({ error: "off" }, 503);

  let body: { password?: unknown; tokens?: unknown } | null = null;
  try {
    const text = await request.text();
    if (text.length < 2000) body = JSON.parse(text);
  } catch {}
  if (!body || typeof body !== "object") return answer({ error: "bad request" }, 400);

  const give = (ids: Id[]) => ids.map((id) => ({ id, token: tokenFor(key, id), ...open(key, id) }));
  try {
    if (body.tokens && typeof body.tokens === "object") {
      const held = body.tokens as Record<string, unknown>;
      const asked = IDS.filter((id) => typeof held[id] === "string");
      const good = asked.filter((id) => ready.includes(id) && same(key, held[id] as string, tokenFor(key, id)));
      return answer({ open: give(good), shut: asked.filter((id) => !good.includes(id)) });
    }

    if (typeof body.password !== "string") return answer({ error: "bad request" }, 400);
    const who = request.headers.get("x-real-ip") ?? "unknown";
    const now = Date.now();
    for (const [k, times] of misses) if (now - times[times.length - 1] > WINDOW) misses.delete(k);
    const recent = (misses.get(who) ?? []).filter((t) => now - t < WINDOW);
    if (recent.length >= TRIES) return answer({ error: "wait" }, 429);
    // Counted before the pause, so a burst of guesses at once can't slip past the limit.
    misses.set(who, [...recent, now]);
    await new Promise((done) => setTimeout(done, 700));
    const password = tidy(body.password);
    const good = ready.filter((id) => same(key, password, passwordFor(id)));
    if (!good.length) return answer({ error: "wrong" }, 401);
    misses.delete(who);
    return answer({ open: give(good) });
  } catch {
    return answer({ error: "off" }, 503); // the key does not fit these lists
  }
}
