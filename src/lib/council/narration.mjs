// Bound each device utterance so a pause can resume at a short, natural phrase.
export function phrases(text) {
  const words = text.trim().split(/\s+/u);
  const parts = [];
  let part = "";
  for (const word of words) {
    if (part && (part.length + word.length >= 175 || /[.!?。！？][”’"]?$/u.test(part))) {
      parts.push(part);
      part = "";
    }
    part += (part ? " " : "") + word;
  }
  if (part) parts.push(part);
  return parts;
}
export function chapters(round, name) {
  const { result, review, proposal, views, edges } = round;
  const sections = [];
  function add(title, text, speaker = "") {
    if (text?.trim()) sections.push({ title, speaker, lines: phrases(text) });
  }
  const grade = review.kept ? review.before : review.after;
  if (!grade.fit || !grade.support) {
    add("Review", "No recommendation cleared review. " + review.reason + " " + proposal.uncertain);
  } else {
    const caution = Math.min(...Object.values(grade)) < 2 ? "This answer is provisional. " : "";
    add("Answer", caution + result.answer);
    add("Reasoning", result.why);
    add(
      "Test",
      [
        result.test,
        result.supports && "Supporting evidence. " + result.supports,
        result.reconsider && "Reason to reconsider. " + result.reconsider,
      ]
        .filter(Boolean)
        .join(" ")
    );
    add("Still disputed", proposal.dissent);
  }
  for (const v of views) add(name(v.id), v.answer + " " + v.why, v.id);
  for (const e of edges) {
    add(name(e.from) + " · Objection", e.challenge, e.from);
    add(name(e.to) + " · Reply", e.reply, e.to);
  }
  return sections;
}

// Some systems list sung effects and novelty voices right after the default reader.
// Keep them available for manual selection, outside the automatic cast.
export function automaticCast(voices) {
  const local = voices.filter((v) => v.localService);
  const english = local.filter((v) => /^en(?:[-_]|$)/i.test(v.lang));
  const natural = english.filter(
    (v) =>
      !/^(?:Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Fred|Good News|Grandma|Grandpa|Jester|Junior|Kathy|Organ|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox)\b/i.test(
        v.name
      )
  );
  const ranks = ["Samantha", "Daniel", "Karen", "Rishi", "Moira", "Tessa", "Reed"];
  function rank(v) {
    if (/enhanced|premium|natural/i.test(v.name)) return -2;
    if (v.default) return -1;
    const i = ranks.findIndex((n) => v.name.startsWith(n));
    return i < 0 ? ranks.length : i;
  }
  const ordered = natural.sort((a, b) => rank(a) - rank(b));
  return ordered.length ? ordered : english.length ? english : local;
}
