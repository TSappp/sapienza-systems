import { z } from "zod";
import { withInference } from "../../../../council-worker/cloud";
import { deliberate, request } from "../../../../council-worker/session";
import { standardContext } from "@/lib/council/guidance.mjs";
import { gateway } from "@/lib/council/gateway.mjs";
import { input, Problem, problem } from "@/lib/council/http";
import { forward } from "@/lib/council/relay";
import { member } from "@/lib/council/types";

export const maxDuration = 120;
const payload = request.extend({ mode: z.enum(["standard", "enhanced"]).default("standard") });
let cooldown = 0;
let lastReason = "unavailable";
const statuses = new Set(["auth", "verification", "access", "credits", "capacity", "provider"]);

export async function POST(req: Request) {
  try {
    const { mode, ...data } = await input(req, payload, 6);
    if (
      new Set(data.ids).size !== data.ids.length ||
      data.ids.some((id) => !member(id, data.guest))
    )
      throw new Problem(400, "input");
    const standard = async (reason: string) => {
      const res = await forward("/", standardContext(data), req.signal);
      res.headers.set("X-Council-Engine", "gpt-oss");
      res.headers.set("X-Council-Route", reason);
      return res;
    };
    if (mode === "standard") return await standard("standard");
    if (Date.now() < cooldown) return await standard(lastReason);
    const stop = new AbortController();
    const signal = AbortSignal.any([req.signal, stop.signal, AbortSignal.timeout(110000)]);
    // A dedicated non-renewing key keeps public traffic separate from the test budget.
    // Never fall back to project credentials when its allocation is unavailable.
    const token = process.env.COUNCIL_GATEWAY_KEY;
    if (!token) return await standard("unavailable");
    const api = gateway(token, signal);
    try {
      await api.available();
    } catch (e) {
      signal.throwIfAborted();
      lastReason = e instanceof Error && statuses.has(e.message) ? e.message : "unavailable";
      cooldown = Date.now() + 60000;
      return await standard(lastReason);
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        function send(event: object) {
          if (!stop.signal.aborted)
            controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
        }
        const failed = new AbortController();
        const runSignal = AbortSignal.any([signal, failed.signal]);
        const think = withInference(async (item) => {
          try {
            return await api.complete(item);
          } catch (e) {
            const code = e instanceof Error ? e.message : "provider";
            if (code === "declined") failed.abort(new Problem(422, "declined"));
            throw new Problem(503, statuses.has(code) ? code : "provider");
          }
        });
        try {
          await deliberate(
            data,
            runSignal,
            (evt) => {
              runSignal.throwIfAborted();
              if ("phase" in evt && evt.phase === "done")
                send({ ...evt, engine: "claude-opus-5.6" });
              else send(evt);
            },
            think
          );
        } catch (e) {
          if (failed.signal.aborted || (e instanceof Problem && e.code === "declined")) {
            send({ error: "declined" });
          } else if (!signal.aborted) {
            // Discard the partial round. Mixing models would corrupt attribution and comparisons.
            try {
              const fallback = await forward("/", standardContext(data), signal);
              if (!fallback.ok || !fallback.body) throw new Error();
              send({ restart: true, phase: "opening", engine: "gpt-oss" });
              const reader = fallback.body.getReader();
              while (!signal.aborted) {
                const next = await reader.read();
                if (next.done) break;
                controller.enqueue(next.value);
              }
            } catch {
              send({ error: "interrupted" });
            }
          } else send({ error: "interrupted" });
        } finally {
          if (!stop.signal.aborted) {
            stop.abort();
            controller.close();
          }
        }
      },
      cancel() {
        stop.abort();
      },
    });
    return new Response(stream, {
      headers: {
        "content-type": "application/x-ndjson; charset=utf-8",
        "cache-control": "private, no-store, no-transform",
        "x-content-type-options": "nosniff",
        "X-Council-Route": "enhanced",
      },
    });
  } catch (e) {
    return problem(e);
  }
}
