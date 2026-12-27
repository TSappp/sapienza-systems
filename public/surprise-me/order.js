// For the person at the bar: which drinks they can really get there, the words to order one with, what they liked before, and the bar's own menu.
(function (root) {
const E = root.BT || require('./engine.js'), F = root.FLAVOR || require('./flavor.js'), P = root.PICK || require('./pick.js');
const PLACES = [['any', 'Any bar', 'Pubs, dives, weddings, airports'], ['good', 'Restaurant', 'A bar with a cocktail list'], ['craft', 'Cocktail bar', 'They love an odd request']];

// ---- can this bar make it? ----
// 1: behind every bar. 2: a bar that makes cocktails. 3: a cocktail bar with a deep shelf.
const ONE = /^(vodka|gin|campari|aperol|white rum|bacardi rum|spiced rum|hard cider|bourbon|rye|scotch|irish whiskey|tequila|blanco tequila|cognac|brandy|triple sec|cointreau|dry cura[cç]ao|(lemon|lime|orange|cranberry|pineapple|grapefruit|tomato) juice|(simple|demerara) syrup|sugar|grenadine|soda water|tonic water|cola|ginger ale|ginger beer|angostura bitters|orange bitters|sweet vermouth|dry vermouth|coffee liqueur|irish cream|heavy cream|amaretto|olive brine|salt|saline|peach schnapps|apple schnapps|worcestershire|hot sauce|champagne|prosecco|sparkling wine|white wine|red wine|lemonade|iced tea|hot tea|coffee|lime wedges|citrus vodka|lager|lemon-lime soda|canadian whisky|coconut rum|hot water|milk|whole egg|clamato juice|grape juice|apple juice|celery salt|agave syrup|jalape[nñ]o)$/i;
const TWO = /^(campari|aperol|elderflower (liqueur|cordial)|mint|basil|jalape[nñ]o|cucumber.*|grapefruit soda|agave syrup|honey syrup|honey ginger syrup|espresso|egg white|mezcal|reposado tequila|(aged|dark) rum|peychaud's bitters|maraschino liqueur|cr[eè]me de .*|cacha[cç]a|pisco|absinthe|benedictine|drambuie|coconut cream|raspberry (syrup|liqueur)|galliano|orgeat|vanilla vodka|peach pur[ée]e|passion fruit .*|cherry liqueur|green chartreuse|lillet blanc|amaro nonino|fernet-branca|maple syrup|laphroaig|blue cura[cç]ao|melon liqueur|limoncello|cynar|licor 43|sloe gin|applejack|banana liqueur|peach liqueur|grand marnier|falernum|stout|strawberr(y pur[ée]e|ies)|pimm's no. 1|lychee liqueur|fino sherry|whipped cream|butter|cinnamon syrup|vanilla syrup|cold brew coffee|orange slices|berry soda|lillet blanc)$/i;
const tier = d => Math.max(...d.lines.map(l => ONE.test(l.name) ? 1 : TWO.test(l.name) ? 2 : 3));
// Names a bartender knows without being told. First any bar, then any bar that makes cocktails.
const names = s => new Set(s.split('|').map(E.strip));
const EVERY = names("Gin and Tonic|Vodka Soda|Vodka Cranberry|Greyhound|Salty Dog|Screwdriver|Whiskey Ginger|Whiskey and Coke|Whiskey Highball|Kentucky Mule|Mexican Mule|Moscow Mule|Tequila Soda|White Russian|Black Russian|Mudslide|Dirty Martini|Vodka Martini|Dry Martini|Long Island Iced Tea|Sex on the Beach|Bay Breeze|Sea Breeze|Madras|Harvey Wallbanger|Apple Martini|Lemon Drop Martini|Cosmopolitan|Shirley Temple|Arnold Palmer|Roy Rogers|Virgin Mary|Cuba Libre|Dark 'n' Stormy|Tequila Sunrise|Bloody Mary|Mimosa|Margarita|Whiskey Sour|Amaretto Sour|Old Fashioned|Manhattan|Tom Collins|Daiquiri|Gimlet|Rob Roy|Rusty Nail|Godfather|Kir|Irish Coffee|French Connection|Virgin Mojito|Mojito|Mint Julep|Espresso Martini|Piña Colada|Negroni|Aperol Spritz|Paloma|Ranch Water|Rum and Coke|Seven and Seven|Scotch and Soda|Gin and Soda|Vodka Tonic|Vodka Collins|Vodka Gimlet|Vodka Sour|Vodka Lemonade|Gin Rickey|Gin Buck|Gin Mule|Irish Mule|Dirty Vodka Martini|Spicy Margarita|Mezcal Margarita|Frozen Margarita|Strawberry Margarita|Cadillac Margarita|Skinny Margarita|Malibu Bay Breeze|Kamikaze|Fuzzy Navel|Woo Woo|Godmother|Hot Toddy|Rum Punch|John Daly|Dirty Shirley|Transfusion|Tequila Sour|Scotch Sour|Gin Sour|Shandy|Rum Old Fashioned|Tequila Old Fashioned|Old Fashioned|Bloody Maria|Michelada|Red Sangria|White Sangria|Chocolate Martini|Batanga|Cucumber Collins|Soda and Lime|Cranberry and Soda|Virgin Lime Rickey|Virgin Moscow Mule|Virgin Sunrise|Salted Lime Soda|White Wine Spritzer|Tinto de Verano|Toasted Almond|Washington Apple|Campari and Soda|Garibaldi|Americano|Boulevardier|Negroni Sbagliato|Snakebite|Sombrero|Colorado Bulldog|Smith and Kearns|Brave Bull|Dirty Mother|Brandy Milk Punch|Bourbon Milk Punch|Dreamsicle|Malibu and Pineapple|Malibu and Coke|Vodka Pineapple|Tequila Pineapple|Pineapple Mimosa|Spiced Rum and Coke|Spiced Rum and Ginger|Hairy Navel|Spiked Peach Tea|Bourbon Sweet Tea|Whiskey and Apple Juice|Amaretto and Coke|Amaretto Stone Sour|Aperol and Soda|Campari and Tonic|Presbyterian|Lemon Iced Tea|Sparkling Iced Tea|Cranberry Ginger Fizz");
const MOST = names("Sidecar|Mezcal Mojito|Mezcal Cucumber Gimlet|Mezcal Julep|Mezcal Apple Sour|Mezcal Apple Highball|Smoky Apple Old Fashioned|French 75|Bellini|Kir Royale|Hugo Spritz|Boulevardier|Sazerac|Americano|Mai Tai|Last Word|Paper Plane|Bramble|Aviation|Caipirinha|Pisco Sour|Penicillin|Bee's Knees|Clover Club|South Side|White Lady|Vesper|French Martini|Porn Star Martini|Brandy Alexander|Alexander|Grasshopper|Stinger|Corpse Reviver No. 2|Vieux Carré|Tommy's Margarita|Gold Rush|New York Sour|Garibaldi|Whiskey Smash|Gin Fizz|Gin Basil Smash|Jungle Bird|Hemingway Special|Black Manhattan|Naked and Famous|Oaxaca Old Fashioned|Champagne Cocktail|Bijou|Martinez|Singapore Sling|Blood and Sand|Rusty Nail|Old Cuban|Kingston Negroni|White Negroni|Negroni Sbagliato|Limoncello Spritz|Bamboo|Jack Rose|Hurricane|Zombie|Blue Hawaii|Blue Hawaiian|Blue Lagoon|Bahama Mama|Strawberry Daiquiri|Frozen Daiquiri|Banana Daiquiri|Caipiroska|Carajillo|Cantarito|El Diablo|Midori Sour|Alabama Slammer|Washington Apple|Lychee Martini|Pimm's Cup|Sloe Gin Fizz|Raspberry Gin Fizz|Basil Gimlet|Cucumber Gimlet|Red Snapper|Bloody Caesar|Queen's Park Swizzle|Rum Swizzle|Ti' Punch|Ramos Gin Fizz|Kir Imperial|Rossini|Black Velvet|Gibson|Pegu Club|Pink Lady|Planter's Punch|Eggnog|Mulled Wine|Hot Buttered Rum|Toasted Almond|Army and Navy|Old Pal|Peach Bourbon Smash|Blackberry Bourbon Smash|Maple Old Fashioned|Wisconsin Brandy Old Fashioned|Cynar Spritz|Milano-Torino|Southside Fizz|Virgin Piña Colada|Virgin Paloma|Virgin Strawberry Daiquiri|Virgin Cosmopolitan|Virgin White Russian|Virgin Cucumber Gimlet|Cinderella|Espresso Tonic|Campari and Soda|Lillet Spritz|Apple Lemon Soda|Salted Cream Cold Brew|Elderflower Collins|Elderflower Spritz|Elderflower Margarita|Elderflower Martini|Mezcal Mule|Mezcal Paloma|Mezcal Negroni|Mezcal Old Fashioned|Mezcal Sour|Smoky Martini|Smoky Margarita|Smoky Paloma|Tea Toddy|Mezcal Mary|Pineapple Margarita|Peach Margarita|Cucumber Margarita|Peach Mule|Honey Lemon Soda|Vanilla Cream Coffee|Mezcal Piña Colada|Mezcal Espresso Martini|Mezcal Elderflower Collins|Mezcal Cranberry Soda|Campari Paloma|Mezcal White Russian|Mezcal Pineapple Sour|Mezcal Bramble|Mezcal Elderflower Margarita|Smoky Old Fashioned|Smoky Scotch Sour|Smoky Rob Roy|Smoky Scotch Highball");
const fame = c => EVERY.has(c.k) ? 3 : MOST.has(c.k) ? 2 : 1;
const canGet = (c, place) => c.menu || c.measured && !c.made && !c.year && (place === 'any' ? fame(c) === 3 && tier(c.d) === 1 : place === 'good' ? fame(c) >= 2 && tier(c.d) <= 2 : true);

// ---- the best match, never a dead end ----
// Every answer a drink misses costs it something. The alcohol limit and what they left out are never bent: such a drink is out before anything is scored.
const COST = { styles: 3, palate: 1.8, flavor: 2.6, pair: .7, spirits: 2.6, bottle: 10.5, base: 3, strength: 1.6 };
// Where the shelf is deep enough to have the flavor, the flavor wins: missing it costs more than a style, a spirit family and a dryness together. One bottle asked for by name still costs more.
const FLAVOR = { good: 9.5, craft: 9.5 };
// How plainly the drink tastes of what they asked for: 3 out in front, 2 easy to taste, 1 only a hint, 0 not there. A named flavor inside a family is met or it isn't.
const levelIn = (c, g) => Math.max(0, ...c.x.notes.filter(n => GROUP[n] === g).map(n => (c.x.level || {})[n] || 2), g === 'bitter' && c.x.bitter >= 3.2 ? c.x.bitter >= 5 ? 3 : 2 : 0);
const GROUP = Object.fromEntries(F.NOTES.map(n => [n[0], n[2]]));
const shows = (c, a) => a.fines.length ? 3 : a.groups.length ? Math.max(...a.groups.map(g => levelIn(c, g))) : 3;
const hint = (c, a) => shows(c, a) === 1, FAINT = [0, 1.3, .3, 0];
// Smoke, heat and tomato take a drink over. Nobody who didn't ask for one of them, or for a bottle that brings it, wants it as a surprise.
const TAKEOVER = [0, 0, 1, 2];
const uninvited = (c, a) => { if (!a.groups.length && !a.styles.length && !a.palate) return 0; const lv = c.x.level || {}; return (a.groups.includes('smoke') || a.fines.some(f => F.FINES[f].group === 'smoke') || a.spirits.length && a.spirits.length < 3 && a.spirits.includes('mezcal') || a.spirits.join() === 'scotch' ? 0 : TAKEOVER[lv.smoke || 0]) + (a.groups.includes('spice') || a.fines.some(f => F.FINES[f].group === 'spice') ? 0 : TAKEOVER[lv.hot || 0] * .6); };
// Tomato is a savory drink before it is a spicy one. Nobody who asked for spice and not for savory means a Bloody Mary first.
const tomato = (c, a) => a.groups.length && !a.groups.includes('savory') && c.d.lines.some(l => /tomato|clamato/i.test(l.name)) ? 6 : 0;
// Coffee and smoke are asked for on purpose. A word like smoky means more than one bottle: mezcal, peaty or gentle Scotch, smoked tea. Any of them will do; none of them is the only answer.
const cost = (c, a, place = 'any') => {
  if (!P.allowed(c, a)) return Infinity; const m = P.misses(c, a); if (m.some(k => P.FIRM.includes(k)) || c.spirits.includes('zero') && !a.spirits.includes('zero')) return Infinity;
  return m.reduce((n, k) => n + (k === 'palate' ? Math.min(3.2, .7 + P.off(c, { palate: a.palate }) * .4) : k === 'strength' ? .8 + P.off(c, { strength: a.strength }) * .4 : k === 'flavor' ? FLAVOR[place] || (a.groups.join() === 'smoke' ? 6 : a.groups.some(g => g === 'coffee' || g === 'smoke') ? 3.4 : COST.flavor) : k === 'spirits' && a.spirits.length === 1 ? COST.bottle : COST[k]), a.styles.join() === 'stirred' && !P.limitOf(a) && P.strengthOf(c) === 'light' ? 1.5 : 0) + tomato(c, a); // one bottle chosen by name is a promise, a family of them is a hint; coffee and smoke are asked for by name; nobody who wants slow and strong means a light one
};
const AX = ['sweet', 'sour', 'bitter', 'strong', 'rich'];
const alike = (p, q) => Math.exp(-(AX.reduce((s, k) => s + (p.x[k] - q.x[k]) ** 2, 0) ** .5) / 5) * (p.x.shape === q.x.shape ? 1 : .6) + .12 * p.x.notes.filter(n => q.x.notes.includes(n)).length + (p.spirits.some(s => q.spirits.includes(s)) ? .15 : 0);
// What they loved pulls, what they didn't pushes, and a drink they already know makes room for a new one.
function taste(c, log, get) {
  let up = 0, down = 0, same = 0; for (const e of log) { if (e.k === c.k) same += e.v < 0 ? 5 : .7; const o = e.v && get(e.k); if (!o || o === c) continue; const s = alike(c, o); if (e.v > 0) up = Math.max(up, s); else down = Math.max(down, s); }
  return Math.min(6, same) + down * 1.3 - up * 1.1;
}
// Inside "it fits": the driest of the dry and the most bitter of the bitter come first. Strength never stands in for bitterness.
const keen = (c, a) => (a.palate === 'dry' ? Math.max(0, c.x.sweet - 1) * .28 + (c.d.lines.some(l => l.shelf === 'syrups' || /^sugar$/i.test(l.name)) ? 1 : 0) : 0) + (a.groups.length === 1 && a.groups[0] === 'bitter' ? Math.max(0, 6 - c.x.bitter) * .4 : 0);
function rank(cs, a, o = {}) {
  const { place = 'good', log = [], get = () => null, skip = [] } = o; a = P.settled(a);
  return cs.filter(c => P.allowed(c, a)).filter(c => canGet(c, place) && !skip.includes(c.k)).map(c => [cost(c, a, place), c]).filter(r => r[0] < Infinity).map(([n, c]) => ({ c, miss: n, n: n + keen(c, a) + FAINT[shows(c, a)] + uninvited(c, a) + taste(c, log, get) + (c.menu ? 0 : (3 - fame(c)) * .35 + Math.max(0, c.d.lines.length - 5) * .15) })).sort((p, q) => p.n - q.n || p.c.k.localeCompare(q.c.k));
}
// A surprise, but not a lottery: every drink about as good as the best one is in the draw, and the ones people know come up more often.
const known3 = c => c.menu ? 1 : [0, .35, .8, 1][fame(c)];
function draw(xs, w, rnd) { let t = rnd() * xs.reduce((n, x) => n + w(x), 0); for (const x of xs) { t -= w(x); if (t <= 0) return x; } return xs[xs.length - 1]; }
// One word, several meanings: spice is ginger, chile or cinnamon. Each meaning that fits about as well gets its turn, so the one with the most recipes doesn't speak for the word.
const sense = (c, a) => { if (a.groups.length !== 1 || a.fines.length) return ''; const f = F.FINE[a.groups[0]].find(f => F.hasFine(c, f[0])); return f ? f[0] : 'other'; };
function pool(ranked, a) {
  const top = ranked[0], ok = r => r.miss <= top.miss + .05, near = ranked.filter(r => r.n <= top.n + 1.2 && ok(r)); if (!a || a.groups.length !== 1 || a.fines.length) return near.map(r => [r, 1]);
  const seen = new Set(near.map(r => sense(r.c, a))); for (const r of ranked) { if (r.n > top.n + 2 || !ok(r)) continue; const s = sense(r.c, a); if (s !== 'other' && !seen.has(s) && !P.misses(r.c, a).includes('flavor')) { seen.add(s); near.push(r); } }
  const many = {}, w = r => Math.exp(-(r.n - top.n) * 1.2) * known3(r.c); near.forEach(r => { const s = sense(r.c, a); many[s] = (many[s] || 0) + w(r); }); return near.map(r => [r, 1 / Math.pow(many[sense(r.c, a)], .6)]);
}
const choose = (ranked, rnd = Math.random, a = null) => { if (!ranked.length) return null; const top = ranked[0]; return draw(pool(ranked, a), ([r, w]) => w * Math.exp(-(r.n - top.n) * 1.2) * known3(r.c), rnd)[0].c; };
// Two to fall back on, from the same ranked list, so the same limits hold. The first is one that any bar has.
function backups(ranked, c, rnd = Math.random) {
  const hot = x => /hot|irish coffee|toddy/i.test(x.d.name) || /none/i.test(x.d.ice) && /mug/i.test(x.d.glass), rest = ranked.filter(r => r.c.k !== c.k), far = r => r.n + (r.c.x.shape === c.x.shape ? 0 : 1.5) + (hot(r.c) !== hot(c) ? 4 : 0) + (r.c.x.creamy !== c.x.creamy ? 3 : 0) + (r.c.spirits.some(s => c.spirits.includes(s)) ? 0 : .8) + (1 - Math.min(1, alike(r.c, c))) + rnd() * .4, best = xs => xs.map(r => [far(r), r.c]).sort((p, q) => p[0] - q[0]).map(p => p[1])[0];
  const one = best(rest.filter(r => !r.c.menu && fame(r.c) === 3 && tier(r.c.d) === 1)) || best(rest), two = best(rest.filter(r => r.c !== one)); return [one, two].filter(Boolean);
}
// What the closest match gives up, in plain words. When the drink's own description already says dry, the dryness was not given up.
const PAL = ['dry', 'mid', 'sweet'], POW = ['light', 'medium', 'strong'];
const lost = (c, a) => P.misses(c, a).map(k => k === 'palate' ? /\b(dry|crisp|tart|bracing)\b/i.test(P.describe(c)) && a.palate === 'dry' ? '' : PAL.indexOf(P.palateOf(c)) > PAL.indexOf(a.palate) ? 'sweeter than you asked for' : PAL.indexOf(P.palateOf(c)) < PAL.indexOf(a.palate) ? 'drier than you asked for' : 'not quite as dry or sweet as you asked for' : k === 'strength' ? POW.indexOf(P.strengthOf(c)) > POW.indexOf(a.strength) ? 'stronger than you asked for' : 'lighter than you asked for' : { styles: 'a different kind of drink', flavor: 'a different flavor', pair: 'without the second flavor', spirits: 'a different spirit', base: 'no wine in it' }[k]).filter(Boolean);
const gives = (c, a) => { const l = lost(c, a), m = !l.length && a.groups.length && hint(c, a) ? a.groups.map(g => c.x.notes.find(n => GROUP[n] === g)).find(Boolean) : ''; return m ? `Only a hint of ${F.SAY[m]} in this one.` : !l.length ? '' : l.length === 1 && / than /.test(l[0]) ? `This one is ${l[0]}.` : `The closest I could find: ${l.join(', ')}.`; };
// One line on why a similar drink is similar, and the one thing that changes.
const famOf = c => P.listed(c.spirits.slice(0, 1).map(k => (NAMES[k] || ''))).trim();
const NAMES = { vodka: 'vodka', gin: 'gin', lightrum: 'rum', rum: 'aged rum', tequila: 'tequila', reposado: 'aged tequila', pisco: 'pisco', bourbon: 'bourbon', rye: 'rye', irish: 'Irish whiskey', japanese: 'Japanese whisky', scotch: 'Scotch', cognac: 'brandy', apple: 'apple brandy', mezcal: 'mezcal' };
function kin(old, c) {
  const pal = { dry: 'dry', mid: 'balanced', sweet: 'on the sweet side' }, same = [P.palateOf(old) === P.palateOf(c) ? pal[P.palateOf(c)] : '', old.x.shape === c.x.shape ? { tall: old.x.bubbly && c.x.bubbly ? 'fizzy' : 'long', shaken: 'shaken', stirred: 'slow', creamy: 'creamy' }[c.x.shape] : ''].filter(Boolean), p = famOf(old), q = famOf(c), note = c.x.notes.find(n => !old.x.notes.includes(n));
  return `${same.length ? `Still ${same.join(' and ')}. ` : ''}${p && q && p !== q ? `${q[0].toUpperCase() + q.slice(1)} replaces ${p}.` : note ? `This one adds ${F.SAY[note]}.` : p ? `${p[0].toUpperCase() + p.slice(1)} again, built another way.` : 'Built another way.'}`;
}

// ---- the words ----
const PROPER = /campari|aperol|chartreuse|angostura|peychaud|cointreau|cognac|scotch|lillet|nonino|fernet|benedictine|drambuie|cynar|averna|suze|dubonnet|galliano|worcestershire|laphroaig|bowmore|irish|japanese|punt e mes|picon|nardini|montenegro|strega|bacardi|cruzan|marnier|pedro|prosecco|champagne|curaçao/i;
const plain = n => n.replace(/\bFresh /i, '').split(' ').map(w => PROPER.test(w) ? w : w.toLowerCase()).join(' ').replace(/^grand Marnier/, 'Grand Marnier').replace(/^(canadian|jamaican|pimm|cocchi|clamato)/, x => x[0].toUpperCase() + x.slice(1)).replace('no. 1', 'No. 1').replace('Cocchi americano', 'Cocchi Americano').replace('Pimm\'s No. 1', "Pimm's").replace(/^lime wedges$/, 'lime').replace(/^lemon wedges$/, 'lemon').replace(/^(lemon|lime) juice$/, '$1').replace(/^blanco tequila$/, 'tequila').replace(/^heavy cream$/, 'cream').replace(/^soda water$/, 'soda').replace(/^tonic water$/, 'tonic').replace(/^simple syrup$/, 'sugar').replace(/^angostura bitters$/i, 'bitters').replace(/^olive brine$/, 'olive juice').replace(/^demerara syrup$/, 'sugar').replace(/^(top )?peychaud's bitters$/i, 'Peychaud’s bitters');
const serve = d => /pint|beer|pilsner/i.test(d.glass) ? 'in a pint glass' : /flute/i.test(d.glass) ? 'in a flute' : /mug/i.test(d.glass) ? (/none/i.test(d.ice) ? 'served hot' : 'over ice') : /none/i.test(d.ice) ? /wine/i.test(d.glass) ? 'in a wine glass' : /collins/i.test(d.glass) ? 'in a tall glass' : 'served up, no ice' : /collins/i.test(d.glass) ? 'in a tall glass with ice' : 'over ice';
const parts = d => P.listed([...new Set(d.lines.filter(l => l.unit !== 'rinse' && l.unit !== 'rim').map(l => plain(l.name)).concat(d.lines.filter(l => l.unit === 'rim').map(l => `${an(l.name)} ${l.name.toLowerCase().replace(/^(sea )?salt$/, 'salted')} rim`)).filter(Boolean))]);
const an = n => /^(a|e|i|o|u(?!n))/i.test(n) && !/^(one|uni)/i.test(n) ? 'an' : 'a';
const LOW = /^(gin and tonic|vodka soda|gin and soda|scotch and soda|vodka tonic|vodka cranberry|whiskey ginger|whiskey and coke|whiskey highball|tequila soda|cuba libre|soda and lime|salted lime soda|salted cream cold brew|apple lemon soda|honey lemon soda|lemon iced tea|sparkling iced tea|vanilla cream coffee|cranberry ginger fizz|cranberry and soda|white wine spritzer|campari and (soda|tonic)|aperol and soda|malibu and (coke|pineapple)|amaretto and coke|vodka pineapple|tequila pineapple|spiced rum and (coke|ginger)|whiskey and apple juice|bourbon sweet tea|virgin .*)$/i;
const lower = n => n.toLowerCase().replace(/coke/, 'Coke').replace('campari', 'Campari').replace('aperol', 'Aperol').replace('malibu', 'Malibu').replace('scotch', 'Scotch').replace('moscow', 'Moscow').replace('piña colada', 'Piña Colada').replace('bloody mary', 'Bloody Mary').replace('virgin mary', 'Virgin Mary').replace('white russian', 'White Russian').replace('rickey', 'Rickey').replace('paloma', 'Paloma').replace('cosmopolitan', 'Cosmopolitan').replace('daiquiri', 'Daiquiri').replace('gimlet', 'Gimlet').replace('cuba libre', 'rum and Coke with lime');
// What a bartender asks back. Said up front, the order needs no second question. Each part is read from the recipe on the screen.
const baseIn = d => { const l = d.lines.find(x => x.shelf === 'spirits'), k = l && root0(l.name); return k || ''; };
const root0 = n => /\bgin\b|tanqueray|sipsmith|hendrick|bombay/i.test(n) ? 'gin' : /vodka|tito|ketel|absolut|stoli/i.test(n) ? 'vodka' : /\brye\b|rittenhouse|overholt/i.test(n) ? 'rye' : /bourbon|maker|woodford|michter|four roses|knob/i.test(n) ? 'bourbon' : /scotch|laphroaig|glen|dewar|monkey sh/i.test(n) ? 'Scotch' : '';
const twist = d => /olive/i.test(d.garnish) ? ' with olives' : /onion/i.test(d.garnish) ? '' : /twist/i.test(d.garnish) ? ' with a twist' : '';
const up = d => /none/i.test(d.ice) ? ', up' : /rocks/i.test(d.glass) ? ', on the rocks' : '', salt = d => d.lines.some(l => l.unit === 'rim' && /salt/i.test(l.name)) ? ', with salt' : '';
const SAY = [
  [/^(dry|dirty|) ?martini$/i, d => `${/dirty/i.test(d.name) ? 'dirty ' : ''}${baseIn(d)} martini${up(d)},${twist(d) || ' dry'}`], [/^(dirty )?vodka martini$/i, d => `${/dirty/i.test(d.name) ? 'dirty ' : ''}vodka martini${up(d)},${twist(d) || ' dry'}`],
  [/^old fashioned$/i, d => `Old Fashioned with ${baseIn(d)}`], [/^whiskey sour$/i, d => `Whiskey Sour with ${baseIn(d)}`], [/^manhattan$/i, d => `Manhattan with ${baseIn(d)}${up(d)}`], [/^(gimlet|tom collins|gin fizz|gin sour)$/i, d => `${d.name}${/^gimlet$/i.test(d.name) ? ` with ${baseIn(d)}` : ''}${/^gimlet$/i.test(d.name) ? up(d) : ''}`], [/^salty dog$/i, d => `Salty Dog with ${baseIn(d)}`],
  [/^(margarita|cadillac margarita|spicy margarita|mezcal margarita)$/i, d => `${d.name}${up(d)}${salt(d)}`], [/^daiquiri$/i, d => `classic Daiquiri${up(d)}, not frozen`], [/^(alexander)$/i, d => `Brandy Alexander`],
];
const orderOf = d => { const m = SAY.find(x => x[0].test(d.name)), t = m && m[1](d); return t && !/with $|with ,|^ /.test(t) ? t : LOW.test(d.name) ? lower(d.name) : d.name; };
// A name few bartenders know is not an order. Those are asked for by what is in the glass, read from the recipe on the screen.
const QUIET = names('Batanga|Cucumber Collins|Virgin Sunrise|Salted Lime Soda|Tinto de Verano|Salted Cream Cold Brew|Milano-Torino|Army and Navy|Garibaldi|Americano|Sombrero|Smith and Kearns|Brave Bull|Dirty Mother|Dreamsicle|Presbyterian|Spiked Peach Tea|Toasted Almond|Snakebite');
const nameless = c => !c.menu && !c.made && (fame(c) === 1 || QUIET.has(c.k));
const ozIn = l => l.unit === 'oz' ? l.max || l.amount : l.unit === 'top' ? 3 : 0, listed = xs => xs.length < 3 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
const how = d => /hot/i.test(d.name + d.method) && /mug|irish/i.test(d.glass) ? ', hot' : /none/i.test(d.ice) ? /flute|wine|collins|pint|mug/i.test(d.glass) ? ', ' + serve(d) : ', up' : /collins|highball/i.test(d.glass) ? ', in a tall glass with ice' : /rocks|old fashioned|double/i.test(d.glass) ? ', on the rocks' : ', ' + serve(d);
function describeOrder(d) {
  const L = d.lines.filter(l => l.unit !== 'rinse' && l.unit !== 'rim' && !/^(hot )?water$/i.test(l.name)).map(l => ({ n: plain(l.name).replace(/ chunks$/, '').replace(/^old tom/, 'Old Tom').replace(/swedish punsch/, 'Swedish punsch').replace(/amer Picon/, 'Amer Picon').replace(/ syrup$/, l.name.match(/honey|maple|agave|ginger|cinnamon/i) ? '' : ' syrup'), oz: ozIn(l), l })), seen = new Set(), once = L.filter(x => !seen.has(x.n) && seen.add(x.n)), uniq = once.filter(x => !(x.n === 'orange bitters' && seen.has('bitters')));
  const strong = uniq.filter(x => x.l.shelf === 'spirits' && x.oz >= .5).sort((p, q) => q.oz - p.oz), lead = strong.length ? strong.slice(0, 2) : [...uniq].sort((p, q) => q.oz - p.oz).slice(0, 1);
  const rest = uniq.filter(x => !lead.includes(x)), fizz = rest.find(x => x.l.shelf === 'bubbles' && (x.l.unit === 'top' || x.oz >= 2)), core = uniq.filter(x => x.oz >= .5);
  const small = x => x.l.shelf === 'bitters' ? x.n : x.oz && x.oz <= .5 && ['liqueurs', 'wine', 'spirits'].includes(x.l.shelf) || /^(sea )?salt$/.test(x.n) || x.l.unit === 'dash' && x.l.shelf !== 'bitters' ? 'a little ' + x.n : x.n;
  const rim = d.lines.filter(l => l.unit === 'rim').map(l => /salt/i.test(l.name) ? 'a little salt' : `${an(l.name)} ${l.name.toLowerCase()} rim`), more = rest.filter(x => x !== fizz), weight = x => x.oz || (x.l.shelf === 'bitters' ? .2 : /egg/i.test(x.n) ? 1 : .3), top = more.length > 4 ? [...more].sort((p, q) => weight(q) - weight(p)).slice(0, 4) : more, cut = more.length > top.length;
  const same = core.length >= 3 && core.length <= 4 && core.length === uniq.length && core.every(x => x.oz === core[0].oz), withs = more.filter(x => top.includes(x)).sort((p, q) => weight(q) - weight(p)).map(small).concat(rim);
  const head = same ? `equal parts ${listed(core.map(x => x.n))}` : listed([...lead.map(x => x.n), ...(fizz && fizz !== lead[0] ? [fizz.n] : [])]);
  return { text: head + (same ? rim.length ? ` with ${listed(rim)}` : '' : withs.length ? ` with ${listed(withs)}` : ''), end: fizz && lead.length === 1 && withs.length < 3 ? '' : how(d), cut, plain: !!fizz && withs.length < 3 };
}
const ask = c => {
  if (c.made) return 'Are you up for making something new? I have the recipe here.'; if (c.menu) return `Could I get the ${c.d.name}, please?`;
  if (nameless(c)) { const o = describeOrder(c.d), dry = c.x.trace ? ', and no other alcohol' : c.x.none ? ', no alcohol' : ''; return (o.plain ? `Could I get ${o.text}${o.end}${dry}, please?` : `Could you do ${o.text}${o.end}${dry}?`) + (o.cut ? ' I have the recipe here.' : ''); }
  const t = orderOf(c.d).replace(/\s+,/g, ',').replace(/,,/g, ','); return `Could I get ${an(t)} ${t}, please?`; };
const help = c => c.menu && !c.known ? '' : `It’s ${parts(c.d)}${c.d.glass ? ', ' + serve(c.d) : ''}.`;
// How much alcohol, in the US standard drink (0.6 oz of pure alcohol). An estimate: bars pour by hand.
const drinks = c => c.x.none ? 'No alcohol' : !c.measured || !c.x.sure || c.x.drinks === undefined ? '' : c.x.drinks < .75 ? 'Less than one standard drink' : F.under(0, c.x.drinks) ? 'About one standard drink' : c.x.drinks < 1.25 ? 'A little over one standard drink' : c.x.drinks < 1.75 ? 'About one and a half standard drinks' : c.x.drinks < 2.25 ? 'About two standard drinks' : 'More than two standard drinks';

// ---- the bar's own menu ----
const ING = /\b(vodka|gin|rum|bourbon|rye|whisk[e]?y|scotch|tequila|mezcal|cognac|brandy|pisco|cacha[cç]a|absinthe|armagnac|calvados|applejack|soju|sake|sherry|port|vermouth|lillet|campari|aperol|cynar|amaro|fernet|averna|montenegro|nonino|chartreuse|b[eé]n[eé]dictine|suze|cointreau|triple sec|cura[cç]ao|grand marnier|st\.? ?germain|elderflower|maraschino|cassis|chambord|kahl[uú]a|baileys|amaretto|frangelico|galliano|falernum|orgeat|limoncello|italicus|licor 43|schnapps|liqueur|prosecco|champagne|cava|sparkling|brut|wine|tonic|soda|cola|ginger|seltzer|topo chico|lemonade|lemon|lime|orange|grapefruit|pineapple|cranberry|apple|pear|peach|apricot|mango|guava|passion ?fruit|watermelon|strawberr(?:y|ies)|raspberr(?:y|ies)|blackberr(?:y|ies)|blueberr(?:y|ies)|cherr(?:y|ies)|pomegranate|grenadine|fig|plum|yuzu|lychee|banana|coconut|cucumber|mint|basil|rosemary|thyme|sage|cilantro|lavender|hibiscus|rose|jalape[nñ]o|chil[ie]|habanero|serrano|pepper|cinnamon|clove|nutmeg|allspice|cardamom|vanilla|maple|honey|agave|demerara|sugar|syrup|bitters|egg white|cream|coffee|espresso|cold brew|chocolate|cacao|tea|matcha|celery|tomato|olive|brine|salt|tajin|smoke|tito'?s|ketel|absolut|grey goose|hendrick'?s|tanqueray|bombay|beefeater|bulleit|maker'?s|woodford|jameson|patr[oó]n|casamigos|don julio|espol[oò]n|bacardi|empress)\b/gi;
const hits = s => new Set((s.match(ING) || []).map(x => x.toLowerCase())).size, words = s => s.split(/\s+/).filter(Boolean).length;
const SKIP = /^(cocktails?|signature.*|classics?|classic cocktails|specialty.*|house.*cocktails?|drinks?( menu| list)?|menu|beers?|draft.*|bottles?.*|wines?.*|by the glass|reds?|whites?|ros[eé]|bubbles|sparkling|non[- ]?alcoholic|zero[- ]proof|mocktails?|spirits?|happy hour.*|food|desserts?|starters?|appetizers?|seasonal|shareables|punch(es)?|martinis|low abv|frozen|ask your .*)$/i;
const ZERO = /non[- ]?alcoholic|zero[- ]?proof|mocktail|spirit[- ]?free|alcohol[- ]?free/i, BOOZE = /vodka|\bgin\b|\brum\b|bourbon|\brye\b|whisk|scotch|tequila|mezcal|cognac|brandy|pisco|cacha|vermouth|campari|aperol|amaro|liqueur|prosecco|champagne|cava|wine|sherry|sake|soju|germain|cointreau|triple|chartreuse|schnapps|tito|ketel|absolut|hendrick|tanqueray|bulleit|maker|jameson|patr|casamigos/i;
const NAMED = /\bvirgin\b|mocktail|\bno-?jito\b|^no[- ]|non[- ]?alcoholic|\bN\/?A\b|zero[- ]?proof|alcohol[- ]?free|spirit[- ]?free/i; // the name itself says so
const price = s => s.replace(/[\s.…·_-]*\$?\s?\d{1,3}([.,]\d{2})?\s*\$?\s*$/, '').replace(/^\W+/, '').trim();
const title = s => /[a-z]/.test(s) ? s : s.toLowerCase().replace(/(^|[\s(“"-])([a-zà-ÿ])/g, (_, p, q) => p + q.toUpperCase()).replace(/\b(And|Of|The|In|On|A|N)\b(?!$)/g, (m, w, i) => i ? m.toLowerCase() : m);
const list = s => hits(s) >= 2 && /[,|·•+/]|\s(and|&|with)\s/i.test(s);
// Lines in, drinks out. A name stands alone or in front of its ingredients; the ingredients may run over several lines.
function readMenu(text, known = () => null) {
  const out = [], rows = String(text).replace(/\r/g, '').split('\n').map(s => s.replace(/\s+/g, ' ').trim()); let zero = false, cur = null, last = '';
  const add = (name, ing) => { name = title(name.replace(/["“”*]/g, '').replace(/[\s,:;.–—-]+$/, '').trim()); cur = { name, ing: ing ? [ing] : [], zero }; out.push(cur); };
  for (let i = 0; i < rows.length; i++) {
    const s = price(rows[i]); if (!s || s.length < 3 || !/[a-z]{2}/i.test(s)) { if (!rows[i]) last = ''; continue; }
    if (SKIP.test(s) || ZERO.test(s) && words(s) < 5 && !list(s)) { zero = ZERO.test(s); cur = null; last = 'head'; continue; }
    const one = s.match(/^([^,:|–—]{3,40}?)\s*(?::|\s[–—|-]\s?|–|—)\s*(.+)$/) || s.match(/^([A-Z][A-Z'’&. -]{3,38}[A-Z])\s+([a-z].+|[A-Z][a-z].+)$/); // “Name: a, b, c” or “NAME a, b, c”
    if (one && list(one[2]) && !(list(one[1]) && /,/.test(one[1]))) { add(one[1], one[2]); last = 'ing'; continue; }
    const more = cur && last === 'ing' && (/,$|\b(and|with|&)$/i.test(cur.ing[cur.ing.length - 1]) || /^[a-z]/.test(s) && hits(s)), next = (rows.slice(i + 1).find(Boolean)) || '';
    if (more) { cur.ing.push(s); continue; }
    if (list(s) && !(words(s) <= 4 && !/,/.test(s) && list(price(next)))) { if (cur && (last === 'name' || !cur.ing.length)) { cur.ing.push(s); last = 'ing'; } continue; }
    if (cur && last === 'name' && hits(s) && !list(price(next))) { cur.ing.push(s); last = 'ing'; continue; }
    if (words(s) <= 7 && s.length < 44 && !/[.!?]$/.test(s)) { add(s); last = 'name'; }
  }
  const seen = new Set(), done = []; for (const d of out) {
    const k = E.strip(d.name), hit = known(d.name); if (seen.has(k) || !k) continue; const parts = d.ing.join(', ').replace(/,\s*,/g, ',').split(/\s*[,|·•+/;]\s*|\s+(?:and|with)\s+|\s&\s/i).map(x => x.replace(/^(and|with|fresh|house(made)?|our)\s+/i, '').replace(/[.*]+$/, '').trim()), items = parts.filter(x => x.length > 2 && words(x) <= 5 && hits(x));
    if (items.length < 2 && !hit) continue; seen.add(k); done.push({ name: d.name, items: [...new Set(items.map(x => x.replace(/(^|\s)([a-zà-ÿ])/g, (_, p, q) => p + q.toUpperCase())))], zero: d.zero || NAMED.test(d.name), odd: parts.some(x => /[a-z]/i.test(x) && !items.includes(x)), hit: hit && items.length < 2 ? hit.k : '' });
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
// Alcohol-free only when the menu says so and every ingredient it lists is known to hold none: menus often leave the spirit out.
// Nothing on a menu gives amounts, so nothing it lists can be promised as lower in alcohol. A published recipe can.
function fromMenu(m, byKey) {
  const old = m.hit && byKey(m.hit), k = 'menu:' + E.strip(m.name); if (old) return { ...old, k, menu: true, known: true, d: { ...old.d, name: m.name } };
  const read = z => E.parseMenu(`# ${m.name}${z ? ' (zero proof)' : ''}\n` + m.items.map(x => 'add ' + x).join('\n')).drinks[0]; let d = read(m.zero); if (!d || !d.lines.length) return null;
  const sure = m.zero && !m.odd && !!m.items.length && d.lines.length === m.items.length && F.noAlcohol(d); if (!sure && d.zero) d = read(false);
  const c = P.catalogue([{ id: 'menu', name: 'This menu', year: 0, drinks: [d] }])[0]; return { ...c, k, menu: true, measured: false, x: { ...c.x, none: sure, low: false } };
}
// Close enough to the other answers that asking for this meaning would not lose them.
const fits = (c, a) => P.misses(c, { ...a, fines: [], groups: [] }).length <= 1;
const api = { fits, sense, pool, shows, PLACES, tier, fame, nameless, canGet, cost, rank, choose, backups, orderOf, lost, gives, kin, ask, help, parts, drinks, readMenu, lay, an, fromMenu, alike, hits };
if (typeof module !== 'undefined') module.exports = api; else root.ORDER = api;
})(typeof window !== 'undefined' ? window : globalThis);
