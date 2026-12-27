import { input, Problem, problem } from "./http";
import { z } from "zod";

// Never forward cookies, credentials or client-provided headers. The Worker owns the model binding.
const service = "https://sapienza-council-advisers.sapientempires.workers.dev";
export async function relay(req: Request, path: "/panel" | "/guest" | "/") {
  try {
    const body = await input(req, z.record(z.string(), z.unknown()), path === "/" ? 6 : 1);
    return await forward(path, body, req.signal);
  } catch (e) {
    return problem(e);
  }
}

export async function forward(path: "/panel" | "/guest" | "/", body: unknown, signal: AbortSignal) {
  const response = await fetch(service + path, {
    method: "POST",
    headers: { origin: service, "content-type": "application/json" },
    body: JSON.stringify(body),
    signal,
    cache: "no-store",
    redirect: "error",
  });
  const type = response.headers.get("content-type") || "";
  if (!/^application\/(?:x-ndjson|json)\b/.test(type)) throw new Problem(503, "interrupted");
  return new Response(response.body, {
    status: response.status,
    headers: {
      "Content-Type": type,
      "Cache-Control": "private, no-store, no-transform",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
