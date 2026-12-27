import { env } from "cloudflare:workers";
import { connect } from "./cloud";
import { POST as panel } from "./panel";
import { POST as consult } from "./consult";
import { POST as guest } from "./guest";
connect(env.AI);
const handle = new Map([
  ["/panel", panel],
  ["/guest", guest],
  ["/", consult],
]);
const service = {
  async fetch(req) {
    const url = new URL(req.url);
    const action = handle.get(url.pathname);
    if (
      req.method !== "POST" ||
      !action ||
      req.headers.get("origin") !== url.origin ||
      Number(req.headers.get("content-length")) > 70000
    )
      return new Response(null, { status: 403 });
    if (
      !(await env.SESSIONS.limit({ key: req.headers.get("cf-connecting-ip") || "shared" })).success
    )
      return Response.json({ error: "busy" }, { status: 429 });
    return action(req);
  },
};
export default service;
