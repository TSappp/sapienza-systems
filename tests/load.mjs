// Loads the two apps the way a browser does: the public files, in the order the page asks for them.
import fs from 'node:fs'; import vm from 'node:vm';
const PUBLIC = new URL('../public/', import.meta.url);
export const floors = JSON.parse(fs.readFileSync(new URL('./floors.json', import.meta.url), 'utf8'));
export const read = f => fs.readFileSync(new URL(f, PUBLIC), 'utf8');
export function load(app, files) { const w = {}; w.window = w; vm.createContext(w); for (const f of files) vm.runInContext(read(`${app}/${f}.js`), w, { filename: `${app}/${f}.js` }); return w; }

// Surprise Me. iPhone: what the iPhone app carries. site: that and the drinks shown by name only.
export function surprise() {
  const w = load('surprise-me', ['engine', 'menus', 'fix', 'parts', 'flavor', 'bars', 'modern', 'world', 'winners', 'make', 'pick', 'order', 'trade', 'taste']), { BT: E, WORLD: W, WINNERS: X, PICK: P, MENUS: M, OWN } = w;
  const menus = [...Object.keys(M).map(id => ({ id, ...M[id], drinks: E.parseMenu(M[id].text).drinks })), { id: 'world', name: 'Published', year: 0, classic: true, drinks: W.drinks(E) }, { id: 'winners', name: 'Winners', year: 0, classic: true, drinks: X.drinks() }];
  const known = new Set(X.drinks().map(d => E.strip(d.name))), iphone = P.catalogue(menus), site = [...iphone, ...OWN.filter(o => !W.from[o.d.name] && !known.has(o.k))];
  return { E, P, F: w.FLAVOR, K: w.MAKE, O: w.ORDER, T: w.TRADE, OWN, iphone, site, get: n => site.find(c => c.k === E.strip(n)), ask: o => ({ ...P.EMPTY(), ...o }) };
}
