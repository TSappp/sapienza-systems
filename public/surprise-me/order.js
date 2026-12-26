// For the person at the bar: which drinks they can really get there, the words to order one with, what they liked before, and the bar's own menu.
(function (root) {
const E = root.BT || require('./engine.js'), F = root.FLAVOR || require('./flavor.js'), P = root.PICK || require('./pick.js');
const PLACES = [['any', 'Any bar', 'Pubs, dives, weddings, airports'], ['good', 'Restaurant', 'A bar with a cocktail list'], ['craft', 'Cocktail bar', 'They love an odd request']];

// ---- can this bar make it? ----
// 1: behind every bar. 2: a bar that makes cocktails. 3: a cocktail bar with a deep shelf.
const ONE = /^(vodka|gin|white rum|bacardi rum|bourbon|rye|scotch|irish whiskey|tequila|blanco tequila|cognac|brandy|triple sec|cointreau|dry cura[cç]ao|(lemon|lime|orange|cranberry|pineapple|grapefruit|tomato) juice|(simple|demerara) syrup|sugar|grenadine|soda water|tonic water|cola|ginger ale|ginger beer|angostura bitters|orange bitters|sweet vermouth|dry vermouth|coffee liqueur|irish cream|heavy cream|amaretto|olive brine|salt|saline|peach schnapps|apple schnapps|worcestershire|hot sauce|champagne|prosecco|sparkling wine|white wine|red wine|lemonade|iced tea|coffee|lime wedges|citrus vodka|lager|lemon-lime soda|canadian whisky|coconut rum|hot water|milk|whole egg|clamato juice|grape juice|apple juice|celery salt|agave syrup|jalape[nñ]o)$/i;
const TWO = /^(campari|aperol|elderflower (liqueur|cordial)|mint|basil|jalape[nñ]o|cucumber.*|grapefruit soda|agave syrup|honey syrup|honey ginger syrup|espresso|egg white|mezcal|reposado tequila|(aged|dark) rum|peychaud's bitters|maraschino liqueur|cr[eè]me de .*|cacha[cç]a|pisco|absinthe|benedictine|drambuie|coconut cream|raspberry (syrup|liqueur)|galliano|orgeat|vanilla vodka|peach pur[ée]e|passion fruit .*|cherry liqueur|green chartreuse|lillet blanc|amaro nonino|fernet-branca|maple syrup|laphroaig|blue cura[cç]ao|melon liqueur|limoncello|cynar|licor 43|sloe gin|applejack|banana liqueur|peach liqueur|grand marnier|falernum|stout|hard cider|strawberr(y pur[ée]e|ies)|pimm's no. 1|lychee liqueur|fino sherry|whipped cream|butter|cinnamon syrup|orange slices|berry soda|lillet blanc)$/i;
const tier = d => Math.max(...d.lines.map(l => ONE.test(l.name) ? 1 : TWO.test(l.name) ? 2 : 3));
// Names a bartender knows without being told. First any bar, then any bar that makes cocktails.
const names = s => new Set(s.split('|').map(E.strip));
const EVERY = names("Gin and Tonic|Vodka Soda|Vodka Cranberry|Greyhound|Salty Dog|Screwdriver|Whiskey Ginger|Whiskey and Coke|Whiskey Highball|Kentucky Mule|Mexican Mule|Moscow Mule|Tequila Soda|White Russian|Black Russian|Mudslide|Dirty Martini|Vodka Martini|Dry Martini|Long Island Iced Tea|Sex on the Beach|Bay Breeze|Sea Breeze|Madras|Harvey Wallbanger|Apple Martini|Lemon Drop Martini|Cosmopolitan|Shirley Temple|Arnold Palmer|Roy Rogers|Virgin Mary|Cuba Libre|Dark 'n' Stormy|Tequila Sunrise|Bloody Mary|Mimosa|Margarita|Whiskey Sour|Amaretto Sour|Old Fashioned|Manhattan|Tom Collins|Daiquiri|Gimlet|Rob Roy|Rusty Nail|Godfather|Kir|Irish Coffee|French Connection|Virgin Mojito|Mojito|Mint Julep|Espresso Martini|Piña Colada|Negroni|Aperol Spritz|Paloma|Ranch Water|Rum and Coke|Seven and Seven|Scotch and Soda|Gin and Soda|Vodka Tonic|Vodka Collins|Vodka Gimlet|Vodka Sour|Vodka Lemonade|Gin Rickey|Gin Buck|Gin Mule|Irish Mule|Dirty Vodka Martini|Spicy Margarita|Mezcal Margarita|Frozen Margarita|Strawberry Margarita|Cadillac Margarita|Skinny Margarita|Malibu Bay Breeze|Kamikaze|Fuzzy Navel|Woo Woo|Godmother|Hot Toddy|Rum Punch|John Daly|Dirty Shirley|Transfusion|Tequila Sour|Scotch Sour|Gin Sour|Shandy|Rum Old Fashioned|Tequila Old Fashioned|Old Fashioned|Bloody Maria|Michelada|Red Sangria|White Sangria|Chocolate Martini|Batanga|Cucumber Collins");
const MOST = names("Sidecar|French 75|Bellini|Kir Royale|Hugo Spritz|Boulevardier|Sazerac|Americano|Mai Tai|Last Word|Paper Plane|Bramble|Aviation|Caipirinha|Pisco Sour|Penicillin|Bee's Knees|Clover Club|South Side|White Lady|Vesper|French Martini|Porn Star Martini|Brandy Alexander|Alexander|Grasshopper|Stinger|Corpse Reviver No. 2|Vieux Carré|Tommy's Margarita|Gold Rush|New York Sour|Garibaldi|Whiskey Smash|Gin Fizz|Gin Basil Smash|Jungle Bird|Hemingway Special|Black Manhattan|Naked and Famous|Oaxaca Old Fashioned|Champagne Cocktail|Bijou|Martinez|Singapore Sling|Blood and Sand|Rusty Nail|Old Cuban|Kingston Negroni|White Negroni|Negroni Sbagliato|Limoncello Spritz|Bamboo|Jack Rose|Hurricane|Zombie|Blue Hawaii|Blue Hawaiian|Blue Lagoon|Bahama Mama|Strawberry Daiquiri|Frozen Daiquiri|Banana Daiquiri|Caipiroska|Carajillo|Cantarito|El Diablo|Midori Sour|Alabama Slammer|Washington Apple|Lychee Martini|Pimm's Cup|Sloe Gin Fizz|Raspberry Gin Fizz|Basil Gimlet|Cucumber Gimlet|Red Snapper|Bloody Caesar|Queen's Park Swizzle|Rum Swizzle|Ti' Punch|Ramos Gin Fizz|Tinto de Verano|Kir Imperial|Rossini|Black Velvet|Gibson|Pegu Club|Pink Lady|Planter's Punch|Eggnog|Mulled Wine|Hot Buttered Rum|Toasted Almond|Army and Navy|Old Pal|Peach Bourbon Smash|Blackberry Bourbon Smash|Maple Old Fashioned|Wisconsin Brandy Old Fashioned|Cynar Spritz|Milano-Torino|Southside Fizz");
const fame = c => EVERY.has(c.k) ? 3 : MOST.has(c.k) ? 2 : 1;
const canGet = (c, place) => c.menu || c.measured && !c.made && !c.year && (place === 'any' ? fame(c) === 3 && tier(c.d) === 1 : place === 'good' ? fame(c) >= 2 && tier(c.d) <= 2 : true);

// ---- the best match, never a dead end ----
// Every answer a drink misses costs it something. What they left out, and no alcohol, are never bent.
const COST = { styles: 3, palate: 1.8, flavor: 2.4, pair: .7, spirits: 2.6, strength: 1.6 };
const cost = (c, a) => {
  const m = P.misses(c, a); if (m.includes('avoid') || c.spirits.includes('zero') !== a.spirits.includes('zero') && (c.spirits.includes('zero') || a.spirits.every(s => s === 'zero') && a.spirits.length)) return Infinity;
  return m.reduce((n, k) => n + (k === 'palate' ? Math.min(3.2, .9 + P.off(c, { palate: a.palate }) * .5) : k === 'strength' ? .8 + P.off(c, { strength: a.strength }) * .4 : COST[k]), 0);
};
const AX = ['sweet', 'sour', 'bitter', 'strong', 'rich'];
const alike = (p, q) => Math.exp(-(AX.reduce((s, k) => s + (p.x[k] - q.x[k]) ** 2, 0) ** .5) / 5) * (p.x.shape === q.x.shape ? 1 : .6) + .12 * p.x.notes.filter(n => q.x.notes.includes(n)).length + (p.spirits.some(s => q.spirits.includes(s)) ? .15 : 0);
// What they loved pulls, what they didn't pushes, and a drink they already know makes room for a new one.
function taste(c, log, get) {
  let up = 0, down = 0, same = 0; for (const e of log) { if (e.k === c.k) same += e.v < 0 ? 5 : .7; const o = e.v && get(e.k); if (!o || o === c) continue; const s = alike(c, o); if (e.v > 0) up = Math.max(up, s); else down = Math.max(down, s); }
  return Math.min(6, same) + down * 1.3 - up * 1.1;
}
function rank(cs, a, o = {}) {
  const { place = 'good', log = [], get = () => null, skip = [] } = o;
  return cs.filter(c => canGet(c, place) && !skip.includes(c.k)).map(c => [cost(c, a), c]).filter(r => r[0] < Infinity).map(([n, c]) => ({ c, miss: n, n: n + taste(c, log, get) + (c.menu ? 0 : (3 - fame(c)) * .35 + Math.max(0, c.d.lines.length - 5) * .15) })).sort((p, q) => p.n - q.n || p.c.k.localeCompare(q.c.k));
}
// A surprise, but not a lottery: one of the drinks that are about as good as the best one.
const choose = (ranked, rnd = Math.random) => { if (!ranked.length) return null; const near = ranked.filter(r => r.n <= ranked[0].n + .9).slice(0, 6); return near[Math.floor(rnd() * near.length)].c; };
const LOST = { styles: 'the kind of drink', palate: 'how sweet or dry it is', flavor: 'the flavor', pair: 'the second flavor', spirits: 'the spirit', strength: 'the strength' };
const lost = (c, a) => P.misses(c, a).map(k => LOST[k]);

// ---- the words ----
const PROPER = /campari|aperol|chartreuse|angostura|peychaud|cointreau|cognac|scotch|lillet|nonino|fernet|benedictine|drambuie|cynar|averna|suze|galliano|worcestershire|laphroaig|bowmore|irish|japanese|punt e mes|picon|nardini|montenegro|strega|bacardi|cruzan|marnier|pedro|prosecco|champagne|curaçao/i;
const plain = n => n.replace(/\bFresh /i, '').split(' ').map(w => PROPER.test(w) ? w : w.toLowerCase()).join(' ').replace(/^(lemon|lime) juice$/, '$1').replace(/^blanco tequila$/, 'tequila').replace(/^heavy cream$/, 'cream').replace(/^soda water$/, 'soda').replace(/^tonic water$/, 'tonic').replace(/^simple syrup$/, 'sugar').replace(/^angostura bitters$/i, 'bitters').replace(/^olive brine$/, 'olive juice').replace(/^demerara syrup$/, 'sugar').replace(/^(top )?peychaud's bitters$/i, 'Peychaud’s bitters');
const serve = d => /mug/i.test(d.glass) ? (/none/i.test(d.ice) ? 'served hot' : 'over ice') : /none/i.test(d.ice) ? 'served up, no ice' : /collins/i.test(d.glass) ? 'in a tall glass with ice' : 'over ice';
const parts = d => P.listed([...new Set(d.lines.filter(l => l.unit !== 'rinse').map(l => plain(l.name)).filter(Boolean))]);
const an = n => /^(a|e|i|o|u(?!n))/i.test(n) && !/^(one|uni)/i.test(n) ? 'an' : 'a';
const LOW = /^(gin and tonic|vodka soda|vodka cranberry|whiskey ginger|whiskey and coke|whiskey highball|tequila soda|cuba libre)$/i;
const ask = c => c.menu ? `Could I get the ${c.d.name}, please?` : `Could I get ${an(c.d.name)} ${LOW.test(c.d.name) ? c.d.name.toLowerCase().replace(/coke/, 'Coke').replace('cuba libre', 'rum and Coke with lime') : c.d.name}, please?`;
const help = c => c.menu && !c.known ? '' : `It’s ${parts(c.d)}${c.d.glass ? ', ' + serve(c.d) : ''}.`;
// How much alcohol, in the US standard drink (0.6 oz of pure alcohol). An estimate: bars pour by hand.
const drinks = c => c.spirits.includes('zero') ? 'No alcohol' : !c.measured ? '' : c.x.drinks < .75 ? 'Less than one standard drink' : c.x.drinks < 1.25 ? 'About one standard drink' : c.x.drinks < 1.75 ? 'About one and a half standard drinks' : c.x.drinks < 2.25 ? 'About two standard drinks' : 'More than two standard drinks';

// ---- the bar's own menu ----
const ING = /\b(vodka|gin|rum|bourbon|rye|whisk[e]?y|scotch|tequila|mezcal|cognac|brandy|pisco|cacha[cç]a|absinthe|armagnac|calvados|applejack|soju|sake|sherry|port|vermouth|lillet|campari|aperol|cynar|amaro|fernet|averna|montenegro|nonino|chartreuse|b[eé]n[eé]dictine|suze|cointreau|triple sec|cura[cç]ao|grand marnier|st\.? ?germain|elderflower|maraschino|cassis|chambord|kahl[uú]a|baileys|amaretto|frangelico|galliano|falernum|orgeat|limoncello|italicus|licor 43|schnapps|liqueur|prosecco|champagne|cava|sparkling|brut|wine|tonic|soda|cola|ginger|seltzer|topo chico|lemonade|lemon|lime|orange|grapefruit|pineapple|cranberry|apple|pear|peach|apricot|mango|guava|passion ?fruit|watermelon|strawberr(?:y|ies)|raspberr(?:y|ies)|blackberr(?:y|ies)|blueberr(?:y|ies)|cherr(?:y|ies)|pomegranate|grenadine|fig|plum|yuzu|lychee|banana|coconut|cucumber|mint|basil|rosemary|thyme|sage|cilantro|lavender|hibiscus|rose|jalape[nñ]o|chil[ie]|habanero|serrano|pepper|cinnamon|clove|nutmeg|allspice|cardamom|vanilla|maple|honey|agave|demerara|sugar|syrup|bitters|egg white|cream|coffee|espresso|cold brew|chocolate|cacao|tea|matcha|celery|tomato|olive|brine|salt|tajin|smoke|tito'?s|ketel|absolut|grey goose|hendrick'?s|tanqueray|bombay|beefeater|bulleit|maker'?s|woodford|jameson|patr[oó]n|casamigos|don julio|espol[oò]n|bacardi|empress)\b/gi;
const hits = s => new Set((s.match(ING) || []).map(x => x.toLowerCase())).size, words = s => s.split(/\s+/).filter(Boolean).length;
const SKIP = /^(cocktails?|signature.*|classics?|classic cocktails|specialty.*|house.*cocktails?|drinks?( menu| list)?|menu|beers?|draft.*|bottles?.*|wines?.*|by the glass|reds?|whites?|ros[eé]|bubbles|sparkling|non[- ]?alcoholic|zero[- ]proof|mocktails?|spirits?|happy hour.*|food|desserts?|starters?|appetizers?|seasonal|shareables|punch(es)?|martinis|low abv|frozen|ask your .*)$/i;
const ZERO = /non[- ]?alcoholic|zero[- ]?proof|mocktail|spirit[- ]?free|alcohol[- ]?free/i, BOOZE = /vodka|\bgin\b|\brum\b|bourbon|\brye\b|whisk|scotch|tequila|mezcal|cognac|brandy|pisco|cacha|vermouth|campari|aperol|amaro|liqueur|prosecco|champagne|cava|wine|sherry|sake|soju|germain|cointreau|triple|chartreuse|schnapps|tito|ketel|absolut|hendrick|tanqueray|bulleit|maker|jameson|patr|casamigos/i;
const price = s => s.replace(/[\s.…·_-]*\$?\s?\d{1,3}([.,]\d{2})?\s*\$?\s*$/, '').replace(/^\W+/, '').trim();
const title = s => /[a-z]/.test(s) ? s : s.toLowerCase().replace(/(^|[\s(“"-])([a-zà-ÿ])/g, (_, p, q) => p + q.toUpperCase()).replace(/\b(And|Of|The|In|On|A|N)\b(?!$)/g, (m, w, i) => i ? m.toLowerCase() : m);
const list = s => hits(s) >= 2 && /[,|·•+/]|\s(and|&|with)\s/i.test(s);
// Lines in, drinks out. A name stands alone or in front of its ingredients; the ingredients may run over several lines.
function readMenu(text, known = () => null) {
  const out = [], rows = String(text).replace(/\r/g, '').split('\n').map(s => s.replace(/\s+/g, ' ').trim()); let zero = false, cur = null, last = '';
  const add = (name, ing) => { name = title(name.replace(/["“”*]/g, '').replace(/[\s,:;.–—-]+$/, '').trim()); cur = { name, ing: ing ? [ing] : [], zero }; out.push(cur); };
  for (let i = 0; i < rows.length; i++) {
    const s = price(rows[i]); if (!s || s.length < 3 || !/[a-z]{2}/i.test(s)) { if (!rows[i]) last = ''; continue; }
    if (SKIP.test(s) || ZERO.test(s) && words(s) < 5) { zero = ZERO.test(s); cur = null; last = 'head'; continue; }
    const one = s.match(/^([^,:|–—]{3,40}?)\s*(?::|\s[–—|-]\s?|–|—)\s*(.+)$/) || s.match(/^([A-Z][A-Z'’&. -]{3,38}[A-Z])\s+([a-z].+|[A-Z][a-z].+)$/); // “Name: a, b, c” or “NAME a, b, c”
    if (one && list(one[2]) && !(list(one[1]) && /,/.test(one[1]))) { add(one[1], one[2]); last = 'ing'; continue; }
    const more = cur && last === 'ing' && (/,$|\b(and|with|&)$/i.test(cur.ing[cur.ing.length - 1]) || /^[a-z]/.test(s) && hits(s)), next = (rows.slice(i + 1).find(Boolean)) || '';
    if (more) { cur.ing.push(s); continue; }
    if (list(s) && !(words(s) <= 4 && !/,/.test(s) && list(price(next)))) { if (cur && (last === 'name' || !cur.ing.length)) { cur.ing.push(s); last = 'ing'; } continue; }
    if (cur && last === 'name' && hits(s) && !list(price(next))) { cur.ing.push(s); last = 'ing'; continue; }
    if (words(s) <= 7 && s.length < 44 && !/[.!?]$/.test(s)) { add(s); last = 'name'; }
  }
  const seen = new Set(), done = []; for (const d of out) {
    const k = E.strip(d.name), hit = known(d.name); if (seen.has(k) || !k) continue; const items = d.ing.join(', ').replace(/,\s*,/g, ',').split(/\s*[,|·•+/;]\s*|\s+(?:and|with)\s+|\s&\s/i).map(x => x.replace(/^(and|with|fresh|house(made)?|our)\s+/i, '').replace(/[.*]+$/, '').trim()).filter(x => x.length > 2 && words(x) <= 5 && hits(x));
    if (items.length < 2 && !hit) continue; seen.add(k); done.push({ name: d.name, items: [...new Set(items.map(x => x.replace(/(^|\s)([a-zà-ÿ])/g, (_, p, q) => p + q.toUpperCase())))], zero: d.zero || items.length > 1 && !items.some(x => BOOZE.test(x)) && !hit, hit: hit && items.length < 2 ? hit.k : '' });
  }
  return done;
}
// Puts lines found on a photo into reading order: {t,x,y,w,h}, y down. A menu in columns is read one column at a time, with a gap where the page has one.
function lay(boxes) {
  const b = boxes.filter(o => o.t && o.t.trim()), out = []; if (!b.length) return ''; const mid = l => l.map(o => o.h).sort((p, q) => p - q)[l.length >> 1], H = mid(b);
  const split = l => { // the widest clean gutter, else rows
    const s = l.filter(o => !/^[$€£]?\d+(\.\d+)?$/.test(o.t.trim())).sort((p, q) => p.x - q.x); if (s.length < 6) return [l]; let end = s[0].x + s[0].w, cut = 0, wide = H * .8;
    for (let i = 1; i < s.length; i++) { const g = s[i].x - end; if (g > wide && i > 2 && s.length - i > 2) { wide = g; cut = s[i].x; } end = Math.max(end, s[i].x + s[i].w); }
    if (cut) return [split(l.filter(o => o.x < cut)), split(l.filter(o => o.x >= cut))].flat();
    return [l];
  };
  // A title across the page hides the gutter, so it is lifted out first.
  const L = Math.min(...b.map(o => o.x)), R = Math.max(...b.map(o => o.x + o.w)), c = (L + R) / 2, over = b.filter(o => o.x < c - H && o.x + o.w > c + H), rest = b.filter(o => !over.includes(o)); let cols = [];
  if (over.length && over.length <= Math.max(2, b.length * .15) && rest.length > 5) { const r = split(rest); if (r.length > 1) cols = [over, ...r]; }
  if (!cols.length) cols = split(b);
  for (const col of cols) { const rows = []; for (const o of [...col].sort((p, q) => p.y + p.h / 2 - q.y - q.h / 2)) { const r = rows[rows.length - 1]; if (r && Math.abs(r.m - o.y - o.h / 2) < Math.min(r.h, o.h) * .5) { r.l.push(o); r.b = Math.max(r.b, o.y + o.h); } else rows.push({ m: o.y + o.h / 2, y: o.y, h: o.h, b: o.y + o.h, l: [o] }); }
    rows.forEach((r, i) => { if (i && r.y - rows[i - 1].b > H * .9) out.push(''); out.push(r.l.sort((p, q) => p.x - q.x).map(o => o.t.trim()).join(' ')); }); out.push(''); }
  return out.join('\n');
}
// A menu drink, scored from its ingredient names. If the menu gave none, the published recipe of that name stands in.
function fromMenu(m, byKey) {
  const old = m.hit && byKey(m.hit), k = 'menu:' + E.strip(m.name); if (old) return { ...old, k, menu: true, known: true, d: { ...old.d, name: m.name } };
  const d = E.parseMenu(`# ${m.name}${m.zero ? ' (zero proof)' : ''}\n` + m.items.map(x => 'add ' + x).join('\n')).drinks[0]; if (!d || !d.lines.length) return null;
  const c = P.catalogue([{ id: 'menu', name: 'This menu', year: 0, drinks: [d] }])[0]; return { ...c, k, menu: true, measured: false };
}
const api = { PLACES, tier, fame, canGet, cost, rank, choose, lost, ask, help, parts, drinks, readMenu, lay, an, fromMenu, alike, hits };
if (typeof module !== 'undefined') module.exports = api; else root.ORDER = api;
})(typeof window !== 'undefined' ? window : globalThis);
