// What goes with what, and new drinks built from it.
// Two teachers: what each spirit is known to carry (CARRY, from bar practice) and what this library actually does (learned from its recipes).
(function (root) {
const E = root.BT || require('./engine.js'), F = root.FLAVOR || require('./flavor.js');
const clean = E.strip, NOTE = Object.fromEntries(F.NOTES.map(n => [n[0], n]));
const listed = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];

// ---- spirits, the way a back bar is shelved ----
// key, name, side, what it tastes of, what it carries well (3 = a classic match)
const SPIRITS = [
  ['vodka', 'Vodka', 'light', 'a clean, silky base that lets everything else speak', 'berry3 cucumber3 coffee3 citrus2 floral2 tropical2 stone2 pomegranate2 savory2 ginger2 cream2 vanilla1 tea1 mint1 herb1 orchard1'],
  ['gin', 'Gin', 'light', 'juniper, citrus peel and dried herbs', 'citrus3 floral3 herb3 cucumber3 orangebitter3 berry2 tea2 mint2 honey2 savory2 stone1 pomegranate1 orchard1 amaro1 ginger1'],
  ['lightrum', 'Light rum', 'light', 'fresh cane, green banana and a little vanilla', 'mint3 tropical3 citrus2 berry2 ginger2 nut1 honey1 floral1 cucumber1 hot1 herb1'],
  ['tequila', 'Tequila', 'light', 'cooked agave, white pepper and grapefruit', 'citrus3 hot3 tropical2 cucumber2 herb2 floral2 pomegranate2 orangebitter2 savory2 berry1 stone1 ginger1 mint1 tea1'],
  ['pisco', 'Pisco', 'light', 'white grape, orange blossom and pear', 'floral3 citrus3 tropical2 berry2 stone2 orchard2 tea1 honey1'],
  ['bourbon', 'Bourbon', 'dark', 'vanilla, caramel and toasted oak', 'stone3 orchard3 honey3 nut3 amaro3 vanilla2 warm2 berry2 mint2 coffee2 chocolate2 orangebitter2 citrus2 ginger2 tea2 pomegranate1 cream1'],
  ['rye', 'Rye', 'dark', 'baking spice, black pepper and dry oak', 'warm3 orchard3 amaro3 berry2 nut2 honey2 orangebitter2 herb2 ginger2 citrus1 coffee1 pomegranate1 tea1'],
  ['irish', 'Irish whiskey', 'dark', 'soft honey, green apple and cereal', 'orchard3 coffee3 honey2 cream2 tea2 vanilla2 ginger2 citrus1 chocolate1 nut1 herb1'],
  ['japanese', 'Japanese whisky', 'dark', 'light malt, citrus zest and gentle wood', 'tea3 citrus3 orchard2 floral2 stone2 honey2 ginger2 herb1'],
  ['scotch', 'Scotch', 'dark', 'malt, dried fruit and sometimes smoke', 'honey3 ginger3 smoke3 orchard2 tea2 amaro2 berry2 warm1 savory1 chocolate1 coffee1 citrus1 nut1'],
  ['rum', 'Aged rum', 'dark', 'molasses, burnt sugar and tropical fruit', 'warm3 tropical3 nut3 ginger3 coffee2 chocolate2 vanilla2 amaro2 citrus2 orangebitter2 honey2 cream2 orchard1'],
  ['reposado', 'Reposado tequila', 'dark', 'agave with honey, vanilla and soft oak', 'warm2 honey2 orchard2 citrus2 vanilla2 amaro2 coffee2 chocolate2 stone2 hot2 nut1 smoke1 tropical1 orangebitter1'],
  ['cognac', 'Cognac', 'dark', 'grape, dried apricot and warm oak', 'orchard3 stone3 citrus2 warm2 nut2 chocolate2 vanilla2 berry2 honey2 coffee2 cream2 floral1 tea1 amaro1'],
  ['apple', 'Apple and pear brandy', 'dark', 'baked orchard fruit and spice', 'orchard3 warm3 honey3 nut2 pomegranate2 amaro2 ginger2 citrus1 herb1 vanilla1'],
  ['mezcal', 'Mezcal', 'smoky', 'wood smoke, roasted agave and salt', 'smoke3 hot3 tropical3 orangebitter3 amaro2 chocolate2 citrus2 pomegranate2 herb2 honey2 savory2 berry1 coffee1 stone1 ginger1'],
  ['other', 'Lower alcohol', 'low', 'one drink’s worth of alcohol, or less', 'orangebitter3 citrus3 floral2 stone2 berry2 herb2 amaro2 orchard2 tropical1 nut1 tea1 mint1'],
  ['zero', 'No alcohol', 'low', 'juice, tea and fresh things', 'citrus3 ginger3 mint3 berry3 tropical3 pomegranate2 floral2 tea2 cucumber2 orchard2 herb2 warm1 hot1 nut1'],
];
const SP = Object.fromEntries(SPIRITS.map(([k, name, side, brings, c]) => [k, { k, name, side, brings, carry: Object.fromEntries(c.split(' ').map(s => [s.slice(0, -1), +s.slice(-1)])) }]));
const BOTTLE = [
  ['zero', /empress na|flu[eè]re|\bna\b|non.alcoholic/i], ['mezcal', /mezcal|siete misterios|del maguey/i], ['apple', /apple ?jack|apple brandy|pear brandy|calvados|st\.? george pear|pear brandy/i], ['pisco', /pisco/i],
  ['vodka', /vodka|tito|ketel|absolut|stoli|grey goose|belvedere|chopin|smirnoff|skyy|haku|grainger/i], ['gin', /\bgin\b|tanqueray|sipsmith|hendrick|bombay|beefeater|plymouth|farmer'?s|empress|monkey 47|botanist|roku/i],
  ['rum', /aged rhum|rhum vieux/i], ['lightrum', /white rum|light rum|silver rum|bacardi|cacha[cç]a|agricole|coconut rum|havana club 3|pineapple rum/i], ['rum', /\brum\b|gosling|zacapa|barrilito|mount gay|cruzan|diplom[aá]tico|appleton|captain morgan/i],
  ['reposado', /reposado|a[nñ]ejo/i], ['tequila', /tequila|hornitos|patr[oó]n|casamigos|lalo|cazadores|don julio|espol[oò]n|herradura|milagro|blanco/i],
  ['scotch', /scotch|glen(fiddich|livet|morangie|fiddle)|laphroaig|bowmore|lagavulin|ardbeg|talisker|monkey shoulder|dewar|macallan|johnnie walker|chivas/i], ['japanese', /toki|nikka|hibiki|yamazaki|japanese/i], ['irish', /irish|jameson|teeling|four walls|tullamore|redbreast|bushmills/i],
  ['rye', /\brye\b|canadian|rittenhouse|overholt|redemption|sazerac|bhakta/i], ['bourbon', /bourbon|maker|woodford|michter|four roses|knob creek|bulleit|buffalo trace|jim beam|jack daniel|whisk/i], ['cognac', /cognac|hennessy|courvoisier|r[eé]my|martell|pierre ferrand|armagnac|brandy/i],
];
const spiritOf = n => (BOTTLE.find(b => b[1].test(n)) || [])[0] || '';
// Which spirits a drink is built on, with whiskey split into bourbon, rye, Irish and Japanese, rum into light and aged, tequila into plain and rested.
const PARENT = { lightrum: 'rum', reposado: 'tequila', bourbon: 'whiskey', rye: 'whiskey', irish: 'whiskey', japanese: 'whiskey', apple: 'brandy', pisco: 'brandy' };
function spiritsOf(d) {
  const top = E.spiritsOf(d); if (top.includes('zero') || top.includes('other')) return top;
  const out = new Set(); for (const l of d.lines) if (l.shelf === 'spirits' && !['rim', 'rinse'].includes(l.unit)) { const k = spiritOf(l.name), p = PARENT[k] || k; if (k && (top.includes(p) || top.includes('cognac') && p === 'brandy' || top.includes('brandy') && k === 'cognac')) out.add(k); }
  return out.size ? [...out] : top.map(t => t === 'brandy' ? 'cognac' : t === 'whiskey' ? 'bourbon' : t);
}

// ---- one name for things a bartender would swap without thinking ----
const SAME = [
  [/cointreau|combier|triple sec|^orange liqueur|dry cura/i, 'Orange liqueur'], [/chartreuse/i, 0], [/germain|elderflower liqueur/i, 'Elderflower liqueur'], [/cassis/i, 'Crème de cassis'], [/mathilde peach|peach liqueur|juliette/i, 'Peach liqueur'], [/pear liqueur|mathilde pear/i, 'Pear liqueur'], [/banana liqueur/i, 'Banana liqueur'], [/allspice|pimento/i, 'Allspice dram'],
  [/cacao/i, 'Crème de cacao'], [/kahl|coffee liqueur|mr\.? ?black|coffee brandy|galliano ristretto/i, 'Coffee liqueur'], [/^.*falernum.*$/i, 'Falernum'], [/heering|cherry liqueur/i, 'Cherry liqueur'], [/m[uû]re|blackberry$/i, 'Blackberry liqueur'], [/^spiced campari|^campari/i, 'Campari'], [/limoncello|citruscello/i, 'Limoncello'], [/italicus|bergamot liqueur/i, 'Italicus'], [/bully boy amaro|meletti/i, 'Amaro'], [/pama/i, 'Pomegranate liqueur'], [/godiva/i, 'Chocolate liqueur'], [/aperitivo|aperitif$/i, 0],
  [/bianco vermouth/i, 'Bianco vermouth'], [/dry vermouth/i, 'Dry vermouth'], [/athens|antica|sweet vermouth|^vermouth$/i, 'Sweet vermouth'], [/lillet blanc/i, 'Lillet Blanc'], [/oloroso|dry sherry|^sherry/i, 'Sherry'], [/^(red wine|merlot)$/i, 'Red wine'],
  [/^na sparkling/i, 0], [/champagne|prosecco|sparkling (wine|ros)|cava|brut/i, 'Sparkling wine'], [/tonic/i, 'Tonic water'], [/grapefruit soda/i, 'Grapefruit soda'],
  [/blood orange/i, 'Blood orange'], [/^vanilla.*syrup/i, 'Vanilla syrup'], [/blueberry (syrup|pur)/i, 'Blueberry syrup'], [/strawberry (syrup|pur)/i, 'Strawberry syrup'], [/cranberry (syrup|pur)/i, 'Cranberry syrup'], [/orgeat/i, 'Orgeat'], [/^rosemary syrup/i, 'Rosemary syrup'],
  [/aromatic bitters|angostura|house bitters|bogart|old fashioned bitters/i, 'Angostura bitters'], [/espresso|^coffee$/i, 'Espresso'], [/earl grey tea|iced tea|rooibos/i, 'Tea'], [/heavy cream|half (&|and) half|whipped cream|^cream$/i, 'Cream'], [/coconut (cream|milk)$/i, 'Coconut cream'], [/almond milk/i, 'Almond milk'], [/egg white/i, 'Egg white'],
];
const TINT = /vanilla|berry|rouge|cucumber|lemon|citr|orange|\bpear\b|peach|fig\b|pineapple|coconut|chocolate|ros[eé]\b|cilantro|cranberry|veggie|spiced|tamarind|peated|laphroaig|ghost/i;
const tinted = i => i.spirit !== 'apple' && TINT.test(i.name);
function kindOf(l) {
  const n = l.name; if (l.shelf === 'spirits') { const s = spiritOf(n); if (s && !TINT.test(n) || s === 'apple') return SP[s].name; const t = n.match(TINT); if (s && t) return /peated|laphroaig/i.test(t[0]) ? 'Peated Scotch' : /ghost/i.test(t[0]) ? 'Ghost pepper tequila' : `${/rouge/i.test(t[0]) ? 'Berry' : /citr|lemon/i.test(t[0]) ? 'Citrus' : t[0][0].toUpperCase() + t[0].slice(1).toLowerCase()} ${SP[s].name.toLowerCase()}`; return n; }
  const m = SAME.find(q => q[0].test(n)); return m && m[1] || n.replace(/^House /, '');
}
const FREE = /^(hot )?water$|^(sea |smoked sea )?salt$|^sugar$|^black pepper$|foam|^saline$|peel$/i; // no bar is ever out of these
const need = l => l.unit === 'rim' || FREE.test(l.name) ? '' : clean(kindOf(l));
const missing = (d, have) => [...new Map(d.lines.map(l => [need(l), l]).filter(([k]) => k && !have.has(k))).values()].map(l => kindOf(l));
const HOUSE = /soaked|infused|gochujang|nori\b|washed|shrub/i; // made in house: fine in your own bar, a poor thing to ask of anyone else
const ODD = /-infused|^butter$|hot water|whipped cream|clamato|celery salt|^lager$|stout|hard cider|^milk$|whole egg|egg yolk|ice cream|cordial$|shrub$|prebatch|mix$|green beans|firewater|fresh citrus|wedges|muddled|pepsi|sprite|\bbeer$|mulling|chunks|caramel and|meringue|\bNA\b wine|lavender oil|star anise|juniper b|^almond$|peppercorns$|^clove$|hot apple|vanilla almond|cinnamon sugar|taj[ií]n|coconut foam|milk washed|jameson orange/i;
// Everything the library pours, one entry per kind, with what it tastes of.
function item(name, shelf = E.shelfOf(name)) {
  const l = { name, shelf, unit: 'oz', amount: 1 };
  return { name, shelf, kind: kindOf(l), id: clean(kindOf(l)), notes: F.notesIn(name), sugar: F.sugar(l), acid: F.acid(l), bitter: F.bitterOf(l), proof: F.proof(l), spirit: shelf === 'spirits' ? spiritOf(name) : '' };
}
// How bars write their stock lists, turned into what the recipes call it.
const STOCK = [[/^(?:fresh )?(lemon|lime|orange|grapefruit|pineapple)s?$/i, m => m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() + ' Juice'], [/soda water|club soda|seltzer|sparkling water/i, () => 'Soda Water'], [/ginger beer/i, () => 'Ginger Beer'], [/ginger ale/i, () => 'Ginger Ale'], [/^eggs?$/i, () => 'Egg White'], [/^(espresso|coffee) beans$|^coffee$/i, () => 'Espresso'], [/^(white )?sugar$/i, () => 'Simple Syrup'], [/^(cream|whipping cream)$/i, () => 'Heavy Cream']];
const stocked = t => { for (const [re, f] of STOCK) { const m = t.match(re); if (m) return f(m); } return t; };
function shelves(cs) {
  const by = new Map(); for (const c of cs) for (const l of c.d.lines) { if (l.unit === 'rim' || FREE.test(l.name)) continue; const id = clean(kindOf(l)), o = by.get(id) || { id, kind: kindOf(l), shelf: l.shelf, n: 0, names: {} }; o.n++; o.names[l.name] = (o.names[l.name] || 0) + 1; by.set(id, o); }
  return [...by.values()].map(o => { const name = Object.entries(o.names).sort((a, b) => b[1] - a[1] || a[0].length - b[0].length)[0][0]; const plain = o.shelf === 'spirits' && spiritOf(name) && SP[spiritOf(name)].name === o.kind; return { ...item(plain ? o.kind : name, o.shelf), id: o.id, kind: o.kind, n: o.n }; });
}
// A bar most places could open with.
const STANDARD = ['Vodka', 'Gin', 'White Rum', 'Dark Rum', 'Tequila', 'Reposado Tequila', 'Mezcal', 'Bourbon', 'Rye', 'Scotch', 'Irish Whiskey', 'Cognac', 'Cointreau', 'Campari', 'Aperol', 'Maraschino Liqueur', 'Elderflower Liqueur', 'Coffee Liqueur', 'Amaretto', 'Amaro', 'Sweet Vermouth', 'Dry Vermouth', 'Angostura Bitters', 'Orange Bitters', "Peychaud's Bitters", 'Simple Syrup', 'Agave Syrup', 'Honey Syrup', 'Demerara Syrup', 'Grenadine', 'Lemon Juice', 'Lime Juice', 'Orange Juice', 'Pineapple Juice', 'Grapefruit Juice', 'Cranberry Juice', 'Soda Water', 'Ginger Beer', 'Tonic Water', 'Prosecco', 'Mint', 'Basil', 'Cucumber', 'Egg White', 'Heavy Cream', 'Espresso'];

// What a drink still needs from a bar. A missing bottle (spirit, liqueur, wine) rules the drink out. Juice, syrup, bubbles, bitters and fresh things
// are a shop run away, so the common ones are only named, until something in that aisle is ticked: from then on that aisle counts like the bottles.
const KEPT = new Set(['spirits', 'liqueurs', 'wine']), COMMON = new Set(STANDARD.map(n => item(n).id));
function lack(d, have, aisles = new Set()) {
  const hard = [], soft = [], seen = new Set();
  for (const l of d.lines) { const k = need(l); if (!k || have.has(k) || seen.has(k)) continue; seen.add(k); (KEPT.has(l.shelf) || l.shelf !== 'bitters' && F.proof(l) > 0 || aisles.has(l.shelf) || !COMMON.has(k) ? hard : soft).push(kindOf(l)); }
  return { hard, soft };
}
const pours = (d, have, aisles) => { const m = lack(d, have, aisles); return !m.hard.length && m.soft.length <= 3; };
const shelfHas = (i, have, aisles) => have.has(i.id) || !KEPT.has(i.shelf) && !(i.shelf !== 'bitters' && i.proof > 0) && !aisles.has(i.shelf) && COMMON.has(i.id);

// ---- what the library teaches ----
const CLASSIC = 'mint-cucumber honey-ginger coffee-chocolate coffee-nut orchard-warm orchard-honey stone-honey stone-tea berry-floral berry-herb tropical-hot tropical-nut citrus-herb chocolate-nut smoke-citrus smoke-tropical amaro-citrus amaro-coffee citrus-floral cucumber-floral pomegranate-warm vanilla-orchard vanilla-coffee honey-tea floral-orchard berry-chocolate hot-cucumber ginger-orchard ginger-mint orangebitter-citrus orangebitter-stone orangebitter-berry amaro-orchard amaro-stone warm-citrus nut-stone cream-coffee cream-chocolate cream-nut mint-berry savory-hot savory-citrus tropical-mint tropical-warm hot-stone tea-citrus smoke-honey amaro-honey'.split(' ');
const CLASH = 'cream-cucumber cream-orangebitter cream-hot coffee-cucumber coffee-floral coffee-mint savory-chocolate savory-vanilla cucumber-chocolate cucumber-warm cream-amaro savory-cream mint-smoke tea-coffee floral-hot floral-chocolate cucumber-nut coffee-tropical coffee-hot floral-smoke'.split(' ');
const pk = (a, b) => a < b ? a + '-' + b : b + '-' + a, PRIOR = {}; CLASSIC.forEach(p => { PRIOR[pk(...p.split('-'))] = 1; }); CLASH.forEach(p => { PRIOR[pk(...p.split('-'))] = -1.6; });
function learn(cs) {
  const N = cs.length || 1, one = {}, two = {}, by = {}, sn = {};
  for (const c of cs) { const t = c.x.notes; t.forEach((a, i) => { one[a] = (one[a] || 0) + 1; t.slice(i + 1).forEach(b => { const k = pk(a, b); two[k] = (two[k] || 0) + 1; }); for (const s of c.spirits) by[s + ':' + a] = (by[s + ':' + a] || 0) + 1; }); for (const s of c.spirits) sn[s] = (sn[s] || 0) + 1; }
  const lift = (n, ex) => Math.max(-1.2, Math.min(1.2, Math.log2((n + 1.5) / (ex + 1.5)))); // more often together than chance would do it
  const pair = (a, b) => a === b ? .3 : (PRIOR[pk(a, b)] || 0) + lift(two[pk(a, b)] || 0, (one[a] || 0) * (one[b] || 0) / N);
  const suits = (s, a) => (SP[s].carry[a] ?? (a === 'lemonlime' ? 2 : 0)) - 1 + lift(by[s + ':' + a] || 0, (sn[s] || 0) * (one[a] || 0) / N);
  const mid = (xs, or) => { if (xs.length < 6) return or; xs.sort((a, b) => a - b); return Math.round(xs[xs.length >> 1] * 4) / 4; }, M = cs.filter(c => c.measured && !c.made), oz = (c, f) => c.d.lines.filter(f).reduce((n, l) => n + E.ozOf(l), 0);
  const base = sh => mid(M.filter(c => c.x.shape === sh).map(c => oz(c, l => l.shelf === 'spirits')).filter(n => n >= 1), 2), sharp = sh => mid(M.filter(c => c.x.shape === sh && c.x.isSour).map(c => oz(c, l => F.acid(l) === 1)).filter(n => n >= .5), .75);
  return { cs, pair, suits, n: (s, a) => by[s + ':' + a] || 0, both: (a, b) => two[pk(a, b)] || 0, pour: { shaken: Math.min(2, base('shaken')), tall: Math.min(2, base('tall')), stirred: Math.min(2, base('stirred')) }, sharp: { shaken: Math.min(1, sharp('shaken')), tall: Math.min(1, sharp('tall')) } };
}

// ---- the builds ----
const loud = i => /^(allspice|cr[eè]me de menthe|fernet|absinthe)/i.test(i.name), wet = i => i.shelf === 'liqueurs' && !i.bitter && !loud(i), dessert = i => /coffee|cacao|chocolate|frangelico|amaretto|pistachio|baileys|banana|licor 43|vanilla|caramel/i.test(i.name) && i.shelf === 'liqueurs';
const syr = i => i.shelf === 'syrups', plain = i => /^(simple|agave|demerara|honey|maple)/i.test(i.name), sharp = i => i.shelf === 'juices' && i.acid === 1, bitts = i => i.shelf === 'bitters' && /bitters/i.test(i.name), leaf = i => /^(mint|basil|rosemary|thyme|cucumber|jalape|raspberries|blackberries|strawberries|cilantro)/i.test(i.name) && i.shelf === 'extras', amari = i => i.shelf === 'liqueurs' && i.bitter >= .35 && i.proof > 0 && !loud(i), soft = i => i.shelf === 'liqueurs' && i.bitter >= .35 && !i.proof, tea = i => /\btea\b|earl grey|rooibos|matcha/i.test(i.name) && i.shelf !== 'syrups' && i.shelf !== 'spirits', creamed = i => /^(heavy cream|cream|half|coconut cream|whipped cream)/i.test(i.name), salty = i => /^(saline|nori)/i.test(i.name);
const milky = i => /irish cream|baileys|rumchata|caramel cream/i.test(i.name); // splits in citrus and clouds a stirred drink
const wine = i => i.shelf === 'wine' && /vermouth|lillet|sherry|port|madeira|punt e mes/i.test(i.name) && !/ximénez/i.test(i.name), dry = i => /dry vermouth|lillet|sherry|bianco/i.test(i.name) && wine(i), dark = s => SP[s].side === 'dark';
const juice = i => i.shelf === 'juices' && i.acid < 1, fizz = i => i.shelf === 'bubbles' && i.proof === 0 && !/cherry soda|\bna\b/i.test(i.name), bubbly = i => i.shelf === 'bubbles' && i.proof > .06 && !/cider/i.test(i.name), spiritual = s => !['other', 'zero'].includes(s);
// slot: [job, ounces, which bottles, may be left out]
const BUILDS = [
  { id: 'Daiquiri', of: 'spirit, citrus, sugar', shape: 'shaken', for: spiritual, slots: [['sweet', .75, i => syr(i)], ['accent', 0, i => leaf(i) || i.name === 'Saline', true]], sour: 1 },
  { id: 'Sidecar', of: 'spirit, liqueur, citrus', shape: 'shaken', for: spiritual, slots: [['mod', .75, wet], ['sweet', .25, syr], ['accent', 0, i => leaf(i) || bitts(i) || i.name === 'Saline', true]], sour: 1 },
  { id: 'Paper Plane', of: 'equal parts spirit, bitter liqueur, sweet liqueur and citrus', shape: 'shaken', base: .75, even: .75, for: s => spiritual(s) && s !== 'vodka', slots: [['bitter', .75, amari], ['mod', .75, wet]], sour: 1, bitter: true },
  { id: 'Averna Sour', of: 'spirit, a bitter liqueur, citrus and sugar', shape: 'shaken', base: 1.5, for: spiritual, slots: [['bitter', .75, amari], ['sweet', .5, syr], ['accent', 0, leaf, true]], sour: 1, bitter: true },
  { id: 'Collins', of: 'spirit, citrus, sugar, long with soda', shape: 'tall', for: spiritual, slots: [['sweet', .75, syr], ['accent', 0, leaf, true], ['top', 2, i => /^soda water$/i.test(i.name)]], sour: 1 },
  { id: 'French 75', of: 'spirit, citrus and a sweet liqueur under sparkling wine', shape: 'tall', base: 1, for: spiritual, slots: [['mod', .5, wet], ['sweet', .25, syr], ['top', 2.5, bubbly]], sour: .5, glass: 'Flute' },
  { id: 'Moscow Mule', of: 'spirit, citrus and ginger beer', shape: 'tall', for: spiritual, slots: [['mod', .5, wet], ['accent', 0, i => leaf(i) || bitts(i), true], ['top', 3, i => /ginger beer/i.test(i.name)]], sour: .5 },
  { id: 'Spritz', of: 'bitter liqueur and fruit under bubbles', shape: 'tall', base: 0, for: s => s === 'other', slots: [['bitter', 1.5, i => amari(i) && i.proof < .4], ['mod', .5, wet, true], ['top', 3, bubbly]], glass: 'Wine', bitter: true },
  { id: 'Old Fashioned', of: 'spirit, a little sugar, bitters', shape: 'stirred', for: s => dark(s) || s === 'mezcal', slots: [['mod', .25, wet, true], ['sweet', .25, syr], ['bitters', 2, bitts]] },
  { id: 'Manhattan', of: 'spirit, vermouth, a spoon of liqueur, bitters', shape: 'stirred', for: s => dark(s) || s === 'mezcal', slots: [['wine', .75, wine], ['mod', .25, i => wet(i) || amari(i) || loud(i) && !/absinthe/i.test(i.name), true], ['bitters', 2, bitts]], glass: 'Nick & Nora' },
  { id: 'Martini', of: 'spirit, a dry wine, a spoon of liqueur', shape: 'stirred', for: s => ['gin', 'vodka', 'tequila', 'pisco', 'lightrum'].includes(s), slots: [['wine', .75, dry], ['mod', .25, wet, true], ['bitters', 1, i => /orange|grapefruit|peach|lavender/i.test(i.name) && bitts(i), true]], glass: 'Martini' },
  { id: 'Negroni', of: 'equal parts spirit, bitter liqueur and vermouth', shape: 'stirred', base: 1, even: 1, for: s => spiritual(s) && s !== 'vodka', slots: [['bitter', 1, amari], ['wine', 1, wine], ['mod', .25, wet, true]], bitter: true },
  { id: 'Old Pal', of: 'spirit, amaro, a little dry vermouth', shape: 'stirred', base: 1.5, for: spiritual, slots: [['bitter', 1, amari], ['wine', .5, dry], ['mod', .25, wet, true]], glass: 'Nick & Nora', bitter: true },
  { id: 'Americano', of: 'a short pour of spirit, bitter liqueur and citrus, long with soda', shape: 'tall', base: 1, for: spiritual, slots: [['bitter', 1, amari], ['sweet', .25, syr], ['accent', 0, leaf, true], ['top', 3, i => /^soda water$/i.test(i.name)]], sour: .5, bitter: true },
  { id: 'Alexander', of: 'spirit, a sweet liqueur, cream', shape: 'creamy', base: 1.5, for: spiritual, slots: [['mod', .75, i => dessert(i) || wet(i)], ['mod2', .5, i => dessert(i) || amari(i) || syr(i) && !plain(i), true], ['accent', 0, i => /^mint/i.test(i.name) || i.name === 'Saline', true], ['cream', .75, creamed]] },
  { id: 'Espresso Martini', of: 'spirit, coffee, a liqueur', shape: 'creamy', base: 1.5, for: spiritual, slots: [['mod', .75, i => dessert(i) || amari(i) || wet(i) && /orange|cointreau|triple|chambord|cherry|cassis|banana|pear|maraschino|allspice|falernum|menthe/i.test(i.name)], ['sweet', .25, syr], ['accent', 0, i => i.name === 'Saline', true], ['coffee', 1, i => /^espresso$/i.test(i.name)]], glass: 'Martini', bitter: true },
  { id: 'Cobbler', of: 'wine, liqueur and citrus over ice', shape: 'shaken', base: 0, for: s => s === 'other', slots: [['wine', 2, wine], ['mod', .5, i => wet(i) || amari(i)], ['sweet', .25, syr], ['accent', 0, leaf, true]], sour: .5, glass: 'Rocks', ice: 'Crushed' },
  { id: 'Paper Plane', of: 'a bitter liqueur, a sweet liqueur and citrus, with no spirit', shape: 'shaken', base: 0, for: s => s === 'other', slots: [['bitter', 1.5, amari], ['mod', .75, wet], ['sweet', .25, syr]], sour: .75, bitter: true },
  { id: 'Bamboo', of: 'two wines and bitters', shape: 'stirred', base: 0, for: s => s === 'other', slots: [['wine', 1.5, wine], ['wine2', 1.5, dry], ['mod', .25, i => wet(i) || amari(i) || syr(i) && !plain(i), true], ['bitters', 2, bitts]], glass: 'Nick & Nora' },
  { id: 'Americano', of: 'bitter liqueur and vermouth, short on ice', shape: 'stirred', base: 0, for: s => s === 'other', slots: [['bitter', 1.5, amari], ['wine', 1.5, wine], ['mod', .25, wet, true]], bitter: true },
  { id: 'Sherry Highball', of: 'wine and a splash of liqueur, long with something fizzy', shape: 'tall', base: 0, for: s => s === 'other', slots: [['wine', 2.5, wine], ['mod', .5, i => wet(i) || amari(i) || syr(i) && !plain(i)], ['accent', 0, leaf, true], ['top', 3, i => fizz(i) && /soda water|tonic|ginger beer/i.test(i.name)]] },
  { id: 'Grasshopper', of: 'two liqueurs and cream', shape: 'creamy', base: 0, for: s => s === 'other', slots: [['mod', 1, i => dessert(i) || wet(i)], ['mod2', .75, i => dessert(i) || wet(i) || amari(i)], ['cream', 1, creamed]] },
  { id: 'Espresso Martini', of: 'coffee, a liqueur and fortified wine', shape: 'creamy', base: 0, for: s => s === 'other', slots: [['wine', 1.5, wine], ['mod', .75, i => dessert(i) || amari(i) || wet(i)], ['sweet', .25, syr], ['coffee', 1, i => /^espresso$/i.test(i.name)]], glass: 'Martini', bitter: true },
  { id: 'Cooler', of: 'juice, citrus, sugar and something fizzy', shape: 'tall', base: 0, for: s => s === 'zero', slots: [['juice', 1.5, i => juice(i) || tea(i)], ['sweet', .5, syr], ['accent', 0, i => leaf(i) || salty(i), true], ['top', 3, fizz]], sour: .5 },
  { id: 'Coffee Tonic', of: 'espresso and a flavored syrup, long with tonic', shape: 'tall', base: 0, for: s => s === 'zero', slots: [['coffee', 1.5, i => /^espresso$/i.test(i.name)], ['sweet', .5, syr], ['accent', 0, leaf, true], ['top', 4, i => /tonic|soda water/i.test(i.name)]], bitter: true },
  { id: 'Americano', of: 'a bitter alcohol-free aperitif and juice, long with soda', shape: 'tall', base: 0, for: s => s === 'zero', slots: [['bitter', 1.5, soft], ['juice', 1, i => juice(i) || tea(i), true], ['sweet', .25, syr], ['accent', 0, i => leaf(i) || salty(i), true], ['top', 3, i => fizz(i) && /soda water|tonic|ginger beer|grapefruit/i.test(i.name)]], sour: .5, bitter: true },
  { id: 'Daiquiri', of: 'juice or tea in place of the spirit, citrus, sugar', shape: 'shaken', base: 0, for: s => s === 'zero', slots: [['juice', 2, i => juice(i) || tea(i) || /^espresso$/i.test(i.name)], ['sweet', .5, syr], ['accent', 0, i => leaf(i) || salty(i), true]], sour: .75 },
  { id: 'Jungle Bird', of: 'a bitter alcohol-free aperitif, juice, citrus, sugar', shape: 'shaken', base: 0, for: s => s === 'zero', slots: [['bitter', 1.5, soft], ['juice', 1.5, i => juice(i) || tea(i)], ['sweet', .5, syr], ['accent', 0, i => leaf(i) || salty(i), true]], sour: .75, bitter: true },
  { id: 'Old Fashioned', of: 'strong cold tea in place of the spirit, a little sugar, a pinch of salt', shape: 'stirred', base: 0, for: s => s === 'zero', slots: [['tea', 3, i => tea(i) || /coconut water|^espresso$/i.test(i.name)], ['sweet', .25, syr], ['accent', 0, i => leaf(i) || salty(i), true]] },
  { id: 'Negroni', of: 'a bitter alcohol-free aperitif against strong cold tea', shape: 'stirred', base: 0, for: s => s === 'zero', slots: [['bitter', 1.5, soft], ['tea', 1.5, i => tea(i) || /^espresso$/i.test(i.name)], ['sweet', .25, syr], ['accent', 0, i => leaf(i) || salty(i), true]], bitter: true },
  { id: 'Alexander', of: 'juice, tea or coffee, a flavored syrup and cream', shape: 'creamy', base: 0, for: s => s === 'zero', slots: [['juice', 1.5, i => juice(i) || tea(i) || /^espresso$/i.test(i.name)], ['bitter', .75, soft, true], ['sweet', .5, syr], ['accent', 0, i => /^mint|^saline/i.test(i.name), true], ['cream', 1, creamed]], bitter: true },
];
const LIME = ['tequila', 'reposado', 'mezcal', 'rum', 'lightrum'];
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const inWant = (notes, a) => ({ group: !a.groups.length || a.groups.some(g => notes.some(n => NOTE[n][2] === g)) , note: !a.notes.length || a.notes.some(n => notes.includes(n)), pair: !(a.pair || []).length || a.pair.some(n => notes.includes(n)) });

// New drinks for a set of answers. rules: { ok(c), off(c) } from the flowchart, so an invented drink has to pass the same test as a real one.
function invent(cs, a, { stock = null, seed = 1, n = 3, rules, lib = learn(cs), skip = [], names = [], mine = false, past = [] } = {}) {
  const R = rng(seed), fineHit = n => (a.fines || []).some(k => F.FINES[k].re.test(n)), pool = [...(stock || shelves(cs)).filter(i => !ODD.test(i.name)), { ...item('Saline', 'bitters'), n: 4 }], wants = [...a.notes, ...(a.pair || [])], shaped = a.styles || [];
  // Smoke comes from a quarter ounce of mezcal or peaty Scotch, or from smoked tea when there is no alcohol.
  const smoky = a.groups.includes('smoke') || wants.includes('smoke'), smokers = smoky ? pool.filter(i => /^(mezcal|(peated|peaty|islay) scotch)$/i.test(i.name)).map(i => ({ ...i, smoker: true, notes: ['smoke'] })) : [];
  if (smoky && !mine && !pool.some(i => /lapsang/i.test(i.name))) pool.push({ ...item('Lapsang Souchong Tea', 'juices'), n: 3 });
  const asked = a.spirits.length ? a.spirits : SPIRITS.map(s => s[0]).filter(s => s !== 'zero'), hasBase = s => !spiritual(s) || pool.some(i => i.spirit === s && !tinted(i));
  const late0 = s => past.slice(-6).filter(c => c.spirits[0] === s).length * 1.2, target = [...new Set([...wants, ...(a.notes.length ? [] : F.NOTES.filter(q => a.groups.includes(q[2])).map(q => q[0]))])];
  const bases = asked.filter(hasBase).map(s => [s, target.length ? Math.max(...target.map(t => lib.suits(s, t))) + R() * 1.4 - late0(s) : R() * 3 - late0(s)]).sort((p, q) => q[1] - p[1]).slice(0, a.spirits.length ? 5 : 4).map(p => p[0]);
  const words = new Set([...Object.values(WORDS), ...Object.values(NOUN)].flat().filter(w => names.some(n => n.startsWith(w + ' ') || n.endsWith(' ' + w)))); // no word twice in one sitting
  const jitter = new Map(pool.map(i => [i.id, R() * 1.5])), taken = new Set([...cs.map(c => c.k), ...names.map(clean)]), used = cs.map(c => new Set(c.d.lines.map(need).filter(Boolean)));
  const fit = (s, i, role) => {
    let v = jitter.get(i.id) - oftI(i) + Math.log2(1 + (i.n || 1)) * .18; const ns = i.notes.filter(x => NOTE[x]);
    if (ns.length) v += ns.reduce((t, x) => t + lib.suits(s, x), 0) / ns.length * .7; else v += role === 'sweet' || role === 'bitters' ? .9 : 0;
    if (fineHit(i.name)) v += 5; else if (!(a.fines || []).length && wants.some(w => ns.includes(w)) || (a.pair || []).some(w => ns.includes(w))) v += 4.5; else if (a.groups.some(g => ns.some(x => NOTE[x][2] === g))) v += 3.6;
    if (!mine) v -= ((i.n || 1) < 2 ? 2.6 : i.n < 3 ? 1.3 : 0) + (HOUSE.test(i.name) || i.shelf === 'syrups' && i.name.replace(/ (syrup|cordial|shrub)$/i, '').split(/[ -]/).length > 1 ? 3 : 0); // a syrup one bar made once is a poor bet for anyone else
    if (/^agave/i.test(i.name)) v += LIME.slice(0, 3).includes(s) ? 1.2 : -3; if (/^(demerara|maple)/i.test(i.name)) v += dark(s) ? .8 : -3; if (/^simple/i.test(i.name)) v += dark(s) || s === 'mezcal' ? 0 : .6;
    if (a.palate && role !== 'sweet' && role !== 'accent') v += (a.palate === 'dry' ? -1.6 : a.palate === 'sweet' ? 1.2 : 0) * i.sugar * (i.shelf === 'wine' ? 6 : 1);
    if (role === 'bitters' && /angostura/i.test(i.name)) v += dark(s) ? 1.2 : -.6;
    return v;
  };
  // One after another they have to feel like different drinks, so a build, a bottle or a spirit that just came up waits its turn.
  const late = f => past.slice(-14).reverse().reduce((t, c, i) => t + (f(c) ? 1 / (1 + i * .45) : 0), 0), seenB = new Map(), oftB = B => { const k = B.id; if (!seenB.has(k)) seenB.set(k, late(c => c.made && c.made.build === k) * 9 + late(c => c.x.shape === B.shape) * 1.6); return seenB.get(k); };
  const seenI = new Map(), oftI = i => { if (!seenI.has(i.id)) seenI.set(i.id, /^(soda water|simple syrup|lemon juice|lime juice)$/i.test(i.name) || fineHit(i.name) ? 0 : late(c => c.d.lines.some(l => need(l) === i.id)) * 3.2); return seenI.get(i.id); }, oftS = s => a.spirits.length === 1 ? 0 : late(c => c.spirits[0] === s) * 2.5;
  const out = [];
  for (const s of bases) for (const B of BUILDS) {
    if (!B.for(s)) continue; if (shaped.length && !shaped.some(k => k === B.shape || k === 'bitter' && B.bitter)) continue;
    const base = spiritual(s) ? pool.filter(i => i.spirit === s && !tinted(i)).sort((p, q) => (q.n || 1) + jitter.get(q.id) - (p.n || 1) - jitter.get(p.id))[0] : null; if (spiritual(s) && !base) continue;
    let acid = null; if (B.sour) { acid = pool.filter(sharp).map(i => [i, (/lime/i.test(i.name) ? LIME.includes(s) ? 1 : ['gin', 'vodka', 'pisco', 'zero', 'other'].includes(s) ? .6 : .1 : /lemon/i.test(i.name) ? LIME.includes(s) ? .3 : 1 : .2 + .8 * (a.groups.includes('citrus') || a.notes.includes('citrus'))) + R() * .25]).sort((p, q) => q[1] - p[1])[0]; if (!acid) continue; }
    let paths = [[]]; let dead = false; const p4 = B.slots.length > 4 ? 3 : 4;
    const slots = smokers.length && spiritual(s) && s !== 'mezcal' && !/peat|islay/i.test(base.name) ? [...B.slots.filter(q => q[0] !== 'accent' && q[0] !== 'top'), ['smoke', .25, i => i.smoker], ...B.slots.filter(q => q[0] === 'top')] : B.slots;
    for (const [role, amt, ok, free] of slots) {
      const top = (role === 'smoke' ? smokers : pool).filter(i => i !== base && ok(i) && !(milky(i) && (B.shape !== 'creamy' || B.sour))).map(i => [i, fit(s, i, role)]).sort((p, q) => q[1] - p[1]).slice(0, role === 'mod' || role === 'sweet' ? 6 : role === 'top' ? 2 : p4);
      if (!top.length && !free) { dead = true; break; } const next = []; for (const p of paths) { if (free) next.push(p); for (const [i, v] of top) if (!p.some(q => q.i.id === i.id)) next.push([...p, { role, amt, i, v }]); } paths = next;
    }
    if (dead) continue;
    for (const p of paths) {
      const odd = q => q.i.name; if (acid && !wants.some(w => w === 'coffee' || w === 'chocolate') && !a.groups.includes('coffee') && !a.groups.includes('nut') && !(a.fines || []).length && p.some(q => /coffee|espresso|cacao|chocolate/i.test(odd(q))) || p.some(q => /blue cura/i.test(odd(q))) && (dark(s) || p.some(q => !/blue cura/i.test(odd(q)) && (q.i.bitter > .2 || q.i.shelf === 'wine' || /cassis|chambord|cherry|coffee|pomegranate|grenadine|cranberry|m[uû]re/i.test(odd(q)))))) continue; // coffee and citrus fight, and blue over red pours brown
      const all = [...new Set(p.flatMap(q => q.i.notes))], w = inWant(all.concat(s === 'mezcal' ? ['smoke'] : [], !all.length && acid ? ['lemonlime'] : []), a);
      let v = p.reduce((t, q) => t + q.v, 0) / Math.max(1, p.length) * 1.1; let pairs = 0, k = 0; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { pairs += lib.pair(all[i], all[j]); k++; if (PRIOR[pk(all[i], all[j])] < 0) v -= 3; }
      if (k) v += pairs / k * 1.4; v -= Math.max(0, all.length - 3) * 1.1 + Math.max(0, p.length - 3) * .5; if (!all.length) v -= 1.2;
      if ((a.fines || []).length) w.note = [base, ...p.map(q => q.i)].some(i => i && fineHit(i.name)) || a.fines.includes('lemon') && !all.length;
      if (p.some(q => q.i.shelf === 'liqueurs' && /absinthe/i.test(q.i.name))) v -= 2; v -= (w.group ? 0 : 6) + (w.note ? 0 : 6) + (w.pair ? 0 : 4) + oftB(B) + oftS(s) + (past.some(c => c.made && c.made.build === B.id && c.spirits[0] === s) ? 6 : 0);
      out.push({ s, B, base, acid: acid && acid[0], p, v });
    }
  }
  out.sort((p, q) => q.v - p.v); const good = [];
  for (const [i, o] of out.entries()) { if (i >= 140 && good.length >= n * 2 || i > 700) break; const c = settle(o, a, rules, lib); if (!c) continue; const ids = new Set(c.d.lines.map(need).filter(Boolean)), like = Math.max(0, ...used.map(u => { let k = 0; ids.forEach(x => u.has(x) && k++); return k / (ids.size + u.size - k); })); if (like > .84) continue; c.v -= like * 1.5; good.push(c); }
  good.sort((p, q) => q.v - p.v); const pickd = [], alike = (p, q) => { const f = c => c.d.lines.filter(l => l.shelf !== 'bitters' && !/^(simple|agave|demerara) syrup|soda water|^(lemon|lime) juice/i.test(l.name)).map(need).filter(Boolean), x = new Set(f(p)), y = f(q); return y.filter(k => x.has(k)).length / Math.max(x.size, y.length); };
  for (const lim of [.45, .67]) for (const c of good) { if (pickd.length >= n) break; const key = c.d.lines.map(need).sort().join('|'); if (skip.includes(key) || pickd.some(p => alike(p, c) > lim || lim < .5 && a.spirits.length !== 1 && p.spirits[0] === c.spirits[0])) continue; c.key = key; pickd.push(c); }
  return pickd.map(c => finish(c, cs, lib, R, taken, a, words));
}
// Moves sweet and sour by quarter ounces until the drink tastes the way they asked.
function settle(o, a, rules, lib) {
  const { B, s, p, base, acid } = o, L = [], pour = (i, amount, unit = 'oz') => ({ name: i.name, shelf: i.shelf, unit, amount, note: '' });
  const lead = B.even || B.base === undefined ? (B.even || lib.pour[B.shape] || 2) : B.base; if (base) L.push(pour(base, lead));
  const roles = base ? ['base'] : []; for (const q of p) { if (q.role !== 'top') roles.push(q.role); if (q.role === 'bitters') L.push(pour(q.i, q.amt, 'dash')); else if (q.role === 'accent') L.push(q.i.shelf === 'bitters' ? pour(q.i, salty(q.i) ? 1 : 2, 'dash') : q.i.shelf === 'syrups' ? pour(q.i, 1, 'barspoon') : /berries/i.test(q.i.name) ? pour(q.i, null, 'add') : pour(q.i, /cucumber|jalape/i.test(q.i.name) ? 3 : /rosemary|thyme/i.test(q.i.name) ? 1 : 6, /cucumber|jalape/i.test(q.i.name) ? 'slices' : 'leaves')); else if (q.role === 'top') continue; else L.push(pour(q.i, q.amt)); }
  if (acid) { roles.push('acid'); L.push(pour(acid, B.even || (B.sour < 1 ? B.sour : lib.sharp[B.shape] || .75))); } const top = p.find(q => q.role === 'top'); if (top) L.push({ ...pour(top.i, null, 'top') });
  const kind = B.shape, d = { name: '?', lines: L, glass: B.glass || (kind === 'tall' ? 'Collins' : kind === 'stirred' ? 'Rocks' : LIME.slice(0, 3).includes(s) && kind === 'shaken' ? 'Rocks' : 'Coupe'), garnish: '', zero: s === 'zero', method: kind === 'tall' && !acid ? 'Build in the glass' : kind === 'stirred' ? 'Stir and strain' : p.some(q => leaf(q.i)) ? 'Muddle, shake and double strain' : 'Shake and strain' };
  d.ice = B.ice || (d.glass === 'Collins' || d.glass === 'Wine' ? 'Cubes' : d.glass === 'Rocks' ? kind === 'stirred' ? 'Big rock' : 'Cubes' : 'None');
  // What each line may be poured at. The first is the starting point, the rest cost a little.
  const less = l => [l.amount, l.amount - .25, l.amount - .5, l.amount - .75, l.amount - 1].filter(n => n >= .5); // under a limit, the alcohol comes down first
  const may = L.map((l, i) => { const role = roles[i]; if (B.even || l.unit !== 'oz') return [l.amount]; if (rules.light && ['base', 'bitter', 'wine', 'wine2'].includes(role)) return less(l);
    if (role === 'sweet') return kind === 'stirred' ? [.25, .5, 0] : kind === 'creamy' ? [.25, .5, 0, .75] : ['Daiquiri', 'Collins', 'Averna Sour'].includes(B.id) ? [.5, .75, 1] : [0, .25, .5, .75];
    if (role === 'mod') return kind === 'stirred' ? [.25, 'spoon', .5] : kind === 'creamy' ? [l.amount, .5, .25, 1] : kind === 'tall' ? [l.amount, .25, 'spoon', .75] : [...new Set([l.amount, Math.max(.25, l.amount - .25)])];
    if (role === 'mod2') return [l.amount, .25, .75];
    if (role === 'acid' && !(B.sour < 1 && kind === 'tall')) return [...new Set([l.amount, Math.max(.5, l.amount - .25), Math.min(1, l.amount + .25)])]; return [l.amount]; });
  let sets = [[]]; for (const m of may) sets = sets.flatMap(q => m.map((v, i) => [...q, [v, i]]));
  let best = null; for (const set of sets) {
    const lines = L.map((l, i) => set[i][0] === 'spoon' ? { ...l, amount: 1, unit: 'barspoon' } : { ...l, amount: set[i][0] }).filter(l => l.amount !== 0), t = { ...d, lines }, c = { d: t, x: F.score(t), spirits: [s], measured: true };
    const oz = f => lines.reduce((n, l) => n + (l.unit === 'oz' && f(l) ? l.amount : 0), 0), sugar = oz(l => l.shelf === 'syrups') + oz(l => l.shelf === 'liqueurs') / 2, tart = oz(l => l.shelf === 'juices' && /lemon|lime/i.test(l.name)); // more syrup than citrus is cloying, whatever the score says
    const even = (c.x.isSour ? Math.abs(c.x.sweet - c.x.sour + .4) * .25 : 0) + (tart && a.palate !== 'sweet' ? Math.max(0, sugar - tart) * 3 : 0) + (!tart && kind === 'creamy' && a.palate === 'mid' ? Math.max(0, sugar - .5) * 3 : 0), cost = rules.off(c) * 2.5 + even + set.reduce((n, q) => n + (q[1] ? .1 : 0), 0); if (!best || cost < best.cost) best = { ...c, cost };
  }
  if (!rules.ok(best)) return null; return { ...best, v: o.v - best.cost, B, s, parts: p, acidName: acid && acid.name };
}
const GARN = [['mint', 'Mint'], ['cucumber', 'Cucumber slice'], ['coffee', 'Coffee beans'], ['berry', 'Blackberry'], ['orchard', 'Dried pear chip'], ['ginger', 'Candied ginger'], ['warm', 'Cinnamon stick'], ['hot', 'Jalapeño slice'], ['tropical', 'Dried pineapple'], ['chocolate', 'Orange twist'], ['tea', 'Lemon twist'], ['floral', 'Lemon twist'], ['orangebitter', 'Orange twist'], ['amaro', 'Orange twist'], ['citrus', 'Grapefruit twist'], ['stone', 'Dried orange']];
const HERB = [/basil/i, /rosemary/i, /thyme/i, /sage/i];
const WORDS = { lemonlime: ['Bright', 'Electric', 'Plain', 'Morning', 'Paper'], citrus: ['Sunday', 'Grove', 'Amber', 'Sunlit', 'Riviera', 'Marmalade'], berry: ['Hedgerow', 'Scarlet', 'Thicket', 'Crimson', 'Stained Glass'], pomegranate: ['Ruby', 'Persephone\'s', 'Garnet', 'Velvet Rope'], orchard: ['Windfall', 'October', 'Harvest', 'Cider House', 'Ladder', 'Bartlett'], stone: ['Porch', 'August', 'Peach Tree', 'Late Summer', 'Georgia'], tropical: ['Lagoon', 'Trade Wind', 'Postcard', 'Monsoon', 'Harbor', 'Island'], mint: ['Garden', 'Cool', 'Fresh Linen', 'Julep'], herb: ['Greenhouse', 'Hillside', 'Botanist\'s', 'Monastery', 'Kitchen Garden', 'Alpine'], cucumber: ['Lawn', 'Linen', 'Croquet', 'Shaded'], floral: ['Conservatory', 'Petal', 'Garden Party', 'Violet Hour', 'Perfumer\'s'], tea: ['Parlor', 'Four O\'Clock', 'Porcelain', 'Quiet'], hot: ['Matchstick', 'Slow Burn', 'Red Letter', 'Short Fuse', 'Hot Tin'], ginger: ['Firecracker', 'Copper', 'Sparkler', 'Lantern'], warm: ['Hearth', 'Winter', 'Spice Route', 'Cardigan', 'Market'], smoke: ['Ember', 'Campfire', 'Bonfire', 'Chimney', 'Signal'], savory: ['Tide', 'Seawall', 'Low Tide', 'Fisherman\'s', 'Driftwood'], coffee: ['Night Shift', 'Midnight', 'Last Train', 'Newsroom', 'Second Shift'], chocolate: ['Encore', 'Matinee', 'Opera', 'Box Seat'], nut: ['Attic', 'Fireside', 'Walnut Street', 'Bookbinder\'s'], vanilla: ['Cashmere', 'Lamplight', 'Record Shop', 'Honeyed'], honey: ['Apiary', 'Golden Hour', 'Beekeeper\'s', 'Gilded'], cream: ['Silk', 'Pillow', 'Snowed In', 'Slow Dance'], orangebitter: ['Vermilion', 'Sunset', 'Milan', 'Vespa', 'Piazza'], amaro: ['Old World', 'Library', 'After Hours', 'Apothecary', 'Back Room'] };
const NOUN = { shaken: ['Affair', 'Letter', 'Promise', 'Theory', 'Handshake', 'Detour', 'Alibi', 'Rumor', 'Errand', 'Wager', 'Getaway', 'Introduction', 'Sour'], tall: ['Parade', 'Holiday', 'Breeze', 'Weekend', 'Cooler', 'Picnic', 'Regatta', 'Highball', 'Matinee', 'Swim', 'Collins'], stirred: ['Ledger', 'Confession', 'Agreement', 'Overcoat', 'Verdict', 'Nocturne', 'Memoir', 'Armchair', 'Inheritance', 'Accord', 'Last Word'].slice(0, 10), creamy: ['Curtain', 'Lullaby', 'Reverie', 'Nightcap', 'Finale', 'Pajamas', 'Serenade', 'Blanket'] };
const short = n => n.replace(/ (Juice|Liqueur|Syrup)$/i, '').toLowerCase().replace(/^(campari|aperol|cointreau|chartreuse|st\. ?germain|montenegro|suze|cynar|lillet|licor|chinola|italicus|juliette|maker|benedictine)/, m => m[0].toUpperCase() + m.slice(1)), fr = n => ({ .25: '¼', .5: '½', .75: '¾' })[n % 1] ? (Math.floor(n) || '') + ({ .25: '¼', .5: '½', .75: '¾' })[n % 1] : String(n);
function finish(c, cs, lib, R, taken, a, words) {
  const { d, x, s, B } = c, ns = x.notes, lead = [...a.notes, ...(a.pair || []), ...ns.filter(n => a.groups.includes(NOTE[n][2])), ...ns].filter(n => ns.includes(n))[0] || 'lemonlime';
  const leafy = c.parts.find(q => q.role === 'accent' && HERB.some(h => h.test(q.i.name))), g = leafy ? leafy.i.name : d.zero || B.shape !== 'stirred' ? (GARN.find(q => ns.includes(q[0])) || [0, c.acidName && /lime/i.test(c.acidName) ? 'Lime wheel' : 'Lemon wheel'])[1] : dark(s) || ns.includes('orangebitter') ? 'Orange twist' : 'Lemon twist'; d.garnish = g;
  const W = WORDS[lead] || WORDS.lemonlime, M = NOUN[B.shape]; let name = ''; for (let i = 0; i < 60; i++) { const p = W[Math.floor(R() * W.length)], q = M[Math.floor(R() * M.length)]; name = p + ' ' + q; if (!taken.has(clean(name)) && (i > 40 || !words.has(p) && !words.has(q)) && p !== q) { words.add(p); words.add(q); break; } } taken.add(clean(name)); d.name = name;
  return { d, x, spirits: [s], measured: true, k: 'new ' + clean(name), list: 'New drinks', lists: ['New drinks'], year: 9999, key: c.key, made: { build: B.id, why: reason(c, cs, lib, a) } };
}
// Says why it should work, with drinks from the library as the evidence.
function reason(c, cs, lib, a) {
  const { d, x, s, B } = c, P = SP[s], out = [`Built like ${/^[AEIOU]/.test(B.id) ? 'an' : 'a'} ${B.id}: ${B.of}.`], ns = x.notes.filter(n => n !== 'lemonlime' && !(n === 'smoke' && s === 'mezcal'));
  const best = ns.slice().sort((p, q) => lib.suits(s, q) - lib.suits(s, p))[0], from = n => c.parts.find(q => q.i.notes.includes(n)), like = f => cs.filter(o => !o.made && f(o)).slice(0, 2).map(o => o.d.name);
  if (spiritual(s)) out.push(`${P.name} brings ${P.brings}.`);
  if (best) { const k = lib.n(s, best), ex = like(o => o.spirits.includes(s) && o.x.notes.includes(best)), what = from(best); out.push(k > 1 && ex.length ? `${spiritual(s) ? `${P.name} and ${F.SAY[best]} turn up together in` : `${up(F.SAY[best])} ${/s$/.test(F.SAY[best]) ? 'turn' : 'turns'} up in`} ${k} ${s === 'zero' ? 'alcohol-free drinks' : s === 'other' ? 'lower-alcohol drinks' : 'drinks'} here, like ${listed(ex)}.` : (P.carry[best] || 0) >= 2 ? `${F.SAY[best][0].toUpperCase() + F.SAY[best].slice(1)} is a natural partner for it${what ? `, here from the ${short(what.i.name)}` : ''}.` : `${F.SAY[best][0].toUpperCase() + F.SAY[best].slice(1)} is a less usual partner for it, so this one is a bit of a gamble.`); }
  let top = null; for (let i = 0; i < ns.length; i++) for (let j = i + 1; j < ns.length; j++) { const v = lib.pair(ns[i], ns[j]); if (!top || v > top[0]) top = [v, ns[i], ns[j]]; }
  if (top && top[0] > .5) { const ex = like(o => o.x.notes.includes(top[1]) && o.x.notes.includes(top[2])); out.push(`${F.SAY[top[1]][0].toUpperCase() + F.SAY[top[1]].slice(1)} with ${F.SAY[top[2]]} ${ex.length ? `already works in ${listed(ex)}` : 'is a pairing bartenders lean on'}.`); }
  const ac = d.lines.find(l => F.acid(l) === 1), sw = d.lines.filter(l => ['syrups', 'liqueurs'].includes(l.shelf) && l.unit === 'oz').reduce((n, l) => n + l.amount, 0);
  if (ac && sw) out.push(`${fr(ac.amount)} oz of ${ac.name.replace(/ juice/i, '').toLowerCase()} against ${fr(sw)} oz of sweet things ${x.sweet - x.sour > 1.5 ? 'keeps it juicy' : x.sweet - x.sour < -1.5 ? 'keeps it tart' : 'holds it in the middle'}.`);
  return out;
}
const up = t => t[0].toUpperCase() + t.slice(1);
const STEP = { sweeter: 1, drier: -1 };
// One quarter ounce either way, for a bartender who has tasted it.
function tweak(c, way) {
  const d = structuredClone(c.d), up = STEP[way], S = d.lines.find(l => l.shelf === 'syrups' && l.unit === 'oz') || d.lines.find(l => l.shelf === 'liqueurs' && l.unit === 'oz' && !F.bitterOf(l)); if (!S || S.amount + up * .25 < .25 || S.amount + up * .25 > 1.25) return null;
  S.amount += up * .25; return { ...c, d, x: F.score(d), made: { ...c.made, why: c.made.why.filter(w => !/ oz of /.test(w)) } };
}
// The bottle that would open the most drinks.
function nextBottle(cs, have) { const n = {}; for (const c of cs) { const m = missing(c.d, have); if (m.length === 1) (n[m[0]] ||= []).push(c.d.name); } return Object.entries(n).sort((p, q) => q[1].length - p[1].length || p[0].localeCompare(q[0])).slice(0, 3); }
const api = { SPIRITS, SP, spiritOf, spiritsOf, kindOf, need, missing, item, stocked, shelves, STANDARD, COMMON, lack, pours, shelfHas, learn, invent, tweak, nextBottle, BUILDS };
if (typeof module !== 'undefined') module.exports = api; else root.MAKE = api;
})(typeof window !== 'undefined' ? window : globalThis);
