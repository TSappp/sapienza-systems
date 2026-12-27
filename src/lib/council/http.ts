import { z } from "zod";

export class Problem extends Error {
  constructor(
    public status: number,
    public code: string
  ) {
    super(code);
  }
}
const headers = { "Cache-Control": "private, no-store" };
const visits = new Map<string, number>();
let windowEnd = 0;
let total = 0;
// A burst limiter for each warm worker. Additional shared rate limiting runs on the inference service.
export async function input<S extends z.ZodType>(
  req: Request,
  schema: S,
  cost = 1
): Promise<z.infer<S>> {
  const origin = req.headers.get("origin");
  if (
    !origin ||
    URL.canParse(origin) === false ||
    new URL(origin).host !== req.headers.get("host") ||
    !/^application\/json\b/i.test(req.headers.get("content-type") || "")
  )
    throw new Problem(403, "origin");
  if (Date.now() > windowEnd) {
    visits.clear();
    total = 0;
    windowEnd = Date.now() + 600000;
  }
  const ip = (
    req.headers.get("x-vercel-forwarded-for") ||
    req.headers.get("x-forwarded-for") ||
    "local"
  ).split(",")[0];
  const count = (visits.get(ip) || 0) + cost;
  if (count > 60 || total + cost > 360) throw new Problem(429, "busy");
  total += cost;
  visits.set(ip, count);
  const raw = await req.text();
  if (raw.length > 22000) throw new Problem(413, "size");
  let parsed;
  try {
    parsed = schema.safeParse(JSON.parse(raw));
  } catch {
    throw new Problem(400, "input");
  }
  if (!parsed.success) throw new Problem(400, "input");
  return parsed.data;
}
export function problem(e: unknown) {
  const err = e instanceof Problem ? e : new Problem(503, "interrupted");
  return Response.json({ error: err.code }, { status: err.status, headers });
}
export function ok(data: unknown) {
  return Response.json(data, { headers });
}
export const question = z.string().trim().min(3).max(3000);
