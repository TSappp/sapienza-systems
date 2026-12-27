// Which seasons a drink belongs to, worked out from what is in the glass, so a new recipe sorts itself.
// Every ingredient that tells you the time of year adds points to the seasons it fits. A drink joins its best season
// and any other season that comes close, up to three. Four would say nothing, so year-round drinks go where they fit best.
// A "Season: fall, winter" line in a recipe settles it by hand.
(function (root) {
const E = root.BT || require('./engine.js');
const SEASONS = [
  ['fall', 'Fall', 'Apple, pear, fig, maple, walnut and baking spice, amaro, and whiskey drinks for cooler nights.'],
  ['winter', 'Winter', 'Hot drinks, cream, coffee and chocolate, cranberry, winter citrus and strong stirred drinks.'],
  ['spring', 'Spring', 'Flowers, soft herbs, strawberry, honey, light vermouth and gentle sparkling drinks.'],
  ['summer', 'Summer', 'Berries, peach, tropical fruit, cucumber, mint and lime, and tall drinks over plenty of ice.'],
];
// [what to call it, what to look for, points for fall, winter, spring, summer]. First match wins, so narrow words come first.
const CUES = [
  // fall and winter
  ['peppermint', /peppermint/i, 0, 4, 0, 0], ['mulling spice', /mulling/i, 3, 3.5, 0, 0], ['chocolate', /chocolate(?! bitters)|cacao/i, .5, 3, 0, 0], ['chocolate bitters', /chocolate bitters/i, .8, .8, 0, 0],
  ['cinnamon and walnut', /cinnamon walnut/i, 4, 3, 0, 0], ['rosemary and cinnamon', /rosemary cinnamon/i, 3, 3, 0, 0], ['cinnamon', /cinnamon/i, 3, 2.8, 0, 0], ['allspice', /allspice|pimento/i, 3, 2.6, 0, .3], ['clove', /\bclove/i, 2.5, 3, 0, 0], ['star anise', /star anise/i, 1.5, 2, 0, 0], ['cardamom', /cardamom/i, 1.5, 1.5, 0, 0],
  ['nutmeg', /nutmeg/i, 1.8, 2, 0, 0], ['walnut bitters', /walnut bitters/i, 1.6, 1, 0, 0], ['walnut', /walnut/i, 3, 2.3, 0, 0], ['pecan', /pecan/i, 3, 2.3, 0, 0], ['pistachio', /pistachio/i, 1.5, 2, .8, 0], ['hazelnut', /frangelico|hazelnut/i, 1.5, 2, 0, 0], ['ginger and sage', /ginger sage/i, 3, 1.5, 0, 0], ['sage', /\bsage\b/i, 2.5, 1.2, 0, 0], ['maple', /maple/i, 3, 2.2, 0, 0], ['fig', /\bfig\b/i, 3.2, 2, 0, .2],
  ['apple brandy', /applejack|calvados|apple brandy/i, 3.2, 2.3, 0, 0], ['pear', /\bpear\b/i, 3.2, 2.3, 0, 0], ['cider', /cider/i, 3.4, 1.5, 0, 0], ['apple', /\bapple\b(?! bitters)/i, 3.2, 1.6, 0, 0],
  ['cranberry and mint', /cranberry liqueur/i, 1.5, 3, 0, 0], ['white cranberry', /white cranberry/i, 1, 1, .5, .5], ['cranberry juice', /cranberry juice/i, 1.5, 1.4, 0, 1], ['cranberry', /cranberr/i, 2.6, 3, 0, 0], ['pomegranate', /pomegranate|\bpama\b/i, 2.4, 2.6, 0, 0], ['grenadine', /grenadine/i, .6, .6, .5, .4],
  ['blood orange', /blood orange/i, 0, 3, 1.8, 0], ['tangerine', /tangerine|mandarin/i, 1, 3, 0, 0], ['vanilla', /vanilla almond/i, .5, 1.5, 1, 0], ['vanilla', /vanilla/i, 1.2, 1.2, 0, 0], ['Licor 43', /licor 43/i, .8, 1.2, 0, 0],
  ['Irish cream', /irish cream|baileys|rumchata|advocaat|caramel cream/i, 1, 3, 0, 0], ['coconut cream', /coconut (cream|milk|pur)/i, 0, 0, 0, 3.2], ['almond milk', /almond milk/i, 0, .8, .8, 0], ['cream', /half (and|&) half|\bcream\b|^milk$|whipped/i, .8, 2.8, 0, 0], ['egg', /whole egg/i, 1, 3, 0, 0], ['egg white', /egg white/i, 0, 0, .8, 0],
  ['coffee', /espresso|coffee|ristretto|kahl|mr\.? black|borghetti/i, 2, 2.8, 0, 0], ['hot water', /hot water|hot apple|^butter$/i, 2, 3.5, 0, 0], ['almond', /amaretto/i, 1.2, 1.6, 0, 0],
  ['white port', /white port/i, 0, 0, 1.4, 2], ['port', /\bport\b/i, 2, 2.6, 0, 0], ['rich sherry', /oloroso|pedro|amontillado/i, 2.4, 2, 0, 0], ['dry sherry', /sherry/i, 1, .3, 2, 1.4], ['stout', /stout/i, 1.5, 2.6, .5, 0], ['pine', /pine liqueur|g[ée]n[ée]py/i, .4, 2.4, 1.2, .2], ['mastiha', /mastiha/i, 0, 1.5, 2, .5],
  // spring
  ['violet', /violette/i, 0, .3, 3.2, .3], ['elderflower', /elderflower|st\.? ?germain/i, 0, 0, 3, 1.6], ['lavender', /lavender/i, 0, 0, 3.2, 1.2], ['rose', /rose ?bud|rosato|ros[eé] vodka/i, 0, .3, 3, 1], ['hibiscus', /hibiscus/i, 0, .2, 2, 2.2], ['bergamot', /italicus|bergamot/i, .4, .8, 2.6, .6], ['Earl Grey', /earl grey/i, .8, .5, 2.2, .6], ['rooibos', /rooibos/i, 1.4, 1.4, .8, 0], ['iced tea', /\btea\b/i, 0, 0, .8, 3], ['matcha', /matcha/i, 0, .6, 3, .4], ['orange blossom', /orange (blossom|flower) water/i, 0, .3, 2.2, .3],
  ['lychee', /lychee/i, 0, 0, 2.6, 1.6], ['strawberry', /strawberr/i, 0, 0, 3, 2.6], ['honey', /honey/i, .8, .6, 1.2, .2], ['thyme', /thyme/i, .8, .3, 1.2, .3], ['rosemary', /rosemary/i, 1.4, 1.6, .5, 0], ['apricot', /apricot/i, .4, 0, 1.8, 1.8], ['groseille', /groseille/i, 0, 0, .8, 2],
  ['sangria', /sangria/i, 0, 0, .6, 2.6], ['Lillet rosé', /lillet ros/i, 0, 0, 2.4, 1.6], ['Lillet', /lillet|cocchi/i, 0, .3, 2, .5], ['light vermouth', /(dry|bianco) .*vermouth|bianco vermouth/i, 0, .7, 1.4, .3], ['gentian', /suze/i, .2, .2, 1.8, .8], ['Chartreuse', /chartreuse/i, .3, 1, 1.4, .2], ['celery', /celery/i, .2, 0, 1, 1],
  // summer
  ['lemonade', /lemonade/i, 0, 0, .4, 3.4], ['tamarind', /tamarind/i, 2, 1.4, 0, 0], ['peach', /peach|juliette/i, 0, 0, .5, 3.2], ['mango', /mango/i, 0, 0, 0, 3.4], ['pineapple', /pineapple/i, 0, 0, 0, 3.2], ['passion fruit', /passion|chinola/i, 0, 0, .2, 3.2], ['melon', /melon/i, 0, 0, .4, 3.2], ['banana', /banana/i, 1.2, .5, 0, 1.4], ['coconut', /coconut/i, 0, 0, 0, 3],
  ['blueberry', /blueberr/i, 0, 0, .4, 3.4], ['raspberry', /raspberr|chambord/i, 0, .2, 1, 2.8], ['blackberry', /blackberr|m[uû]re/i, 1.4, 0, 0, 2.8], ['mixed berries', /berries|berry/i, 0, 0, .8, 2.8], ['currant', /cassis/i, 1.4, .5, .6, 1], ['cherry', /heering|cherry (liqueur|juice)/i, 1.4, 1.2, .3, .8], ['grape', /grape juice/i, 1.6, 0, 0, 1.4],
  ['cucumber', /cucumber/i, 0, 0, 2.2, 3], ['basil', /basil/i, 0, 0, 1.8, 2.8], ['mint', /\bmint\b/i, 0, 0, 1.8, 2.2], ['cilantro', /cilantro/i, 0, 0, 1.6, 2.4], ['lemongrass', /lemongrass/i, 0, 0, 1.6, 2.2], ['chile', /jalape|habanero|spicy|firewater|ancho|gochujang|szechuan/i, .7, .3, 0, 1.2], ['tomato', /tomato|clamato|bloody mix/i, 0, .4, .4, 2.4],
  ['pamplemousse', /pamplemousse/i, 0, .3, 1.4, 1.8], ['grapefruit soda', /grapefruit soda/i, 0, 0, .3, 2.8], ['grapefruit', /grapefruit (juice|cordial)/i, .2, 1, 1.2, 1], ['yuzu', /yuzu|kalamansi/i, 0, 1.2, 1.2, .8], ['limoncello', /limoncello|citruscello|cedro/i, 0, .3, .9, 2.4], ['orange juice', /orange juice/i, .2, .3, .5, .7], ['falernum', /falernum/i, .5, .2, 0, 1.4], ['orgeat', /orgeat/i, .2, .2, .5, 1.3],
  ['beer', /\blager$|wheat beer|habanero beer/i, 0, 0, .3, 3], ['spritz', /aperol|aperiti[fv]o?/i, 0, 0, 1.4, 2], ['cola', /cola$|pepsi/i, 0, 0, 0, 2], ['tonic', /tonic/i, 0, 0, 1, 1.9], ['ginger beer', /ginger (beer|ale)/i, .6, .2, .2, 1.6], ['ginger', /ginger/i, 1.2, 1.2, 0, .3],
  // wine and bitters
  ['red wine', /lambrusco|red wine|merlot/i, 1.4, 1.2, 0, .5], ['light wine', /riesling|white wine|^ros[eé]$/i, 0, 0, 1.4, 2.4], ['sweet vermouth', /vermouth|carpano|antica|punt e mes|foro/i, 1.5, 1.4, .1, 0], ['quinquina', /byrrh|dubonnet/i, 1.5, 1, .4, 0], ['amaro', /amaro|montenegro|nonino|averna|cynar|ramazzotti|meletti|fernet|cardamaro|amer picon/i, 1.8, 1.4, 0, 0], ['Campari', /campari|bitter bianco|sarti/i, .6, .5, .6, 1.5], ['Benedictine', /benedictine/i, 1.1, 1.3, 0, 0], ['Drambuie', /drambuie/i, 1.4, 1.8, 0, 0], ['Galliano', /galliano/i, 0, .2, .3, .8], ['kümmel', /k[üu]mmel/i, .6, 1.4, 0, 0], ['Swedish punsch', /punsch/i, .9, 1.2, 0, .2],
  ['mint liqueur', /menthe/i, 0, 1.5, .9, .5], ['Champagne', /champagne|cava|brut|sparkling|prosecco/i, 0, .4, 1.2, 1], ['soda', /soda|sprite/i, 0, 0, .6, 1], ['juniper', /juniper/i, .3, .8, .8, .3],
  // spirits
  ['smoky Scotch', /peated|laphroaig/i, 1.5, 1.8, 0, 0], ['Scotch', /scotch|glen(fiddich|livet)|monkey shoulder|dewar/i, 1.4, 1.6, 0, 0], ['spiced rum', /spiced .*rum/i, 2.4, 1.8, 0, .2], ['coconut rum', /coconut rum/i, 0, 0, 0, 3], ['light rum', /white rum|bacardi|cacha|agricole/i, 0, 0, .1, 1.7], ['aged rum', /\brum\b|zacapa|gosling|barrilito|mount gay|appleton/i, .7, .7, 0, .6], ['mezcal', /mezcal|siete misterios|smoked agave/i, 1.2, .4, 0, .8], ['aged tequila', /reposado|a[nñ]ejo/i, .7, .3, 0, .9], ['tequila', /tequila|hornitos/i, 0, 0, .3, 1.2],
  ['pisco', /pisco/i, 0, 0, .8, 1.3], ['brandy', /cognac|hennessy|pierre ferrand|brandy|kirsch|allen/i, 1.4, 1.8, 0, 0], ['light whisky', /japanese|toki|nikka/i, .5, .4, .7, .5], ['whiskey', /whisk|bourbon|\brye\b|jameson|maker|woodford|michter|four roses|knob creek|jim beam|bhakta/i, 1.4, 1.2, 0, .1], ['sloe gin', /sloe gin/i, 1.4, 1.3, .8, 0], ['aquavit', /aquavit/i, .2, 1.4, .8, 0], ['gin', /\bgin\b|tanqueray|sipsmith|hendrick|bombay|empress/i, 0, .2, 1, .6],
  ['lemon', /^(lemon|meyer lemon)|lemon vodka|citrus vodka/i, .1, .1, .6, .5], ['lime', /^lime|kaffir/i, 0, 0, .1, .6],
];
const KEYS = SEASONS.map(s => s[0]);
// A dash is a hint, a garnish is a hint, and a full pour counts in full.
const weight = l => l.shelf === 'bitters' && !/walnut|chocolate/i.test(l.name) ? 0 : l.unit === 'dash' || l.unit === 'drop' ? (l.shelf === 'bitters' ? 1 : .35) : l.unit === 'rinse' ? .5 : l.unit === 'splash' || l.unit === 'barspoon' ? .5 : l.unit === 'oz' && l.amount <= .25 && !/syrup/i.test(l.name) ? .7 : 1;
function score(d) {
  const at = [0, 0, 0, 0], seen = new Map();
  const add = (name, pts, w) => { const was = seen.get(name) || 0; if (w <= was) return; seen.set(name, w); pts.forEach((p, i) => at[i] += p * (w - was)); };
  for (const l of d.lines) { const w = weight(l), c = w && CUES.find(c => c[1].test(l.name)); if (c) add(c[0], c.slice(2), w); if (w && /pama|reposado|cinnamon|spiced/i.test(l.name) && !c) add('spice', [1, 1, 0, 0], w); }
  for (const g of String(d.garnish || '').split(',')) { const c = !/twist|peel|wheel|wedge|^\s*cherry|slice$/i.test(g) || /cucumber|apple|jalape|strawberr|peach|banana|pineapple/i.test(g) ? CUES.find(c => c[1].test(g.trim())) : null; if (c) add(c[0], c.slice(2), .35); }
  const L = d.lines, has = re => L.some(l => re.test(l.name)), sour = L.some(l => /lemon|lime|yuzu/i.test(l.name) && l.shelf === 'juices'), fizz = L.some(l => l.shelf === 'bubbles'), hot = d.glass === 'Mug' && d.ice === 'None' || has(/hot water|hot apple/i);
  const brown = L.some(l => l.shelf === 'spirits' && /whisk|bourbon|\brye\b|jameson|maker|woodford|michter|four roses|knob|scotch|glen|cognac|hennessy|ferrand|brandy|applejack|calvados|bhakta|(?<!white |coconut )\brum\b/i.test(l.name));
  if (hot) add('served hot', [1.5, 3, 0, 0], 1);
  if (/^crushed|crushed$/i.test(d.ice || '')) add('crushed ice', [0, 0, .2, 1.4], 1);
  if (fizz && !hot && d.glass === 'Collins') add('tall and cold', [0, 0, .2, .7], 1);
  if (/stir/i.test(d.method || '') && !sour && !fizz) add(brown ? 'strong and stirred' : 'stirred', brown ? [1.1, 1.3, 0, 0] : [.3, 1.1, .4, 0], 1);
  return { at, cues: [...seen].map(([n, w]) => { const c = CUES.find(c => c[0] === n); return c && [n, c.slice(2).map(p => p * w)]; }).filter(Boolean) };
}
function seasonsOf(d) {
  if (d.season) { const t = E.strip(d.season).split(/[ ,]+/), k = KEYS.filter(k => t.includes(k) || k === 'fall' && t.includes('autumn')); if (k.length) return k; }
  const { at } = score(d), top = Math.max(...at); if (!top) return ['spring', 'summer']; // light and plain
  return KEYS.map((k, i) => [k, at[i]]).filter(x => x[1] >= top * .68).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]).sort((a, b) => KEYS.indexOf(a) - KEYS.indexOf(b));
}
// The one or two ingredients that did most to put a drink in its seasons. Nothing to say if it was settled by hand.
function seasonWhy(d) {
  if (d.season) return []; const inn = seasonsOf(d).map(k => KEYS.indexOf(k)), l = score(d).cues.map(([n, p]) => [n, inn.reduce((s, i) => s + p[i], 0) / inn.length]).sort((a, b) => b[1] - a[1]);
  return l.filter((x, i) => i < 2 && x[1] >= 1 && x[1] >= l[0][1] * .5).map(x => x[0]);
}
Object.assign(E, { SEASONS, seasonsOf, seasonWhy, seasonScore: score });
if (typeof module !== 'undefined') module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
