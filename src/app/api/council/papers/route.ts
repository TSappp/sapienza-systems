import { input, ok, problem } from "@/lib/council/http";
import { papers } from "@/lib/council/library";
import { z } from "zod";
export async function POST(req: Request) {
  try {
    const { query } = await input(
      req,
      z.object({ query: z.string().trim().min(3).max(150) }).strict()
    );
    return ok(await papers(query, req.signal));
  } catch (e) {
    return problem(e);
  }
}
