import { z } from "zod";
import people from "@/lib/council/people.json";
import {
  input,
  think,
  ok,
  problem,
  question,
  Problem,
} from "@/lib/council/cloud";

const ids = z.enum(people.map((p) => p.id));
const schema = z.object({
  framing: z.string(),
  philosopher: ids,
  practitioner: ids,
  challenger: ids,
  clarification: z.string(),
});
export async function POST(req: Request) {
  try {
    const data = await input(req, z.object({ question }).strict());
    const selection = await think(
      req.signal,
      "panel",
      `Reframe the actual decision in one crisp sentence naming its tension without giving away the answer. Choose three DISTINCT IDs from this list. First a philosopher for a hidden premise, then a domain expert who can make the idea concrete (engineering for design, mathematics for quantitative topics), then the strongest credible dissenter with a different method. For abstract philosophy use three pertinent thinkers. Honor explicitly requested names when listed. Give one answer-changing question as clarification, under 24 words.\n` +
        people.map((p) => [p.id, p.name, p.field, p.lens].join(" ")).join("\n"),
      data,
      schema,
    );
    const ids = [
      ...new Set([
        selection.philosopher,
        selection.practitioner,
        selection.challenger,
      ]),
    ];
    if (!selection.framing.trim() || ids.length < 2)
      throw new Problem(502, "incomplete");
    return ok({
      ids,
      framing: selection.framing,
      clarification: selection.clarification,
    });
  } catch (e) {
    return problem(e);
  }
}
