// The flowchart: which drinks fit the answers so far, what to ask next, and what order to show them in.
(function (root) {
const E = root.BT || require('./engine.js'), F = root.FLAVOR || require('./flavor.js');
const SPIRITS = [['vodka', 'Vodka'], ['gin', 'Gin'], ['rum', 'Rum'], ['tequila', 'Tequila'], ['mezcal', 'Mezcal'], ['whiskey', 'Whiskey'], ['scotch', 'Scotch'], ['cognac', 'Cognac or brandy'], ['other', 'Wine or liqueur'], ['zero', 'No alcohol']];
const SHAPES = [['shaken', 'Short and shaken', 'Bright, served up or on the rocks'], ['tall', 'Tall or bubbly', 'Long, light, fizzy'], ['stirred', 'Strong and stirred', 'Spirit first, slow sipping'], ['creamy', 'Rich', 'Coffee, cream or egg']];
const EMPTY = () => ({ spirits: [], sweet: '', sour: '', shapes: [], groups: [], notes: [], avoid: [] });

// One entry per drink name. A version with amounts beats one without, then the newest wins.
function catalogue(menus, only = '') {
  const by = new Map();
  for (const m of menus) if (!only || m.id === only) for (const d of m.drinks) {
    const k = E.strip(d.name), o = by.get(k), me = { d, k, year: m.classic ? 0 : m.year, list: m.name, measured: E.measured(d) };
    const wins = !o || (me.measured !== o.measured ? me.measured : me.year > o.year), lists = [...(o ? o.lists : []), m.name];
    by.set(k, { ...(wins ? me : o), lists });
  }
  return [...by.values()].map(x => { const s = F.score(x.d), sp = s.spirits || E.spiritsOf(x.d); return { ...x, x: s, spirits: [...new Set(sp.map(z => z === 'brandy' ? 'cognac' : z))] }; });
}
const inGroup = (c, g) => c.x.notes.some(n => F.NOTES.find(q => q[0] === n)[2] === g) || (g === 'bitter' && c.x.bitter >= 3.5);
// Each answer is one rule. Several picks inside one question mean "any of these".
const RULES = {
  spirits: (c, a) => a.spirits.length ? c.spirits.some(s => a.spirits.includes(s)) : !c.spirits.includes('zero'),
  sweet: (c, a) => !a.sweet || c.x.isSweet === (a.sweet === 'yes'),
  sour: (c, a) => !a.sour || c.x.isSour === (a.sour === 'yes'),
  shapes: (c, a) => !a.shapes.length || a.shapes.includes(c.x.shape),
  flavor: (c, a) => { if (!a.groups.length && !a.notes.length) return true; const bare = a.groups.filter(g => !a.notes.some(n => F.NOTES.find(q => q[0] === n)[2] === g)); return bare.some(g => inGroup(c, g)) || a.notes.some(n => c.x.notes.includes(n)); },
  avoid: (c, a) => !a.avoid.some(k => F.has(c.d, c.x, k)),
};
const misses = (c, a) => Object.keys(RULES).filter(k => !RULES[k](c, a));
const fits = (cs, a) => cs.filter(c => !misses(c, a).length);
// One taste answer off, never the wrong spirit and never something they asked to leave out.
const near = (cs, a) => cs.filter(c => { const m = misses(c, a); return m.length === 1 && !['spirits', 'avoid'].includes(m[0]); });

const AXES = {
  balance: { name: 'Sour to sweet', from: 'Sourest', to: 'Sweetest', v: c => c.x.sweet - c.x.sour, bands: [[-5, 'Sharp and sour'], [-2, 'Sour, a little sweet'], [2, 'Sweet and sour together'], [5.5, 'Lightly sweet'], [99, 'Sweet']] },
  strong: { name: 'Light to strong', from: 'Lightest', to: 'Strongest', v: c => c.x.strong, bands: [[3.5, 'Light'], [6, 'Medium'], [8, 'Strong'], [99, 'Very strong']] },
  bitter: { name: 'Least to most bitter', from: 'Not bitter', to: 'Most bitter', v: c => c.x.bitter, bands: [[1, 'Not bitter'], [4, 'A bitter edge'], [6, 'Bitter'], [99, 'Very bitter']] },
  rich: { name: 'Crisp to rich', from: 'Crispest', to: 'Richest', v: c => c.x.rich, bands: [[1.5, 'Crisp'], [4, 'Medium'], [99, 'Rich']] },
};
const axisFor = a => a.sweet === 'no' && a.sour === 'no' ? 'strong' : 'balance';
const bandOf = (axis, c) => AXES[axis].bands.find(b => AXES[axis].v(c) < b[0])[1];
const order = (cs, axis) => cs.slice().sort((p, q) => AXES[axis].v(p) - AXES[axis].v(q) || p.d.name.localeCompare(q.d.name));

// ---- questions ----
const set = (a, o) => ({ ...a, ...o });
const opt = (id, name, put, sub = '') => ({ id, name, put, sub });
const Q = {
  spirit: () => ({ id: 'spirit', ask: 'What do they drink?', guest: 'What do you like to drink?', field: 'spirits', opts: SPIRITS.map(([k, n]) => opt(k, n, a => set(a, { spirits: [k] }))), any: 'Anything' }),
  sweet: () => ({ id: 'sweet', guest: 'Sweet, or not sweet?', opts: [opt('yes', 'Sweet', a => set(a, { sweet: 'yes' })), opt('no', 'Not sweet', a => set(a, { sweet: 'no' }))], any: 'Either' }),
  sour: () => ({ id: 'sour', guest: 'Sour, or not sour?', opts: [opt('yes', 'Sour', a => set(a, { sour: 'yes' }), 'Lemon and lime up front'), opt('no', 'Not sour', a => set(a, { sour: 'no' }))], any: 'Either' }),
  shape: () => ({ id: 'shape', ask: 'How should it drink?', guest: 'How should it drink?', field: 'shapes', opts: SHAPES.map(([k, n, s]) => opt(k, n, a => set(a, { shapes: [k] }), s)), any: 'Any of them' }),
  group: () => ({ id: 'group', ask: 'Which direction?', guest: 'Which way should it go?', field: 'groups', opts: F.GROUPS.map(([k, n]) => opt(k, n, a => set(a, { groups: [k], notes: [] }))), any: 'Any direction' }),
  note: a => ({ id: 'note', ask: 'Get specific', guest: 'More of which?', field: 'notes', opts: F.NOTES.filter(n => !a.groups.length || a.groups.includes(n[2])).map(n => opt(n[0], n[1], b => set(b, { notes: [n[0]] }))), any: 'Any of them' }),
  avoid: () => ({ id: 'avoid', ask: 'Anything to leave out?', guest: 'Anything to leave out?', field: 'avoid', multi: true, opts: F.AVOID.map(([k, n]) => opt(k, n, a => set(a, { avoid: [k] }))), any: 'Nothing' }),
};
const FLOW = { quick: ['spirit', 'sweet', 'sour', 'group'], deep: ['spirit', 'sweet', 'sour', 'shape', 'group', 'note', 'avoid'] };
const count = (cs, a) => fits(cs, a).length;
// The guest's next question: skips any that would not change what they get, and drops answers that lead nowhere.
function nextQ(cs, a, mode, from) {
  const now = count(cs, a);
  for (let i = from; i < FLOW[mode].length; i++) {
    if (i && now <= 1) return null;
    const q = Q[FLOW[mode][i]](a); q.at = i; q.opts = q.opts.map(o => ({ ...o, n: count(cs, o.put(a)) })).filter(o => o.n && (q.id !== 'avoid' || o.n < now));
    const useful = q.opts.filter(o => o.n < now).length; if (q.opts.length > 1 && useful || q.id === 'spirit' || q.id === 'avoid' && q.opts.length) return q;
  }
  return null;
}
// What this library puts with a spirit more than it does with the others. Read from the recipes, so it changes when the lists do.
function pairings(cs, spirits, n = 4) {
  const mine = cs.filter(c => c.spirits.some(s => spirits.includes(s))); if (mine.length < 4) return [];
  const rate = (list, k) => list.filter(c => c.x.notes.includes(k)).length / list.length;
  return F.NOTES.filter(q => !(q[0] === 'smoke' && spirits.some(s => s === 'mezcal'))).map(q => ({ key: q[0], name: q[1], n: mine.filter(c => c.x.notes.includes(q[0])).length, lift: rate(mine, q[0]) / Math.max(.02, rate(cs, q[0])) })).filter(q => q.n >= 2 && q.lift > 1.15).sort((p, q) => q.lift * Math.sqrt(q.n) - p.lift * Math.sqrt(p.n)).slice(0, n);
}
function cousins(cs, c, n = 3) {
  const KS = ['sweet', 'sour', 'bitter', 'strong', 'rich'], dist = o => KS.reduce((s, k) => s + (c.x[k] - o.x[k]) ** 2, 0) ** .5 - 2 * o.x.notes.filter(t => c.x.notes.includes(t)).length - (o.spirits.some(s => c.spirits.includes(s)) ? 1.5 : 0) + (o.x.shape === c.x.shape ? 0 : 2);
  return cs.filter(o => o.k !== c.k && o.spirits.includes('zero') === c.spirits.includes('zero')).map(o => [dist(o), o]).sort((p, q) => p[0] - q[0]).slice(0, n).map(p => p[1]);
}
// Core, balance, seasoning: the job each line does in the drink.
function job(l, d) {
  if (l.unit === 'rim' || l.unit === 'rinse' || l.shelf === 'bitters' || l.unit === 'leaves' || l.unit === 'slices') return 'Seasoning';
  if (l.shelf === 'spirits') return 'Core';
  if (l.shelf === 'bubbles') return 'Length';
  if (l.shelf === 'extras') return /cream(?!y)|milk|espresso|coffee|tea|water|egg|lemonade|juice|half|sugar/i.test(l.name) ? 'Balance' : 'Seasoning';
  if (!d.lines.some(x => x.shelf === 'spirits')) { const top = d.lines.filter(x => ['liqueurs', 'wine'].includes(x.shelf)).sort((p, q) => E.volOf(q) - E.volOf(p))[0]; if (l === top) return 'Core'; }
  return 'Balance';
}
const SP = Object.fromEntries(SPIRITS);
const listed = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
function describe(c) {
  const x = c.x, t = x.isSweet && x.isSour ? 'sweet and sour' : x.isSour ? (x.sweet >= 3 ? 'sour with a little sweetness' : x.sour >= 6 ? 'sharp and sour' : 'lightly sour') : x.isSweet ? (x.sweet >= 6.5 ? 'sweet' : 'lightly sweet') : 'dry';
  const s = c.spirits.includes('zero') ? 'no alcohol' : x.strong < 3.5 ? 'light' : x.strong < 6 ? 'medium strength' : x.strong < 8 ? 'strong' : 'very strong', b = x.bitter >= 5 ? ', bitter' : x.bitter >= 2.5 ? ', a bitter edge' : '';
  return (t + b + ', ' + s).replace(/^./, m => m.toUpperCase());
}
const summary = a => [a.spirits.length ? a.spirits.map(s => SP[s]).join(' or ') : 'Any spirit', a.sweet && (a.sweet === 'yes' ? 'Sweet' : 'Not sweet'), a.sour && (a.sour === 'yes' ? 'Sour' : 'Not sour'), ...a.shapes.map(s => SHAPES.find(q => q[0] === s)[1]), ...a.groups.filter(g => !a.notes.some(n => F.NOTES.find(q => q[0] === n)[2] === g)).map(g => F.GROUPS.find(q => q[0] === g)[1]), ...a.notes.map(n => F.NOTES.find(q => q[0] === n)[1]), ...a.avoid.map(k => 'No ' + F.AVOID.find(q => q[0] === k)[1].toLowerCase().replace('anything bitter', 'bitter'))].filter(Boolean);
const api = { SPIRITS, SHAPES, EMPTY, catalogue, misses, fits, near, AXES, axisFor, bandOf, order, Q, FLOW, nextQ, count, pairings, cousins, job, describe, summary, listed, inGroup };
if (typeof module !== 'undefined') module.exports = api; else root.PICK = api;
})(typeof window !== 'undefined' ? window : globalThis);
