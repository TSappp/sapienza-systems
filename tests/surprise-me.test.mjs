// node --test tests/surprise-me.test.mjs
// Runs before every build. A worse result than floors.json, or one broken limit, stops the update.
import test from 'node:test'; import A from 'node:assert/strict'; import { surprise, floors, read } from './load.mjs';
const S = surprise(), { P, F, K, O, OWN, iphone, site, get, ask } = S, floor = floors.surpriseMe, PLACES = ['any', 'good', 'craft'], show = c => `${c.d.name}: ${c.d.lines.map(l => `${l.amount ?? ''} ${l.unit} ${l.name}`).join(', ')}`;

// This file reads the recipes for itself, so a mistake in the app's own lists cannot hide here.
const ALCOHOL = /vodka|\bgin\b|\brum\b|whisk|bourbon|\brye\b|scotch|tequila|mezcal|cognac|brandy|pisco|cacha|calvados|applejack|absinthe|vermouth|sherry|\bport\b|\bwine\b|champagne|prosecco|liqueur|schnapps|amar[oe]\b|campari|aperol|bitters|triple sec|cointreau|cura[cç]ao|chartreuse|lager|stout|\bbeer\b|cider|lillet|amaretto|irish cream|baileys|kahl|cr[eè]me de|falernum|pimm|\bsake\b|soju/i;
const SAFE = /worcestershire|hot sauce|tabasco|saline|flu[eè]re|ginger beer|root beer|\bNA\b|alcohol[- ]free|non[- ]?alcoholic|falernum syrup|cider vinegar|apple cider/i;
const SHELF = ['spirits', 'liqueurs', 'wine', 'bitters'], angostura = l => l.name === 'Angostura Bitters' && l.unit === 'dash' && l.amount > 0;
const wet = d => d.lines.some(l => !angostura(l) && (SHELF.includes(l.shelf) || ALCOHOL.test(l.name)) && !SAFE.test(l.name)) || d.lines.filter(angostura).reduce((n, l) => n + l.amount, 0) > 6;
const HOLDS = { egg: /\beggs?\b|advocaat|eggnog/i, dairy: /\bbutter\b|heavy cream|whipped cream|half (and|&) half|\bmilk\b(?! punch)|irish cream|baileys|yogurt|ice cream|rumchata/i, nuts: /amaretto|orgeat|almond|frangelico|hazelnut|pistachio|walnut|nocino|pecan|peanut/i, fish: /worcestershire|anchov|clamato/i, shellfish: /clamato|clam|oyster|shrimp/i, gluten: /\bbeer\b(?<!ginger beer|root beer)|lager|stout|\bale\b(?<!ginger ale)/i };
const PLANT = /(coconut|oat|almond|soy) milk|cream of coconut|coconut cream|cream soda/gi, holds = (d, k) => d.lines.some(l => HOLDS[k].test(k === 'dairy' ? l.name.replace(PLANT, '') : l.name));

// Every way through the quick questions, at every kind of bar.
function routes(place) {
  const lib = K.learn(site), cs = site.filter(c => O.canGet(c, place)), r = { drinks: cs.length, routes: 0, exact: 0, single: 0, broken: [], asked: 0, avoidable: 0 };
  const go = (steps, a) => {
    if (steps.length) { const [k, ...rest] = steps, q = P.Q[k](a, lib); for (const o of [...q.opts, null]) go(rest, o ? P.put(a, q, o) : a); return; }
    r.routes++; const list = O.rank(cs, a, { place }); if (!list.length) return;
    const first = O.pool(list, a).map(q => q[0]), miss = first.map(q => P.misses(q.c, a));
    if (list.some(q => !P.misses(q.c, a).length)) r.exact++; if (first.length === 1) r.single++;
    for (const q of list) if (a.spirits.includes('zero') && wet(q.c.d) || a.spirits.includes('zero') && !P.allowed(q.c, a)) r.broken.push(show(q.c));
    if (a.groups.length) { r.asked++; if (miss.every(m => m.includes('flavor')) && list.some(q => !P.misses(q.c, a).includes('flavor'))) r.avoidable++; }
  };
  go(P.flow('quick', ''), P.EMPTY()); return { ...r, exact: +(100 * r.exact / r.routes).toFixed(1), single: +(100 * r.single / r.routes).toFixed(1) };
}
for (const place of PLACES) test(`the first pick is no worse than the floor: ${place}`, () => {
  const r = routes(place), f = floor[place]; console.log(`# ${place}: ${r.drinks} drinks, ${r.routes} routes, ${r.exact}% exact, ${r.single}% with one candidate, ${r.avoidable} flavors lost that need not be, ${r.broken.length} limits broken`);
  A.deepEqual(r.broken, [], 'a drink with alcohol was offered to somebody who asked for none');
  A.ok(r.drinks >= f.drinks, `drinks ${r.drinks}, floor ${f.drinks}`); A.ok(r.exact >= f.exact, `exact ${r.exact}, floor ${f.exact}`); A.ok(r.single <= f.single, `one candidate ${r.single}, floor ${f.single}`); A.ok(r.avoidable <= f.avoidable, `avoidable flavor losses ${r.avoidable}, floor ${f.avoidable}`);
});
test('what the blind picks showed: spice is not a Bloody Mary, dry is not sweet tea, mezcal is not rum', () => {
  const first = (place, a) => O.rank(site, ask(a), { place })[0].c, tomato = c => c.d.lines.some(l => /tomato|clamato/i.test(l.name));
  for (const place of ['good', 'craft']) for (const s of P.STYLES) for (const [p] of P.PALATE) for (const spirits of [['vodka'], ['tequila'], ['mezcal'], ['zero']]) { const c = first(place, { styles: [s[0]], palate: p, groups: ['spice'], spirits }); A.ok(!tomato(c), `${place} ${s[0]} ${p} ${spirits}: ${show(c)}`); }
  for (const styles of [['shaken'], ['tall'], ['stirred']]) for (const place of PLACES) { const c = first(place, { styles, palate: 'dry', groups: ['floral'], spirits: ['zero'] }); A.equal(P.palateOf(c), 'dry', show(c)); }
  for (const groups of [['tropical'], ['coffee']]) A.ok(first('good', { styles: ['creamy'], palate: 'mid', groups, spirits: ['mezcal'] }).spirits.includes('mezcal'));
});
test('smoky means smoke, and more than one bottle can bring it', () => {
  const smoke = c => c.x.notes.includes('smoke'), kinds = {}; let n = 0, met = 0;
  for (const place of ['good', 'craft']) for (const styles of [...P.STYLES.map(s => [s[0]]), []]) for (const palate of [...P.PALATE.map(p => p[0]), '']) for (const o of [...P.Q.side().opts, { id: 'any', put: [] }]) {
    if (o.id === 'zero' && place !== 'craft' || o.id === 'light') continue; const a = ask({ styles, palate, groups: ['smoke'], spirits: o.put }), r = O.rank(site, a, { place }); n++; if (smoke(r[0].c)) met++;
    if (o.id !== 'any') continue; const pool = O.pool(r, a), w = ([q, k]) => k * Math.exp(-(q.n - r[0].n) * 1.2) * [0, .35, .8, 1][O.fame(q.c)], t = pool.reduce((x, q) => x + w(q), 0); for (const q of pool) { const k = O.sense(q[0].c, a); kinds[k] = (kinds[k] || 0) + w(q) / t; }
  }
  const all = Object.values(kinds).reduce((x, y) => x + y, 0), share = Object.fromEntries(Object.entries(kinds).map(([k, v]) => [k, Math.round(100 * v / all)])); console.log('# smoky:', met, 'of', n, 'answers have smoke. What it was, when no spirit was named:', JSON.stringify(share));
  A.ok(met >= n * .9, `${met} of ${n}`); A.ok(share.mezcal <= 70, 'mezcal speaks for the whole word'); A.ok((share.malt || 0) + (share.smoke || 0) >= 20, 'Scotch hardly gets a turn');
});
test('smoke is not a surprise for somebody who asked for something else', () => {
  let n = 0, s = 0; const smoky = c => (c.x.level || {}).smoke > 1; for (const place of ['good', 'craft']) for (const st of P.STYLES) for (const [p] of P.PALATE) for (const g of F.GROUPS) for (const o of P.Q.side().opts) { if (g[0] === 'smoke' || o.id === 'smoky') continue; n++; if (smoky(O.rank(site, ask({ styles: [st[0]], palate: p, groups: [g[0]], spirits: o.put }), { place })[0].c)) s++; }
  console.log(`# smoke nobody asked for: ${s} of ${n} first picks`); A.ok(s <= n * .01, `${s} of ${n}`);
});
for (const [name, cs] of [['iphone', iphone], ['site', site]]) test(`no flavor question leads nowhere: ${name}`, () => {
  const lib = K.learn(cs), stock = K.shelves(cs), next = (k, a) => { const q = P.Q[k](a, lib); return q.opts.map(o => P.put(a, q, o)).concat(a); }, dead = []; let n = 0;
  for (const g of next('flavor', P.EMPTY())) for (const f of next('fine', g)) for (const a of next('pair', f)) { n++; if (P.fits(cs, a).length) continue; if (![1, 29, 6842].some(seed => P.invent(cs, a, { lib, stock, seed, n: 4 }).some(c => !P.misses(c, a).length))) dead.push([a.groups, a.fines, a.pair].join(' ')); }
  console.log(`# ${name}: ${n} flavor answers, ${dead.length} dead ends`); A.ok(dead.length <= floor.deadEnds[name], dead.join('; '));
});

test('no alcohol means none, in every recipe, and none is left out by mistake', () => {
  let n = 0; for (const c of site) { const yes = P.allowed(c, ask({ spirits: ['zero'] })); if (yes) { n++; A.ok(!wet(c.d), show(c)); } } A.ok(n >= floor.noAlcohol, `${n} drinks without alcohol, floor ${floor.noAlcohol}`);
  for (const name of ['Shirley Temple', 'Virgin Mojito', 'Arnold Palmer', 'Rock Shandy', 'Lemon, Lime and Bitters']) A.ok(P.allowed(get(name), ask({ spirits: ['zero'] })), name);
  for (const name of ['Apple Martini', 'Red Sangria', 'Mimosa', 'Aperol Spritz', 'Trinidad Sour', 'Shandy', 'Irish Coffee']) A.ok(!P.allowed(get(name), ask({ spirits: ['zero'] })), name);
  for (const name of ['Rock Shandy', 'Lemon, Lime and Bitters']) { A.ok(get(name).x.trace, name); A.match(P.describe(get(name)), /bitters/); }
});
test('the Angostura exception is dashes of Angostura and nothing else', () => {
  const make = s => P.catalogue([{ id: 'x', name: 'x', year: 0, drinks: S.E.parseMenu(`# Test (zero proof)\nCollins, Cubes, Build\n${s}\ntop Soda Water`).drinks }])[0], ok = s => P.allowed(make(s), ask({ spirits: ['zero'] }));
  A.ok(ok('3 dash Angostura Bitters')); for (const s of ['1.5 oz Angostura Bitters', '7 dash Angostura Bitters', '2 dash Orange Bitters', '3 dash Angostura Bitters\n0.25 oz Gin', '3 dash Angostura Bitters\n1 oz Moonbeam Elixir', 'add Angostura Bitters']) A.ok(!ok(s), s);
});
test('Light is at most one standard drink', () => { let n = 0; for (const c of iphone) if (P.passes(c, 'light')) { n++; A.ok(c.x.none || c.x.drinks <= 1 + 1e-9, show(c)); } A.ok(n >= 40); for (const c of site) if (P.passes(c, 'light') && !c.x.none) A.ok(!c.d.lines.some(l => l.unit === 'top' && /lager|stout|beer|cider|wine|prosecco|champagne|cava/i.test(l.name) && !/ginger beer|root beer/i.test(l.name)), show(c)); for (const name of ['Michelada', 'Tequila Sunrise', 'Hot Buttered Rum', 'Red Sangria']) A.ok(!P.allowed(get(name), ask({ strength: 'light' })), name); });

const SAYS = { // has it, does not have it
  egg: [['Clover Club', 'Pisco Sour'], ['Daiquiri', 'Margarita']], dairy: [['Hot Buttered Rum', 'White Russian', 'Toasted Almond'], ['Pina Colada', 'Daiquiri']], nuts: [['Amaretto Sour', 'Mai Tai', 'Trinidad Sour'], ['Margarita', 'Negroni']],
  fish: [['Bloody Mary', 'Michelada'], ['Paloma', 'Negroni']], shellfish: [['Bloody Caesar', 'Chelada'], ['Bloody Mary', 'Paloma']], gluten: [['Shandy', 'Black Velvet', 'Michelada'], ['Moscow Mule', 'Negroni']] };
for (const k in SAYS) test(`leave out ${k}: known drinks, and every recipe`, () => {
  const kept = c => !P.misses(c, ask({ avoid: [k] })).includes('avoid'); for (const n of SAYS[k][0]) A.ok(!kept(get(n)), n + ' should be left out'); for (const n of SAYS[k][1]) A.ok(kept(get(n)), n + ' should stay');
  for (const c of site) if (holds(c.d, k)) A.ok(!kept(c), show(c));
  const secret = P.catalogue([{ id: 'x', name: 'x', year: 0, drinks: S.E.parseMenu('# Secret\nCollins, Cubes, Build\n2 oz Gin\n1 oz House Prebatch').drinks }])[0]; A.ok(!kept(secret), 'a bottle nobody can see into');
  for (const place of PLACES) for (const q of O.rank(site, ask({ avoid: [k] }), { place })) A.ok(!holds(q.c.d, k), `${place}: ${show(q.c)}`);
});
test('the questions stay whole, and Lower alcohol is not one of them', () => { A.equal(P.Q.flavor(P.EMPTY(), K.learn(site)).opts.length, 12); A.deepEqual(Array.from(P.Q.side(P.EMPTY()).opts, o => o.id), ['light', 'dark', 'smoky', 'zero']); A.deepEqual([...P.flow('quick', '')].length, 4); });
test('our own recipes never leave with an amount', () => { A.ok(OWN.length > 150); for (const o of OWN) { A.ok(!o.d.method && !o.d.glass && !o.d.ice && !o.d.garnish, o.d.name); for (const l of o.d.lines) A.ok(l.amount === null && !l.max && !l.note, o.d.name); } A.doesNotMatch(read('surprise-me/app.js') + read('surprise-me/index.html') + read('surprise-me/menus.js'), /claude\.ai/); });
const { T } = S, lore = T.study(iphone), every = (cs, a, f) => { for (const c of cs) c.d.lines.forEach((l, i) => { for (const t of T.trades(c, i, lore, { a })) f(c, i, t); }); };
test('trading one ingredient: no alcohol stays firm', () => {
  let n = 0; every(site.filter(c => c.x.none), P.EMPTY(), (c, i, t) => { n++; A.ok(!wet(t.d), show({ d: t.d })); const m = T.put(c, i, t); A.ok(!m || m.x.none, 'no longer alcohol-free: ' + show({ d: t.d })); }); A.ok(n > 300, 'trades ' + n);
  every(site.filter(c => P.allowed(c, ask({ spirits: ['zero'] }))), ask({ spirits: ['zero'] }), (c, i, t) => A.ok(!wet(t.d), show({ d: t.d })));
});
test('trading one ingredient: Light and what they left out hold', () => {
  every(site.filter(c => P.allowed(c, ask({ strength: 'light' }))), ask({ strength: 'light' }), (c, i, t) => { const m = T.put(c, i, t); A.ok(!m || P.allowed(m, ask({ strength: 'light' })), show({ d: t.d })); });
  const all = ['egg', 'dairy', 'nuts', 'gluten']; every(site.filter(c => !P.misses(c, ask({ avoid: all })).includes('avoid')), ask({ avoid: all }), (c, i, t) => { for (const k of all) A.ok(!holds(t.d, k), `${k}: ${show({ d: t.d })}`); });
});
test('trading one ingredient: our own recipes show no amounts, and the known trades are found', () => {
  let n = 0; every(OWN, P.EMPTY(), (c, i, t) => { n++; A.equal(t.line.amount, null, c.d.name); A.ok(t.d.lines.every(l => l.amount === null && !l.max), c.d.name); A.equal(T.put(c, i, t), null, c.d.name); }); A.ok(n > 500);
  const finds = (n, from, to, how, makes) => { const c = get(n), i = c.d.lines.findIndex(l => l.name === from), t = T.trades(c, i, lore).find(t => t.name === to); A.ok(t, `${n}: ${from} for ${to}`); A.match(t.how, how); if (makes) A.equal(t.known.d.name, makes); };
  finds('Negroni', 'Gin', 'Bourbon', /^$/, 'Boulevardier'); finds('Negroni', 'Gin', 'Mezcal', /smokier/, 'Mezcal Negroni'); finds('Whiskey Sour', 'Simple Syrup', 'Honey Syrup', /^$/, 'Gold Rush'); finds('Aperol Spritz', 'Aperol', 'Campari', /more bitter/, 'Campari Spritz'); finds('Manhattan', 'Rye', 'Scotch', /a little smoky/, 'Rob Roy');
});
test('sweet, dry and sour read the way a bartender would say them', () => {
  for (const [n, w] of Object.entries({ Daiquiri: 'mid', 'Tom Collins': 'mid', Mojito: 'mid', 'Dry Martini': 'dry', Manhattan: 'mid', Grasshopper: 'sweet', 'White Russian': 'sweet', 'Shirley Temple': 'sweet' })) A.equal(P.palateOf(get(n)), w, n);
  const lv = (n, k) => get(n).x.level[k]; A.equal(lv('Rob Roy', 'smoke'), 1); A.equal(lv('Mezcal Negroni', 'smoke'), 3); A.ok(lv('Hugo Spritz', 'floral') >= 2);
});

test('a menu picture becomes a list: every drink, its title and what is in it', () => {
  const { O } = S, read = t => [...O.readMenu(t)].map(d => d.name + ': ' + d.all.join(', ')); // copied out, since the app runs in its own world
  A.deepEqual(read('Signature Cocktails\nHarbor Light | 15\ntoki whisky / grapefruit\noil / moonbeam elixir\n\nLOW & SLOW | 16\nlight rum / mint / lime'), ['Harbor Light: Toki whisky, Grapefruit oil, Moonbeam elixir', 'Low & Slow: Light rum, Mint, Lime']);
  A.deepEqual(read('Alaskan Black Cod 42\nmiso, ginger, greens\nTiramisu 12\nespresso, cream, cocoa'), []);
  A.deepEqual([...O.readMenu('Melon Patch\nMocktail\n$8\nwatermelon, basil, mint\nHouse Mojito\n$12\nrum, mint, soda')].map(d => d.zero), [true, false]);
});
test('ticked bottles limit what is offered', () => {
  const { K } = S, need = n => get(n).d.lines.map(l => K.need(l)).filter(Boolean), pour = (n, have) => K.pours(get(n).d, new Set(have)), gimlet = need('Gimlet');
  A.ok(pour('Gimlet', gimlet)); for (const x of gimlet) A.ok(!pour('Gimlet', gimlet.filter(y => y !== x)), `a Gimlet without ${x}`); for (const n of ['Negroni', 'Margarita', 'Moscow Mule']) A.ok(!pour(n, gimlet), n);
});

test('invented drinks do not feel like the same drink twice', () => {
  const lib = K.learn(iphone), made = []; for (let i = 0; i < 30; i++) made.push(...P.invent(iphone, P.EMPTY(), { lib, seed: 11 + i, n: 1, skip: made.map(c => c.key), names: made.map(c => c.d.name), past: made }));
  const kinds = new Set(made.map(c => c.made.build)), most = f => { const n = {}; made.forEach(c => { n[f(c)] = (n[f(c)] || 0) + 1; }); return Math.max(...Object.values(n)); };
  A.equal(made.length, 30); A.ok(kinds.size >= 9, `${kinds.size} kinds of drink in 30`); A.ok(most(c => c.made.build) <= 6, 'one kind comes up too often'); A.ok(made.every((c, i) => !i || c.made.build !== made[i - 1].made.build), 'the same kind twice in a row');
});
test('every bottle on the home screen has a real choice behind it', () => {
  const pool = (id, from) => iphone.filter(c => O.poursAny(c, [id]) && O.canFrom(c, from, 'good')).length;
  for (const id of ['vodka', 'gin', 'rum', 'tequila', 'mezcal', 'bourbon', 'scotch', 'amaro']) { A.ok(pool(id, 'new') >= 25, `${id}: ${pool(id, 'new')} new`); A.ok(pool(id, 'win') >= 4, `${id}: ${pool(id, 'win')} winners`); }
  for (const o of made3()) A.ok(!(o.x.isSour && o.d.lines.some(l => /coffee|espresso/i.test(l.name))), show(o));
});
function made3() { const lib = K.learn(iphone); return Array.from({ length: 25 }, (_, i) => P.invent(iphone, P.EMPTY(), { lib, seed: 400 + i, n: 1 })[0]).filter(Boolean); } // coffee and citrus fight, so nobody gets them together unless they ask
