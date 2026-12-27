import people from "./people.json";
export type Person = (typeof people)[number];
export type Reading = { title: string; doi: string; year: string; abstract: string };
export type Position = {
  answer: string;
  why: string;
  test: string;
  supports?: string;
  reconsider?: string;
};
export type Opening = Position & { id: string; premise: string };
export type Exchange = {
  from: string;
  to: string;
  challenge: string;
  reply: string;
  shift: string;
};
export type Revision = {
  candidate: Position;
  dissent: string;
  imported: string;
  uncertain: string;
};
export type Score = { fit: number; support: number; challenge: number; action: number };
export type Review = { first: Score; second: Score; reason: string; block: boolean };
export type Judgement = { before: Score; after: Score; kept: boolean; reason: string };
export type Case = {
  mode?: "standard" | "enhanced";
  question: string;
  ids: string[];
  note: string;
  guest?: Person;
  papers: Reading[];
  framing?: string;
  clarification?: string;
};
export type Round = {
  engine?: "gpt-oss" | "claude-opus-5.6";
  prompt: string;
  ids: string[];
  readings?: { index: number; finding: string; limit: string }[];
  views: Opening[];
  edges: Exchange[];
  proposal?: Revision;
  base?: Position;
  review?: Judgement;
  earlier?: { review: Judgement; result: Position };
  result?: Position;
};
export type Entry = { subject: Case; rounds: Round[] };
export const member = (id: string, guest?: Person) =>
  people.find((x) => x.id === id) || (guest?.id === id ? guest : undefined);
export const sorted = (s: Score) => s.fit + s.support + s.challenge + s.action;
