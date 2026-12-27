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
  ['liqueurs', /^sloe gin$|irish cream|^anisette$|schnapps$|^advocaat$|^becherovka$|^pimm/i],
  ['spirits', /smoked agave|empress|vodka|\bgin$/i],
  ['liqueurs', /liqueur|coffee brandy|limoncello|citruscello|caramel cream|rumchata/i],
  ['wine', /lambrusco|merlot|riesling|red wine|^na white wine|lillet|^ros[eé]$|sherry|port\b/i],
  ['bitters', /\bbitters\b|saline|fee foam|foamer|lavender oil/i],
  ['bubbles', /soda|pepsi|\bcola\b|sprite|\bbeer$|tonic|prosecco|champagne|sparkling|ginger (ale|beer)|cava\b|brut|\blager$|^hard cider$|^stout$/i],
  ['syrups', /syrup|cordial/i],
  ['extras', /lemonade|cilantro|\bclove\b|nutmeg|green beans?$|\bmix$|half (and|&) half|^lavender$|^ginger$|almond$|citrus$|spice$|blossom water|pepper rim$|leaves|\bmint\b|basil|rosemary|thyme|sage$|matcha|foam$|meringue|taj[ií]n|salt|sugar rim|jalape|egg|water|cream|milk|espresso|coffee$|tea$|cucumber|sugar$|pepper$|peppercorn|star anise|juniper|spices$|berries$|wedges?$|peel$|chunks?$|^orange slices$|^kiwi$|^muddled|firewater|hot apple|worcestershire|hot sauce|^butter$|olive brine/i],
  ['syrups', /syrup|agave|honey|pur[ée]e|cordial|grenadine|orgeat|shrub|simple$|\bjam$/i],
  ['juices', /juice|cider|^(lemon|lime|orange|pineapple|grapefruit|cranberry|passion fruit)$/i],
  ['wine', /vermouth|carpano|antica|lillet|sherry|port\b|cocchi|punt e mes|dolin|dubonnet|byrrh|white wine|madeira|marsala/i],
  ['liqueurs', /liqueur|juliette|benedictine|ancho|falernum|italicus|foro|amaro|campari|aperol|aperiti[fv]|aperif|triple sec|cointreau|chartreuse|maraschino|violette|mathilde|st.? ?germain|cynar|curaçao|amaretto|kahl|bitter bianco|fluere bitter|flu[eè]re bitter|dram\b|licor|cr[eè]me de|absinthe|montenegro|nonino|suze|sarti|dry cura|pernod|cassis|mr\.? black|borghetti|ramazzotti|chambord|chinola|combier|acqua di cedro|frangelico|drambuie|baileys|chocolate 43|heering|pama\b|g[ée]n[ée]py|swedish punsch|grand marnier|fernet|galliano|amer picon|k[üu]mmel|strega|averna/i],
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
  'makers': "Maker's Mark", 'makers mark': "Maker's Mark", 'titos': "Tito's", 'siete misterios mezcal': 'Siete Misterios', 'allspice dram': 'Allspice Liqueur', 'simple': 'Simple Syrup', 'yuzu curacao': 'Yuzu Curaçao', 'dry curacao': 'Dry Curaçao', 'italicized': 'Italicus', 'lillet': 'Lillet Blanc', 'blood orange puree': 'Blood Orange Purée', 'pear puree': 'Pear Purée', 'peach puree': 'Peach Purée', 'mango puree': 'Mango Purée', 'strawberry puree': 'Strawberry Purée', 'lemon': 'Lemon Juice', 'lime': 'Lime Juice',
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
  let note = half ? 'half rim' : ''; if (unit === 'add') { const m = name.match(/^([^,]+),\s*(.+)$/); if (m) { name = m[1]; note = m[2].trim(); } } // "add Blackberries, 3 muddled"
  if (!name.trim()) return null;
  const n = tidy(name);
  return { name: n, amount: COUNTED.includes(unit) ? amount : null, unit, shelf: unit === 'rim' ? 'extras' : shelfOf(n), ...(note ? { note } : {}) };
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
  const KEY = /^(glass(?:ware)?|ice(?: type)?|method|garnish|special|like|remember|base|taste|season|from|name)\s*:\s*(.*)$/i;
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
      else if (k === 'base') d.base = v;
      else if (k === 'taste') d.taste = v;
      else if (k === 'season') d.season = v;
      else if (k === 'from') { const [by, url] = v.split(/\s*\|\s*/); d.from = { by, url: /^https:\/\/[^\s"'<>]+$/.test(url || '') ? url : '' }; }
    }
    else if (ing && d) { const same = d.lines.find(l => l.name === ing.name && l.unit === ing.unit); if (same) problems.push({ no, text: t, why: 'is on this drink twice' }); else d.lines.push(ing); }
    else if (blank && !ing) start(body);
    else problems.push({ no, text: t, why: 'could not be read as an ingredient' });
    blank = false;
  }
  // "Float the amaretto" or "Drizzle the crème de mûre" in the note means that bottle goes in after straining.
  for (const x of drinks) { const f = strip(x.remember || '').match(/(?:float|drizzle) the ([^,;]+?)(?= on\b| over\b| last\b| a new\b|,|;|$)/); if (f) for (const l of x.lines) if (strip(l.name).includes(f[1]) || f[1].includes(strip(l.name))) l.last = true; }
  const seen = new Set(), good = [];
  for (const x of drinks) {
    if (!x.lines.length) { problems.push({ no: 0, text: x.name, why: 'has no ingredients, so it was left out' }); continue; }
    if (seen.has(strip(x.name))) { problems.push({ no: 0, text: x.name, why: 'is on the menu twice, so the second was left out' }); continue; }
    seen.add(strip(x.name)); x.id = strip(x.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'drink-' + good.length; good.push(x);
  }
  return { drinks: good, problems };
}

const nice = n => { if (n == null) return ''; const w = Math.floor(n), f = +(n - w).toFixed(2), g = { 0: '', .25: '¼', .5: '½', .75: '¾', .33: '⅓', .67: '⅔' }[f]; return g === undefined ? String(+n.toFixed(2)) : (w || !g ? w : '') + g; };
const pour = l => l.fill ? `top with ${nice(l.fill)} oz` : l.max ? `${nice(l.amount)} to ${pour({ ...l, amount: l.max, max: 0 })}` : l.unit === 'oz' ? nice(l.amount) + ' oz' : l.unit === 'slices' || l.unit === 'barspoon' ? nice(l.amount) + ' ' + l.unit.replace(/s$/, '') + (l.amount <= 1 ? '' : 's') : l.unit === 'dash' ? l.amount + (l.amount === 1 ? ' dash' : ' dashes') : l.unit === 'drop' ? l.amount + (l.amount === 1 ? ' drop' : ' drops') : l.unit === 'leaves' ? l.amount + (l.amount === 1 ? ' leaf' : ' leaves') : l.note || l.unit;
const toText = d => [`# ${d.name}${d.zero ? ' (zero proof)' : ''}`, d.glass && 'Glass: ' + d.glass, d.ice && 'Ice: ' + d.ice, d.method && 'Method: ' + d.method, d.base && 'Base: ' + d.base, d.taste && 'Taste: ' + d.taste, d.season && 'Season: ' + d.season,
  ...d.lines.map(l => l.amount != null ? `${l.amount}${l.max ? '-' + l.max : ''} ${l.unit} ${l.name}` : `${l.unit} ${l.name}${l.note ? ', ' + l.note : ''}`),
  d.garnish && 'Garnish: ' + d.garnish, d.like && `Like: ${d.like.name}${d.like.spec ? ` (${d.like.spec})` : ''}`, d.remember && 'Remember: ' + d.remember, d.from && `From: ${d.from.by}${d.from.url ? ' | ' + d.from.url : ''}`].filter(Boolean).join('\n');

// A drink is a list of separate facts. Each is learned, and forgotten, on its own.
const list = s => String(s || '').split(/\s*,\s*/).filter(Boolean);
const factsOf = d => [d.glass && { key: 'glass', kind: 'glass', want: d.glass }, d.ice && { key: 'ice', kind: 'ice', want: d.ice },
  ...d.lines.map(l => ({ key: 'i:' + strip(l.name) + ':' + l.unit, kind: 'pour', want: l })),
  d.method && { key: 'method', kind: 'method', want: d.method },
  ...list(d.garnish).map(g => ({ key: 'g:' + strip(g), kind: 'garnish', want: g }))].filter(Boolean);
// A printed menu often says what goes in but not how much. Then any pour of the right bottle is right.
const measured = d => d.lines.some(l => l.amount != null);
// A line without an amount still has a sensible most: one egg white is about an ounce. A printed menu's bottles have no such line.
const most = w => /egg white/i.test(w.name) ? 1 : /egg/i.test(w.name) ? 2 : w.shelf === 'extras' ? 1.5 : Infinity;
const amountOk = (g, w) => w.unit === 'add' && (g.unit !== 'oz' || g.amount == null || g.amount <= most(w) + .02) || g.unit === w.unit && (w.amount == null || Math.abs(g.amount - w.amount) < .02 || (w.max && g.amount > w.amount && g.amount <= w.max + .02));

// ---- Where and when each thing goes in ----
// rim and rinse: the empty serving glass. base: the tin or the mixing glass (or the glass, for built drinks). last: after straining. free: either way is fine.
const MIXED = m => /shake|stir/i.test(m || ''), FROTH = /egg|aquafaba|foam/i;
function stage(l, d) {
  if (l.unit === 'rim') return /meringue/i.test(l.name) ? 'last' : 'rim';
  if (l.unit === 'rinse') return d.lines.slice(0, d.lines.indexOf(l)).some(x => x.unit !== 'rim') ? 'free' : 'rinse';
  if (l.last) return 'last'; if (!MIXED(d.method)) return l.unit === 'top' ? 'last' : 'base';
  if (l.shelf === 'bubbles' || l.unit === 'top' && !/milk/i.test(l.name)) return 'last';
  return l.unit === 'add' || l.unit === 'splash' || l.shelf === 'bitters' && d.lines.some(x => FROTH.test(x.name)) ? 'free' : 'base';
}
const STAGES = ['rim', 'rinse', 'base', 'free', 'last'], inOrder = d => { const at = l => { const s = stage(l, d); return s === 'free' ? (l.unit === 'rinse' ? 4 : 2) : STAGES.indexOf(s); }; return d.lines.map((l, i) => [l, at(l), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]); };
// A twist or a sprig needs a drink to sit on. A wheel or a wedge can go on the rim before.
const needsDrink = g => !/wheel|wedge|slice|half|dried|dehydrated|chip|spear|fan\b/i.test(g);
const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
// The build in words, in the order a bartender does it.
function steps(d) {
  if (!d.method) return []; const ls = inOrder(d), of = s => ls.filter(l => stage(l, d) === s), out = [], glass = d.glass ? { Rocks: 'rocks glass', Coupe: 'coupe', Martini: 'martini glass', Collins: 'Collins glass', Wine: 'wine glass', 'Nick & Nora': 'Nick & Nora', Flute: 'flute', Mug: 'mug' }[d.glass] || d.glass + ' glass' : 'glass', nm = l => l.name;
  const mixed = MIXED(d.method), stir = /stir/i.test(d.method), late = l => stage(l, d) === 'last' || stage(l, d) === 'free' && l.unit === 'rinse', base = ls.filter(l => ['base', 'free'].includes(stage(l, d)) && !late(l));
  for (const l of of('rim')) out.push(`Rim ${/half/.test(l.note || '') ? 'half the' : 'the'} ${glass}: ${nm(l)}.`); for (const l of of('rinse')) out.push(`Rinse the empty ${glass} with ${nm(l)} and tip out the rest.`);
  const ice = d.ice && d.ice !== 'None' ? { 'Big rock': 'one big rock', Spear: 'an ice spear', Crushed: 'crushed ice', Cubes: 'fresh cubes' }[d.ice] || d.ice.toLowerCase() : '';
  if (ice) out.push(`Put ${ice} in the ${glass}.`);
  if (base.length) out.push(mixed ? `Into the ${stir ? 'mixing glass' : 'tin'}: ${and(base.map(nm))}.` : `Pour into the ${glass}: ${and(base.map(nm))}.`);
  if (mixed) out.push(`${/muddle/i.test(d.method) ? 'Muddle, then shake' : stir ? 'Stir' : 'Shake'} with ice and ${/double/i.test(d.method) ? 'double strain' : 'strain'} into the ${glass}.`);
  for (const l of ls.filter(late)) out.push(l.unit === 'top' ? `Top with ${nm(l)}.` : l.last ? `Pour the ${nm(l)} over the top.` : l.unit === 'rinse' ? `Finish with a little ${nm(l)}.` : l.unit === 'rim' ? `Rim: ${nm(l)}.` : `Add the ${nm(l)}.`);
  if (list(d.garnish).length) out.push(`Garnish: ${and(list(d.garnish))}.`); return out;
}
// Why a pour or a garnish is right but went in at the wrong moment. Pours without a time (older saves) are never faulted.
function mistimed(l, g, d, b) {
  const s = stage(l, d), did = MIXED(b.method), verb = /stir/i.test(b.method) ? 'stirred' : 'shook';
  if ((s === 'rim' || s === 'rinse') && g.late) return `the drink was already in the glass. A ${s} goes on the empty glass`;
  if (MIXED(d.method) && did) {
    if (s === 'base' && g.late) return `it went in after you ${verb}, so it never got mixed or chilled`;
    if (s === 'last' && g.early) return l.shelf === 'bubbles' ? `you ${verb} it with the rest. The fizz goes flat, and a tin can burst open. Add it after straining` : `you ${verb} it with the rest. It goes on top after straining`;
  }
  // Ginger beer first and dark rum floated on it is a proper build too.
  if (!MIXED(d.method) && !did && s === 'last' && g.first && (l.last || d.lines.some(x => x.shelf === 'spirits' && ozOf(x) >= 1) && !d.lines.some(x => /dark|black|goslings/i.test(x.name) && x.shelf === 'spirits'))) return 'it went in first. Pour it last, so it fills the glass and keeps its fizz';
  return '';
}
const MORE = { strong: 'the drink is stronger than it should be', liqueur: 'it takes over the drink', sour: 'the drink turns sharp', sweet: 'the drink turns too sweet', bitter: 'the bitters take over', long: 'the drink is washed out' }, LESS = { strong: 'the drink is weak and everything else sticks out', liqueur: 'its flavor goes missing', sour: 'the drink is flat and too sweet', sweet: 'the drink is too sharp', bitter: 'the drink loses its depth', long: 'the drink is too strong and short' };
// One plain reason for a miss, or nothing when there is nothing useful to say.
function why(r, d, b) {
  if (r.state === 'order') return '';
  if (r.kind === 'pour') { const g = r.got, w = r.want; if (!g) return ''; if (g.unit !== w.unit) return w.unit === 'add' ? /egg white/i.test(w.name) ? 'one egg white is about an ounce' : 'that is far more than the drink can take' : w.unit === 'top' ? 'fill to the top instead of measuring' : w.unit === 'rinse' ? 'only coat the glass and tip it out' : ''; if (w.amount == null) return ''; const up = g.amount > (w.max || w.amount), t = up ? g.amount / (w.max || w.amount) : w.amount / g.amount, role = (up ? MORE : LESS)[ROLE(w)]; return role ? `${up && Math.abs(t - 2) < .01 ? 'twice as much: ' : !up && Math.abs(t - 2) < .01 ? 'half as much: ' : ''}${role}` : ''; }
  if (r.kind === 'ice' && r.got) return r.want === 'None' ? 'it is served up. Ice is only for mixing' : '';
  if (r.kind !== 'method' || !r.got) return '';
  const w = r.want, g = r.got, S = /shake/i, T = /stir/i, D2 = /double/i;
  if (S.test(w) && !S.test(g)) return d.lines.some(l => isSour(l) || l.shelf === 'juices') ? 'juice needs a hard shake to blend and chill' : 'shaking gives it the chill and the texture';
  if (T.test(w) && S.test(g)) return 'shaking makes it cloudy and adds more water. Stirring keeps it clear and silky'; if (T.test(w)) return 'it needs chilling and water from the stir before it is served';
  if (!MIXED(w)) return d.lines.some(l => l.shelf === 'bubbles') ? 'it is mixed in the glass, so the fizz stays' : 'it is mixed in the glass it is served in';
  if (/muddle/i.test(w) !== /muddle/i.test(g)) return /muddle/i.test(w) ? 'muddle first to press out the flavor' : 'there is nothing to muddle here'; return D2.test(w) ? 'the second strainer catches ice chips and pulp' : 'one strainer is enough here';
}

// build = { glass, ice, method, garnish: [names], early: [garnishes put on too soon], pours: [{name, unit, amount, late, first}], slips: [mistakes that were fixed] }
// late: the drink was already in the glass. first: nothing was in the glass before it.
// Every fact counts once, and so does everything that should not have gone in.
function grade(d, build) {
  const left = []; for (const p of build.pours) { const o = left.find(x => x.name === p.name && x.unit === p.unit), t = { ...p, late: p.late === true, early: p.late === false, first: !!p.first }; if (!o) left.push(t); else { if (p.amount != null) o.amount = +((o.amount || 0) + p.amount).toFixed(2); o.late = o.late || t.late; o.early = o.early || t.early; o.first = o.first || t.first; } }
  const loose = (build.garnish || []).slice(), rows = [], facts = factsOf(d), got = new Map();
  const take = f => { const i = left.findIndex(f); return i < 0 ? null : left.splice(i, 1)[0]; };
  // Match the exact pour first, then the bottle, so a second pour of the same bottle can't steal the line.
  const pours = facts.filter(f => f.kind === 'pour');
  for (const test of [(p, w) => p.name === w.name && amountOk(p, w), (p, w) => p.name === w.name]) for (const f of pours) if (!got.get(f)) got.set(f, take(p => test(p, f.want)));
  for (const f of facts) {
    if (f.kind === 'pour') { const g = got.get(f); const off = g ? mistimed(f.want, g, d, build) : ''; rows.push({ ...f, got: g, stage: stage(f.want, d), off, state: !g ? 'missing' : !amountOk(g, f.want) ? 'amount' : off ? 'order' : 'right' }); }
    else if (f.kind === 'garnish') { const i = loose.findIndex(x => strip(x) === strip(f.want)); if (i >= 0) loose.splice(i, 1); const soon = i >= 0 && (build.early || []).some(x => strip(x) === strip(f.want)); rows.push({ ...f, got: i >= 0 ? f.want : null, off: soon ? 'it went on before the drink was in the glass' : '', state: i < 0 ? 'missing' : soon ? 'order' : 'right' }); }
    else { const g = build[f.kind]; rows.push({ ...f, got: g || null, state: g && strip(g) === strip(f.want) ? 'right' : g ? 'wrong' : 'missing' }); }
  }
  const extra = [...left.map(p => ({ kind: 'pour', got: p })), ...loose.map(g => ({ kind: 'garnish', got: g }))];
  const right = rows.filter(r => r.state === 'right').length, total = rows.length + extra.length;
  const perfect = right === total; return { rows, extra, right, total, perfect, first: perfect && !(build.slips || []).length };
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
const ozOf = l => l.unit === 'oz' ? (l.max ? (l.amount + l.max) / 2 : l.amount) : l.unit === 'top' ? (l.shelf === 'bitters' ? .03 : 2.5) : l.unit === 'splash' ? .5 : l.unit === 'dash' ? .03 : l.unit === 'barspoon' ? .15 : 0;
// For the picture and the taste of a drink with no amounts only. A guess is never shown, asked or graded.
const volOf = l => l.unit !== 'add' ? ozOf(l) : { spirits: 2, liqueurs: .75, wine: 1, syrups: .5, juices: isSour(l) ? .75 : 1, bitters: .03, bubbles: 2.5 }[l.shelf] || (/espresso|coffee|\btea\b|milk|lemonade|half (and|&) half|^cream$|coconut cream|\bmix$/i.test(l.name) ? 1 : 0);
const FAMILIES = {
  savory: ['Savory', 'Tomato juice or brine with hot and salty seasoning. Build the seasoning first, then taste it.'],
  sour: ['Sour', 'Strong, sour and sweet. The Daiquiri is the plain version.'],
  daisy: ['Sour with a liqueur', 'A sour where a liqueur brings some or all of the sweetness, like a Margarita or a Sidecar.'],
  old: ['Old Fashioned', 'Spirit, a little sugar and bitters, stirred over ice.'],
  manhattan: ['Manhattan', 'Spirit with vermouth or a liqueur, stirred.'],
  negroni: ['Negroni', 'Spirit, something bitter and a fortified wine, stirred.'],
  tall: ['Tall and fizzy', 'A sour stretched with bubbles, like a Collins or a Mule.'],
  spritz: ['Spritz', 'Bubbles first, over ice in a wine glass.'],
  highball: ['Highball', 'One spirit stretched with something long, built over ice.'],
  other: ['Its own thing', 'It follows no common template, so give it extra practice.'],
};
const SAVORY = /tomato juice|clamato/i;
function familyOf(d) {
  const has = r => d.lines.some(l => ROLE(l) === r), sour = d.lines.some(isSour), fizz = d.lines.some(l => l.shelf === 'bubbles'), wine = d.lines.some(l => l.shelf === 'wine');
  if (SAVORY.test(d.lines.map(l => l.name).join('|'))) return 'savory'; if (d.glass === 'Wine' && fizz) return 'spritz';
  if (fizz && (sour || has('juice'))) return 'tall';
  if (sour) return has('liqueur') ? 'daisy' : 'sour'; if (/build/i.test(d.method) && d.ice !== 'None' && has('strong') && d.lines.some(l => l.unit === 'top') && d.lines.filter(l => l.shelf === 'spirits').length === 1 && !has('liqueur') && !wine) return 'highball';
  if (wine && d.lines.some(l => /campari|aperol|bitter|foro|cynar|suze|amaro/i.test(l.name) && l.shelf === 'liqueurs')) return 'negroni';
  if (!wine && d.lines.some(l => l.shelf === 'bitters') && has('sweet') && has('strong')) return 'old';
  if ((wine || has('liqueur')) && has('strong') && !d.lines.some(l => l.shelf === 'juices' || l.shelf === 'extras')) return 'manhattan';
  return 'other';
}

// Which spirit a drink is built on: the biggest pour of a spirit. A tie counts for both, like a drink with an ounce of gin and an ounce of tequila.
const SPIRITS = [
  ['vodka', 'Vodka', /vodka|tito|ketel one|absolut|stoli|grey goose|belvedere|chopin|smirnoff|skyy|haku|\bcrop\b/i],
  ['gin', 'Gin', /\bgin\b|tanqueray|sipsmith|hendrick|bombay|beefeater|plymouth|farmer'?s|empress|monkey 47|botanist/i],
  ['rum', 'Rum', /\brh?um\b|bacardi|gosling|zacapa|barrilito|mount gay|cruzan|diplom[aá]tico|appleton|cacha[cç]a|captain morgan|havana club/i],
  ['mezcal', 'Mezcal', /mezcal|siete misterios|del maguey|smoked agave/i],
  ['tequila', 'Tequila', /tequila|hornitos|patr[oó]n|casamigos|lalo|cazadores|don julio|espol[oò]n|herradura|milagro|reposado|a[nñ]ejo|blanco/i],
  ['scotch', 'Scotch', /scotch|glen(fiddich|livet|morangie|fiddle)|laphroaig|lagavulin|ardbeg|talisker|monkey shoulder|dewar|macallan|johnnie walker|chivas/i],
  ['bourbon', 'Bourbon', /^(?!.*\brye\b).*(bourbon|maker'?s|woodford|four roses|knob creek|bulleit|buffalo trace|jim beam|wild turkey|old forester|elijah craig|evan williams|angel'?s envy|basil hayden)/i],
  ['rye', 'Rye', /\brye\b|old overholt|rittenhouse|whistlepig|bhakta/i],
  ['whiskey', 'Irish and other whiskey', /whisk|jameson|jack daniel|tullamore|bushmills|redbreast|powers|suntory|\btoki\b|nikka/i],
  ['cognac', 'Cognac', /cognac|hennessy|courvoisier|r[eé]my|martell|pierre ferrand/i],
  ['brandy', 'Brandy', /brandy|applejack|calvados|armagnac|pisco|kirsch|eau de vie|grappa|st\.? george pear/i],
  ['other', 'Liqueurs, wine and more', null], ['zero', 'Zero proof', null],
];
// One line for each list, so anyone can see why a drink is in it.
const SPIRIT_RULE = { vodka: 'Vodka is the biggest pour of spirit.', gin: 'Gin is the biggest pour of spirit.', rum: 'Rum is the biggest pour of spirit. Cachaça and rhum agricole count as rum.', mezcal: 'Mezcal is the biggest pour of spirit.', tequila: 'Tequila is the biggest pour of spirit.', scotch: 'Scotch is the biggest pour of spirit.', bourbon: 'Bourbon is the biggest pour of spirit.', rye: 'Rye is the biggest pour of spirit.', whiskey: 'Irish, Japanese, Canadian and blended whiskey.', cognac: 'Cognac is the biggest pour of spirit.', brandy: 'Apple, pear and cherry brandy, pisco, and any brandy that is not cognac.', other: 'Led by a liqueur, vermouth, wine or beer instead of a base spirit.', zero: 'Made without alcohol.' };
const spiritKey = n => (SPIRITS.find(s => s[2] && s[2].test(n)) || [])[0];
function spiritsOf(d) {
  if (d.zero) return ['zero']; const said = d.base && (SPIRITS.find(s => strip(s[1]) === strip(d.base)) || [])[0] || d.base && (spiritKey(d.base) || /liqueur|wine|other/i.test(d.base) && 'other'); if (said) return [said];
  const sum = {}; let rest = 0; for (const l of d.lines) { const oz = ozOf(l), k = l.shelf === 'spirits' && l.unit !== 'top' && spiritKey(l.name); if (k) sum[k] = (sum[k] || 0) + oz; else if (['spirits', 'liqueurs', 'wine'].includes(l.shelf)) rest = Math.max(rest, oz); }
  const top = Math.max(0, ...Object.values(sum)); if (!Object.keys(sum).length || rest >= top * 2 && rest > 1) return ['other']; return SPIRITS.map(s => s[0]).filter(k => sum[k] !== undefined && sum[k] >= top - .01);
}

// What a drink tastes like, worked out from the pours, so "something sweet with vodka" has an answer. A drink can be several.
// A "Taste: sweet, spicy" line in the recipe settles it by hand.
const TASTES = [['sweet', 'Sweet'], ['tart', 'Tart'], ['bitter', 'Bitter'], ['strong', 'Strong'], ['fruity', 'Fruity'], ['fresh', 'Fresh and herbal'], ['spicy', 'Spicy'], ['smoky', 'Smoky'], ['cozy', 'Warm spice'], ['savory', 'Savory'], ['dessert', 'Dessert'], ['fizzy', 'Fizzy']];
const sugarOf = l => { const n = l.name; if (/grapefruit|walnut bitters/i.test(n) && l.shelf !== 'syrups' && l.shelf !== 'liqueurs') return .3; if (l.shelf === 'syrups') return /shrub|pur[ée]e/i.test(n) ? .6 : 1; if (l.shelf === 'liqueurs') return BITTER.test(n) ? .35 : /dry cura|yuzu cura|cointreau|combier|triple sec|chartreuse|absinthe|italicus/i.test(n) ? .5 : .75; if (l.shelf === 'juices') return isSour(l) || SAVORY.test(n) ? 0 : /cranberry|kalamansi|pomegranate/i.test(n) ? .35 : .4; if (l.shelf === 'wine') return /sweet|port|antica|lillet|bianco/i.test(n) ? .35 : .05; if (l.shelf === 'extras') return /cream(?!y)|almond milk|apple juice|sugar|lemonade/i.test(n) ? .5 : 0; if (l.shelf === 'bubbles') return /ginger beer|cider|soda$/i.test(n) && !/soda water/i.test(n) ? .25 : /tonic/i.test(n) ? .2 : .08; return /vanilla|chocolate vodka|coconut rum|jameson orange/i.test(n) ? .3 : 0; };
const BITTER = /campari|aperol|amaro|nonino|montenegro|cynar|suze|foro|bitter|aperiti[fv]|sarti|fernet/i;
function tastesOf(d) {
  if (d.taste) { const t = list(d.taste).map(strip), k = TASTES.filter(([k, n]) => t.includes(k) || t.includes(strip(n))).map(x => x[0]); if (k.length) return k; }
  const L = d.lines, paper = !measured(d), oz = l => paper ? volOf(l) || .25 : l.unit === 'barspoon' ? .17 : l.unit === 'add' ? .25 : ozOf(l), sum = f => L.filter(f).reduce((s, l) => s + oz(l), 0), all = L.map(l => l.name).join(' | '), out = new Set();
  const sugar = L.reduce((s, l) => s + oz(l) * sugarOf(l), 0), acid = sum(isSour) + .35 * sum(l => /grapefruit juice|kalamansi/i.test(l.name)) + .3 * sum(l => /shrub/i.test(l.name)), total = sum(l => l.shelf !== 'bitters'), booze = sum(l => l.shelf === 'spirits' || l.shelf === 'liqueurs' || l.shelf === 'wine'), base = sum(l => l.shelf === 'spirits'), bubbles = sum(l => l.shelf === 'bubbles');
  const neat = !d.zero && !bubbles && !/lemonade/i.test(all) && booze >= total * .8 && base >= 1 && acid < .4, bit = sum(l => BITTER.test(l.name) && l.shelf === 'liqueurs');
  if (!(neat && bit >= .75) && (sugar >= .7 && sugar - acid >= .4 || sugar >= 1 && sugar >= acid * 1.35)) out.add('sweet'); if (acid >= .5 && sugar - acid < .4) out.add('tart');
  if (bit >= .5 && bit >= sugar * .4 || /aperiti[fv]/i.test(all) && bit >= .5) out.add('bitter');
  if (sum(l => (/pur[ée]e|berr|peach|juliette|passion|chinola|pear|apple|lychee|pineapple|mango|pomegranate|pama|cassis|chambord|cherry liqueur|banana|apricot|tangerine|orange juice|blood orange|pamplemousse|strawberr|watermelon|raspberr|fig|m[uû]re|sangria|coconut/i.test(l.name)) && l.shelf !== 'bitters') >= .25) out.add('fruity');
  if (/mint|basil|rosemary|sage|thyme|cucumber|cilantro|chartreuse|benedictine|absinthe|matcha|\btea\b|earl grey|elderflower|st\.? germain|hibiscus|lavender|violette|ancho verde|italicus|veggie|rose ?bud|juniper/i.test(all)) out.add('fresh');
  if (/ghost|habanero|jalape|ancho|spicy|firewater|szechuan|gochujang|chil[ei]|taj[ií]n|peppercorn salt|ginger/i.test(all)) out.add('spicy');
  if (/mezcal|siete misterios|laphroaig|peated|smoked|smoky/i.test(all + d.garnish)) out.add('smoky');
  if (/cinnamon|allspice|pimento|walnut|clove|mulling|spiced|cardamom|falernum|nutmeg|spiced pear/i.test(all + ' ' + d.garnish)) out.add('cozy');
  if (/espresso|ristretto|half (and|&) half|chocolate|cacao|cream\b|baileys|coffee|kahl|frangelico|pistachio|meringue|vanilla almond|coconut (cream|pur)|banana|vanilla vodka/i.test(all)) out.add('dessert');
  if (/tomato juice|clamato|olive brine|worcestershire|celery salt/i.test(all)) out.add('savory');
  if (neat && !out.has('dessert')) out.add('strong');
  if (bubbles >= .5) { if (!out.size && sugar > .3) out.add('sweet'); out.add('fizzy'); }
  if (!out.size) out.add(sugar > acid && sugar > .25 ? 'sweet' : base || booze >= 2 ? 'strong' : 'fresh'); return TASTES.map(t => t[0]).filter(k => out.has(k));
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

// ---- Your glasses: the same recipe, resized to fill a glass ----
// A size is the finished drink: what fits with the fresh ice already in. Water from shaking or stirring is a share of what goes in the tin.
// Rough strength of an ingredient, only used to work out how much water the ice adds.
const abvOf = l => { const n = strip(l.name); if (/\bna\b|non alc|zero|0%/.test(n)) return 0;
  if (l.shelf === 'spirits') return /overproof|cask|barrel proof|bonded|navy/.test(n) ? .5 : .4; if (l.shelf === 'bitters') return .45; if (l.shelf === 'wine') return /vermouth|sherry|port|lillet|cocchi|madeira/.test(n) ? .17 : .12;
  return l.shelf !== 'liqueurs' ? 0 : /absinthe/.test(n) ? .6 : /green chartreuse/.test(n) ? .55 : /cointreau|chartreuse|benedictine|drambuie|grand marnier|fernet/.test(n) ? .4 : /nonino|maraschino|triple sec|curacao/.test(n) ? .32 : /aperol|falernum/.test(n) ? .11 : .24; };
// Zero proof means nothing with alcohol in it. The one exception (Thomas, December 2026): up to six dashes of Angostura.
const noAlcohol = d => !!d.zero && d.lines.every(l => l.name === 'Angostura Bitters' && l.unit === 'dash' || !(abvOf(l) > 0) && !/\b(prosecco|champagne|sparkling wine|lager|stout|hard cider)\b/i.test(l.name.replace(/.*\b(na|non.alcoholic|alcohol.free)\b.*/i, ''))) && d.lines.reduce((n, l) => n + (l.shelf === 'bitters' && l.unit === 'dash' && /angostura/i.test(l.name) ? l.amount || 0 : 0), 0) <= 6;
const isFill = l => l.unit === 'top' && (l.shelf === 'bubbles' || /juice|tea|lemonade/i.test(l.name)), inTin = l => l.shelf !== 'bubbles' && l.unit !== 'top' && !l.last;
// Dave Arnold's measured curves (Liquid Intelligence, 2014): water added, as a share of the mix, from the strength of the mix.
const CURVE = { shaken: x => -1.567 * x * x + 1.742 * x + .203, stirred: x => -1.21 * x * x + 1.246 * x + .145 };
function dilution(d, melt = {}) {
  const m = d.method || '', how = /shake/i.test(m) ? 'shaken' : /stir/i.test(m) ? 'stirred' : m ? 'built' : d.lines.some(l => l.shelf === 'juices' || /cream|egg/i.test(l.name)) ? 'shaken' : 'stirred', mix = d.lines.filter(inTin), v = mix.reduce((s, l) => s + ozOf(l), 0);
  const abv = v && !d.zero ? mix.reduce((s, l) => s + ozOf(l) * abvOf(l), 0) / v : 0;
  return { how, abv, guessed: !m, own: how !== 'built' && melt.drink && melt.drink[d.id] != null, should: how === 'built' ? 0 : CURVE[how](abv), rate: how === 'built' ? 0 : melt.drink && melt.drink[d.id] != null ? melt.drink[d.id] / 100 : melt.by === 'own' && (how === 'shaken' ? melt.shake : melt.stir) != null ? (how === 'shaken' ? melt.shake : melt.stir) / 100 : CURVE[how](abv) };
}
// What ends up in the glass before any topper: water added, volume and strength.
function finish(d, melt) { const m = dilution(d, melt), tin = d.lines.filter(inTin).reduce((s, l) => s + ozOf(l), 0); return { ...m, tin, water: tin * m.rate, total: tin * (1 + m.rate), strength: m.abv / (1 + m.rate), topped: d.lines.some(l => !inTin(l) && l.shelf !== 'bitters') }; }

// A second opinion, only where the published balance ranges give a real reason. Sugar and acid are in grams per 100 ml, as [least, most] it could be,
// and nothing is said unless the drink is out of range even with the kindest guess. Ranges: Dave Arnold, Liquid Intelligence (2014).
const TARGET = { shaken: { sugar: [5, 8.9], acid: [.76, .94] }, stirred: { sugar: [3.7, 5.6] } };
const sugarIn = l => { const n = strip(l.name); return l.shelf === 'syrups' ? (/simple/.test(n) ? [61.5, 61.5] : /puree|cordial|jam|mix|sour/.test(n) ? null : [45, 85]) : l.shelf === 'liqueurs' ? (/cointreau|triple sec/.test(n) ? [22, 30] : /absinthe/.test(n) ? [0, 1] : [15, 45]) : l.shelf === 'wine' ? (/dry/.test(n) ? [1, 5] : [10, 20]) : /^(fresh )?(lemon|lime)( juice)?$/.test(n) ? [1.6, 1.6] : /orange juice/.test(n) ? [8, 13] : /grapefruit juice/.test(n) ? [7, 11] : /pineapple juice/.test(n) ? [10, 15] : l.shelf === 'juices' ? null : ['spirits', 'bitters'].includes(l.shelf) ? [0, 0] : null; };
const acidIn = l => { const n = strip(l.name); return /^(fresh )?(lemon|lime)( juice)?$/.test(n) ? [6, 6] : /orange juice/.test(n) ? [.6, 1.1] : /grapefruit juice/.test(n) ? [1.5, 2.6] : /pineapple juice/.test(n) ? [.6, 1.1] : l.shelf === 'wine' ? [.4, .7] : /citruscello|shrub/.test(n) ? null : l.shelf === 'syrups' && !/simple|demerara|cinnamon|vanilla|honey|agave|maple|orgeat|walnut|earl grey|ginger/.test(n) ? [0, 1.2] : [0, 0]; };
function balance(d) {
  if (d.zero || !measured(d)) return null; const m = dilution(d), T = TARGET[m.how], ls = d.lines.filter(l => ozOf(l) > .04 || l.unit === 'add'); if (!T || m.guessed || ls.some(l => !inTin(l) || l.max || !['oz', 'dash'].includes(l.unit) && volOf(l) > .04) || d.lines.some(l => !inTin(l) || /egg|cream|foam|milk|coconut|aquafaba/i.test(l.name))) return null;
  const v = ls.reduce((s, l) => s + ozOf(l), 0) * (1 + m.rate), add = f => { const o = [0, 0]; for (const l of ls) { const r = f(l); if (!r) return null; o[0] += r[0] * ozOf(l) / v; o[1] += r[1] * ozOf(l) / v; } return o; }; const sugar = add(sugarIn), acid = add(acidIn); return sugar && acid && { how: m.how, sugar, acid, T, v, strength: m.abv / (1 + m.rate) };
}
function opinion(d) {
  const b = balance(d); if (!b) return null; const sour = l => l.unit === 'oz' && (acidIn(l) || [0])[0] >= 6, syrup = l => l.unit === 'oz' && l.shelf === 'syrups'; if (b.how === 'shaken' ? !d.lines.some(sour) : !d.lines.some(syrup) || d.lines.some(l => ['liqueurs', 'wine', 'juices'].includes(l.shelf))) return null;
  const off = (r, t) => (!t ? 0 : r[0] > t[1] * 1.08 ? 1 : r[1] < t[0] * .92 ? -1 : 0), miss = x => { const o = (r, t) => (t ? Math.max(0, r[0] / t[1] - 1, 1 - r[1] / t[0]) : 0); return o(x.sugar, x.T.sugar) + o(x.acid, x.T.acid); }, why = { sugar: off(b.sugar, b.T.sugar), acid: off(b.acid, b.T.acid) }; if (!why.sugar && !why.acid) return null;
  // The smallest change that fixes it: up to half an ounce either way on the citrus and the syrup, never on the spirit.
  const so = d.lines.findIndex(sour), sy = d.lines.findIndex(syrup), steps = [0, -.25, .25, -.5, .5]; let best = null;
  for (const a of so < 0 ? [0] : steps) for (const c of sy < 0 && b.how === 'stirred' ? [0] : steps) { if (!a && !c) continue; const lines = d.lines.map((l, i) => (i === so && a ? { ...l, amount: l.amount + a } : i === sy && c ? { ...l, amount: l.amount + c } : l)); if (sy < 0 && c > 0) lines.push({ name: 'Simple Syrup', shelf: 'syrups', unit: 'oz', amount: c }); else if (sy < 0 && c) continue; if (lines.some(l => l.unit === 'oz' && l.amount < .25)) continue;
    const nb = balance({ ...d, lines }); if (!nb || off(nb.sugar, nb.T.sugar) || off(nb.acid, nb.T.acid)) continue; const cost = miss(nb) * 4 + Math.abs(a) + Math.abs(c); if (!best || cost < best.cost - 1e-9) best = { cost, lines, now: nb }; }
  return best && { ...b, why, lines: best.lines, now: best.now, changed: best.lines.filter(l => !d.lines.includes(l)).map(l => ({ l, was: d.lines.find(o => o.name === l.name) })) };
}
// Returns the resized drink, or { no: why } when it can't be done honestly.
function fit(d, size, melt) {
  if (!(size > 0)) return { no: 'No size yet for this glass.' }; if (!measured(d)) return { no: 'This recipe has no amounts to resize.' };
  const lost = d.lines.find(l => l.unit === 'add' && volOf(l) > .05); if (lost) return { no: `${lost.name} has no amount on this recipe, so it can’t be resized.` };
  const { rate, how, guessed, abv } = dilution(d, melt), grow = l => (inTin(l) ? 1 + rate : 1), vol = ls => ls.reduce((s, l) => s + (isFill(l) ? 0 : l.unit === 'top' && l.shelf !== 'bitters' ? 0 : ozOf(l) * grow(l)), 0), fills = d.lines.filter(isFill);
  const now = vol(d.lines), room = size - (fills.length ? 1 : 0), stay = fills.length && now <= room + 1e-9; // a topped drink keeps its recipe, and the topper fills the glass
  const fixed = vol(d.lines.filter(l => l.unit === 'splash')), k = stay ? 1 : (room - fixed) / (now - fixed); if (!(k > 0) || !isFinite(k)) return { no: 'This glass is too small for this drink.' };
  let lines = d.lines.map(l => ({ ...l }));
  if (!stay) {
    const mid = l => l.max ? (l.amount + l.max) / 2 : l.amount, whole = l => ['dash', 'drop', 'leaves', 'slices', 'barspoon'].includes(l.unit);
    lines = lines.map(l => { if (l.amount == null) return l; const { max, ...r } = l; return whole(l) ? { ...r, amount: Math.max(1, Math.round(mid(l) * k)) } : { ...r, amount: 0, exact: mid(l) * k }; });
    // Quarter-ounce pours: try each line rounded down and up, and keep the set that fills the glass, never spills, and holds the ratio best.
    const oz = lines.filter(l => l.exact), rest = vol(lines.filter(l => !l.exact)), parts = [...new Set(oz.map(l => l.exact))]; let best = null; // equal parts stay equal
    for (let c = 0; c < 1 << parts.length; c++) { let sum = rest, off = 0; const a = oz.map(l => { const v = Math.max(.25, (Math.floor(l.exact * 4 + 1e-6) + (c >> parts.indexOf(l.exact) & 1)) / 4); sum += v * grow(l); off += ((v - l.exact) / l.exact) ** 2; return v; }), gap = room - sum, cost = off + (gap < -.02 ? 100 + gap * gap : (6 * gap / room) ** 2); if (!best || cost < best.cost) best = { cost, a, gap }; }
    if (best.gap < -.02) return { no: 'This glass is too small for quarter-ounce pours of this drink.' }; oz.forEach((l, i) => { l.amount = best.a[i]; });
  }
  const tin = lines.filter(inTin).reduce((s, l) => s + ozOf(l), 0), before = vol(lines), each = fills.length ? Math.floor((size - before) / fills.length * 4 + 1e-6) / 4 : 0; if (each) lines = lines.map(l => isFill(l) ? { ...l, fill: each } : l);
  return { ...d, lines, raw: d, fit: { size, how, guessed, rate, abv, tin, water: tin * rate, total: before + each * fills.length, stay: !!stay, loose: lines.filter(l => l.unit === 'splash' || l.unit === 'add').map(l => l.name) } };
}

const api = { GLASSES, ICES, METHODS, UNITS, COUNTED, SHELVES, strip, shelfOf, readIngredient, readNumber, parseMenu, toText, nice, pour, list, factsOf, stage, inOrder, steps, needsDrink, mixes: MIXED, why, grade, changes, ROLE, ozOf, volOf, measured, FAMILIES, familyOf, SPIRITS, SPIRIT_RULE, spiritsOf, TASTES, tastesOf, stationOf, unitsFor, abvOf, noAlcohol, dilution, fit, finish, balance, opinion };
if (typeof module !== 'undefined') module.exports = api; else root.BT = api;
})(typeof window !== 'undefined' ? window : globalThis);
