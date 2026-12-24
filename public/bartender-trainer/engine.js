// Everything the trainer knows that has nothing to do with the screen:
// reading a menu, scoring a drink, and deciding what you should be asked next.
(function (root) {
const GLASSES = ['Rocks', 'Coupe', 'Martini', 'Collins', 'Wine', 'Nick & Nora', 'Flute', 'Mug'];
const ICES = ['None', 'Cubes', 'Big rock', 'Cubes, topped with crushed', 'Crushed', 'Spear'];
const METHODS = ['Shake and strain', 'Shake and double strain', 'Stir and strain', 'Muddle, shake and double strain', 'Build in the glass'];
const UNITS = ['oz', 'dash', 'drop', 'leaves', 'slices', 'barspoon', 'splash', 'top', 'rinse', 'rim', 'add'];
const COUNTED = ['oz', 'dash', 'drop', 'leaves', 'slices', 'barspoon'];

const SHELVES = [
  ['spirits', 'Spirits'], ['liqueurs', 'Liqueurs'], ['wine', 'Vermouth and wine'], ['bitters', 'Bitters'],
  ['syrups', 'Syrups'], ['juices', 'Juices'], ['bubbles', 'Bubbles'], ['extras', 'Extras'],
];
// First match wins, so the narrow words come before the broad ones.
const RULES = [
  ['spirits', /smoked agave|empress/i],
  ['bitters', /\bbitters\b|saline|fee foam|foamer/i],
  ['bubbles', /soda|tonic|prosecco|champagne|sparkling|ginger (ale|beer)|cava/i],
  ['syrups', /syrup/i],
  ['extras', /leaves|\bmint\b|basil|rosemary|thyme|sage$|matcha|foam$|meringue|taj[ií]n|salt|sugar rim|jalape|egg|water|cream|milk|espresso|coffee$|tea$|cucumber/i],
  ['syrups', /syrup|agave|honey|pur[ée]e|cordial|grenadine|orgeat|shrub|simple$/i],
  ['juices', /juice|cider|^(lemon|lime|orange|pineapple|grapefruit|cranberry)$/i],
  ['wine', /vermouth|carpano|antica|lillet|sherry|port\b|cocchi|punt e mes|dolin/i],
  ['liqueurs', /liqueur|juliette|benedictine|ancho|falernum|italicus|foro|amaro|campari|aperol|aperitif|aperif|triple sec|cointreau|chartreuse|maraschino|violette|mathilde|st.? ?germain|cynar|curaçao|amaretto|kahl|bitter bianco|fluere bitter|flu[eè]re bitter|dram\b|licor|cr[eè]me de|absinthe|montenegro|nonino|suze|sarti|dry cura/i],
];
const shelfOf = name => (RULES.find(r => r[1].test(name)) || ['spirits'])[0];

const strip = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’'`.]/g, '').replace(/&/g, 'and').replace(/\s+/g, ' ').trim();

// The first version of this app put the same bottle on the bar twice when a menu
// spelled it two ways. These are the spellings that caused it.
const SAME = {
  'peychaud bitters': "Peychaud's Bitters", 'peychauds bitters': "Peychaud's Bitters",
  'agave': 'Agave Syrup', 'juliette peach liqueur': 'Juliette', 'soda': 'Soda Water', 'club soda': 'Soda Water',
  'mint leaves': 'Mint', 'basil leaves': 'Basil', 'saline solution': 'Saline', 'hornitos tequila': 'Hornitos',
  'na aperif': 'NA Aperitif', 'pierre ferrand amber': 'Pierre Ferrand Ambre', 'prebatched cocktail': 'House Prebatch',
  'makers': "Maker's Mark", 'makers mark': "Maker's Mark", 'titos': "Tito's", 'siete misterios mezcal': 'Siete Misterios', 'allspice dram': 'Allspice Liqueur', 'simple': 'Simple Syrup', 'yuzu curacao': 'Yuzu Curaçao', 'dry curacao': 'Dry Curaçao', 'italicized': 'Italicus', 'lillet': 'Lillet Blanc', 'blood orange puree': 'Blood Orange Purée', 'pear puree': 'Pear Purée', 'lemon': 'Lemon Juice', 'lime': 'Lime Juice',
};
const GARNISH_SAME = { 'dehydrated blood orange': 'Dried Blood Orange', 'dehydrated pear chip': 'Dried Pear Chip', 'dry lemon': 'Dried Lemon' };
const tidy = n => { const t = n.replace(/’/g, "'").replace(/\s+/g, ' ').trim(); return SAME[strip(t)] || t; };
const tidyGarnish = n => { const t = n.replace(/\s+/g, ' ').trim(); return GARNISH_SAME[strip(t)] || t; };

const pick = (list, text, tests) => { const t = strip(text); const hit = tests.find(x => x[0].test(t)); return hit ? hit[1] : (list.find(l => strip(l) === t) || text.trim()); };
const readGlass = t => pick(GLASSES, t, [[/nick/, 'Nick & Nora'], [/coupe?\b/, 'Coupe'], [/martini/, 'Martini'], [/collins|highball/, 'Collins'], [/flute/, 'Flute'], [/wine|goblet|snifter/, 'Wine'], [/mug/, 'Mug'], [/rocks|old fashioned|lowball/, 'Rocks']]);
const readIce = t => pick(ICES, t, [[/^(none|no|no ice|up|straight up|neat|-)$/, 'None'], [/spear/, 'Spear'], [/cube.*crush/, 'Cubes, topped with crushed'], [/crush|pebble/, 'Crushed'], [/big|large|rock\b/, 'Big rock'], [/cube|ice/, 'Cubes']]);
const readMethod = t => pick(METHODS, t, [[/muddle/, 'Muddle, shake and double strain'], [/double|dbl|fine/, 'Shake and double strain'], [/shake/, 'Shake and strain'], [/stir/, 'Stir and strain'], [/build|built/, 'Build in the glass']]);

const FRAC = { '½': .5, '¼': .25, '¾': .75, '⅓': .33, '⅔': .67 };
function readNumber(s) {
  s = s.trim();
  let m = s.match(/^(\d+)?\s*([½¼¾⅓⅔])$/); if (m) return (+m[1] || 0) + FRAC[m[2]];
  m = s.match(/^(?:(\d+)[\s-]+)?(\d+)\/(\d+)$/); if (m) return +m[3] ? (+m[1] || 0) + m[2] / m[3] : NaN;
  return /^\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
}
const NUM = String.raw`(\d+[\s-]+\d+\/\d+|\d+\/\d+|\d*\s*[½¼¾⅓⅔]|\d*\.?\d+)`;
const UNIT = String.raw`(oz|ounces?|ml|cl|dash(?:es)?|drops?|leaf|leaves|slices?|barspoons?|bsp)`;
const unitName = u => /^oz|^ounce/i.test(u) ? 'oz' : /^dash/i.test(u) ? 'dash' : /^drop/i.test(u) ? 'drop' : /^lea/i.test(u) ? 'leaves' : /^sli/i.test(u) ? 'slices' : /^b/i.test(u) ? 'barspoon' : u.toLowerCase();
const WORD = /^(splash|top|rinse|rim|add)$/i;

function line(amount, unit, name) {
  let half = false;
  if (unit === 'ml' || unit === 'cl') { amount = Math.round(amount / (unit === 'cl' ? 3 : 30) * 4) / 4; unit = 'oz'; if (!amount) return null; }
  name = name.replace(/^of\s+/i, '').replace(/[,;]?\s*(half )?rim$/i, m => { half = /half/i.test(m); return ''; });
  if (!name.trim()) return null;
  const n = tidy(name);
  return { name: n, amount: COUNTED.includes(unit) ? amount : null, unit, shelf: shelfOf(n), ...(half ? { note: 'half rim' } : {}) };
}
// Accepts "2 oz Maker's", "Maker's: 2 oz", "top Soda", "Soda: top" and "Mint Leaves: 8".
function readIngredient(raw) {
  const t = raw.replace(/^[-*•]\s*/, '').trim();
  let m = t.match(new RegExp(`^${NUM}\\s*(?:-|–|to)\\s*(\\d*\\.?\\d+)\\s*${UNIT}\\.?\\s+(.+)$`, 'i'));
  if (m && readNumber(m[2]) > readNumber(m[1])) { const l = line(readNumber(m[1]), unitName(m[3]), m[4]); return l && { ...l, max: +m[2] }; }
  m = t.match(new RegExp(`^${NUM}\\s*${UNIT}\\.?\\s+(.+)$`, 'i')); if (m && readNumber(m[1]) > 0) return line(readNumber(m[1]), unitName(m[2]), m[3]);
  m = t.match(new RegExp(`^(.+?)\\s*[:–-]\\s*${NUM}\\s*${UNIT}\\.?$`, 'i')); if (m && readNumber(m[2]) > 0) return line(readNumber(m[2]), unitName(m[3]), m[1]);
  m = t.match(/^(splash|top|rinse|rim|add)\s+(?:of\s+|with\s+)?(.+)$/i); if (m) return line(null, m[1].toLowerCase(), m[2]);
  m = t.match(/^(.+?)\s*:\s*(splash|top|rinse|rim)$/i); if (m) return line(null, m[2].toLowerCase(), m[1]);
  m = t.match(/^(.+?)\s*:\s*(\d+)$/); if (m && /lea(f|ves)|mint|basil/i.test(m[1]) && +m[2] > 0) return line(+m[2], 'leaves', m[1]);
  return null;
}
const readSpecial = t => t.split(',').map(s => s.trim()).filter(Boolean).map(s => {
  if (/rinse$/i.test(s)) return line(null, 'rinse', s.replace(/\s*rinse$/i, ''));
  if (/rim$/i.test(s)) { const half = /half/i.test(s); return line(null, 'rim', s.replace(/half\s*/i, '').replace(/\s*rim$/i, '') + (half ? ', half rim' : '')); }
  return line(null, 'add', s);
}).filter(Boolean);

function parseMenu(text) {
  const drinks = [], problems = []; let d = null, blank = true, no = 0;
  const KEY = /^(glass(?:ware)?|ice(?: type)?|method|garnish|special|like|remember|name)\s*:\s*(.*)$/i;
  const start = name => {
    const zero = /\((zero[- ]proof|na|non[- ]alcoholic)\)/i.test(name);
    d = { name: name.replace(/\((zero[- ]proof|na|non[- ]alcoholic)\)/i, '').replace(/[:*]+$/, '').trim(), glass: '', ice: '', method: '', garnish: '', zero, lines: [] };
    drinks.push(d);
  };
  for (const raw of String(text).split(/\r?\n/)) {
    no++;
    const t = raw.replace(/\*\*/g, '').trim();
    if (!t) { blank = true; continue; }
    const head = t.match(/^#+\s*(.+)$/), body = t.replace(/^[-*•]\s*/, '');
    const key = body.match(KEY), ing = head || key ? null : readIngredient(body);
    if (head) start(head[1]);
    else if (key && /^name$/i.test(key[1])) start(key[2]);
    else if (key && d) {
      const k = key[1].toLowerCase(), v = key[2].trim();
      if (!v) { /* left empty on purpose */ }
      else if (k.startsWith('glass')) d.glass = readGlass(v);
      else if (k.startsWith('ice')) d.ice = readIce(v);
      else if (k === 'method') d.method = readMethod(v);
      else if (k === 'garnish') d.garnish = tidyGarnish(v);
      else if (k === 'special') d.lines.push(...readSpecial(v));
      else if (k === 'like') { const m = v.match(/^(.+?)\s*\((.+)\)$/); d.like = m ? { name: m[1], spec: m[2] } : { name: v, spec: '' }; }
      else if (k === 'remember') d.remember = v;
    }
    else if (ing && d) { const same = d.lines.find(l => l.name === ing.name && l.unit === ing.unit); if (same) problems.push({ no, text: t, why: 'is on this drink twice' }); else d.lines.push(ing); }
    else if (blank && !ing) start(body);
    else problems.push({ no, text: t, why: 'could not be read as an ingredient' });
    blank = false;
  }
  const seen = new Set(), good = [];
  for (const x of drinks) {
    if (!x.lines.length) { problems.push({ no: 0, text: x.name, why: 'has no ingredients, so it was left out' }); continue; }
    if (seen.has(strip(x.name))) { problems.push({ no: 0, text: x.name, why: 'is on the menu twice, so the second was left out' }); continue; }
    seen.add(strip(x.name)); x.id = strip(x.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'drink-' + good.length; good.push(x);
  }
  return { drinks: good, problems };
}

const nice = n => { if (n == null) return ''; const w = Math.floor(n), f = +(n - w).toFixed(2), g = { 0: '', .25: '¼', .5: '½', .75: '¾', .33: '⅓', .67: '⅔' }[f]; return g === undefined ? String(+n.toFixed(2)) : (w || !g ? w : '') + g; };
const pour = l => l.max ? `${nice(l.amount)} to ${pour({ ...l, amount: l.max, max: 0 })}` : l.unit === 'oz' ? nice(l.amount) + ' oz' : l.unit === 'slices' || l.unit === 'barspoon' ? l.amount + ' ' + l.unit.replace(/s$/, '') + (l.amount === 1 ? '' : 's') : l.unit === 'dash' ? l.amount + (l.amount === 1 ? ' dash' : ' dashes') : l.unit === 'drop' ? l.amount + (l.amount === 1 ? ' drop' : ' drops') : l.unit === 'leaves' ? l.amount + (l.amount === 1 ? ' leaf' : ' leaves') : l.note || l.unit;
const toText = d => [`# ${d.name}${d.zero ? ' (zero proof)' : ''}`, d.glass && 'Glass: ' + d.glass, d.ice && 'Ice: ' + d.ice, d.method && 'Method: ' + d.method,
  ...d.lines.map(l => l.amount != null ? `${l.amount}${l.max ? '-' + l.max : ''} ${l.unit} ${l.name}` : `${l.unit} ${l.name}${l.note ? ', ' + l.note : ''}`),
  d.garnish && 'Garnish: ' + d.garnish, d.like && `Like: ${d.like.name}${d.like.spec ? ` (${d.like.spec})` : ''}`, d.remember && 'Remember: ' + d.remember].filter(Boolean).join('\n');

// A drink is a list of separate facts. Each is learned, and forgotten, on its own.
const list = s => String(s || '').split(/\s*,\s*/).filter(Boolean);
const factsOf = d => [d.glass && { key: 'glass', kind: 'glass', want: d.glass }, d.ice && { key: 'ice', kind: 'ice', want: d.ice },
  ...d.lines.map(l => ({ key: 'i:' + strip(l.name) + ':' + l.unit, kind: 'pour', want: l })),
  d.method && { key: 'method', kind: 'method', want: d.method },
  ...list(d.garnish).map(g => ({ key: 'g:' + strip(g), kind: 'garnish', want: g }))].filter(Boolean);
const amountOk = (g, w) => g.unit === w.unit && (w.amount == null || Math.abs(g.amount - w.amount) < .02 || (w.max && g.amount > w.amount && g.amount <= w.max + .02));

// build = { glass, ice, method, garnish: [names], pours: [{name, unit, amount}] }
// Every fact counts once, and so does everything that should not have gone in.
function grade(d, build) {
  const left = build.pours.slice(), loose = (build.garnish || []).slice(), rows = [], facts = factsOf(d), got = new Map();
  const take = f => { const i = left.findIndex(f); return i < 0 ? null : left.splice(i, 1)[0]; };
  // Match the exact pour first, then the bottle, so a second pour of the same bottle can't steal the line.
  const pours = facts.filter(f => f.kind === 'pour');
  for (const test of [(p, w) => p.name === w.name && amountOk(p, w), (p, w) => p.name === w.name]) for (const f of pours) if (!got.get(f)) got.set(f, take(p => test(p, f.want)));
  for (const f of facts) {
    if (f.kind === 'pour') { const g = got.get(f); rows.push({ ...f, got: g, state: !g ? 'missing' : amountOk(g, f.want) ? 'right' : 'amount' }); }
    else if (f.kind === 'garnish') { const i = loose.findIndex(x => strip(x) === strip(f.want)); if (i >= 0) loose.splice(i, 1); rows.push({ ...f, got: i >= 0 ? f.want : null, state: i >= 0 ? 'right' : 'missing' }); }
    else { const g = build[f.kind]; rows.push({ ...f, got: g || null, state: g && strip(g) === strip(f.want) ? 'right' : g ? 'wrong' : 'missing' }); }
  }
  const extra = [...left.map(p => ({ kind: 'pour', got: p })), ...loose.map(g => ({ kind: 'garnish', got: g }))];
  const right = rows.filter(r => r.state === 'right').length, total = rows.length + extra.length;
  return { rows, extra, right, total, perfect: right === total };
}

// What is different between two versions of a drink with the same name.
function changes(was, now) {
  const out = [], P = l => pour(l) + ' ' + l.name;
  for (const [k, label] of [['glass', 'Glass'], ['ice', 'Ice'], ['method', 'Method']]) if (was[k] && now[k] && was[k] !== now[k]) out.push({ what: label, was: was[k], now: now[k] });
  const a = was.lines.slice(), b = [];
  for (const l of now.lines) { const i = a.findIndex(x => x.name === l.name); if (i < 0) b.push(l); else { const o = a.splice(i, 1)[0]; if (pour(o) !== pour(l)) out.push({ what: l.name, was: pour(o), now: pour(l) }); } }
  for (const l of b) { const i = a.findIndex(x => x.shelf === l.shelf); out.push(i < 0 ? { what: 'Added', was: '', now: P(l) } : { what: 'Swapped', was: P(a.splice(i, 1)[0]), now: P(l) }); }
  for (const l of a) out.push({ what: 'Gone', was: P(l), now: '' });
  if (was.garnish && now.garnish && was.garnish !== now.garnish) out.push({ what: 'Garnish', was: was.garnish, now: now.garnish });
  return out;
}

// Most drinks are one of a few skeletons. Knowing the skeleton leaves less to memorize.
const isSour = l => /lemon|lime|yuzu/i.test(l.name) && l.shelf === 'juices';
const ROLE = l => l.shelf === 'spirits' ? 'strong' : isSour(l) ? 'sour' : l.shelf === 'liqueurs' || l.shelf === 'wine' ? 'liqueur' : l.shelf === 'syrups' ? 'sweet' : l.shelf === 'bitters' ? 'bitter' : l.shelf === 'juices' || l.shelf === 'bubbles' ? 'long' : 'other';
const ozOf = l => l.unit === 'oz' ? (l.max ? (l.amount + l.max) / 2 : l.amount) : l.unit === 'top' ? 2.5 : l.unit === 'splash' ? .5 : l.unit === 'dash' ? .03 : l.unit === 'barspoon' ? .15 : 0;
const FAMILIES = {
  sour: ['Sour', 'Strong, sour and sweet, shaken cold. The Daiquiri is the plain version.'],
  daisy: ['Sour with a liqueur', 'A sour where a liqueur brings some or all of the sweetness, like a Margarita or a Sidecar.'],
  old: ['Old Fashioned', 'Spirit, a little sugar and bitters, stirred over ice.'],
  manhattan: ['Manhattan', 'Spirit with vermouth or a liqueur, stirred.'],
  negroni: ['Negroni', 'Spirit, something bitter and a fortified wine, stirred.'],
  tall: ['Tall and fizzy', 'A sour stretched with bubbles, like a Collins or a Mule.'],
  spritz: ['Spritz', 'Bubbles first, over ice in a wine glass.'],
  other: ['Its own thing', 'It follows no common template, so give it extra practice.'],
};
function familyOf(d) {
  const has = r => d.lines.some(l => ROLE(l) === r), sour = d.lines.some(isSour), fizz = d.lines.some(l => l.shelf === 'bubbles'), wine = d.lines.some(l => l.shelf === 'wine');
  if (d.glass === 'Wine' && fizz) return 'spritz';
  if (fizz && (sour || has('juice'))) return 'tall';
  if (sour) return has('liqueur') ? 'daisy' : 'sour';
  if (wine && d.lines.some(l => /campari|aperol|bitter|foro|cynar|suze|amaro/i.test(l.name) && l.shelf === 'liqueurs')) return 'negroni';
  if (!wine && d.lines.some(l => l.shelf === 'bitters') && has('sweet') && has('strong')) return 'old';
  if ((wine || has('liqueur')) && has('strong') && !d.lines.some(l => l.shelf === 'juices' || l.shelf === 'extras')) return 'manhattan';
  return 'other';
}

function stationOf(drinks) {
  const by = {}; for (const [k] of SHELVES) by[k] = [];
  for (const d of drinks) for (const l of d.lines) {
    let b = by[l.shelf].find(x => x.name === l.name);
    if (!b) by[l.shelf].push(b = { name: l.name, shelf: l.shelf, units: [] });
    if (!b.units.includes(l.unit)) b.units.push(l.unit);
  }
  return by;
}
// What a bottle can pour. Decided by the shelf, never by the answer, or the choices would give it away.
const unitsFor = b => ({ spirits: ['oz', 'rinse'], liqueurs: ['oz', 'rinse'], wine: ['oz', 'rinse'], bitters: ['dash', 'drop'], syrups: ['oz', 'splash'], juices: ['oz', 'splash'], bubbles: ['oz', 'splash', 'top'],
  extras: /mint|basil|leaves|sage/i.test(b.name) ? ['leaves'] : /taj|salt|sugar/i.test(b.name) ? ['rim'] : /foam$/i.test(b.name) ? ['top'] : /matcha/i.test(b.name) ? ['barspoon'] : /cucumber/i.test(b.name) ? ['slices'] : /meringue/i.test(b.name) ? ['rim'] : /water|espresso|cream|milk|tea|coffee|egg/i.test(b.name) ? ['oz', 'splash'] : ['add'] }[b.shelf]).concat(b.units).filter((u, i, a) => a.indexOf(u) === i);

const api = { GLASSES, ICES, METHODS, UNITS, COUNTED, SHELVES, strip, shelfOf, readIngredient, readNumber, parseMenu, toText, nice, pour, list, factsOf, grade, changes, ROLE, ozOf, FAMILIES, familyOf, stationOf, unitsFor };
if (typeof module !== 'undefined') module.exports = api; else root.BT = api;
})(typeof window !== 'undefined' ? window : globalThis);
