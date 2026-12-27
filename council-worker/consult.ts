import { Problem, input, problem } from "./cloud";
import { request, deliberate } from "./session";

export async function POST(req: Request) {
  try {
    const data = await input(req, request, 6);
    const stop = new AbortController();
    const signal = AbortSignal.any([req.signal, stop.signal, AbortSignal.timeout(110000)]);
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        function send(value: object) {
          if (!stop.signal.aborted)
            controller.enqueue(encoder.encode(JSON.stringify(value) + "\n"));
        }
        try {
          await deliberate(data, signal, send);
        } catch (e) {
          send({ error: e instanceof Problem ? e.code : "interrupted" });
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
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "private, no-store, no-transform",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e) {
    return problem(e);
  }
}
