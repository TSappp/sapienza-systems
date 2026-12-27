// node --test tests/bartender-trainer.test.mjs
import test from 'node:test'; import A from 'node:assert/strict'; import { load, floors } from './load.mjs';
const w = load('bartender-trainer', ['engine', 'menus', 'books', 'seasons', 'fsrs', 'cards']), E = w.BT, floor = floors.trainer;
const drinks = [w.MENUS, w.BOOKS].flatMap(s => Object.values(s).flatMap(m => E.parseMenu(m.text).drinks)), get = n => drinks.find(d => d.name === n), copy = o => JSON.parse(JSON.stringify(o));
const right = d => copy({ glass: d.glass, ice: d.ice, method: d.method, garnish: E.list(d.garnish), pours: E.inOrder(d).map((l, i) => ({ ...l, late: !!E.mixes(d.method) && E.stage(l, d) === 'last', first: !i })), mixed: d.lines.length, did: E.mixes(d.method) });
const wrong = (d, f) => { const b = right(d); f(b); return E.grade(d, b).perfect; };

test('every recipe reads, and made right it scores full', () => { A.ok(drinks.length >= floor.drinks, `${drinks.length}`); for (const d of drinks) A.ok(E.grade(d, right(d)).perfect, d.name); });
test('every single mistake costs', () => {
  for (const d of drinks) {
    A.ok(!wrong(d, b => b.pours.pop()), `${d.name}: a missing pour`); A.ok(!wrong(d, b => b.pours.push({ name: 'Blue Paint', unit: 'oz', amount: 1, shelf: 'liqueurs' })), `${d.name}: an extra bottle`);
    if (d.glass) A.ok(!wrong(d, b => { b.glass = d.glass === 'Mug' ? 'Coupe' : 'Mug'; }), `${d.name}: the wrong glass`); if (d.ice) A.ok(!wrong(d, b => { b.ice = d.ice === 'Spear' ? 'Crushed' : 'Spear'; }), `${d.name}: the wrong ice`); if (d.garnish) A.ok(!wrong(d, b => { b.garnish = []; }), `${d.name}: no garnish`);
    d.lines.forEach(l => { if (l.amount != null) A.ok(!wrong(d, b => { const p = b.pours.find(p => p.name === l.name && p.unit === l.unit); p.amount = (l.max || l.amount) + (l.unit === 'oz' ? .25 : 3); }), `${d.name}: too much ${l.name}`); });
  }
});
test('4 oz of an ingredient without an amount is never right', () => { let n = 0; for (const d of drinks) for (const l of d.lines) if (l.unit === 'add') { n++; A.ok(!wrong(d, b => { Object.assign(b.pours.find(p => p.name === l.name), { unit: 'oz', amount: 4 }); }), `${d.name}: 4 oz ${l.name}`); } A.ok(n >= 50); });
test('one egg white by the ounce is right', () => { const d = drinks.find(d => d.lines.some(l => l.name === 'Egg White' && l.unit === 'add')); for (const [oz, ok] of [[.5, true], [.75, true], [1, true], [1.25, false]]) A.equal(wrong(d, b => { Object.assign(b.pours.find(p => p.name === 'Egg White'), { unit: 'oz', amount: oz }); }), ok, `${oz} oz`); });
test('zero proof holds no alcohol, except dashes of Angostura', () => {
  const zero = drinks.filter(E.noAlcohol), ALCOHOL = /vodka|\bgin\b|\brum\b|whisk|bourbon|tequila|mezcal|cognac|brandy|liqueur|vermouth|\bwine\b|champagne|prosecco|campari|aperol|bitters|lager|stout/i; A.ok(zero.length >= floor.zeroProof, `${zero.length}`);
  for (const d of zero) for (const l of d.lines) A.ok(l.name === 'Angostura Bitters' && l.unit === 'dash' && l.amount <= 6 || !ALCOHOL.test(l.name) || /ginger beer|\bNA\b/i.test(l.name), `${d.name}: ${l.name}`);
  for (const n of ['Rock Shandy', 'Lemon, Lime and Bitters']) { A.ok(E.noAlcohol(get(n)), n); A.match(get(n).remember, /trace of alcohol/); }
  const make = s => E.parseMenu(`# Test (zero proof)\nGlass: Collins\nIce: Cubes\nMethod: Build in the glass\n${s}\ntop Soda Water`).drinks[0]; A.ok(E.noAlcohol(make('3 dash Angostura Bitters'))); for (const s of ['1.5 oz Angostura Bitters', '7 dash Angostura Bitters', '2 dash Orange Bitters', '1 oz Gin', '3 dash Angostura Bitters\n1 oz Dry Vermouth']) A.ok(!E.noAlcohol(make(s)), s);
});
test('every drink says how it is served', () => { for (const d of drinks) A.ok(d.glass && d.ice && d.method, d.name); });
