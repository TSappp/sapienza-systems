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
// What a bartender grabs without thinking when a bottle runs out, closest first. These always come before anything worked out below.
const CLOSE = `
Bourbon|Rye, Irish whiskey, Japanese whisky
Rye|Bourbon, Irish whiskey, Cognac
Irish whiskey|Japanese whisky, Bourbon, Scotch
Japanese whisky|Irish whiskey, Scotch, Bourbon
Scotch|Japanese whisky, Irish whiskey, Peated Scotch
Peated Scotch|Scotch, Mezcal
Gin|Vodka, Aquavit, Tequila
Aquavit|Gin, Vodka
Vodka|Gin, Light rum, Pisco
Citrus Vodka|Vodka, Gin
Vanilla Vodka|Vodka, Light rum
Light rum|Aged rum, Vodka, Pisco
Aged rum|Spiced Rum, Light rum, Bourbon
Spiced Rum|Aged rum, Bourbon
Coconut Rum|Light rum, Coconut Liqueur
Tequila|Reposado tequila, Mezcal, Pisco
Reposado tequila|Tequila, Mezcal, Bourbon
Mezcal|Tequila, Reposado tequila, Peated Scotch
Cognac|Apple and pear brandy, Aged rum, Bourbon
Apple and pear brandy|Cognac, Bourbon, Rye
Pisco|Tequila, Light rum, Gin
Lime Juice|Lemon Juice, Yuzu Juice
Lemon Juice|Lime Juice, Yuzu Juice
Yuzu Juice|Lemon Juice, Lime Juice
Grapefruit Juice|Orange Juice, Lemonade
Orange Juice|Mandarin Juice, Grapefruit Juice, Pineapple Juice
Cranberry Juice|Cherry Juice, Grape Juice, Grapefruit Juice
Pineapple Juice|Orange Juice, Apple Juice, Mango Purée
Apple Juice|Apple Cider, Pear Juice
Apple Cider|Apple Juice, Pear Juice
Pear Juice|Apple Juice
Tomato Juice|Clamato Juice, Carrot Juice
Cucumber Juice|Celery Juice, Honeydew Juice
Celery Juice|Cucumber Juice
Kiwi Juice|Honeydew Juice, Apple Juice
Honeydew Juice|Cucumber Juice, Kiwi Juice
Coconut Water|Apple Juice, Pineapple Juice
Lemonade|Lemon-Lime Soda, Orange Juice
Simple Syrup|Agave Syrup, Honey Syrup, Demerara Syrup
Demerara Syrup|Simple Syrup, Maple Syrup, Honey Syrup
Agave Syrup|Honey Syrup, Simple Syrup
Honey Syrup|Agave Syrup, Maple Syrup, Simple Syrup
Honey|Honey Syrup, Agave Syrup, Maple Syrup
Maple Syrup|Demerara Syrup, Honey Syrup
Orgeat|Amaretto, Honey Syrup, Simple Syrup
Grenadine|Raspberry Syrup, Crème de Cassis, Raspberry Liqueur
Raspberry Syrup|Grenadine, Raspberry Liqueur, Strawberry Purée
Groseille Syrup|Raspberry Syrup, Grenadine, Crème de Cassis
Strawberry Purée|Raspberry Syrup, Peach Purée, Grenadine
Passion Fruit Syrup|Passion Fruit Purée, Mango Purée, Pineapple Syrup
Passion Fruit Purée|Passion Fruit Syrup, Mango Purée
Passion Fruit Liqueur|Passion Fruit Syrup, Peach Liqueur
Peach Purée|Peach Liqueur, Mango Purée, Peach Schnapps
Mango Purée|Peach Purée, Passion Fruit Purée
Blood Orange Purée|Orange Juice, Grenadine
Ginger Syrup|Honey Ginger Syrup, Ginger Liqueur, Honey Syrup
Ginger Liqueur|Ginger Syrup, Honey Ginger Syrup
Cinnamon Syrup|Allspice Liqueur, Demerara Syrup, Maple Syrup
Vanilla Syrup|Licor 43, Demerara Syrup, Simple Syrup
Hibiscus Syrup|Grenadine, Raspberry Syrup
Rhubarb Syrup|Strawberry Purée, Aperol, Grenadine
Elderflower Cordial|Elderflower Liqueur, Honey Syrup
Elderflower Liqueur|Elderflower Cordial, Lychee Liqueur, Pear Liqueur
Lychee Liqueur|Elderflower Liqueur
Cointreau|Triple Sec, Dry Curaçao, Grand Marnier
Grand Marnier|Cointreau
Blue Curaçao|Cointreau
Maraschino Liqueur|Cherry Liqueur, Kirsch
Cherry Liqueur|Crème de Cassis, Maraschino Liqueur, Raspberry Liqueur
Crème de Cassis|Crème de Mûre, Raspberry Liqueur, Cherry Liqueur
Crème de Mûre|Crème de Cassis, Raspberry Liqueur
Raspberry Liqueur|Crème de Cassis, Crème de Mûre, Raspberry Syrup
Sloe Gin|Crème de Cassis, Cherry Liqueur
Crème de Violette|Elderflower Liqueur, Lavender Syrup
Crème de Cacao|Coffee Liqueur, Irish Cream, Hazelnut Liqueur
Crème de Menthe|Fernet-Branca
Coffee Liqueur|Cold Brew Coffee, Espresso, Crème de Cacao
Cold Brew Coffee|Espresso, Coffee Liqueur
Espresso|Cold Brew Coffee, Coffee Liqueur
Irish Cream|Heavy Cream, Coffee Liqueur
Amaretto|Orgeat, Hazelnut Liqueur, Licor 43
Hazelnut Liqueur|Amaretto, Walnut Liqueur, Crème de Cacao
Walnut Liqueur|Hazelnut Liqueur, Amaretto
Licor 43|Galliano, Vanilla Syrup, Amaretto
Galliano|Licor 43, Strega
Apricot Liqueur|Peach Liqueur, Peach Schnapps
Peach Liqueur|Peach Schnapps, Apricot Liqueur, Peach Purée
Peach Schnapps|Peach Liqueur, Apricot Liqueur, Peach Purée
Pear Liqueur|Elderflower Liqueur, Apple Schnapps
Apple Schnapps|Pear Liqueur, Apple Cider
Banana Liqueur|Licor 43, Crème de Cacao
Melon Liqueur|Honeydew Juice, Lychee Liqueur
Coconut Liqueur|Coconut Rum, Coconut Cream
Pineapple Liqueur|Pineapple Syrup, Pineapple Juice
Campari|Aperol, Bitter Bianco, Cynar
Aperol|Campari, Aperitivo, Strawberry Aperitif
Aperitivo|Aperol, Campari
Bitter Bianco|Suze, Campari
Suze|Bitter Bianco, Cocchi Americano
Cynar|Averna, Campari, Cardamaro
Averna|Cynar, Montenegro, Ramazzotti
Amaro Nonino|Montenegro, Averna, Ramazzotti
Montenegro|Amaro Nonino, Averna, Aperol
Ramazzotti|Averna, Montenegro
Amer Picon|Averna, Amaro Nonino, Ramazzotti
Fernet-Branca|Averna, Crème de Menthe, Cynar
Green Chartreuse|Génépy, Yellow Chartreuse, Strega
Yellow Chartreuse|Strega, Benedictine, Green Chartreuse
Génépy|Green Chartreuse, Yellow Chartreuse
Strega|Yellow Chartreuse, Galliano
Benedictine|Drambuie, Yellow Chartreuse, Honey Syrup
Drambuie|Benedictine, Honey Syrup
Falernum|Orgeat, Ginger Syrup, Allspice Liqueur
Allspice Liqueur|Cinnamon Syrup, Falernum, Clove Syrup
Absinthe|Anisette, Ouzo, Green Chartreuse
Ancho Chile Liqueur|Chile Liqueur, Cinnamon Syrup
Chile Liqueur|Ancho Chile Liqueur
Limoncello|Cointreau, Elderflower Liqueur
Italicus|Limoncello, Elderflower Liqueur
Swedish Punsch|Falernum, Drambuie
Sweet Vermouth|Punt e Mes, Dubonnet, Ruby Port
Punt e Mes|Sweet Vermouth, Byrrh
Dry Vermouth|Lillet Blanc, Fino Sherry, Bianco Vermouth
Bianco Vermouth|Lillet Blanc, Cocchi Americano, Dry Vermouth
Lillet Blanc|Cocchi Americano, Bianco Vermouth, Dry Vermouth
Cocchi Americano|Lillet Blanc, Bianco Vermouth, Dry Vermouth
Dubonnet|Sweet Vermouth, Byrrh, Ruby Port
Byrrh|Dubonnet, Sweet Vermouth, Ruby Port
Fino Sherry|Manzanilla Sherry, Dry Vermouth, Amontillado Sherry
Manzanilla Sherry|Fino Sherry, Dry Vermouth
Amontillado Sherry|Fino Sherry, Tawny Port
Sherry|Amontillado Sherry, Fino Sherry
Pedro Ximénez Sherry|Tawny Port, Demerara Syrup
Ruby Port|Tawny Port, Sweet Vermouth, Red Wine
Tawny Port|Ruby Port, Sweet Vermouth
White Wine|Dry Vermouth, Lillet Blanc, Sake
Red Wine|Ruby Port, Sweet Vermouth
Plum Wine|Ruby Port, Sake, Sweet Vermouth
Angostura Bitters|Orange Bitters, Peychaud's Bitters, Chocolate Bitters
Orange Bitters|Angostura Bitters, Lemon Bitters, Grapefruit Bitters
Peychaud's Bitters|Angostura Bitters, Orange Bitters
Chocolate Bitters|Angostura Bitters, Orange Bitters
Grapefruit Bitters|Orange Bitters, Lemon Bitters
Celery Bitters|Orange Bitters
Soda Water|Tonic Water, Lemon-Lime Soda
Tonic Water|Soda Water, Lemon-Lime Soda
Ginger Beer|Ginger Ale, Lemon-Lime Soda
Ginger Ale|Ginger Beer, Lemon-Lime Soda
Grapefruit Soda|Lemon-Lime Soda, Tonic Water, Soda Water
Lemon-Lime Soda|Ginger Ale, Tonic Water, Soda Water
Cola|Ginger Ale, Ginger Beer
Prosecco|Hard Cider, Soda Water
Lager|Wheat Beer, Hard Cider
Mint|Basil, Cucumber
Basil|Mint, Thai Basil, Thyme
Thyme|Basil, Mint
Cucumber|Mint, Basil
Jalapeño|Ginger, Red Chili
Heavy Cream|Coconut Cream, Milk, Irish Cream
Milk|Heavy Cream, Coconut Cream
Coconut Cream|Heavy Cream, Coconut Syrup
Iced Tea|Green Tea, Lapsang Souchong Tea
Green Tea|Iced Tea
`.trim().split('\n').map(r => r.split('|')).map(([k, v]) => [k, v.split(', ')]);
const nameId = n => K.need({ name: n, shelf: E.shelfOf(n) }) || E.strip(n), CLOSER = new Map(); for (const [k, v] of CLOSE) { const to = v.map(nameId), i = nameId(k); CLOSER.set('=' + E.strip(k), to); if (!CLOSER.has(i)) CLOSER.set(i, to); } // by its own name first: a sloe gin is filed with the gins and is nothing like one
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
  const old = c.d.lines[at], j = old && job(old); if (!j || j === 'rim') return []; const dry = c.x.none || P.limitOf(a) === 'zero', rest = c.d.lines.filter((l, i) => i !== at && l.unit !== 'rim'), have = new Set(c.d.lines.map(id)), mine = soul(old.name), measured = c.measured, out = [], best = CLOSER.get('=' + E.strip(old.name)) || CLOSER.get(id(old)) || [];
  const others = rest.filter(l => !BASIC.test(l.name)).map(id);
  for (const i of S.stock) {
    const near = best.indexOf(i.id), ji = job({ ...i, unit: 'oz', amount: 1 }); if (near < 0 && (S.n(i.id) < 3 || ji !== j && !(NEAR[j] || []).includes(ji)) || have.has(i.id) || i.id === id(old)) continue; if (old.unit === 'top' && !['soda', 'sparkling', 'beer'].includes(ji)) continue; if (near < 0 && ['dash', 'rinse', 'barspoon'].includes(old.unit) && ji !== j) continue;
    if (dry && !F.soft(i)) continue; if (j === 'cream' && /^(heavy cream|cream|half)/i.test(i.name) && /^(heavy cream|cream|half)/i.test(old.name)) continue; if (/irish cream|baileys|caramel cream|^milk|cream$/i.test(i.name) && c.d.lines.some(l => F.acid(l) === 1)) continue; // cream splits in citrus
    const line = { ...old, name: i.name, shelf: i.shelf, note: '', ...(measured ? amount(old, i) : {}) }; if (line.max === undefined) delete line.max; const d = { ...c.d, garnish: c.d.garnish, zero: c.d.zero && (F.soft(i) || c.x.trace), lines: c.d.lines.map((l, k) => k === at ? line : l) }; let x = null;
    if (measured) { x = F.score({ ...d, fix: undefined, name: 'trade' }); const t = { ...c, d, x, pal: undefined, spirits: K.spiritsOf(d) }; if (!P.allowed(t, a) || P.misses(t, a).includes('avoid')) continue; if (c.x.low && P.limitOf(a) === 'light' && !x.low) continue; }
    else { if (P.limitOf(a) === 'light' && F.proof(i) > F.proof(old)) continue; if (a.avoid.some(k => F.has(d, { notes: i.notes, bitter: F.bitterOf(one(i)) * 5, bubbly: i.shelf === 'bubbles', level: null }, k) && !F.has(c.d, c.x, k))) continue; }
    const was = measured ? F.score({ ...c.d, fix: undefined, name: 'trade' }) : null, fits = others.map(o => S.fit(i.id, o)), m = fits.length ? fits.reduce((s, v) => s + v, 0) / fits.length * .5 + Math.min(...fits) * .5 : 0; // one thing it never goes with counts as much as the rest
    const lean = x && was ? Math.abs(Math.log2(x.bal / was.bal)) : Math.abs(F.sugar(one(i)) - F.sugar(one(old))) * 1.5, key = [...new Set(d.lines.filter(l => l.unit !== 'rim').map(id))].sort().join('|'), known = S.named.find(r => r[1] === key);
    const v = m * w.fit + Math.log2(1 + S.n(i.id)) * w.known + share(mine, soul(i.name)) * w.taste - (ji === j ? 0 : w.near) - (LOUDEST.test(i.name) && !share(mine, soul(i.name)) ? near < 0 ? 9 : 1.5 : 0) - Math.min(2, lean) * w.bal + (known ? w.named : 0) + (near < 0 ? 0 : 100 - near * 10);
    out.push({ near: near >= 0, name: i.name, id: i.id, line, d, x, was, v, known: known && known[0], how: change(old, i, x, was, rest), has: F.flags({ lines: [line], garnish: '' }).filter(f => !F.flags(c.d).includes(f)) });
  }
  out.sort((p, q) => q.v - p.v || p.name.localeCompare(q.name)); const pick = out.filter(o => o.near).slice(0, 3), rest2 = out.filter(o => !o.near), far = [...rest2.filter(o => o.known && o.known.d.name.includes(c.d.name)) /* a Mezcal Negroni explains itself */, ...rest2.filter(o => o.known && !o.known.d.name.includes(c.d.name)), ...rest2.filter(o => !o.known)] /* a swap that lands on a drink people already know goes first */, top = rest2.length ? rest2[0].v : 0, kin = o => o.name.split(' ').pop();
  for (const o of far) if (pick.length < n && pick.filter(p => !p.near).length < 3 && (o.known || o.v > top - REACH) && !pick.some(p => kin(p) === kin(o) && /^(Scotch|Rum)$/i.test(kin(o))) && pick.filter(p => !p.near && p.how === o.how).length < (o.how ? 2 : 3)) pick.push(o); return pick;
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
// Things that do a small job of their own: what a bartender reaches for when it isn't there. Kitchen knowledge, not worked out from the recipes. "out" says what happens without it.
const PLAIN = [
  [/egg white|foam/i, [['Aquafaba', '¾ oz of the water from canned chickpeas. Shake it hard; it foams the same'], ['A dash of pineapple juice', 'Shaken hard, it gives a lighter foam']], 'It tastes the same, just without the foam on top'],
  [/whole egg|egg yolk/i, [['Heavy cream', 'Rich in the same way, less custardy']], 'Thinner, and closer to a sour than a dessert'],
  [/^(sea |black |pink |kosher |smoked )?salt$|celery salt|taj/i, [['Sugar', 'For a sweeter first sip'], ['Chili salt', 'If they have it for margaritas'], ['A pinch of salt in the drink', 'All the salt, none of the rim']], 'A little sweeter without it'],
  [/^(vanilla )?sugar$|cinnamon sugar|sugar$/i, [['Simple syrup', 'Half an ounce does the work of a spoon of sugar'], ['Honey', 'Rounder, a little floral']], 'Sharper without it'],
  [/saline/i, [['A pinch of salt', 'Same thing, less exact'], ['A few drops of olive brine', 'Salty, with a little olive']], 'Flatter. Salt works here like it does in food'],
  [/hot sauce|red chili/i, [['A slice of jalapeño', 'Muddled, fresher heat'], ['A pinch of cayenne', 'Dry heat, no vinegar']], 'No heat, and everything else stays'],
  [/worcestershire/i, [['Soy sauce', 'Two drops. Salty and savory'], ['Olive brine', 'Salty, lighter']], 'Less savory'],
  [/orange flower water|orange blossom/i, [['Orange bitters', 'Orange, without the perfume'], ['An orange twist', 'Squeezed over the top']], 'Less perfume on the nose'],
  [/rose water/i, [['Orange flower water', 'A different flower, just as strong'], ['A few drops of elderflower liqueur', 'Softer']], 'Less perfume on the nose'],
  [/lime (wedges|wheels)/i, [['Lemon wedges', 'Muddled the same way, rounder'], ['¾ oz lime juice and a lime peel', 'Muddle only the peel']], ''],
  [/lemon (wedges|wheels)/i, [['Lime wedges', 'Muddled the same way, sharper'], ['¾ oz lemon juice and a lemon peel', 'Muddle only the peel']], ''],
  [/^(hot )?water$|^ice$/i, [['Tea', 'Any mild tea, if you want more flavor']], 'Stronger, and hotter on the way down'],
  [/olive brine/i, [['Caper brine', 'Saltier, sharper'], ['A pinch of salt and an olive', 'Close enough'], ['Pickle brine', 'Brings dill along']], 'Clean instead of dirty'],
  [/pineapple chunks|pineapple$/i, [['1 oz pineapple juice', 'Same fruit, less texture'], ['Peach slices', 'Softer, less tart']], 'Less fruit'],
  [/orange slices|orange wheels/i, [['½ oz orange juice', 'Same fruit, no muddling'], ['Lemon slices', 'Brighter, less sweet']], 'Less fruit'],
  [/grapes/i, [['1 oz grape juice', 'Same fruit, sweeter'], ['Sliced green apple', 'Crisper']], 'Less fruit'],
  [/clove/i, [['Allspice liqueur', 'One barspoon, warm in the same way'], ['Angostura bitters', 'Two dashes carry clove already']], 'Less spice'],
  [/butter/i, [['Heavy cream', 'Rich, without the butter taste']], 'Lighter, a plain hot toddy'],
  [/sesame oil/i, [['A pinch of toasted sesame seeds', 'Shaken in, strained out'], ['A dash of walnut bitters', 'Nutty another way']], 'Still a good drink, without the nutty finish'],
  [/olive oil|coconut oil/i, [['Egg white', 'Gives the silkiness, not the taste']], 'Thinner on the tongue'],
  [/yogurt/i, [['Heavy cream and a little extra lemon', 'Rich and tangy, but add the cream last'], ['Coconut cream', 'Sweeter, no tang']], 'A straight sour, without the silk'],
  [/tomato water|^tomato$/i, [['Tomato juice', 'Half as much, it is stronger'], ['Cucumber', 'Muddled. Fresh and savory another way']], 'Less savory'],
  [/tomatillo/i, [['Cucumber', 'Muddled, milder'], ['Green apple', 'Tart in the same way']], 'Less green'],
  [/^(heavy )?cream$|half/i, [['Half-and-half', 'Lighter, same taste'], ['Oat milk', 'Use a little more. It shakes up well']], ''],
  [/^milk$/i, [['Half-and-half', 'Richer'], ['Oat milk', 'A little sweeter, nobody will mind']], ''],
  [/^(fresh )?grapefruit juice$/i, [['Orange juice and a squeeze of lime', 'Closest you can get from the well'], ['Grapefruit soda', 'Sweeter, and skip some of the bubbles']], ''],
  [/^cranberry juice$/i, [['Pomegranate juice', 'Tart and red in the same way']], ''],
  [/^orange juice$/i, [['Clementine or tangerine juice', 'A little sweeter']], ''],
  [/balsamic/i, [['A dash of coffee liqueur', 'Dark and bitter, less sharp']], 'Cleaner, less dark'],
];
// Always an answer: worked out from the recipes where they know, from the list above where they don't.
// The same limits hold here as everywhere: nothing with alcohol on an alcohol-free ask, and nothing they said to leave out.
const plainOk = (name, a) => !(P.limitOf(a) === 'zero' && /liqueur|bitters|vermouth/i.test(name)) && !(a.avoid || []).some(k => F.has({ lines: [{ name, amount: 1, unit: 'oz', shelf: 'extras' }], garnish: '' }, { notes: F.notesIn(name), bitter: 0, bubbly: false, level: null }, k));
const plainly = (l, a = P.EMPTY()) => { const hit = PLAIN.find(p => p[0].test(l.name)); return hit ? { list: hit[1].filter(([name]) => plainOk(name, a)).map(([name, how]) => ({ name, how })), out: hit[2] } : { list: [], out: l.shelf === 'bitters' ? 'Leave them out if you must. The drink will taste a little unfinished' : l.unit === 'rinse' ? 'Skip it, and you lose only the smell' : job(l) === 'fresh' ? 'Leave it out and it is a simpler drink, still a good one' : '' }; };
const api = { plainly, put,  job, study, trades, W, id }; if (typeof module !== 'undefined') module.exports = api; else root.TRADE = api;
})(typeof window !== 'undefined' ? window : globalThis);
