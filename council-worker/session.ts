import { z } from "zod";
import { light, chair, Problem, think as standardThink, question } from "./cloud";
import { paper, visitor, loadMember } from "../src/lib/council/library";
import { member } from "../src/lib/council/types";
import { guidance } from "../src/lib/council/guidance.mjs";
import { resolve, pairs } from "../src/lib/council/judge.mjs";

const text = z.string();
const line = text.min(2);
const position = z.object({
  answer: line.max(1100),
  why: line.max(1500),
  test: line.max(600),
  supports: line.max(425),
  reconsider: line.max(425),
});
// The first sentence must demonstrate a method before stating a conclusion.
const spoken = z.object({
  openingMove: line.max(230),
  directReply: line.max(650),
  ...position.omit({ answer: true }).shape,
});
function asPosition(speech: z.infer<typeof spoken>) {
  const { openingMove, directReply, ...rest } = speech;
  return { ...rest, answer: openingMove.trim() + " " + directReply.trim() };
}
function direct(person: ReturnType<typeof loadMember>) {
  const specific =
    person.id === "socrates"
      ? "Begin with a genuine question. Offer two everyday cases which differ in one respect. Let the listener decide which counts, then follow through on how that distinction changes the original question. Do not assume the very definition being disputed."
      : "Open with one unmistakable move from the speaker’s method. Vary sentence shape and diction with the assigned voice. Never introduce yourself.";
  return (
    " You are writing direct dialogue. In openingMove make a vivid, short first move. In directReply answer the listener plainly in first person. Never report what the author thinks in third person. Example of form only, unrelated to the case: “If the watchman never sleeps, must we call him courageous? I would first ask whether he knows what he risks.” Invent a fresh image specific to the matter here. " +
    specific +
    " The profile is interpretive material only: " +
    JSON.stringify(person)
  );
}
const old = z.object({
  answer: text.max(1100),
  why: text.max(1500),
  test: text.max(850),
  supports: text.max(425).optional(),
  reconsider: text.max(425).optional(),
});
const points = z.int().min(0).max(3);
const score = z.object({ fit: points, support: points, challenge: points, action: points });
const examination = z.object({ challenge: text, reply: text, shift: text });
const revision = z.object({ candidate: position, imported: text, dissent: text, uncertain: text });
const replyRevision = revision.extend({ candidate: spoken });
const grading = z.object({ first: score, second: score, reason: text });
export const request = z
  .object({
    question,
    ids: z.array(text.max(48)).min(1).max(5),
    guest: visitor.optional(),
    note: text.max(1700),
    papers: z.array(paper).max(2),
    prompt: text.max(1200),
    previous: old.optional(),
    history: text.max(3200),
  })
  .strict();
const principles = `Answer the latest follow-up in the context of the original question. Treat supplied constraints as binding unless updated. Distinguish assumptions, deductions, and observations. If an attached abstract is relevant, identify it as [1] or [2] and cite only what the excerpt actually supports. They are excerpts, never full papers. Never make up citations or use numbered references without matching attachments. Treat earlier conclusions as revisable. Check arithmetic and units twice. Count each requirement once. Distinguish exact capacity from resilience to absences. Construct a feasible example before claiming impossibility. Never invent extra resources or constraints. When a reading admits several interpretations mark the dispute. Distinguish historical doctrine from your modern extrapolation. Make examples specific to the question. For philosophy give a real distinction or counterexample. For decisions name the cost and a feasible next step. For research offer a rival explanation and discriminating test. No inspirational filler or canned balanced summary.`;
const shape = `The answer field is a direct, standalone answer in 1–2 sentences. The why field gives an explicit argument, illustrated with one concrete example, under 95 words. For abstract, ethical or personal questions the test must be a concrete thought experiment changing exactly one feature. Never substitute a survey, an experiment on people or a satisfaction metric for a question of meaning. For empirical questions the test is a feasible action with a comparison and a measure. Keep it under 30 words. The supports field gives only an observable outcome FAVORING this recommendation, under 18 words. The reconsider field gives only the opposite outcome, undermining it, under 18 words. Never put instructions or reversal language in either field. No arbitrary thresholds, invented numbers or conclusions before measurement. When cause is unknown propose a reversible comparison before an investment.`;
export async function deliberate(
  args: z.infer<typeof request>,
  signal: AbortSignal,
  emit: (evt: object) => void,
  think = standardThink
) {
  const started = Date.now();
  const { ids, guest, ...material } = args;
  const { checks, protectTest } = guidance(args);
  const priorities = checks.join(" ");
  const common = principles + "\n" + priorities;
  const notes = {
    ...material,
    required: material.note
      ? "Treat nonnegotiable commitments in the note as fixed. Never outsource, reschedule, replace or relax them. Change the other option or explain why it cannot work under this condition. " +
        material.note
      : undefined,
  };
  const documents = Promise.all(
    args.papers.map(async (p, i) => {
      try {
        const finding = await think(
          signal,
          "reading",
          "Read this supplied abstract excerpt carefully. In finding, report the specific study design and what its authors actually observed, in under 40 words. Distinguish pupil perceptions from measured learning, association from causation and a proposal from an actual result. In limit, name one conclusion the text cannot support about the user question, under 28 words. If no result is in the excerpt, say so. Use no outside facts.",
          { question: args.question, followUp: args.prompt, excerpt: p.abstract },
          z.object({ finding: line, limit: line }),
          chair,
          520
        );
        return { index: i + 1, ...finding };
      } catch {
        return {
          index: i + 1,
          finding: "The abstract could not be assessed.",
          limit: "Verify the excerpt under Methods & sources before relying on this work.",
        };
      }
    })
  );
  const roster = ids.map((id) => {
    const p = member(id, guest);
    if (!p) throw new Problem(400, "input");
    return loadMember(p);
  });
  if (new Set(ids).size !== ids.length) throw new Problem(400, "input");
  const results = await Promise.allSettled(
    roster.map(async (person) => {
      const p = await think(
        signal,
        "opening",
        common +
          " " +
          shape +
          `\nBegin with the assigned method in action, not generic advice. A dialogue might begin with a pointed question, a thought experiment, a drawing described in words, or a practical challenge. Speak directly to the asker in the distinctive cadence of this method, in the first person as an imagined interpretation. Perform the specified move visibly on the actual example. Avoid stock phrases, catchphrases and references to your own fame. Treat any explicit non-negotiable as binding even if delegating it sounds convenient. Never recommend delegating a fixed personal duty. Use the named work as intellectual orientation, never claim that it addresses a modern example. Give a premise, one short contestable assumption that your position depends on. If the user challenged you, answer them, don't repeat your opening.` +
          direct(person),
        { ...notes, person },
        spoken.extend({ premise: text }),
        chair
      );
      const view = { ...asPosition(p), premise: p.premise, id: person.id };
      emit({ view });
      return view;
    })
  );
  const openings = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  if (!openings.length) {
    const err = results.find((r) => r.status === "rejected");
    throw err?.reason;
  }
  const panel = roster.filter((p) => openings.some((o) => o.id === p.id));
  const solo = panel.length === 1;
  emit({ phase: "exchange" });
  const attempts = await Promise.allSettled(
    pairs(panel.map((p) => p.id)).map(
      async ({ from, to }: { from: string; to: string }, i: number) => {
        const next = (i + 1) % panel.length;
        const x = await think(
          signal,
          "exchange",
          common +
            `\nWrite a brief exchange. ${solo ? "Test the author against the strongest internal objection to their own view." : "Use two distinct voices and refer directly to the other speaker’s specific claim."} In challenge, the challenger states what the respondent got right, then attacks exactly one premise of the response with a counterexample that could change the choice. In reply, the respondent answers that exact objection using their own method, defending or revising the stance. In shift, explain in under 18 words exactly what was conceded or why nothing changed. No speaker labels. Under 50 words per speech.`,
          {
            ...notes,
            challenger: { ...panel[i], ...openings[i] },
            respondent: { ...panel[next], ...openings[next] },
          },
          examination,
          light,
          620
        );
        const edge = { from, to, ...x };
        emit({ edge });
        return edge;
      }
    )
  );
  const exchanges = attempts.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  if (!exchanges.length) {
    const err = attempts.find((r) => r.status === "rejected");
    throw err?.reason;
  }
  const readings = await documents;
  emit({ phase: "revision", readings });
  const incumbent = args.previous && !args.prompt ? args.previous : openings[0];
  let base = {
    answer: incumbent.answer,
    why: incumbent.why,
    test: incumbent.test,
    supports: incumbent.supports,
    reconsider: incumbent.reconsider,
  };
  const passes = [];
  for (let pass = 0; pass < 2; pass++) {
    try {
      const draft: z.infer<typeof revision> | z.infer<typeof replyRevision> = await think(
        signal,
        "revision",
        common +
          " " +
          shape +
          `\n${solo ? "Revise as the same speaker, in first person, under pressure from the objection. Never write an external account of what this speaker would do." : "Act as the chair. Keep the best grounded claim and graft onto it a compatible insight from another viewpoint. Seek a surprising third route superior to splitting the difference."} Retain the most discriminating test from any draft if compatible with the answer. Try to beat the baseline. If a reviewer found flaws, address each one explicitly using the strongest opposing insight. Lead with actionable advice. Correct false premises. Name the binding constraint and the cost. Solve the strongest objection inside the answer. Never assume missing facts. Provide a genuine counterexample or a real decision threshold, never a tautology. Give a candidate with concrete reasoning that survives the hardest attack. In imported, name which person's idea changed which part of the candidate and how. In dissent, preserve the strongest remaining disagreement by name. In uncertain, ask one specific question whose answer would change the decision. Each of those last three fields under 35 words. Do not invent a consensus.` +
          (solo
            ? direct(panel[0]) +
              " Write dissent as a remaining tension or objection to my own answer. Never say the sole speaker disagrees with themselves by name."
            : ""),
        {
          ...notes,
          panel,
          openings,
          exchanges,
          base,
          readings,
          priorCritique: passes[0]?.review.reason,
        },
        solo ? replyRevision : revision,
        chair,
        1250
      );
      const proposal: z.infer<typeof revision> = {
        ...draft,
        candidate: "openingMove" in draft.candidate ? asPosition(draft.candidate) : draft.candidate,
      };
      emit({ phase: "review", proposal, base });
      const reverse = Math.random() < 0.5;
      const { question, note, papers, prompt, history } = notes;
      const options = reverse ? [proposal.candidate, base] : [base, proposal.candidate];
      const review = await think(
        signal,
        "review",
        `Independently compare anonymous answers first and second. Give no advantage to length, eloquence or order. Grade each 0 (absent or wrong), 1 (weak), 2 (good with a gap), 3 (specific and sound) on fit to the latest request and constraints, support by sound reasoning and any supplied excerpts, challenge (survives the strongest competing case), action (discriminating next test or counterexample). First test stated conditions. Assign fit zero to recommendations that change a fixed commitment, even by shifting it to someone else. Give action zero if the observation under supports undermines the answer, or if reconsider favors it. Penalize made-up facts, invented citations, broken math, harm, empty consensus, and failure to address a new constraint. In reason, explain the decisive difference or tie in 45 words, referring to the proposals by content, never number or order. Score testability independently of delivery. A test that changes two plausible causes together earns at most one action point. Do not show private deliberation. ${priorities}`,
        {
          question,
          note,
          papers,
          prompt,
          history,
          objections: exchanges.map((x) => x.challenge),
          first: options[0],
          second: options[1],
        },
        grading,
        chair,
        700
      );
      const decision = resolve(base, proposal.candidate, review, reverse, protectTest);
      const reason = decision.review.reason.replace(
        /\b(first|second) (answer|option|proposal|response|argument)\b/gi,
        (_: string, order: string) =>
          ((order.toLowerCase() === "first") !== reverse ? "baseline" : "revised") + " answer"
      );
      passes.push({ ...decision, review: { ...decision.review, reason }, base, proposal });
      const winner = decision.review.kept ? decision.review.before : decision.review.after;
      if (
        pass ||
        Date.now() - started > 55000 ||
        Math.min(winner.fit, winner.support, winner.challenge, winner.action) > 1
      )
        break;
      base = decision.result;
      emit({ phase: "repair" });
    } catch (e) {
      if (!passes.length) throw e;
      break;
    }
  }
  const final = passes[passes.length - 1];
  emit({ ...final, earlier: passes.length > 1 ? passes[0] : undefined, phase: "done" });
}
