import { gunzipSync } from "node:zlib";
import packed from "./drinks.json";

// GET ?d=paloma gives the one drink a shared link points to, without the password. drinks.json holds the app's
// own finished cards, made from public/surprise-me, so house drinks have no amounts here either.
type Card = [name: string, tint: string, html: string];
let drinks: Record<string, Card> | undefined;

export function GET(request: Request) {
  drinks ??= JSON.parse(gunzipSync(Buffer.from(packed.gz, "base64")).toString("utf8")) as Record<string, Card>;
  const slug = new URL(request.url).searchParams.get("d") ?? "";
  if (!Object.hasOwn(drinks, slug)) return Response.json({ error: "no such drink" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  const [name, tint, html] = drinks[slug];
  return Response.json({ name, tint, html }, { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" } });
}
