// Scores every drink for taste from its own pours, so the questions have something to sort on.
// The thinking follows how bars build drinks: a core (the spirit), a balance (sweet against sour) and seasoning (everything that gives it a direction).
(function (root) {
const E = root.BT || require('./engine.js');
const clip = (n, a = 0, b = 10) => Math.max(a, Math.min(b, n)), ease = (n, k) => round(10 * (1 - Math.exp(-Math.max(0, n) * k))), round = n => Math.round(n * 10) / 10;

// Flavors to ask about. [key, name, group, what gives it away in a recipe]
const GROUPS = [['citrus', 'Citrus', 'Lemon, lime, orange, grapefruit'], ['berry', 'Berries and cherry', 'Raspberry, cassis, cherry'], ['orchard', 'Orchard and stone fruit', 'Apple, pear, peach, apricot'], ['tropical', 'Tropical', 'Pineapple, passion fruit, coconut'], ['garden', 'Garden', 'Mint, basil, cucumber'], ['floral', 'Flowers and tea', 'Elderflower, violet, hibiscus'], ['spice', 'Spice', 'Ginger, cinnamon, hot pepper'], ['smoke', 'Smoky and savory', 'Mezcal, peat, salt, sherry'], ['coffee', 'Coffee and chocolate', 'Espresso, cacao'], ['nut', 'Nuts, vanilla and honey', 'Almond, walnut, maple'], ['bitter', 'Bitter', 'Campari, Aperol, amaro']];
const NOTES = [
  ['lemonlime', 'Lemon and lime', 'citrus', /$^/], // set below: only when nothing else leads
  ['citrus', 'Orange, grapefruit and yuzu', 'citrus', /grapefruit|pamplemousse|orange (juice|vodka|liqueur|cordial|syrup|pur|soda)|blood orange|tangerine|mandarin|yuzu|kalamansi|citruscello|limoncello|lemonade|bergamot|italicus|meyer lemon|citroen|citrus vodka|grand marnier|clementine|pomelo|crop lemon|kaffir|lemongrass|cointreau|triple sec|cura[cç]ao|combier|jameson orange|stoli orange|sprite|acqua di cedro/i],
  ['berry', 'Berries and cherry', 'berry', /berr(y|ies)|cassis|chambord|m[uû]re|cherry(?! bitters)|heering|maraschino|sangria|merlot|lambrusco|sloe|rhubarb|acai/i],
  ['orchard', 'Apple, pear and fig', 'orchard', /\bapple(?!ton)|\bpear|\bfig\b|cider|calvados/i],
  ['stone', 'Peach and apricot', 'orchard', /peach(?! bitters)|apricot|juliette|\bplum|nectarine/i],
  ['tropical', 'Pineapple, passion fruit and coconut', 'tropical', /pineapple|passion|chinola|mango|banana|lychee|coconut|tamarind|falernum|guava|papaya|kiwi|melon|pandan|dragon fruit/i],
  ['pomegranate', 'Pomegranate and hibiscus', 'berry', /pomegranate|pama\b|grenadine|hibiscus/i],
  ['mint', 'Mint', 'garden', /\bmint\b|menthe|peppermint|spearmint/i],
  ['herb', 'Basil, rosemary and sage', 'garden', /basil|rosemary|\bsage\b|thyme|cilantro|chartreuse|benedictine|juniper|veggie|mastica|pistachio leaf|absinthe|pastis|strega|\bpine\b|zirbenz|g[eé]n[eé]py|\bdill|celery|carrot|\bbeet|fennel|eucalyptus|k[uü]mmel|tarragon|shiso|aloe|bell pepper|snap pea|parsley|lemongrass|braulio/i],
  ['cucumber', 'Cucumber', 'garden', /cucumber/i],
  ['floral', 'Elderflower and violet', 'floral', /elderflower|germain|violette|lavender|rose ?bud|\brose\b(?! )|blossom|hendrick|ros[eé] vodka|ramazzotti rosato|rose (syrup|water|liqueur|cordial)|jasmine|chamomile|orange flower|hibiscus|honeysuckle|geranium/i],
  ['tea', 'Tea', 'floral', /\btea\b|earl grey|matcha|rooibos|hoji|\bchai\b|chamomile|lapsang/i],
  ['hot', 'Hot pepper', 'spice', /ghost|habanero|jalape|ancho chile|spicy|firewater|gochujang|taj[ií]n|szechuan|bloody|ancho verde|chil[ei]s?\b|hot pepper|hot sauce|hot honey|cayenne|serrano|poblano/i],
  ['ginger', 'Ginger', 'spice', /ginger/i],
  ['warm', 'Cinnamon and baking spice', 'spice', /cinnamon|allspice|pimento|clove|mulling|spiced|cardamom|star anise|nutmeg|falernum|pumpkin|gingerbread|\bchai\b/i],
  ['smoke', 'Smoke', 'smoke', /mezcal|siete misterios|laphroaig|bowmore|peated|smoked|smoky|del maguey|lagavulin|ardbeg|smoke/i],
  ['savory', 'Salty and savory', 'smoke', /saline|sea salt|smoked sea|nori\b|sherry|bloody|green beans|peppercorn|black pepper|gochujang|olive|tomato|worcestershire|\bsalt$|\bmiso|\bsoy sauce|sesame|celery/i],
  ['coffee', 'Coffee', 'coffee', /espresso|coffee(?! grain)|kahl|mr\.? black|ristretto/i],
  ['chocolate', 'Chocolate', 'coffee', /chocolate(?! bitters)|cacao|godiva/i],
  ['nut', 'Almond, walnut and pistachio', 'nut', /orgeat|amaretto|frangelico|pistachio|pecan|almond|walnut|hazelnut|sesame|peanut|chestnut/i],
  ['vanilla', 'Vanilla and caramel', 'nut', /vanilla|licor 43|caramel|galliano/i],
  ['honey', 'Honey and maple', 'nut', /honey|maple|drambuie/i],
  ['cream', 'Creamy', 'nut', /cream(?!y)(?! de)(?! sherry)|baileys|yogurt|coconut milk|almond milk|half & half|half and half|milk$|\begg yolk/i],
  ['orangebitter', 'Aperol and Campari', 'bitter', /aperol|campari|peychaud's aperitivo|bitter bianco|fluere bitter|flu[eè]re bitter|aperiti[fv]|foro|sarti|gran classico/i],
  ['amaro', 'Amaro', 'bitter', /amaro|nonino|montenegro|cynar|meletti|suze|bonal|fernet|averna|nardini|picon|punt e mes|ramazzotti(?! rosato)|braulio|lucano|branca|sfumato|gentian|j[aä]germeister|unicum|cardamaro/i],
];
// One step closer than a family: what exactly. [key, name, note it belongs to, what gives it away]
const FINE = {
  citrus: [['lemon', 'Lemon and lime', 'lemonlime', /$^/], ['grapefruit', 'Grapefruit', 'citrus', /grapefruit|pamplemousse|kalamansi/i], ['orange', 'Orange', 'citrus', /orange (juice|vodka|liqueur|cordial|syrup|pur|soda)|blood orange|tangerine|mandarin|cointreau|triple sec|cura[cç]ao|combier|grand marnier/i], ['yuzu', 'Yuzu and bergamot', 'citrus', /yuzu|bergamot|italicus/i]],
  berry: [['raspberry', 'Raspberry and strawberry', 'berry', /raspberr|strawberr|chambord|rouge|rhubarb/i], ['blackberry', 'Blackberry, blueberry and cassis', 'berry', /blackberr|blueberr|cassis|m[uû]re|sloe/i], ['cherry', 'Cherry', 'berry', /cherry(?! bitters)|maraschino|heering/i], ['pom', 'Pomegranate and cranberry', '', /pomegranate|pama\b|grenadine|cranberry/i]],
  orchard: [['apple', 'Apple', 'orchard', /\bapple(?!ton)|cider|calvados/i], ['pear', 'Pear', 'orchard', /\bpear/i], ['peach', 'Peach', 'stone', /peach(?! bitters)|juliette/i], ['apricot', 'Apricot', 'stone', /apricot/i], ['fig', 'Fig', 'orchard', /\bfig\b/i]],
  tropical: [['pineapple', 'Pineapple', 'tropical', /pineapple/i], ['passion', 'Passion fruit', 'tropical', /passion|chinola/i], ['coconut', 'Coconut', 'tropical', /coconut/i], ['banana', 'Banana, mango and melon', 'tropical', /banana|mango|guava|papaya|kiwi|melon/i]],
  garden: [['mint', 'Mint', 'mint', /\bmint\b|menthe|peppermint/i], ['basil', 'Basil', 'herb', /basil/i], ['cucumber', 'Cucumber', 'cucumber', /cucumber/i], ['veg', 'Celery, carrot and beet', 'herb', /celery|carrot|\bbeet|fennel|bell pepper|snap pea/i], ['rosemary', 'Rosemary, sage and thyme', 'herb', /rosemary|\bsage\b|thyme/i], ['alpine', 'Alpine herbs and anise', 'herb', /chartreuse|b[eé]n[eé]dictine|absinthe|strega|\bpine\b|zirbenz|g[eé]n[eé]py|mastica|k[uü]mmel|braulio/i]],
  floral: [['elder', 'Elderflower', 'floral', /elderflower|germain/i], ['violet', 'Violet, lavender and rose', 'floral', /violette|lavender|rose ?bud|\brose\b(?! )|ros[eé] vodka|blossom|rose (syrup|water|liqueur|cordial)|orange flower/i], ['hibiscus', 'Hibiscus', 'pomegranate', /hibiscus/i], ['tea', 'Tea, chamomile and jasmine', 'tea', /\btea\b|earl grey|matcha|rooibos|hoji|chamomile|jasmine|honeysuckle/i]],
  spice: [['ginger', 'Ginger', 'ginger', /ginger/i], ['pepper', 'Hot pepper', 'hot', /ghost|habanero|jalape|ancho chile|spicy|firewater|gochujang|taj[ií]n|ancho verde|chil[ei]s?\b|hot pepper|hot sauce|hot honey|cayenne|serrano|poblano/i], ['cinnamon', 'Cinnamon and baking spice', 'warm', /cinnamon|allspice|pimento|clove|mulling|spiced|cardamom|star anise|nutmeg|falernum/i]],
  smoke: [['smoke', 'Smoke', 'smoke', /mezcal|siete misterios|laphroaig|bowmore|peated|smoked|smoky|del maguey|smoke/i], ['salt', 'Salty and savory', 'savory', /saline|\bsalt\b|nori\b|sherry|bloody|tomato|peppercorn|black pepper|gochujang|olive/i]],
  coffee: [['coffee', 'Coffee', 'coffee', /espresso|coffee(?! grain)|kahl|mr\.? black|ristretto/i], ['chocolate', 'Chocolate', 'chocolate', /chocolate(?! bitters)|cacao|godiva/i]],
  nut: [['almond', 'Almond, walnut and hazelnut', 'nut', /orgeat|amaretto|frangelico|pistachio|pecan|almond|walnut|hazelnut/i], ['vanilla', 'Vanilla and caramel', 'vanilla', /vanilla|licor 43|caramel|galliano/i], ['honey', 'Honey and maple', 'honey', /honey|maple|drambuie/i], ['cream', 'Cream', 'cream', /cream(?!y)(?! de)(?! sherry)|baileys|yogurt|half (&|and) half|coconut milk|almond milk/i]],
  bitter: [['redbitter', 'Bitter orange, like Campari', 'orangebitter', /aperol|campari|bitter bianco|flu[eè]re bitter|aperiti[fv]|foro|sarti/i], ['amaro', 'Dark amaro', 'amaro', /amaro|nonino|montenegro|cynar|meletti|fernet|averna|picon|punt e mes|ramazzotti(?! rosato)|braulio|lucano|branca|sfumato/i], ['gentian', 'Gentian, dry and earthy', 'amaro', /suze|salers/i]],
};
const FINES = Object.fromEntries(Object.entries(FINE).flatMap(([g, xs]) => xs.map(f => [f[0], { k: f[0], name: f[1], note: f[2], re: f[3], group: g }])));
const hasFine = (c, k) => k === 'lemon' ? c.x.notes.includes('lemonlime') : c.d.lines.some(l => FINES[k].re.test(l.name));
// The same flavors in the middle of a sentence.
const SAY = { lemonlime: 'lemon and lime', savory: 'salt', citrus: 'citrus', berry: 'berries', orchard: 'orchard fruit', stone: 'stone fruit', tropical: 'tropical fruit', pomegranate: 'pomegranate', mint: 'mint', herb: 'herbs', cucumber: 'cucumber', floral: 'flowers', tea: 'tea', hot: 'hot pepper', ginger: 'ginger', warm: 'baking spice', smoke: 'smoke', coffee: 'coffee', chocolate: 'chocolate', nut: 'nuts', vanilla: 'vanilla', honey: 'honey', cream: 'cream', orangebitter: 'bitter orange', amaro: 'amaro' };
const BITTER = [[/campari|suze|gran classico|bitter bianco|flu[eè]re bitter/i, 1], [/cynar|foro|fernet|branca|sfumato|gentian/i, .85], [/aperol|aperiti[fv]|sarti|meletti|amaro/i, .55], [/averna|nardini|picon|ramazzotti(?! rosato)|braulio|lucano/i, .55], [/stout/i, .15], [/nonino|montenegro/i, .4], [/punt e mes/i, .3], [/grapefruit juice|tonic/i, .12], [/espresso|coffee$/i, .25]];
const bitterOf = l => l.shelf === 'bitters' ? 0 : (BITTER.find(b => b[0].test(l.name)) || [0, 0])[1];
// Sweetness of one ounce, next to an ounce of simple syrup.
function sugar(l) {
  const n = l.name;
  if (l.unit === 'rim') return 0;
  if (l.shelf === 'syrups') return /shrub/i.test(n) ? .6 : /pur[ée]e/i.test(n) ? .45 : /demerara|agave|honey|gomme/i.test(n) ? 1.15 : 1;
  if (l.shelf === 'liqueurs') return /pimm|becherovka/i.test(n) ? .3 : /averna|nardini|picon/i.test(n) ? .6 : /fernet|cynar/i.test(n) ? .3 : bitterOf(l) ? .5 : /cointreau|triple sec|combier|cura[cç]ao|chartreuse|absinthe|pastis|ancho/i.test(n) ? .5 : /maraschino|violette|italicus|germain|benedictine|drambuie|juliette|chinola/i.test(n) ? .7 : .8;
  if (l.shelf === 'wine') return /ximénez/i.test(n) ? .8 : /sweet|port|antica|bianco|punt e mes|sangria|dubonnet|byrrh|bonal|rosa|lambrusco/i.test(n) ? .3 : /lillet|riesling|ros[eé]/i.test(n) ? .18 : .05;
  if (l.shelf === 'juices') return /lemon|lime|yuzu/i.test(n) ? 0 : /grapefruit|kalamansi|cranberry/i.test(n) ? .15 : .24;
  if (l.shelf === 'bubbles') return /soda water|brut|champagne|lager|stout|wheat beer/i.test(n) ? .01 : /cider/i.test(n) ? .07 : /prosecco|sparkling|cava/i.test(n) ? .04 : .2;
  if (l.shelf === 'extras') return /sugar$/i.test(n) ? 1.3 : /lemonade|apple juice/i.test(n) ? .22 : /coconut cream/i.test(n) ? .8 : /half (&|and) half|coconut milk|almond milk|^cream$|heavy|^milk$/i.test(n) ? .12 : /cream|sugar$|caramel|meringue|foam/i.test(n) ? .5 : /berr/i.test(n) ? .1 : 0;
  return /vanilla|chocolate|coconut rum|jameson orange|pineapple|prebatch/i.test(n) ? .22 : 0;
}
const acid = l => l.unit === 'rim' ? 0 : l.shelf === 'juices' ? /lemon|lime|yuzu/i.test(l.name) ? 1 : /grapefruit|kalamansi|passion|pomegranate|cranberry/i.test(l.name) ? .3 : /orange|pineapple|tangerine|cherry/i.test(l.name) ? .12 : .06 : /shrub/i.test(l.name) ? .35 : /lemonade/i.test(l.name) ? .2 : /chinola/i.test(l.name) ? .3 : 0;
const proof = l => l.unit === 'rim' || /\bNA\b|empress na|flu[eè]re|non.alcoholic/i.test(l.name) ? 0 : l.shelf === 'spirits' ? (/coconut rum|jameson orange|jim beam (vanilla|pineapple)|prebatch/i.test(l.name) ? .3 : .42) : l.shelf === 'liqueurs' ? (/chartreuse|absinthe|pastis/i.test(l.name) ? .5 : /cointreau|triple|combier|cura|b[eé]n[eé]dictine|drambuie|amaro|fernet|averna|strega|becherovka/i.test(l.name) ? .36 : .22) : l.shelf === 'wine' ? .16 : l.shelf === 'bubbles' ? (/prosecco|champagne|sparkling (wine|ros)|cava|brut/i.test(l.name) ? .11 : /beer|lager|stout|cider/i.test(l.name) && !/ginger/i.test(l.name) ? .05 : 0) : 0;

const FIX = root.FIX || (typeof require !== 'undefined' ? require('./fix.js') : {});
function score(d) {
  const paper = !E.measured(d), oz = l => l.unit === 'add' && l.shelf === 'extras' && !paper ? .2 : paper ? E.volOf(l) || (l.shelf === 'bitters' ? .03 : .15) : l.unit === 'barspoon' ? .17 * (l.amount || 1) : l.unit === 'rim' || l.unit === 'rinse' ? .05 : ['leaves', 'slices'].includes(l.unit) ? 0 : l.unit === 'add' ? E.volOf(l) : E.ozOf(l);
  const L = d.lines, sum = f => L.reduce((s, l) => s + oz(l) * f(l), 0), V = Math.max(1.5, sum(l => 1)), W = 3.5 * Math.sqrt(V / 3.5);
  const S = sum(sugar), A = sum(acid), B = sum(bitterOf), all = L.map(l => l.name).join(' | ') + ' | ' + d.garnish.replace(/twist|wheel|wedge|slice|zest|peel/gi, ''), hot = NOTES.find(n => n[0] === 'hot')[3].test(all);
  const bubbly = L.some(l => l.shelf === 'bubbles' && oz(l) >= .5), creamy = L.some(l => /(^|\s)cream$|half (&|and) half|coconut (cream|milk|foam)|almond milk|baileys|caramel cream|yogurt|\begg|whole egg|espresso|meringue|salted coconut/i.test(l.name) && l.unit !== 'rim' || /^(whole |oat )?milk$/i.test(l.name) && oz(l) >= 2);
  const abv = sum(proof) / (V * (bubbly || /build/i.test(d.method) ? 1.12 : /stir/i.test(d.method) ? 1.22 : 1.28));
  const drinks = sum(proof) / .6; // standard drinks in the glass
  // garnish only counts for flavors you would really smell or taste
  const made = L.filter(l => !(/^(saline|salt|sea salt)( solution)?$/i.test(l.name) && l.unit !== 'rim' && oz(l) < .2)).map(l => l.name).join(' | '), g = /rosemary|mint|basil|sage|thyme|cinnamon|nutmeg|smoke|espresso|coffee|jalape/i.test(d.garnish) ? ' | ' + d.garnish : '';
  const tag = NOTES.filter(n => n[3].test(made + g)).map(n => n[0]);
  const x = { sweet: ease((S - .4 * A - .35 * B) / W, 4.1), sour: ease((A - .2 * S) / W, 7), bitter: ease(B / W, 4.2), strong: round(clip((abv - .03) * 36)), rich: round(clip((creamy ? 6 : 0) + S / W * 8 + (L.some(l => /whisk|rye|cognac|dark rum|aged|zacapa|sherry|port|amaro|bourbon|sweet vermouth|antica/i.test(l.name)) ? 1.5 : 0) - (bubbly ? 2.5 : 0) + (abv > .26 ? 1.5 : 0))), notes: tag.length || A < .3 ? tag : ['lemonlime'], abv: Math.round(abv * 100), drinks: round(drinks), bubbly, creamy, hot };
  const f = FIX[E.strip(d.name)] || d.fix; if (f) { Object.assign(x, f); if (f.also) x.notes = [...new Set([...x.notes, ...f.also])]; }
  const justCoffee = x.creamy && !L.some(l => l.unit !== 'rim' && /cream(?!y)|milk|half|baileys|egg|caramel|meringue|coconut/i.test(l.name)); if (justCoffee && (d.zero || bubbly || /stir|build/i.test(d.method))) x.creamy = false;
  x.isSweet = x.sweet >= CUT.sweet; x.isSour = x.sour >= CUT.sour;
  x.shape = d.zero && !x.bubbly && !x.creamy ? (/stir/i.test(d.method) && !x.isSour ? 'stirred' : 'shaken') : x.creamy && !(x.isSour && !L.some(l => /cream(?!y)|milk|half|espresso|baileys/i.test(l.name))) ? 'creamy' : x.bubbly ? 'tall' : x.isSour || /shake/i.test(d.method) && x.strong < 7.2 ? 'shaken' : 'stirred';
  if (f && f.shape) x.shape = f.shape;
  return x;
}
const CUT = { sweet: 4.5, sour: 3.5 };
// Things people ask to leave out. Read from the recipe only, so it is a help and not an allergy check.
const AVOID = [['nuts', 'Nuts', /orgeat|amaretto|frangelico|pistachio|pecan|almond|walnut|hazelnut|falernum/i], ['dairy', 'Dairy', /cream(?!y)(?! de)(?! sherry)|baileys|yogurt|half (&|and) half|(^|[^tdn] )milk\b|caramel cream|\bcream$/i], ['egg', 'Egg', /\begg|meringue/i], ['bitter', 'Anything bitter', null], ['hot', 'Heat', null], ['smoke', 'Smoke', null], ['bubbles', 'Bubbles', null]];
const has = (d, x, k) => k === 'bitter' ? x.bitter >= 3 : k === 'hot' ? x.notes.includes('hot') : k === 'smoke' ? x.notes.includes('smoke') : k === 'bubbles' ? x.bubbly : d.lines.some(l => (AVOID.find(a => a[0] === k) || [0, 0, /$^/])[2].test(l.name) && !(k === 'dairy' && /coconut|almond|cr[eè]me/i.test(l.name)));
const api = { score, sugar, acid, bitterOf, proof, notesIn: n => NOTES.filter(q => q[3].test(n)).map(q => q[0]), SAY, NOTES, GROUPS, FINE, FINES, hasFine, AVOID, has, CUT };
if (typeof module !== 'undefined') module.exports = api; else root.FLAVOR = api;
})(typeof window !== 'undefined' ? window : globalThis);
