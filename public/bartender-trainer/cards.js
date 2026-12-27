// Turns menus into a catalogue, and the catalogue into flashcards on the FSRS schedule
// (the same memory model Anki uses). No screen code here, so it can be tested on its own.
(function (root) {
const E = root.BT || require('./seasons.js'), F = root.FSRS || require('./fsrs.js'), DAY = 864e5;
const spec = d => JSON.stringify([d.glass, d.ice, d.method, d.garnish, d.lines.map(l => [l.name, l.unit, l.amount, l.max || 0])]);

// How a drink is sorted in the library: its base spirit, and whether it is stirred, shaken, or tall and fizzy.
const styleOf = d => { const f = E.familyOf(d); return SETS.tall.includes(f) ? 'tall' : /stir/i.test(d.method) ? 'stirred' : /shake/i.test(d.method) ? 'shaken' : SETS.stirred.includes(f) ? 'stirred' : 'shaken'; };
const facets = f => { const d = f.raw || f; return { family: E.familyOf(d), spirits: E.spiritsOf(d), style: styleOf(d), tastes: E.tastesOf(d), seasons: E.seasonsOf(d) }; };

// menus: [{id, name, year, classic, book, house, drinks}]. Where a recipe came from is never a list of its own: the lists are the
// spirits and the seasons. If you add your own list and make it current, it decides which of its drinks count as new.
function catalogue(menus, currentId, mine = {}) {
  const cur = menus.find(m => m.id === currentId), out = new Map(), rest = menus.filter(m => m !== cur), newest = (a, b) => b.year - a.year;
  // A recipe with no amounts never stands in for a measured one, and published recipes come after the ones you work with.
  const others = rest.filter(m => !m.classic && !m.book && !m.printed).sort(newest), printed = rest.filter(m => !m.classic && m.printed).sort(newest);
  const put = (d, m, status) => { let x = out.get(d.id); if (!x) out.set(d.id, x = { key: d.id, d, menu: m.id, menus: [], vers: [], menuName: m.name, status, ...facets(d) }); x.menus.push(m.id); if (m.newest) x.newest = true;
    const k = spec(d.raw || d); if (!x.vers.some(v => v.k === k)) x.vers.push({ k, menu: m.id, d }); return x; };
  if (cur) for (const d of cur.drinks) {
    const past = others.map(m => ({ m, d: m.drinks.find(x => x.id === d.id) })).find(x => x.d), x = put(d, cur, past ? 'same' : 'new');
    if (past) { const c = E.changes(past.d.raw || past.d, d.raw || d); if (c.length) { x.status = 'changed'; x.changes = c; x.wasOn = past.m.house ? 'an earlier recipe' : past.m.name; x.was = past.d; } }
  }
  for (const [ms, status] of [[others, 0], [rest.filter(m => m.classic), 'classic'], [printed, 0], [rest.filter(m => m.book), 'book']]) for (const m of ms) for (const d of m.drinks) put(d, m, status || (m.house ? 'old' : 'own'));
  // A name can be made with rye on one recipe and bourbon on another. It belongs in both lists, each with its own recipe.
  for (const x of out.values()) { const all = new Set(x.spirits); for (const v of x.vers.slice(1)) if (x.status !== 'book') for (const s of E.spiritsOf(v.d.raw || v.d)) all.add(s); x.first = x.spirits; x.spirits = SPIRITS.filter(k => all.has(k)); if (mine[x.key]) x.status = mine[x.key]; }
  return [...out.values()];
}

const DECKS = [['new', 'New on your list'], ['changed', 'Changed recipe'], ['same', 'Carried over'], ['own', 'Your other lists'], ['newest', 'Newest house drinks'], ['old', 'House drinks'], ['classic', 'Classics'], ['book', 'More drinks']];
const SPIRITS = E.SPIRITS.map(s => s[0]), SEASONS = E.SEASONS.map(s => s[0]), STYLES = [['stirred', 'Stirred'], ['shaken', 'Shaken'], ['tall', 'Tall and fizzy']];
const SETS = { stirred: ['old', 'manhattan', 'negroni'], shaken: ['sour', 'daisy', 'other'], tall: ['tall', 'spritz', 'highball', 'savory'] };
// picks says where the drinks come from. by narrows that to some spirits, some seasons, or to stirred, shaken or tall.
const inDecks = (x, picks, by = []) => { const only = (all, has) => { const l = by.filter(k => all.includes(k)); return !l.length || l.some(has); }; return from(x, picks) && only(SPIRITS, k => x.spirits.includes(k)) && only(SEASONS, k => x.seasons.includes(k)) && only(STYLES.map(s => s[0]), k => x.style === k); };
const from = (x, picks) => picks.includes('all') || picks.includes(x.status) || (picks.includes('zero') && E.noAlcohol(x.d)) || (picks.includes('newest') && !!x.newest);

const KINDS = { spec: ['Full recipe', 'See the name, recall every ingredient and amount'], serve: ['Glass, ice, method, garnish', 'See the name, recall how it is served'], amounts: ['Amounts only', 'See the ingredients, recall each pour'], name: ['Name the drink', 'See the ingredients, recall the name'], change: ['What changed', 'For drinks whose spec is different from an earlier recipe'] };
const cardsOf = (x, kinds) => ['spec', 'serve', 'amounts', 'name', 'change'].filter(k => kinds.includes(k) && (k !== 'change' || x.changes) && (k !== 'serve' || x.d.glass || x.d.garnish) && (k !== 'amounts' || x.d.lines.some(l => l.amount != null))).map(k => ({ id: x.key + '|' + k, kind: k, x }));

const pack = c => ({ due: +c.due, s: +c.stability.toFixed(4), d: +c.difficulty.toFixed(4), n: c.reps, x: c.lapses, st: c.state, ls: c.learning_steps, sd: c.scheduled_days, at: c.last_review ? +c.last_review : 0 });
const unpack = c => c && c.n ? { due: new Date(c.due), stability: c.s, difficulty: c.d, elapsed_days: 0, scheduled_days: c.sd, learning_steps: c.ls || 0, reps: c.n, lapses: c.x, state: c.st, last_review: new Date(c.at) } : F.createEmptyCard(new Date());
const maker = {}; const sched = r => maker[r] || (maker[r] = F.fsrs(F.generatorParameters({ request_retention: r, enable_fuzz: true, maximum_interval: 365 })));
const review = (c, grade, now, keep = .9) => ({ ...pack(sched(keep).next(unpack(c), new Date(now), grade).card), ...(c && c.off ? { off: 1 } : {}) });
const preview = (c, now, keep = .9) => { const p = sched(keep).repeat(unpack(c), new Date(now)); return [1, 2, 3, 4].map(g => +p[g].card.due - now); };
const gap = ms => ms < 36e5 ? Math.max(1, Math.round(ms / 6e4)) + ' min' : ms < DAY * .95 ? Math.round(ms / 36e5) + ' hr' : ms < DAY * 30 ? Math.round(ms / DAY) + (Math.round(ms / DAY) === 1 ? ' day' : ' days') : ms < DAY * 365 ? (ms / DAY / 30.4).toFixed(1).replace('.0', '') + ' mo' : '1 yr';
const recall = (c, now) => c && c.n ? sched(.9).get_retrievability(unpack(c), new Date(now), false) : 0;
const dayOf = t => { const d = new Date(t - 4 * 36e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }; // a bartender's day ends at 4 am
const dayEnd = t => { const d = new Date(t - 4 * 36e5); d.setHours(28, 0, 0, 0); return +d; };

// What there is to study: { learning, due, fresh, later }
function queue(cards, mem, now, { fresh = 20, max = 200, doneNew = 0, doneRev = 0 } = {}) {
  const end = dayEnd(now), q = { learning: [], due: [], fresh: [], later: [] };
  for (const c of cards) {
    const m = mem[c.id]; if (m && (m.off || (m.bury && m.bury > now))) continue;
    if (!m || !m.n) q.fresh.push(c); else if (m.st === 1 || m.st === 3) q.learning.push(c); else if (m.due < end) q.due.push(c); else q.later.push(c);
  }
  q.learning.sort((a, b) => mem[a.id].due - mem[b.id].due); q.due.sort((a, b) => recall(mem[a.id], now) - recall(mem[b.id], now)); q.later.sort((a, b) => mem[a.id].due - mem[b.id].due);
  q.due = q.due.slice(0, Math.max(0, max - doneRev)); q.fresh = q.fresh.slice(0, Math.max(0, fresh - doneNew));
  return q;
}
// Next card: anything mid-learning first, then reviews with a new card every fourth. Two cards of one drink never touch if it can be helped.
function next(q, mem, now, last, count) {
  const other = l => l.find(c => !last || c.x.key !== last) || l[0], ready = q.learning.filter(c => mem[c.id].due <= now);
  if (ready.length) return other(ready);
  if (q.fresh.length && (!q.due.length || count % 4 === 3)) return other(q.fresh);
  if (q.due.length) return other(q.due);
  if (q.fresh.length) return other(q.fresh);
  return q.learning.length ? other(q.learning) : null; // the rest is due within minutes, so do it now
}

// A drink made in service is a review too. Once a day is enough credit for getting it right.
function fromService(x, g, mem, now, keep) {
  const out = {}, ok = kinds => g.rows.filter(r => kinds.includes(r.kind)).every(r => r.state === 'right') && !g.extra.some(e => kinds.includes(e.kind));
  for (const [k, kinds] of [['spec', ['pour']], ['serve', ['glass', 'ice', 'method', 'garnish']]]) {
    const id = x.key + '|' + k, m = mem[id], good = ok(kinds); if (m && m.off) continue;
    if (m && m.at && dayOf(m.at) === dayOf(now) && (good || m.st === 3)) continue;
    out[id] = review(m, !good ? 1 : g.first === false && g.perfect ? 2 : 3, now, keep);
  }
  return out;
}
const strength = (x, mem, now) => { const a = recall(mem[x.key + '|spec'], now), b = recall(mem[x.key + '|serve'], now); return (a * 2 + b) / 3; };
const met = (x, mem) => !!((mem[x.key + '|spec'] || {}).n || (mem[x.key + '|serve'] || {}).n);

// Pick the drinks for a ticket: shaky ones come up more, no repeats, nothing from the last ticket if there is a choice.
function ticket(pool, n, mem, now, recent = [], rnd = Math.random) {
  let left = pool.slice(); const out = [];
  while (out.length < n && left.length) {
    const w = left.map(x => (recent.includes(x.key) ? .05 : 1) * (1.25 - strength(x, mem, now)) * (out.some(o => o.family === x.family) ? .8 : 1)); let r = rnd() * w.reduce((a, b) => a + b, 0), i = 0;
    while (i < w.length - 1 && (r -= w[i]) > 0) i++; out.push(left.splice(i, 1)[0]);
  }
  return out;
}
const api = { DECKS, STYLES, facets, KINDS, DAY, catalogue, inDecks, cardsOf, review, preview, gap, recall, dayOf, dayEnd, queue, next, fromService, strength, met, ticket, spec };
if (typeof module !== 'undefined') module.exports = api; else root.CARDS = api;
})(typeof window !== 'undefined' ? window : globalThis);
