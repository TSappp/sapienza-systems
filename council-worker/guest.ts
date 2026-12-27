import { input, think, ok, problem, Problem } from "./cloud";
import { biography, title, visitor } from "../src/lib/council/library";
import { z } from "zod";
export async function POST(req: Request) {
  try {
    const { name } = await input(req, z.object({ name: title }).strict());
    const bio = await biography(name, req.signal);
    const profile = await think(
      req.signal,
      "guest",
      `Decide whether this reference describes one real, widely documented thinker (philosopher, scientist, writer, engineer, scholar or mathematician) with a distinctive intellectual contribution. Reject fictional figures, non-people, unclear or weak matches. Derive an interpretive method as an imperative that applies this person’s distinctive intellectual move to NEW practical problems in under 38 words. Do not tell the user to study their work, a lens under five words, and a reference work OR contribution explicitly present in this extract (if no title, summarize what is documented). Never invent titles. These profile fields must be in English.`,
      bio,
      z.object({ valid: z.boolean(), lens: z.string(), method: z.string(), work: z.string() })
    );
    if (!profile.valid) throw new Problem(404, "guest");
    const { name: canonical, link, description } = bio;
    return ok(
      visitor.parse({
        id: "guest",
        field: "Guest",
        name: canonical,
        link,
        era: description,
        method: profile.method,
        work: profile.work,
        lens: profile.lens,
      })
    );
  } catch (e) {
    return problem(e);
  }
}
