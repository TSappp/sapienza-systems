// What someone likes, read from the drinks they had and how they rated them. Nothing here is guessed: with too little to go on it says so.
(function (root) {
const F = root.FLAVOR || require('./flavor.js'), K = root.MAKE || require('./make.js'), AX = ['sweet', 'sour', 'bitter', 'strong', 'rich'];
const HI = { sweet: 'sweet', sour: 'tart', bitter: 'bitter', strong: 'strong', rich: 'rich' }, LO = { sweet: 'dry', strong: 'light' };
// A word is only used when the drinks really taste that way, not just a touch more than most.
const FLOOR = { sweet: 5, sour: 5, bitter: 3.5, strong: 6, rich: 3.5 };
const NEED = 2, name = s => (K.SP[s] ? K.SP[s].name : s).toLowerCase(), list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const mean = (xs, f) => xs.reduce((s, x) => s + x.w * f(x.c), 0) / xs.reduce((s, x) => s + x.w, 0), share = (xs, f) => mean(xs, c => f(c) ? 1 : 0);
// drinks: [{ c: a drink from the catalogue, v: 1 loved, 0 fine, -1 not for me }]. pool: every drink, to know what is ordinary.
function profile(drinks, pool) {
  const up = drinks.filter(d => d.v > 0).map(d => ({ c: d.c, w: 1 })), down = drinks.filter(d => d.v < 0).map(d => ({ c: d.c, w: 1 })); if (up.length < NEED) return { ready: false, more: NEED - up.length };
  const like = [...up, ...drinks.filter(d => !d.v).map(d => ({ c: d.c, w: .25 }))], all = pool.map(c => ({ c, w: 1 })), x = Object.fromEntries(AX.map(k => [k, mean(like, c => c.x[k])]));
  const off = AX.map(k => { const m = mean(all, c => c.x[k]), sd = Math.sqrt(mean(all, c => (c.x[k] - m) ** 2)) || 1; return [k, (x[k] - m) / sd]; }).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const words = off.map(([k, z]) => z > .4 && x[k] >= FLOOR[k] ? HI[k] : z < -.4 && x[k] <= 4 ? LO[k] : '').filter(Boolean).slice(0, 3); if (share(up, c => c.x.bubbly) >= .5) words.unshift('bubbly'); if (share(up, c => c.x.creamy) >= .5) words.unshift('creamy');
  const pick = (get, xs, n) => { const seen = new Map(); for (const { c } of xs) for (const id of new Set(get(c))) seen.set(id, (seen.get(id) || 0) + 1); return [...seen].filter(([, m]) => m >= 2 && m / xs.length >= .3).map(([id, m]) => [id, m / xs.length / Math.max(.03, share(all, c => get(c).includes(id)))]).filter(r => r[1] >= 1.2).sort((a, b) => b[1] - a[1]).slice(0, n).map(r => r[0]); };
  const notes = pick(c => c.x.notes, up, 3), spirits = pick(c => c.spirits.filter(s => !['other', 'zero'].includes(s)), up, 2);
  const pass = AX.filter(k => k !== 'strong' && down.length > 1 && !words.includes(HI[k]) && share(down, c => c.x[k] >= 5) >= .5 && share(up, c => c.x[k] >= 5) < .2).map(k => 'anything ' + HI[k]);
  const bad = [...new Set(down.flatMap(d => d.c.x.notes))].filter(n => down.filter(d => d.c.x.notes.includes(n)).length >= 2 && !up.some(d => d.c.x.notes.includes(n))).map(n => F.SAY[n]); pass.push(...bad);
  return { ready: true, x, words: words.slice(0, 3), notes: notes.map(n => F.SAY[n]), spirits: spirits.map(name), pass: pass.slice(0, 3), from: drinks.length };
}
const say = p => p.words.length ? `You like it ${list(p.words)}.` : 'You like a bit of everything.';
const more = p => [p.notes.length || p.spirits.length ? `You keep coming back to ${list([...p.notes, ...p.spirits])}.` : '', p.pass.length ? `You pass on ${list(p.pass)}.` : ''].filter(Boolean).join(' ');
const api = { profile, say, more, NEED }; if (typeof module !== 'undefined') module.exports = api; else root.TASTE = api;
})(typeof window !== 'undefined' ? window : globalThis);
