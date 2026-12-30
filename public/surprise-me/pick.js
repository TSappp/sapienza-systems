// The tasting. How the drink should feel, how dry, which flavor, then the spirit that carries it. Holds the rules, the questions and the order of results.
(function (root) {
const E = root.BT || require('./engine.js'), F = root.FLAVOR || require('./flavor.js'), K = root.MAKE || require('./make.js');
const STYLES = [['shaken', 'Bright and fresh', 'Shaken citrus, like a Daiquiri'], ['tall', 'Long and bubbly', 'Light and fizzy, like a Collins'], ['stirred', 'Slow and strong', 'Stirred, like an Old Fashioned'], ['bitter', 'Bitter and grown-up', 'Like a Negroni or a Paper Plane'], ['creamy', 'Rich, like dessert', 'Cream, egg or coffee']];
// Dry means something different in a sour and in an Old Fashioned, so each style has its own words and its own cuts.
const PALATE = [['dry', 'Dry'], ['mid', 'Balanced'], ['sweet', 'Sweet']], CUTS = { sour: [.85, 1.5], plain: [.06, .15], creamy: [.12, .16], custard: [.9, 1.7] }; // Balanced is where the best recipes sit: about seven in ten of the famous classics and award winners fall inside each range (test/learn.js). Below it citrus or spirit leads, above it sugar does
const TASTE = {
  shaken: { ask: 'How tart?', dry: ['Tart', 'Citrus leads, makes your mouth water'], mid: ['Balanced', 'Sweet and sour in step'], sweet: ['Juicy', 'Fruit first, a softer edge'] },
  tall: { ask: 'How sweet?', dry: ['Crisp', 'Hardly any sugar, very cold'], mid: ['Balanced', 'Just enough sugar'], sweet: ['Fruity', 'Easy and a little sweet'] },
  stirred: { ask: 'How sweet?', dry: ['Bone dry', 'Mostly the spirit'], mid: ['Balanced', 'A round edge, not sweet'], sweet: ['Velvety', 'Rich, a long sweet finish'] },
  bitter: { ask: 'How bitter should it finish?', dry: ['Bracing', 'Bitter and dry to the end'], mid: ['Balanced', 'Bitter and sweet in step'], sweet: ['Softened', 'Bitter, rounded with sweetness'] },
  creamy: { ask: 'How much dessert?', dry: ['Barely sweet', 'Coffee or cream, little sugar'], mid: ['Balanced', 'Sweet, but you could have two'], sweet: ['Full dessert', 'Skip the cake'] },
  '': { ask: 'How sweet?', dry: ['Dry or tart', 'Little sugar'], mid: ['Balanced', 'Nothing sticks out'], sweet: ['On the sweet side', 'Fruitier, rounder'] },
};
const STRONG = [['light', 'Light', 'One drink’s worth of alcohol, or less'], ['medium', 'Medium', 'A normal cocktail'], ['strong', 'Strong', 'Sip it']], SCUT = [F.LIMIT.strong, 6.2, 8];
const SIDES = [['light', 'Light spirits', 'Vodka, gin, light rum, tequila, pisco'], ['dark', 'Dark spirits', 'Bourbon, rye, Scotch, aged rum, Cognac'], ['smoky', 'Mezcal', 'Agave with wood smoke'], ['zero', 'No alcohol', 'Juice, tea, bubbles']];
const inSide = side => K.SPIRITS.filter(s => side === s[0] || side === s[2] && side !== 'low').map(s => s[0]);
const EMPTY = () => ({ styles: [], palate: '', groups: [], fines: [], pair: [], spirits: [], base: '', strength: '', avoid: [] });
const RED = /\bred wine\b|\b(ruby|tawny) port\b|sangria/i;
// Each step of 3 is a doubling, so half as sweet and twice as sweet are equally far away.
const step = v => 3 * Math.log2(v), finish = c => step(c.x.bal || (([a, b]) => c.pal === 'dry' ? a * .8 : c.pal === 'sweet' ? b * 1.2 : (a + b) / 2)(CUTS[kindOf(c)]));
const kindOf = c => c.x.shape === 'creamy' ? c.x.isSour ? 'custard' : 'creamy' : c.x.isSour ? 'sour' : 'plain', cutsOf = c => CUTS[kindOf(c)].map(step);
const palateOf = c => { if (c.pal) return c.pal; const [a, b] = cutsOf(c), v = finish(c); return v > b ? 'sweet' : v < a ? 'dry' : 'mid'; };
// One yardstick for the words, the questions and the limit. Light is what the Light answer promises, F.LIMIT, both halves of it.
// A long drink that holds more than two standard drinks is strong, however diluted it tastes.
const strengthOf = c => c.x.strong >= SCUT[1] || c.x.strong >= SCUT[0] && c.x.drinks >= 2.2 ? 'strong' : c.x.none || c.x.low ? 'light' : 'medium', heat = c => ({ light: c.x.strong, medium: Math.max(c.x.strong, SCUT[0]), strong: Math.max(c.x.strong, SCUT[1]) })[strengthOf(c)];

// ---- alcohol limits: a gate, never a preference ----
// 'zero': no alcohol at all. 'light': the Light category and no more than one standard drink (F.LIMIT). '': no limit asked for.
const limitOf = ({ spirits = [], strength = '' }) => spirits.includes('zero') ? 'zero' : spirits.includes('other') || strength === 'light' ? 'light' : '';
// Reads the recipe itself. Unknown ingredients and missing amounts fail.
const passes = (c, limit) => limit === 'zero' ? !!c.x.none && F.noAlcohol(c.d) : limit === 'light' ? !!c.x.low : true;
const allowed = (c, a) => passes(c, limitOf(a));
// Answers that cannot stand together. No alcohol clears every bottle and strength; Lower alcohol clears a stronger strength.
const settled = a => { const l = limitOf(a); return l === 'zero' ? { ...a, spirits: ['zero'], strength: '' } : l === 'light' && a.strength !== 'light' ? { ...a, strength: '' } : a; };
// Not on offer while a limit is on, until the person takes the limit off themselves.
const blocked = (a, field, id) => { const l = limitOf(a); return l === 'zero' ? field === 'spirits' && id !== 'zero' || field === 'strength' : l === 'light' && a.spirits.includes('other') && field === 'strength' && id !== 'light'; };
// Ticks or unticks one answer in a list where several may be on.
function toggle(a, field, id) {
  if (blocked(a, field, id)) return a; const v = a[field]; if (!Array.isArray(v)) return settled({ ...a, [field]: v === id ? '' : id });
  return settled({ ...a, [field]: v.includes(id) ? v.filter(x => x !== id) : [...v, id] });
}
const isBitter = c => c.x.bitter >= 3.2;

// One entry per drink name. A version with amounts beats one without, then the newest wins.
function catalogue(menus, only = '') {
  const by = new Map();
  for (const m of menus) if (!only || m.id === only) for (const d of m.drinks) {
    const k = E.strip(d.name), o = by.get(k), me = { d, k, year: m.classic ? 0 : m.year, list: m.name, measured: E.measured(d), ...(d.made ? { made: d.made } : {}) };
    const wins = !o || (me.measured !== o.measured ? me.measured : me.year > o.year), lists = [...(o ? o.lists : []), m.name];
    by.set(k, { ...(wins ? me : o), lists });
  }
  return [...by.values()].map(x => { const s = F.score(x.d); const sp = s.spirits || K.spiritsOf(x.d); return { ...x, x: s, spirits: s.none ? ['zero'] : sp.includes('zero') ? ['other'] : sp }; });
}
const NOTE = Object.fromEntries(F.NOTES.map(n => [n[0], n]));
// Asked for lemon and lime with something beside it: a Cucumber Gimlet counts, though cucumber leads.
const limes = c => c.x.isSour && c.d.lines.some(l => /^(lemon|lime) juice$/i.test(l.name));
const inGroup = (c, g) => c.x.notes.some(n => NOTE[n][2] === g) || g === 'bitter' && isBitter(c) || g === 'floral' && F.hasFine(c, 'hibiscus');
// Each answer is one rule. Several picks inside one question mean "any of these".
const RULES = {
  limit: allowed,
  spirits: (c, a) => { if (a.spirits.includes('zero')) return true; if (c.spirits.includes('zero')) return false; const of = a.spirits.filter(s => s !== 'other'); return !of.length || c.spirits.some(s => of.includes(s)); },
  base: (c, a) => !a.base || c.d.lines.some(l => RED.test(l.name)), // for somebody who drinks red wine
  styles: (c, a) => !a.styles.length || a.styles.includes(c.x.shape) || a.styles.includes('bitter') && isBitter(c),
  palate: (c, a) => !a.palate || palateOf(c) === a.palate,
  flavor: (c, a) => { if (!a.groups.length && !a.fines.length) return true; return a.groups.filter(g => !a.fines.some(f => F.FINES[f].group === g)).some(g => inGroup(c, g)) || a.fines.some(f => F.hasFine(c, f)) || a.pair.length > 0 && a.fines.includes('lemon') && limes(c); },
  pair: (c, a) => !a.pair.length || a.pair.some(n => c.x.notes.includes(n)),
  strength: (c, a) => !a.strength || limitOf(a) || strengthOf(c) === a.strength,
  avoid: (c, a) => !a.avoid.some(k => F.has(c.d, c.x, k)),
};
const FIRM = ['limit', 'avoid'];
const misses = (c, a) => Object.keys(RULES).filter(k => !RULES[k](c, a));
const fits = (cs, a) => cs.filter(c => !misses(c, a).length);
// One answer off, never the alcohol limit and never something they asked to leave out.
const near = (cs, a) => cs.filter(c => { const m = misses(c, a); return m.length === 1 && !FIRM.includes(m[0]) && !(m[0] === 'spirits' && c.spirits.includes('zero')); });
// How far a drink is from the dryness and strength asked for. The inventor steers by it.
function off(c, a) {
  let n = 0; if (a.palate) { const [lo, hi] = cutsOf(c), v = finish(c); n += a.palate === 'dry' ? Math.max(0, v - lo + .3) : a.palate === 'sweet' ? Math.max(0, hi + .3 - v) : Math.max(0, lo - v, v - hi); }
  if (limitOf(a) === 'light') n += Math.max(0, c.x.strong - SCUT[0] + .1) + Math.max(0, c.x.drinks - F.LIMIT.drinks) * 5;
  else if (a.strength && !limitOf(a)) { const v = c.x.strong; n += a.strength === 'light' ? Math.max(0, v - SCUT[0]) : a.strength === 'strong' ? Math.max(0, SCUT[1] - v) : Math.max(0, SCUT[0] - v, v - SCUT[1]); } return n;
}
const rules = a => ({ ok: c => !misses(c, a).length, off: c => off(c, a), light: limitOf(a) === 'light' });
const invent = (cs, was, o = {}) => { const a = settled(was), lim = limitOf(a), q = { ...a, notes: [...new Set(a.fines.map(f => F.FINES[f].note || 'pomegranate'))] }; let r = []; if (lim === 'zero') { const stock = (o.stock || K.shelves(cs)).filter(i => F.soft(i)); o = { ...o, stock }; }
  for (let t = 0; t < 4 && !r.length; t++) r = K.invent(cs, lim === 'light' && t > 1 && q.spirits.join() === 'other' ? { ...q, spirits: [] } : q, { ...o, mine: o.mine || t > 1, seed: (o.seed || 1) + t * 101, rules: rules(a) }); return r.filter(c => allowed(c, a)); };

const AXES = {
  balance: { name: 'Sour to sweet', from: 'Sourest', to: 'Sweetest', v: c => c.x.sweet - c.x.sour, bands: [[-5, 'Sharp and sour'], [-2, 'Sour, a little sweet'], [2, 'Sweet and sour together'], [5.5, 'Lightly sweet'], [99, 'Sweet']] },
  strong: { name: 'Light to strong', from: 'Lightest', to: 'Strongest', v: heat, bands: [[SCUT[0], 'Light'], [SCUT[1], 'Medium'], [SCUT[2], 'Strong'], [99, 'Very strong']] },
  bitter: { name: 'Least to most bitter', from: 'Not bitter', to: 'Most bitter', v: c => c.x.bitter, bands: [[1, 'Not bitter'], [4, 'A bitter edge'], [6, 'Bitter'], [99, 'Very bitter']] },
  rich: { name: 'Crisp to rich', from: 'Crispest', to: 'Richest', v: c => c.x.rich, bands: [[1.5, 'Crisp'], [4, 'Medium'], [99, 'Rich']] },
};
const axisFor = a => a.styles.length === 1 && a.styles[0] === 'stirred' ? 'strong' : a.styles.length === 1 && a.styles[0] === 'bitter' ? 'bitter' : 'balance';
const bandOf = (axis, c) => AXES[axis].bands.find(b => AXES[axis].v(c) < b[0])[1];
const order = (cs, axis) => cs.slice().sort((p, q) => AXES[axis].v(p) - AXES[axis].v(q) || p.d.name.localeCompare(q.d.name));

// ---- questions ----
// Every option is always there. Where the lists run out, the inventor takes over, so no branch is a dead end.
const opt = (id, name, sub = '') => ({ id, name, sub }), WORD = a => TASTE[a.styles.length === 1 ? a.styles[0] : ''];
const Q = {
  style: () => ({ id: 'style', tab: 'Style', ask: 'What style?', guest: 'What sounds good?', field: 'styles', opts: STYLES.map(s => opt(...s)), any: 'Anything' }),
  palate: a => ({ id: 'palate', tab: 'Dryness', ask: WORD(a).ask, guest: WORD(a).ask, field: 'palate', opts: PALATE.map(([k]) => opt(k, ...WORD(a)[k])), any: 'You decide' }),
  flavor: () => ({ id: 'flavor', tab: 'Flavor', ask: 'Which flavors?', guest: 'Which flavor sounds best?', field: 'groups', opts: F.GROUPS.map(g => opt(...g)), any: 'Any flavor' }),
  fine: a => ({ id: 'fine', tab: 'Closer', ask: 'Closer in: which ones?', guest: 'More of which?', field: 'fines', opts: (a.groups.length ? a.groups : F.GROUPS.map(g => g[0])).flatMap(g => F.FINE[g].filter(f => !f[4]).map(f => ({ ...opt(f[0], f[1]), ...(a.groups.length > 1 ? { side: g } : {}) }))), any: 'Any of them' }),
  pair: (a, lib) => ({ id: 'pair', tab: 'With', ask: 'What goes alongside it?', guest: 'And what goes with it?', field: 'pair', opts: partners(a, lib).map(k => opt(k, NOTE[k][1])), any: 'Whatever works' }),
  spirit: () => ({ id: 'spirit', tab: 'Spirit', ask: 'Which spirit?', guest: 'Which spirit?', field: 'spirits', opts: K.SPIRITS.filter(s => s[0] !== 'other').map(s => ({ ...opt(s[0], s[1], s[3].replace(/^./, m => m.toUpperCase())), side: s[2] })), any: 'You pick the bottle' }),
  side: () => ({ id: 'side', tab: 'Spirit', guest: 'Which side of the bar?', field: 'spirits', opts: SIDES.map(s => ({ ...opt(...s), put: inSide(s[0]) })), any: 'You pick the bottle' }),
  strength: () => ({ id: 'strength', tab: 'Strength', ask: 'How strong?', guest: 'How strong?', field: 'strength', opts: STRONG.map(s => opt(...s)), any: 'Doesn’t matter' }),
  avoid: () => ({ id: 'avoid', tab: 'Leave out', ask: 'Anything to leave out?', guest: 'Anything to leave out?', field: 'avoid', opts: F.AVOID.map(([k, n]) => opt(k, n)), any: 'Nothing' }),
};
const FLOW = { quick: ['style', 'palate', 'flavor', 'side'], deep: ['style', 'palate', 'flavor', 'fine', 'pair', 'spirit', 'strength', 'avoid'], barquick: ['style', 'palate', 'flavor', 'spirit'], bardeep: ['style', 'palate', 'flavor', 'fine', 'pair', 'spirit', 'strength', 'avoid'] };
// No alcohol and Lower alcohol already say how strong, so that question is not asked.
const flow = (mode, first, a) => (first === 'spirit' ? ['spirit', ...FLOW[mode].filter(x => x !== 'spirit' && x !== 'side')] : FLOW[mode]).filter(x => x !== 'strength' || !a || !['zero', 'other'].some(s => a.spirits.includes(s))).filter(x => x !== 'fine' || !a || a.groups.length || a.fines.length); // "Closer in" needs a flavor to be closer to
const single = f => f === 'palate' || f === 'strength';
const put = (a, q, o) => settled({ ...a, [q.field]: single(q.field) ? o.id : o.put || [o.id], ...(q.field === 'groups' ? { fines: [], pair: [] } : {}), ...(q.field === 'fines' ? { pair: [] } : {}) });
const count = (cs, a) => fits(cs, a).length;
const wantNotes = a => a.fines.length ? a.fines.map(f => F.FINES[f].note).filter(Boolean) : F.NOTES.filter(n => a.groups.includes(n[2])).map(n => n[0]);
// The best company for the flavors picked: what bartenders lean on, weighted by what these recipes do.
// Partners that some drink here really has come first, so none on offer leads nowhere.
const company = (a, lib, k) => { const q = { ...EMPTY(), groups: a.groups, fines: a.fines, pair: [k], spirits: a.spirits.includes('zero') ? ['zero'] : [] }; return (lib.cs || []).some(c => !misses(c, q).length) ? 1 : 0; };
function partners(a, lib) {
  const own = wantNotes(a), from = own.length ? own : ['citrus', 'berry', 'honey'];
  return F.NOTES.map(n => n[0]).filter(k => k !== 'lemonlime' && !own.includes(k) && !(a.groups.length && a.groups.includes(NOTE[k][2]))).map(k => [k, Math.max(...from.map(f => lib.pair(f, k))) + (a.spirits.length ? Math.max(...a.spirits.map(s => lib.suits(s, k))) * .25 : 0)]).map(([k, v]) => [k, v, company(a, lib, k)]).sort((p, q) => q[2] - p[2] || q[1] - p[1]).filter((p, i) => p[2] || i < 4 && !(p[0] === 'mint' && a.fines.some(f => f === 'rosemary' || f === 'basil'))).slice(0, 6).map(p => p[0]);
}
// Spirits that carry the chosen flavors best, best first.
function carriers(a, lib) { const w = wantNotes(a); if (!w.length) return []; return K.SPIRITS.map(s => s[0]).filter(s => s !== 'other' && s !== 'zero').map(s => [s, Math.max(...w.map(n => lib.suits(s, n)))]).sort((p, q) => q[1] - p[1]).filter(p => p[1] >= 1.6).slice(0, 4).map(p => p[0]); }
// What this library puts with a spirit more than it does with the others.
function pairings(cs, spirits, n = 4) {
  const mine = cs.filter(c => c.spirits.some(s => spirits.includes(s))); if (mine.length < 4) return [];
  const rate = (list, k) => list.filter(c => c.x.notes.includes(k)).length / list.length;
  return F.NOTES.filter(q => q[0] !== 'lemonlime' && !(q[0] === 'smoke' && spirits.includes('mezcal'))).map(q => ({ key: q[0], n: mine.filter(c => c.x.notes.includes(q[0])).length, lift: rate(mine, q[0]) / Math.max(.02, rate(cs, q[0])) })).filter(q => q.n >= 2 && q.lift > 1.15).sort((p, q) => q.lift * Math.sqrt(q.n) - p.lift * Math.sqrt(p.n)).slice(0, n);
}
function cousins(cs, c, n = 3, a = EMPTY()) {
  const l = c.x.none ? 'zero' : limitOf(a);
  const KS = ['sweet', 'sour', 'bitter', 'strong', 'rich'], dist = o => KS.reduce((s, k) => s + (c.x[k] - o.x[k]) ** 2, 0) ** .5 - 2 * o.x.notes.filter(t => c.x.notes.includes(t)).length - (o.spirits.some(s => c.spirits.includes(s)) ? 1.5 : 0) + (o.x.shape === c.x.shape ? 0 : 2);
  return cs.filter(o => o.k !== c.k && o.spirits.includes('zero') === c.spirits.includes('zero') && passes(o, l)).map(o => [dist(o), o]).sort((p, q) => p[0] - q[0]).slice(0, n).map(p => p[1]);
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
const listed = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
const SAYS = { shaken: { dry: 'tart', mid: 'sweet and sour in balance', sweet: 'juicy, more sweet than sour' }, tall: { dry: 'crisp and dry', mid: 'refreshing and balanced', sweet: 'fruity and a little sweet' }, stirred: { dry: 'dry', mid: 'balanced', sweet: 'rich, with a sweet finish' }, creamy: { dry: 'barely sweet', mid: 'creamy and balanced', sweet: 'creamy and sweet' } };
// What to eat with it. Rules sommeliers share: acid cuts fat, bubbles clean up salt and frying, bitter likes cured things, sugar cools heat, sweet goes with sweeter.
const FOOD = [
  [c => c.x.notes.some(n => n === 'coffee' || n === 'chocolate'), 'dark chocolate, tiramisu or roasted nuts'], [c => c.x.shape === 'creamy', 'shortbread, berries or a plain cheesecake'],
  [c => c.x.notes.includes('hot'), 'tacos, fried chicken or fresh mango'], [c => c.x.notes.includes('smoke'), 'grilled meat, charred corn or aged cheese'], [c => c.x.bitter >= 3.2 && c.x.shape === 'tall', 'olives, salty chips or fried artichokes'], [c => c.x.bitter >= 3.2, 'cured meats, olives or an aged cheese'],
  [c => c.x.shape === 'tall' && c.x.notes.includes('ginger'), 'sushi, dumplings or anything fried'], [c => c.x.shape === 'tall', 'french fries, fried fish or salty snacks'], [c => c.x.notes.includes('tropical'), 'grilled shrimp, jerk chicken or ceviche'], [c => c.x.notes.includes('nut') && !c.x.notes.includes('smoke'), 'roasted almonds, cherries or biscotti'],
  [c => c.x.shape === 'stirred' && c.spirits.some(s => ['gin', 'vodka', 'tequila', 'pisco', 'lightrum', 'other'].includes(s)), 'oysters, smoked fish or salted almonds'], [c => c.x.shape === 'stirred' && palateOf(c) === 'sweet', 'blue cheese, pecans or an apple tart'], [c => c.x.shape === 'stirred', 'steak, mushrooms or a hard cheese'],
  [c => c.x.notes.some(n => n === 'berry' || n === 'pomegranate'), 'duck, goat cheese or charcuterie'], [c => c.x.notes.some(n => n === 'orchard' || n === 'stone'), 'roast pork, cheddar or a grain salad'], [c => c.x.notes.some(n => ['mint', 'herb', 'cucumber', 'floral', 'tea'].includes(n)), 'goat cheese, fresh herbs or white fish'], [c => palateOf(c) === 'sweet', 'spicy wings, barbecue or salty snacks'], [() => true, 'oysters, ceviche or anything rich and salty'],
];
const food = c => FOOD.find(f => f[0](c))[1];
function describe(c) {
  // The same words the questions use, so a drink picked as balanced is never called dry.
  const x = c.x, t = SAYS[x.isSour && x.shape === 'stirred' ? 'shaken' : x.shape][palateOf(c)].replace(/creamy/, w => c.d.lines.some(l => l.unit !== 'rim' && /cream(?!y)(?! de)|milk|half|yogurt|baileys|\begg|foam|meringue|butter/i.test(l.name)) ? w : 'silky');
  const s = x.trace ? 'no alcohol but the bitters' : x.none ? 'no alcohol' : c.menu && !c.known ? '' : x.strong >= SCUT[2] ? 'very strong' : { light: 'light', medium: 'medium strength', strong: 'strong' }[strengthOf(c)], b = x.bitter >= 5 ? ', bitter' : x.bitter >= 2.5 ? ', a bitter edge' : '';
  return (t + b + (s && ', ' + s)).replace(/^./, m => m.toUpperCase());
}
const find = (list, k) => list.find(q => q[0] === k)[1];
const sideOf = sp => SIDES.find(s => { const x = inSide(s[0]); return x.length > 1 && x.length === sp.length && x.every(k => sp.includes(k)); });
const summary = a => [...a.styles.map(s => find(STYLES, s)), a.palate && WORD(a)[a.palate][0], ...a.groups.filter(g => !a.fines.some(f => F.FINES[f].group === g)).map(g => find(F.GROUPS, g)), ...a.fines.map(f => F.FINES[f].name), ...a.pair.map(n => 'With ' + F.SAY[n]), ...(sideOf(a.spirits) ? [sideOf(a.spirits)[1]] : a.spirits.map(s => K.SP[s].name)), a.base && 'Red wine', a.strength && find(STRONG, a.strength), ...a.avoid.map(k => 'No ' + find(F.AVOID, k).toLowerCase().replace('anything bitter', 'bitter'))].filter(Boolean);
// Three to offer first: one everybody knows, one from the bar's own lists, one new. Short recipes and famous names go up, missing bottles go down.
const KNOWN = /^(margarita|daiquiri|negroni|old fashioned|manhattan|mojito|moscow mule|paloma|tom collins|sidecar|french 75|whiskey sour|boulevardier|paper plane|penicillin|last word|aperol spritz|espresso martini|gimlet|bee'?s knees|martini|dry martini|cosmopolitan|jungle bird|mai tai|aviation|clover club|southside|americano|vieux carr[eé]|sazerac|white lady|amaretto sour|naked and famous|bramble|pisco sour|gold rush|tommy'?s margarita|el diablo|dark 'n' stormy|john collins|vesper|corpse reviver.*|brandy alexander|alexander|white russian|irish coffee|grasshopper|pi[nñ]a colada|hemingway special|enzoni|oaxaca old fashioned)$/i;
function shortlist(list, made, deal, lacking) {
  const cost = c => Math.max(0, c.d.lines.length - 4) * .4 + lacking(c) * 1.5 - (KNOWN.test(c.d.name) ? 2 : 0), rank = xs => xs.map((c, i) => [cost(c), i, c]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(p => p[2]), ok = list.filter(c => c.measured && !c.made);
  const old = rank(ok.filter(c => !c.year)), own = rank(ok.filter(c => c.year)), at = (xs, i) => xs.length ? xs[i % xs.length] : null, out = [], add = (t, c) => c && !out.some(o => o[1].k === c.k) && out.length < 3 && out.push([t, c]);
  if (own.length && old.length) { add('classic', at(old, deal)); add('own', at(own, deal)); } else { const xs = old.length ? old : own, t = old.length ? 'classic' : 'own'; add(t, at(xs, deal * 2)); add(t, at(xs, deal * 2 + 1)); } add('made', at(made, deal)); return out;
}
const api = { limitOf, passes, allowed, settled, blocked, toggle, FIRM, shortlist, STYLES, PALATE, STRONG, SIDES, TASTE, WORD, EMPTY, catalogue, misses, fits, near, AXES, axisFor, bandOf, order, Q, FLOW, flow, put, single, count, partners, carriers, pairings, cousins, job, describe, food, summary, listed, inGroup, palateOf, strengthOf, invent, finish, off };
if (typeof module !== 'undefined') module.exports = api; else root.PICK = api;
})(typeof window !== 'undefined' ? window : globalThis);
