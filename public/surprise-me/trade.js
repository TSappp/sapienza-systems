// One ingredient for another: what could stand in, and what it does to the drink.
// The candidates are ranked by what the recipes here put together, by whether the drink stays in the range the best recipes keep to, and by how close the taste is.
(function (root) {
const E = root.BT || require('./engine.js'), F = root.FLAVOR || require('./flavor.js'), T = root.PARTS || require('./parts.js'), K = root.MAKE || require('./make.js'), P = root.PICK || require('./pick.js');
const BASIC = /^(simple|demerara|agave|honey|maple) syrup$|^sugar$/i;
// The job an ingredient does. Only things that do the same job can stand in for each other.
function job(l) {
  const n = l.name, b = F.bitterOf(l), it = { name: n, shelf: l.shelf, unit: 'oz', amount: 1 };
  if (l.unit === 'rim') return 'rim'; if (l.shelf === 'spirits') return 'spirit'; if (l.shelf === 'bitters') return /bitters/i.test(n) ? 'bitters' : '';
  if (/^(absinthe|fernet|kirsch)/i.test(n)) return l.unit === 'oz' && l.amount >= .5 && /fernet/i.test(n) ? 'bitter' : 'accent'; if (l.shelf === 'liqueurs') return b >= .35 ? 'bitter' : /irish cream|baileys|caramel cream/i.test(n) ? 'cream' : /chartreuse|b[eé]n[eé]dictine|strega|g[eé]n[eé]py|\bpine\b|drambuie|k[uü]mmel|becherovka/i.test(n) ? 'herbal' : 'sweet';
  if (l.shelf === 'wine') return /xim[eé]nez/i.test(n) ? 'sweet' : 'wine'; if (l.shelf === 'syrups' || /^sugar$/i.test(n)) return 'syrup'; if (F.acid(it) >= .9) return 'sour';
  if (/\btea$|matcha/i.test(n)) return 'tea'; if (/espresso|coffee/i.test(n)) return 'coffee'; if (/tomato|clamato|celery|carrot|\bbeet|cucumber.*juice/i.test(n) && l.shelf === 'juices') return 'veg'; if (l.shelf === 'juices' || /lemonade|apple juice/i.test(n)) return 'juice'; if (l.shelf === 'bubbles') return F.proof(it) ? /beer|lager|stout|cider/i.test(n) ? 'beer' : 'sparkling' : 'soda';
  if (/cream|milk|half/i.test(n) && !/foam/i.test(n)) return 'cream'; if (/^(mint|basil|thai basil|rosemary|thyme|cilantro|cucumber|jalape|raspberries|blackberries|strawberries|ginger$)/i.test(n)) return 'fresh'; return '';
}
// Neighbors: a job another ingredient can take over with a change of amount.
const NEAR = { spirit: [], bitter: ['wine', 'herbal'], sweet: ['syrup', 'herbal'], herbal: ['sweet', 'bitter'], syrup: ['sweet'], wine: ['bitter'], juice: ['tea'], tea: ['juice'], soda: ['sparkling'], sparkling: ['soda'], accent: [], bitters: [], sour: [], coffee: [], cream: [], fresh: [], veg: [], beer: ['soda'] };
const WEAK = /-infused|soaked|washed|house |prebatch|shrub|\bNA\b|firewater|gochujang|nori|veggie|foam|fresh citrus|hot |szechuan|sangria|salted|vanilla almond|habanero|pepsi|sprite|vinegar|allspice|pimento|advocaat|pimm|^vermouth$/i; // things one bar made once
const one = l => ({ name: l.name, shelf: l.shelf, unit: 'oz', amount: 1 }), soul = n => new Set(F.notesIn(n)), share = (a, b) => { const x = [...a].filter(k => b.has(k)).length; return a.size || b.size ? x / Math.max(a.size, b.size) : .35; };
const id = l => K.need(l) || E.strip(l.name);
// What the recipes know: how often two things are poured together, and how much of each is usual.
function study(cs) {
  const n = {}, two = {}, stock = K.shelves(cs).filter(i => !WEAK.test(i.name)); let N = 0; for (const c of cs) { if (c.made) continue; N++; const ids = [...new Set(c.d.lines.map(id))]; ids.forEach((a, i) => { n[a] = (n[a] || 0) + 1; ids.slice(i + 1).forEach(b => { const k = a < b ? a + '|' + b : b + '|' + a; two[k] = (two[k] || 0) + 1; }); }); }
  const both = (a, b) => two[a < b ? a + '|' + b : b + '|' + a] || 0;
  // More often together than chance would put them, softened so one odd recipe is no proof.
  return { N, stock, both, n: a => n[a] || 0, fit: (a, b) => Math.log2((both(a, b) + 1) / ((n[a] || 0) * (n[b] || 0) / N + 1)), named: cs.filter(c => !c.made && c.measured && !c.d.win).map(c => [c, [...new Set(c.d.lines.filter(l => l.unit !== 'rim').map(id))].sort().join('|')]) };
}
const LOUDEST = /violette|menthe|fernet/i; // a little goes a long way
const quarter = v => Math.max(.25, Math.round(v * 4) / 4);
// How much of the new one to pour. Sweet things trade by their sugar, everything else measure for measure.
const PIECES = [[/cucumber/i, 'slices', 3], [/jalape/i, 'slices', 2], [/ginger/i, 'slices', 3], [/berries/i, 'add', null], [/rosemary|thyme/i, 'add', null], [/./, 'leaves', 6]];
function amount(old, i) {
  if (job(old) === 'fresh') { const p = PIECES.find(q => q[0].test(i.name)); return { unit: p[1], amount: p[2], max: undefined }; }
  if (old.unit !== 'oz') return { unit: old.unit, amount: old.amount, max: old.max }; const a = F.sugar(one(old)), b = F.sugar(one(i)), jo = job(old), ji = job(i);
  if (['syrup', 'sweet', 'herbal'].includes(jo) && ['syrup', 'sweet', 'herbal'].includes(ji) && a && b && Math.abs(Math.log2(a / b)) > .6) return { unit: 'oz', amount: Math.min(1.25, quarter(old.amount * a / b)) }; return { unit: 'oz', amount: old.amount };
}
const W = { fit: .9, known: .35, taste: 1.1, near: 1.6, bal: .8, named: 1.5 }, REACH = 3.2; // nothing far behind the best one is worth showing
// opts: a: the guest's answers, so a limit or a leave-out holds here too.
function trades(c, at, S, { a = P.EMPTY(), n = 6, w = W } = {}) {
  const old = c.d.lines[at], j = old && job(old); if (!j || j === 'rim') return []; const dry = c.x.none || P.limitOf(a) === 'zero', rest = c.d.lines.filter((l, i) => i !== at && l.unit !== 'rim'), have = new Set(c.d.lines.map(id)), mine = soul(old.name), measured = c.measured && !(c.d.win && !c.measured), out = [];
  const others = rest.filter(l => !BASIC.test(l.name)).map(id);
  for (const i of S.stock) {
    const ji = job({ ...i, unit: 'oz', amount: 1 }); if (ji !== j && !(NEAR[j] || []).includes(ji) || have.has(i.id) || i.id === id(old)) continue; if (old.unit === 'top' && !['soda', 'sparkling', 'beer'].includes(ji)) continue; if (['dash', 'rinse', 'barspoon'].includes(old.unit) && ji !== j) continue;
    if (dry && !F.soft(i)) continue; if (j === 'cream' && /^(heavy cream|cream|half)/i.test(i.name) && /^(heavy cream|cream|half)/i.test(old.name)) continue; if (/irish cream|baileys|caramel cream|^milk|cream$/i.test(i.name) && c.d.lines.some(l => F.acid(l) === 1)) continue; // cream splits in citrus
    const line = { ...old, name: i.name, shelf: i.shelf, note: '', ...(measured ? amount(old, i) : {}) }; if (line.max === undefined) delete line.max; const d = { ...c.d, garnish: c.d.garnish, zero: c.d.zero && (F.soft(i) || c.x.trace), lines: c.d.lines.map((l, k) => k === at ? line : l) }; let x = null;
    if (measured) { x = F.score({ ...d, fix: undefined, name: 'trade' }); const t = { ...c, d, x, pal: undefined, spirits: K.spiritsOf(d) }; if (!P.allowed(t, a) || P.misses(t, a).includes('avoid')) continue; if (c.x.low && P.limitOf(a) === 'light' && !x.low) continue; }
    else { if (P.limitOf(a) === 'light' && F.proof(i) > F.proof(old)) continue; if (a.avoid.some(k => F.has(d, { notes: i.notes, bitter: F.bitterOf(one(i)) * 5, bubbly: i.shelf === 'bubbles', level: null }, k) && !F.has(c.d, c.x, k))) continue; }
    const was = measured ? F.score({ ...c.d, fix: undefined, name: 'trade' }) : null, fits = others.map(o => S.fit(i.id, o)), m = fits.length ? fits.reduce((s, v) => s + v, 0) / fits.length * .5 + Math.min(...fits) * .5 : 0; // one thing it never goes with counts as much as the rest
    const lean = x && was ? Math.abs(Math.log2(x.bal / was.bal)) : Math.abs(F.sugar(one(i)) - F.sugar(one(old))) * 1.5, key = [...new Set(d.lines.filter(l => l.unit !== 'rim').map(id))].sort().join('|'), known = S.named.find(r => r[1] === key);
    const v = m * w.fit + Math.log2(1 + S.n(i.id)) * w.known + share(mine, soul(i.name)) * w.taste - (ji === j ? 0 : w.near) - (LOUDEST.test(i.name) && !share(mine, soul(i.name)) ? 1.5 : 0) - Math.min(2, lean) * w.bal + (known ? w.named : 0);
    out.push({ name: i.name, id: i.id, line, d, x, was, v, known: known && known[0], how: change(old, i, x, was, rest), has: F.flags({ lines: [line], garnish: '' }).filter(f => !F.flags(c.d).includes(f)) });
  }
  out.sort((p, q) => q.v - p.v || p.name.localeCompare(q.name)); const pick = []; for (const o of out) if (pick.length < n && o.v > out[0].v - REACH && pick.filter(p => p.how === o.how).length < (o.how ? 2 : 3)) pick.push(o); return pick;
}
const AX = [['sweet', 'sweeter', 'less sweet', .7], ['sour', 'more sour', 'softer, less sour', .7], ['bitter', 'more bitter', 'less bitter', .8], ['strong', 'stronger', 'lighter', .8]];
// The difference in plain words, biggest first. Without amounts it compares the two ingredients and nothing else.
function change(old, i, x, was, rest = []) {
  const a = one(old), b = one(i), by = x ? AX.map(([k, up, dn, min]) => [(x[k] - was[k]) / min, up, dn]) : [[(F.sugar(b) - F.sugar(a)) / .15, 'sweeter', 'less sweet'], [(F.acid(b) - F.acid(a)) / .2, 'more sour', 'softer, less sour'], [(F.bitterOf(b) - F.bitterOf(a)) / .25, 'more bitter', 'less bitter'], [(F.proof(b) - F.proof(a)) / .12, 'stronger', 'lighter']];
  const words = by.filter(r => Math.abs(r[0]) >= 1).sort((p, q) => Math.abs(q[0]) - Math.abs(p[0])).slice(0, 2).map(r => r[0] > 0 ? r[1] : r[2]), so = T.loud(a, 'smoke') * soul(old.name).has('smoke'), si = T.loud(b, 'smoke') * soul(i.name).has('smoke');
  if (si - so > .3) words.unshift('smokier'); else if (si - so > .02) words.unshift('a little smoky'); else if (so - si > .3) words.unshift(si > .02 || rest.some(l => soul(l.name).has('smoke')) ? 'less smoky' : 'no longer smoky'); const t = words.slice(0, 3); if (!t.length) return ''; return t.length < 2 ? t[0] : t.slice(0, -1).join(', ') + ' and ' + t[t.length - 1];
}
const LIQUOR = /\b(vodka|gin|rum|tequila|mezcal|bourbon|rye|scotch|whiske?y|cognac|brandy|pisco|amaretto|campari|aperol)\b/i; // a drink named for the bottle that left takes the new bottle's name
// The drink with the trade made, as a new drink nobody has tasted. Only where the amounts are known.
function put(c, at, t) {
  const old = c.d.lines[at], was = (old.name.match(LIQUOR) || [])[0], base = c.d.name.replace(/ with .*$/, ''), own = was && new RegExp(`\\b${was}\\b`, 'i'), name = own && own.test(base) ? base.replace(own, t.name) : `${base} with ${t.name}`, garnish = c.d.garnish; if (!t.x) return null; const d = { ...t.d, lines: t.d.lines.map(l => ({ ...l })), name, garnish }; delete d.win; delete d.fix; delete d.made;
  // Some drinks carry a correction the amounts can't show, like the crushed lime in a Caipirinha. It stays with the new drink.
  const w = t.was, fix = {}; for (const k of ['sweet', 'sour', 'bitter', 'strong']) if (Math.abs(c.x[k] - w[k]) > .3) fix[k] = Math.round(Math.max(0, Math.min(10, c.x[k] + t.x[k] - w[k])) * 10) / 10; if (c.x.bal !== w.bal) fix.bal = Math.round(c.x.bal * t.x.bal / w.bal * 1000) / 1000; if (c.x.shape !== w.shape) fix.shape = c.x.shape; if (Object.keys(fix).length) d.fix = fix; const x = F.score(d);
  return { d, x, spirits: K.spiritsOf(d), measured: true, k: 'new ' + E.strip(name), list: 'New drinks', lists: ['New drinks'], year: 9999, key: 'trade ' + E.strip(name), made: { build: 'trade', why: [`It’s ${/^[aeiou]/i.test(c.d.name) ? 'an' : 'a'} ${c.d.name} with ${t.name} in place of ${old.name}.`, t.how ? `Next to the original it is ${t.how}.` : 'It stays about as sweet and as strong as the original.', T.wordsOf(t.name) ? `${t.name} brings ${T.wordsOf(t.name).split(', ').slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : ''].filter(Boolean) } };
}
const api = { put,  job, study, trades, W, id }; if (typeof module !== 'undefined') module.exports = api; else root.TRADE = api;
})(typeof window !== 'undefined' ? window : globalThis);
