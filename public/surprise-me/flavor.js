// Scores every drink for taste from its own pours, so the questions have something to sort on.
// The thinking follows how bars build drinks: a core (the spirit), a balance (sweet against sour) and seasoning (everything that gives it a direction).
(function (root) {
const E = root.BT || require('./engine.js');
const clip = (n, a = 0, b = 10) => Math.max(a, Math.min(b, n)), ease = (n, k) => round(10 * (1 - Math.exp(-Math.max(0, n) * k))), round = n => Math.round(n * 10) / 10;

// Flavors to ask about. [key, name, group, what gives it away in a recipe]
const GROUPS = [['fruit', 'Fruit'], ['garden', 'Herbs and flowers'], ['spice', 'Spice and smoke'], ['dessert', 'Coffee, nuts and dessert'], ['bitter', 'Bitter']];
const NOTES = [
  ['citrus', 'Orange, grapefruit and yuzu', 'fruit', /grapefruit|pamplemousse|orange (juice|vodka|liqueur|cordial|syrup|pur|soda)|blood orange|tangerine|mandarin|yuzu|kalamansi|citruscello|limoncello|lemonade|bergamot|italicus|meyer lemon|citroen|citrus vodka|crop lemon|kaffir|lemongrass|cointreau|triple sec|cura[cç]ao|combier|jameson orange|stoli orange|sprite|acqua di cedro/i],
  ['berry', 'Berries and cherry', 'fruit', /berr(y|ies)|cassis|chambord|m[uû]re|cherry(?! bitters)|maraschino|sangria|merlot|lambrusco/i],
  ['orchard', 'Apple, pear and fig', 'fruit', /\bapple(?!ton)|\bpear|\bfig\b|cider|calvados/i],
  ['stone', 'Peach and apricot', 'fruit', /peach(?! bitters)|apricot|juliette/i],
  ['tropical', 'Pineapple, passion fruit and coconut', 'fruit', /pineapple|passion|chinola|mango|banana|lychee|coconut|tamarind|falernum/i],
  ['pomegranate', 'Pomegranate and hibiscus', 'fruit', /pomegranate|pama\b|grenadine|hibiscus/i],
  ['mint', 'Mint', 'garden', /\bmint\b|peppermint|spearmint/i],
  ['herb', 'Basil, rosemary and sage', 'garden', /basil|rosemary|\bsage\b|thyme|cilantro|chartreuse|benedictine|juniper|veggie|mastica|pistachio leaf|absinthe/i],
  ['cucumber', 'Cucumber', 'garden', /cucumber/i],
  ['floral', 'Elderflower and violet', 'garden', /elderflower|germain|violette|lavender|rose ?bud|\brose\b(?! )|blossom|hendrick|ros[eé] vodka|ramazzotti rosato/i],
  ['tea', 'Tea', 'garden', /\btea\b|earl grey|matcha|rooibos|hoji/i],
  ['hot', 'Hot pepper', 'spice', /ghost|habanero|jalape|ancho chile|spicy|firewater|gochujang|taj[ií]n|szechuan|bloody|ancho verde|chil[ei]\b/i],
  ['ginger', 'Ginger', 'spice', /ginger/i],
  ['warm', 'Cinnamon and baking spice', 'spice', /cinnamon|allspice|pimento|clove|mulling|spiced|cardamom|star anise|nutmeg|falernum/i],
  ['smoke', 'Smoke', 'spice', /mezcal|siete misterios|laphroaig|peated|smoked|smoky|del maguey|lagavulin|ardbeg|smoke/i],
  ['coffee', 'Coffee', 'dessert', /espresso|coffee(?! grain)|kahl|mr\.? black|ristretto/i],
  ['chocolate', 'Chocolate', 'dessert', /chocolate(?! bitters)|cacao|godiva/i],
  ['nut', 'Almond, walnut and pistachio', 'dessert', /orgeat|amaretto|frangelico|pistachio|pecan|almond|walnut|hazelnut/i],
  ['vanilla', 'Vanilla and caramel', 'dessert', /vanilla|licor 43|caramel|galliano/i],
  ['honey', 'Honey and maple', 'dessert', /honey|maple|drambuie/i],
  ['cream', 'Creamy', 'dessert', /cream(?!y)(?! de)|baileys|coconut milk|almond milk|half & half|half and half|milk$|meringue|\begg/i],
  ['orangebitter', 'Aperol and Campari', 'bitter', /aperol|campari|peychaud's aperitivo|bitter bianco|fluere bitter|flu[eè]re bitter|aperiti[fv]|foro|sarti/i],
  ['amaro', 'Amaro', 'bitter', /amaro|nonino|montenegro|cynar|meletti|suze|fernet/i],
];
// The same flavors in the middle of a sentence.
const SAY = { citrus: 'citrus', berry: 'berries', orchard: 'orchard fruit', stone: 'stone fruit', tropical: 'tropical fruit', pomegranate: 'pomegranate', mint: 'mint', herb: 'herbs', cucumber: 'cucumber', floral: 'flowers', tea: 'tea', hot: 'hot pepper', ginger: 'ginger', warm: 'baking spice', smoke: 'smoke', coffee: 'coffee', chocolate: 'chocolate', nut: 'nuts', vanilla: 'vanilla', honey: 'honey', cream: 'cream', orangebitter: 'bitter orange', amaro: 'amaro' };
const BITTER = [[/campari|suze|bitter bianco|flu[eè]re bitter/i, 1], [/cynar|foro|fernet/i, .85], [/aperol|aperiti[fv]|sarti|meletti|amaro/i, .55], [/nonino|montenegro/i, .4], [/grapefruit juice|tonic/i, .12], [/espresso|coffee$/i, .25]];
const bitterOf = l => l.shelf === 'bitters' ? 0 : (BITTER.find(b => b[0].test(l.name)) || [0, 0])[1];
// Sweetness of one ounce, next to an ounce of simple syrup.
function sugar(l) {
  const n = l.name;
  if (l.unit === 'rim') return 0;
  if (l.shelf === 'syrups') return /shrub/i.test(n) ? .6 : /pur[ée]e/i.test(n) ? .45 : /demerara|agave|honey|gomme/i.test(n) ? 1.15 : 1;
  if (l.shelf === 'liqueurs') return bitterOf(l) ? .5 : /cointreau|triple sec|combier|cura[cç]ao|chartreuse|absinthe|ancho/i.test(n) ? .5 : /maraschino|violette|italicus|germain|benedictine|drambuie|juliette|chinola/i.test(n) ? .7 : .8;
  if (l.shelf === 'wine') return /sweet|port|antica|bianco|sangria|lambrusco/i.test(n) ? .3 : /lillet|riesling|ros[eé]/i.test(n) ? .18 : .05;
  if (l.shelf === 'juices') return /lemon|lime|yuzu/i.test(n) ? 0 : /grapefruit|kalamansi|cranberry/i.test(n) ? .15 : .24;
  if (l.shelf === 'bubbles') return /soda water|brut|champagne/i.test(n) ? .01 : /prosecco|sparkling|cava/i.test(n) ? .04 : .2;
  if (l.shelf === 'extras') return /lemonade|apple juice/i.test(n) ? .22 : /half (&|and) half|coconut milk|almond milk|^cream$|heavy/i.test(n) ? .12 : /cream|sugar$|caramel|meringue|foam/i.test(n) ? .5 : /berr/i.test(n) ? .1 : 0;
  return /vanilla|chocolate|coconut rum|jameson orange|pineapple|prebatch/i.test(n) ? .22 : 0;
}
const acid = l => l.unit === 'rim' ? 0 : l.shelf === 'juices' ? /lemon|lime|yuzu/i.test(l.name) ? 1 : /grapefruit|kalamansi|passion|pomegranate|cranberry/i.test(l.name) ? .3 : /orange|pineapple|tangerine|cherry/i.test(l.name) ? .12 : .06 : /shrub/i.test(l.name) ? .35 : /lemonade/i.test(l.name) ? .2 : /chinola/i.test(l.name) ? .3 : 0;
const proof = l => l.unit === 'rim' || /\bNA\b|empress na|flu[eè]re|non.alcoholic/i.test(l.name) ? 0 : l.shelf === 'spirits' ? (/coconut rum|jameson orange|jim beam (vanilla|pineapple)|prebatch/i.test(l.name) ? .3 : .42) : l.shelf === 'liqueurs' ? (/chartreuse|absinthe/i.test(l.name) ? .5 : /cointreau|triple|combier|cura|benedictine|drambuie|amaro|cynar/i.test(l.name) ? .36 : .22) : l.shelf === 'wine' ? .16 : l.shelf === 'bubbles' ? (/prosecco|champagne|sparkling (wine|ros)|cava|brut|cider/i.test(l.name) ? .11 : /beer/i.test(l.name) && !/ginger/i.test(l.name) ? .05 : 0) : 0;

const FIX = root.FIX || (typeof require !== 'undefined' ? require('./fix.js') : {});
function score(d) {
  const paper = !E.measured(d), oz = l => l.unit === 'add' && l.shelf === 'extras' && !paper ? .2 : paper ? E.volOf(l) || (l.shelf === 'bitters' ? .03 : .15) : l.unit === 'barspoon' ? .17 : l.unit === 'rim' || l.unit === 'rinse' ? .05 : ['leaves', 'slices'].includes(l.unit) ? 0 : l.unit === 'add' ? E.volOf(l) : E.ozOf(l);
  const L = d.lines, sum = f => L.reduce((s, l) => s + oz(l) * f(l), 0), V = Math.max(1.5, sum(l => 1)), W = 3.5 * Math.sqrt(V / 3.5);
  const S = sum(sugar), A = sum(acid), B = sum(bitterOf), all = L.map(l => l.name).join(' | ') + ' | ' + d.garnish.replace(/twist|wheel|wedge|slice|zest|peel/gi, ''), hot = NOTES.find(n => n[0] === 'hot')[3].test(all);
  const bubbly = L.some(l => l.shelf === 'bubbles' && oz(l) >= .5), creamy = L.some(l => /(^|\s)cream$|half (&|and) half|coconut (cream|milk|foam)|almond milk|baileys|caramel cream|\begg|espresso|meringue|salted coconut/i.test(l.name) && l.unit !== 'rim');
  const abv = sum(proof) / (V * (bubbly || /build/i.test(d.method) ? 1.12 : /stir/i.test(d.method) ? 1.22 : 1.28));
  const drinks = sum(proof) / .6; // standard drinks in the glass
  // garnish only counts for flavors you would really smell or taste
  const made = L.map(l => l.name).join(' | '), g = /rosemary|mint|basil|sage|thyme|cinnamon|nutmeg|smoke|espresso|coffee|jalape/i.test(d.garnish) ? ' | ' + d.garnish : '';
  const tag = NOTES.filter(n => n[3].test(made + g)).map(n => n[0]);
  const x = { sweet: ease((S - .4 * A - .35 * B) / W, 4.1), sour: ease((A - .2 * S) / W, 7), bitter: ease(B / W, 4.2), strong: round(clip((abv - .03) * 36)), rich: round(clip((creamy ? 6 : 0) + S / W * 8 + (L.some(l => /whisk|rye|cognac|dark rum|aged|zacapa|sherry|port|amaro|bourbon|sweet vermouth|antica/i.test(l.name)) ? 1.5 : 0) - (bubbly ? 2.5 : 0) + (abv > .26 ? 1.5 : 0))), notes: tag, abv: Math.round(abv * 100), drinks: round(drinks), bubbly, creamy, hot };
  const f = FIX[E.strip(d.name)]; if (f) { Object.assign(x, f); if (f.also) x.notes = [...new Set([...x.notes, ...f.also])]; }
  x.isSweet = x.sweet >= CUT.sweet; x.isSour = x.sour >= CUT.sour;
  x.shape = d.zero && !x.bubbly && !x.creamy ? 'shaken' : x.creamy && !(x.isSour && !L.some(l => /cream(?!y)|milk|half|espresso|baileys/i.test(l.name))) ? 'creamy' : x.bubbly ? 'tall' : x.isSour || /shake/i.test(d.method) && x.strong < 7.2 ? 'shaken' : 'stirred';
  return x;
}
const CUT = { sweet: 4.5, sour: 3.5 };
// Things people ask to leave out. Read from the recipe only, so it is a help and not an allergy check.
const AVOID = [['nuts', 'Nuts', /orgeat|amaretto|frangelico|pistachio|pecan|almond|walnut|hazelnut|falernum/i], ['dairy', 'Dairy', /cream(?!y)(?! de)|baileys|half (&|and) half|(^|[^tdn] )milk\b|caramel cream|\bcream$/i], ['egg', 'Egg', /\begg|meringue/i], ['bitter', 'Anything bitter', null], ['hot', 'Heat', null], ['smoke', 'Smoke', null], ['bubbles', 'Bubbles', null]];
const has = (d, x, k) => k === 'bitter' ? x.bitter >= 3 : k === 'hot' ? x.notes.includes('hot') : k === 'smoke' ? x.notes.includes('smoke') : k === 'bubbles' ? x.bubbly : d.lines.some(l => (AVOID.find(a => a[0] === k) || [0, 0, /$^/])[2].test(l.name) && !(k === 'dairy' && /coconut|almond|cr[eè]me/i.test(l.name)));
const api = { score, SAY, NOTES, GROUPS, AVOID, has, CUT };
if (typeof module !== 'undefined') module.exports = api; else root.FLAVOR = api;
})(typeof window !== 'undefined' ? window : globalThis);
