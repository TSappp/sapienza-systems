// Saving. Everything works from this device's storage first. When the person is signed in,
// the same data is also kept in their own private space, so it follows them to other devices.
(function () {
const DEMO = !!window.DEMO, KEY = DEMO ? 'bartender-trainer-public' : 'bartender-trainer-2', E = window.BT, C = window.CARDS;
const base = () => ({ v: 2, dev: Math.random().toString(36).slice(2, 8), menus: {}, current: '', mine: {}, prefAt: 0, set: { fresh: 12, max: 200, keep: .9, kinds: ['spec', 'serve', 'name', 'change'], sound: true, per: 2, pace: 0, picks: ['all'], by: [], help: true, glass: {}, fit: true, melt: { by: 'drink', shake: null, stir: null, drink: {} } }, mem: {}, miss: {}, memAt: {}, days: {}, best: {}, live: null, open: {} });
let S = base(), timer, listeners = [], canSave = true, dirty = new Set();
try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.v === 2) S = { ...S, ...v, set: { ...S.set, ...v.set } }; else {
  const old = !DEMO && JSON.parse(localStorage.getItem('bartender-trainer-1')); // menus added in the first version come along
  for (const [id, m] of Object.entries((old && old.custom) || {})) if (m && m.text && !['spring', 'classics'].includes(id)) S.menus['m-' + String(id).replace(/[^a-z0-9]+/gi, '').slice(0, 30)] = { name: String(m.name || 'My menu').slice(0, 60), year: 2026.7, text: String(m.text), at: Date.now() };
} } catch {}
// Older versions kept stirred, shaken and tall among the places drinks come from. The public page started everyone on stirred, which nobody chose.
const settle = () => { const st = ['stirred', 'shaken', 'tall'], p = S.set.picks || [], l = p.filter(k => st.includes(k)); if (DEMO && p.length === 1 && l[0] === 'stirred') S.set = { ...S.set, picks: ['all'], by: [] }; else if (l.length) S.set = { ...S.set, picks: ['classic'], by: [...new Set([...(S.set.by || []), ...l])] }; }; settle();
// A few drinks have a new name. Their flashcards and scores move with them. Old names are kept as numbers only.
const MOVED = { '1tdebfg': 'peach-mint-smash', '1ev4h5k': 'equal-parts-boulevardier', '3kkoz9': 'equal-parts-boulevardier', '1j3tzmz': 'chartreuse-manhattan', 'sgxzcm': 'strawberry-bergamot-spritz', '1i9tr0q': 'rye-amaro-sour', '1bw5jlm': 'rye-amaro-sour', '1a4wy1s': 'pomegranate-cucumber-southside', 'glxvbx': 'rosemary-greyhound' }, hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h.toString(36); };
function moveNames() {
  for (const id of Object.keys(S.mem)) { const [k, kind] = id.split('|'), to = MOVED[hash(k)]; if (!to || !S.mem[id]) continue; const a = S.mem[id], b = S.mem[to + '|' + kind]; if (!b || (a.at || 0) > (b.at || 0)) { S.mem[to + '|' + kind] = a; dirty.add('mem-' + to); } delete S.mem[id]; }
  for (const o of [S.miss, S.memAt, S.mine, S.set.melt && S.set.melt.drink]) for (const k of Object.keys(o || {})) { const to = MOVED[hash(k)]; if (to) { if (o[to] === undefined) o[to] = o[k]; delete o[k]; } }
}
const local = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); canSave = true; } catch { canSave = false; } };
const save = () => { clearTimeout(timer); timer = setTimeout(local, 250); };
addEventListener('pagehide', local);

const acct = { state: 'checking', name: '', note: '' }, tell = shut => listeners.forEach(f => f(acct, shut));
let db = null, home = '', busy = false, wait = null, ready = false; moveNames();
const packDoc = id => {
  const t = id.slice(id.indexOf('-') + 1);
  if (id === 'prefs') return { current: S.current, mine: S.mine, set: S.set, best: S.best, at: S.prefAt };
  if (id.startsWith('menu-')) return S.menus[t] ? { ...S.menus[t] } : null;
  if (id.startsWith('mem-')) { const cards = {}; for (const k of Object.keys(C.KINDS)) if (S.mem[t + '|' + k]) cards[k] = S.mem[t + '|' + k]; return { cards, miss: S.miss[t] || {}, at: S.memAt[t] || 0 }; }
  if (id.startsWith('day-')) return S.days[t] ? { ...S.days[t] } : null;
  return null;
};
const clean = o => JSON.parse(JSON.stringify(o));
async function flush() {
  if (!db || !ready || busy || !dirty.size) return; busy = true;
  while (dirty.size) { const id = dirty.values().next().value; dirty.delete(id); const v = packDoc(id); if (!v) continue;
    try { await db.doc(home + '/' + id).set(clean(v)); acct.state = 'saved'; }
    catch { dirty.add(id); acct.state = 'behind'; tell(); busy = false; clearTimeout(wait); wait = setTimeout(flush, 30000); return; } }
  busy = false; tell();
}
const touch = id => { save(); dirty.add(id); clearTimeout(wait); wait = setTimeout(flush, 1500); };

function merge(id, v) { // newest wins, one drink at a time
  const t = id.slice(id.indexOf('-') + 1); v = clean(v);
  if (id === 'prefs') { if ((v.at || 0) > S.prefAt) { S.current = v.current || ''; S.mine = v.mine || {}; S.set = { ...S.set, ...v.set }; S.best = v.best || {}; S.prefAt = v.at; } else if (S.prefAt > (v.at || 0)) dirty.add(id); }
  else if (id.startsWith('menu-')) { const m = S.menus[t]; if (!m || (v.at || 0) > m.at) S.menus[t] = v; else if (m.at > (v.at || 0)) dirty.add(id); }
  else if (id.startsWith('mem-')) { const a = S.memAt[t] || 0; let mine = false; for (const k in v.cards || {}) { const c = S.mem[t + '|' + k]; if (!c || (v.cards[k].at || 0) > (c.at || 0)) S.mem[t + '|' + k] = v.cards[k]; else if ((c.at || 0) > (v.cards[k].at || 0)) mine = true; } if ((v.at || 0) > a) { S.miss[t] = v.miss || {}; S.memAt[t] = v.at; } else if (a > (v.at || 0)) mine = true; if (mine) dirty.add(id); }
  else if (id.startsWith('day-')) { const m = S.days[t]; if (!m || (v.at || 0) > (m.at || 0)) S.days[t] = v; else if ((m.at || 0) > (v.at || 0)) dirty.add(id); }
}
const mineIds = () => [...(S.prefAt ? ['prefs'] : []), ...Object.keys(S.menus).map(k => 'menu-' + k), ...new Set(Object.keys(S.mem).map(k => 'mem-' + k.split('|')[0])), ...Object.keys(S.days).filter(k => k.endsWith(S.dev)).map(k => 'day-' + k)];
async function pull() {
  const snap = await Promise.race([db.collection(home).get(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 10000))]);
  const seen = new Set(); snap.docs.forEach(d => { seen.add(d.id); merge(d.id, d.data()); });
  settle(); moveNames(); if (snap.metadata && snap.metadata.fromCache) return false;
  for (const id of mineIds()) if (!seen.has(id)) dirty.add(id);
  ready = true; local(); return true;
}
async function connect() {
  if (DEMO || !window.claude || !window.claude.use) { acct.state = 'device'; tell(); return recheck(); }
  try {
    const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = u && await u.id();
    if (!d || !id) { acct.state = 'device'; return tell(); }
    db = d; home = 'data/users/' + id; acct.state = 'loading'; tell();
    if (await pull()) { acct.state = 'saved'; listeners.forEach(f => f(acct, true)); flush(); } else { acct.state = 'behind'; tell(); setTimeout(connect, 30000); }
  } catch { acct.state = db ? 'behind' : 'device'; tell(); if (db) setTimeout(() => { if (!ready) connect(); }, 30000); }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { local(); flush(); } });

const today = () => { const k = C.dayOf(Date.now()) + '-' + S.dev; return S.days[k] || (S.days[k] = { rev: 0, fresh: 0, ok: 0, right: 0, total: 0, drinks: 0, perfect: 0, at: 0 }); };
const count = add => { const t = today(); for (const k in add) t[k] = (t[k] || 0) + add[k]; t.at = Date.now(); touch('day-' + C.dayOf(Date.now()) + '-' + S.dev); };
const day = key => { const o = { rev: 0, fresh: 0, ok: 0, right: 0, total: 0, drinks: 0, perfect: 0 }; for (const k in S.days) if (k.startsWith(key + '-')) for (const f in o) o[f] += S.days[k][f] || 0; return o; };

const memo = {};
const parsed = (id, m) => { const k = m.text; if (!memo[id] || memo[id].k !== k) memo[id] = { k, r: E.parseMenu(m.text) }; return memo[id].r.drinks; };
// Your glasses: once a size is in and the switch is on, every recipe in the app is the resized one. The recipe as written stays on it as raw.
const TALL = { Collins: 'Highball' }, sizeOf = g => +S.set.glass[g] || +S.set.glass[TALL[g]] || 0, sizing = () => JSON.stringify([S.set.fit, S.set.glass, S.set.melt]), fits = {};
const fitted = (id, ds) => { if (!S.set.fit || !Object.values(S.set.glass).some(Number)) return ds; const k = sizing(), f = fits[id]; if (f && f.k === k && f.ds === ds) return f.out; const out = ds.map(d => { const x = E.fit(d, sizeOf(d.glass), S.set.melt); return x.no ? d : x; }); fits[id] = { k, ds, out }; return out; };
// Locked lists on the public version. The recipes are not in this page: the server sends them once a password is right, and they stay on this device.
const LOCKED = window.LOCKED || [], API = '/api/trainer', keys = () => LOCKED.filter(l => S.open[l.id]);
const shipped = () => Object.assign({}, window.MENUS, window.BOOKS, ...keys().map(l => S.open[l.id].lists));
const dress = () => { if (LOCKED.length && window.ART) ART.hid = Object.assign({}, ...keys().map(l => S.open[l.id].art)); }; dress();
const ask = body => fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' });
const take = open => { for (const o of open) S.open[o.id] = { token: o.token, lists: o.lists, art: o.art }; cat = null; dress(); local(); };
async function unlock(password) {
  let r, v = {}; try { r = await ask({ password }); v = await r.json(); } catch { return { msg: 'That needs a connection. Check yours and try again.' }; }
  if (r.ok && v.open && v.open.length) { take(v.open); return { ok: v.open.map(o => o.id) }; }
  return { msg: r.status === 401 ? 'That password did not open anything. Check the spelling and try again.' : r.status === 429 ? 'Too many tries. Wait ten minutes and try again.' : 'The locked recipes are not switched on yet.' };
}
// When a password is changed, devices that used the old one lose those lists the next time they are online.
async function recheck() {
  if (!keys().length) return; try { const r = await ask({ tokens: Object.fromEntries(keys().map(l => [l.id, S.open[l.id].token])) }); if (!r.ok) return; const v = await r.json(), shut = v.shut || []; for (const id of shut) delete S.open[id]; take(v.open || []); if (shut.length) tell(true); } catch {}
}
// A shipped recipe set you edited keeps its place and its name. Sets had other ids before, so edits saved under those are found too.
const mineOf = (id, b) => { const a = S.menus[id], w = b.was && S.menus[b.was]; return a && w ? ((w.at || 0) > (a.at || 0) ? w : a) : a || w; };
// An edit made before a drink was renamed or given its seasons takes both from the shipped recipe, and keeps your amounts.
const carried = new Map(), carry = (id, text) => {
  const k = id + text.length + (S.menus[id] || {}).at, base = shipped()[id]; if (!carried.has(k)) { const to = new Map(E.parseMenu(base.text).drinks.map(d => [d.id, d])); carried.set(k, E.parseMenu(text).drinks.map(d => { const b = to.get(MOVED[hash(d.id)] || d.id); return E.toText(b ? { ...d, name: b.name, season: d.season || b.season } : d); }).join('\n\n')); }
  return carried.get(k);
};
const menus = () => {
  const base = shipped(), used = new Set(Object.values(base).map(b => b.was)), all = {};
  for (const [id, b] of Object.entries(base)) { const e = mineOf(id, b), old = e && e === S.menus[b.was] && e.text !== b.text; all[id] = e ? { ...b, text: old ? carry(id, e.text) : e.text, gone: e.gone, own: e.text !== b.text } : b; }
  for (const [id, m] of Object.entries(S.menus)) if (!base[id] && !used.has(id) && !/^(fall|winter|spring|summer|feb|menu|early|brunch|h)\d*[a-d]?s?$/.test(id)) all[id] = { ...m, own: true };
  return Object.keys(all).filter(id => !all[id].gone).map(id => { const m = all[id]; return { id, name: m.name, year: m.year || 0, classic: !!m.classic, printed: !!m.printed, book: !!m.book, house: !!m.house, newest: !!m.newest, own: !!m.own, shipped: !!base[id], text: m.text, drinks: fitted(id, parsed(id, m)) }; }).sort((a, b) => (a.book - b.book) || (a.classic - b.classic) || b.year - a.year);
};
// The list you added and made current, if there is one.
const current = () => menus().find(x => x.id === S.current && !x.shipped) || null;
let cat = null, sig = '';
const catalogue = () => { const s = JSON.stringify([sizing(), keys().map(l => S.open[l.id].token), S.current, S.mine, Object.keys(S.menus).map(k => [k, S.menus[k].at])]); if (!cat || s !== sig) { sig = s; cat = C.catalogue(menus(), (current() || {}).id, S.mine); } return cat; };
window.STORE = { get S() { return S; }, save, touch, acct, connect, onAccount: f => listeners.push(f), get canSave() { return canSave; }, count, day, menus, shipped, LOCKED, unlock, recheck, isOpen: id => !!S.open[id], current, catalogue, local, sizeOf,
  pref(o) { Object.assign(S, o); S.prefAt = Date.now(); touch('prefs'); }, setting(o) { Object.assign(S.set, o); S.prefAt = Date.now(); touch('prefs'); },
  card(id, m) { S.mem[id] = m; touch('mem-' + id.split('|')[0]); }, unCard(id) { delete S.mem[id]; touch('mem-' + id.split('|')[0]); },
  missed(key, facts) { const m = S.miss[key] || (S.miss[key] = {}); for (const [f, ok] of facts) { const a = m[f] || (m[f] = [0, 0]); a[1]++; if (!ok) a[0]++; } S.memAt[key] = Date.now(); touch('mem-' + key); },
  undo(id) { for (const k of [id, (shipped()[id] || {}).was]) if (k && S.menus[k]) { S.menus[k] = { ...shipped()[id], at: Date.now() }; touch('menu-' + k); } },
  menu(id, m) { S.menus[id] = { ...m, at: Date.now() }; touch('menu-' + id); }, _merge: merge };
})();
