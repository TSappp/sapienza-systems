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
    const first = list.filter(q => q.n <= list[0].n + .9 && q.miss <= list[0].miss + .05), miss = first.map(q => P.misses(q.c, a));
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
test('smoky means mezcal or Scotch, or smoked tea with no alcohol', () => {
  const smoky = c => c.d.lines.some(l => /mezcal|scotch|laphroaig|bowmore|islay|peat|lapsang/i.test(l.name));
  for (const place of PLACES) for (const styles of [...P.STYLES.map(s => [s[0]]), []]) for (const palate of [...P.PALATE.map(p => p[0]), '']) for (const o of [...P.Q.side().opts, { id: 'any', put: [] }]) {
    if (place !== 'craft' && o.id === 'zero' || place === 'any' && o.id === 'light') continue; // no smoked tea there, and no mezcal or smoky Scotch to put in a light drink
    const c = O.rank(site, ask({ styles, palate, groups: ['smoke'], spirits: o.put }), { place })[0].c; A.ok(smoky(c), `${place} ${styles} ${palate} ${o.id}: ${show(c)}`);
  }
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
