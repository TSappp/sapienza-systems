import { z } from "zod";
import { Problem } from "./http";
import type { Reading, Person } from "./types";
const headers = { "User-Agent": "SapienzaCouncil/1.0 (https://www.sapienzasystems.com/council)" };
export const title = z
  .string()
  .trim()
  .min(2)
  .max(85)
  .regex(/^[\p{L}\p{M} .’'(),-]+$/u);
export async function biography(name: string, signal: AbortSignal) {
  const res = await fetch(
    "https://en.wikipedia.org/api/rest_v1/page/summary/" +
      encodeURIComponent(name.replaceAll(" ", "_")),
    {
      headers,
      signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
      redirect: "follow",
      cache: "no-store",
    }
  );
  if (!res.ok) throw new Problem(404, "guest");
  const page = await res.json();
  if (
    page.namespace?.id !== 0 ||
    page.type !== "standard" ||
    !page.extract ||
    !title.safeParse(page.title).success
  )
    throw new Problem(404, "guest");
  return {
    name: String(page.title),
    link: "https://en.wikipedia.org/wiki/" + encodeURIComponent(page.title.replaceAll(" ", "_")),
    extract: String(page.extract).slice(0, 1500),
    description: String(page.description || "Historical guest").slice(0, 120),
  };
}
export const visitor = z.object({
  id: z.literal("guest"),
  name: title,
  lens: z.string().max(100),
  method: z.string().max(400),
  voice: z
    .string()
    .max(240)
    .default(
      "Apply the documented method directly and cautiously. Avoid claims about unrecorded positions."
    ),
  work: z.string().max(200),
  era: z.string().max(120),
  field: z.literal("Guest"),
  link: z.string().startsWith("https://en.wikipedia.org/wiki/").max(512),
});
export function loadMember(person: Person) {
  const { id, name, lens, method, work, voice } = person;
  return { id, name, lens, method, work, voice };
}
export const paper = z.object({
  title: z.string().max(300),
  doi: z
    .string()
    .regex(/^10\.\d{4,9}\/[^\s]+$/i)
    .max(200),
  year: z.string().max(4),
  abstract: z.string().max(1400),
});
export async function papers(query: string, signal: AbortSignal) {
  const out: Reading[] = [];
  const timeout = AbortSignal.any([signal, AbortSignal.timeout(9000)]);
  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("search", query);
  url.searchParams.set("filter", "has_abstract:true,has_doi:true,is_retracted:false");
  url.searchParams.set("select", "title,publication_year,doi,abstract_inverted_index");
  url.searchParams.set("per_page", "6");
  const res = await fetch(url, { headers, signal: timeout, cache: "no-store" }).catch(() => null);
  if (res?.ok) {
    for (const x of (await res.json()).results || []) {
      const words: string[] = [];
      for (const [word, indices] of Object.entries(x.abstract_inverted_index || {}) as [
        string,
        number[],
      ][]) {
        for (const i of indices) if (i >= 0 && i < 280) words[i] = word;
      }
      const p = paper.safeParse({
        title: x.title,
        year: String(x.publication_year),
        doi: x.doi?.replace(/^https?:\/\/doi.org\//, ""),
        abstract: words.join(" ").slice(0, 1400),
      });
      if (p.success && p.data.abstract) out.push(p.data);
    }
  }
  if (!out.length) {
    const cross = new URL("https://api.crossref.org/works");
    cross.searchParams.set("query.title", query);
    cross.searchParams.set("select", "title,published,abstract,DOI");
    cross.searchParams.set("filter", "has-abstract:true");
    cross.searchParams.set("rows", "6");
    const fallback = await fetch(cross, {
      headers,
      signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
      cache: "no-store",
    });
    if (!fallback.ok) throw new Problem(503, "library");
    for (const x of (await fallback.json()).message.items) {
      const p = paper.safeParse({
        title: x.title?.[0],
        doi: x.DOI,
        year: String(x.published?.["date-parts"]?.[0]?.[0]),
        abstract: String(x.abstract || "")
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 1400),
      });
      if (p.success && p.data.abstract) out.push(p.data);
    }
  }
  return out.slice(0, 5);
}
