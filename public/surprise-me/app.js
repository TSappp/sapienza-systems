// The screens. Behind the bar: pick, pick, a list on a scale. For guests: a few taps, one drink.
(function () {
const E = window.BT, F = window.FLAVOR, K = window.MAKE, P = window.PICK, D = window.DRAW, W = window.WORLD, WIN = window.WINNERS, O = window.ORDER, T = window.TASTE, TRADE = window.TRADE, PARTS = window.PARTS, esc = D.esc, $ = s => document.querySelector(s), LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
window.CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
// The iPhone's own text size, carried into the page. Past a point the screens lay themselves out for large text.
const bigText = () => { const h = document.documentElement; try { if (CSS.supports('font', '-apple-system-body') && CSS.supports('-webkit-touch-callout', 'none')) { const p = document.createElement('i'); p.style.font = '-apple-system-body'; h.append(p); const k = Math.max(.95, Math.min(2, parseFloat(getComputedStyle(p).fontSize) / 17)); p.remove(); h.style.fontSize = Math.abs(k - 1) < .02 ? '' : 16 * k + 'px'; } } catch { /* the usual size */ } h.classList.toggle('big', parseFloat(getComputedStyle(h).fontSize) > 20.5); };
bigText(); document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && bigText());
const MENUS = Object.keys(window.MENUS).map(id => ({ id, ...window.MENUS[id], drinks: E.parseMenu(window.MENUS[id].text).drinks })).sort((a, b) => !!a.classic - !!b.classic || b.year - a.year).concat({ id: 'world', name: 'Published classics and winners', year: 0, classic: true, drinks: W.drinks(E) }, { id: 'winners', name: 'Competition winners, and new drinks inspired by them', year: 0, classic: true, drinks: WIN.drinks() });
const OWN = window.OWN; // only in the public version: the bar's drinks, already scored, with no amounts
const KEY = 'surprise-me', kept = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const TRAINER = '/bartender-trainer';
const NATIVE = window.NATIVE || null; // the iPhone app: camera, buzz, share sheet and the unlock
const pref = { dry: false, adult: false, asked: false, place: 'any', log: [], wait: null, menu: null, scans: 0, list: '', deep: false, amounts: true, have: [], extra: [], only: false, barv: 0, saved: [], fav: [], multi: false, open: '', at: 0 };
const take = v => { for (const k in pref) if (v[k] !== undefined && typeof v[k] === typeof pref[k]) pref[k] = v[k]; if (!MENUS.some(m => m.id === pref.list)) pref.list = ''; };
take(kept);
if (NATIVE && NATIVE.kept) try { const c = JSON.parse(NATIVE.kept); if ((c.at || 0) > pref.at) take(c); } catch { /* nothing in iCloud yet */ } // a new phone starts with the old phone's drinks
const local = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch { /* private window: nothing to remember */ } };

const keep = () => { pref.at = Date.now(); local(); clearTimeout(keep.t); keep.t = setTimeout(push, 1200); };
// Signed in, the bar and the kept drinks also live in the person's own private space, so they follow them to other devices. Newest wins.
let doc = null; const clean = o => JSON.parse(JSON.stringify(o));
async function push() { if (NATIVE) NATIVE.save(JSON.stringify(pref)); if (doc) try { await doc.set(clean(pref)); } catch { /* still on this device; the next change tries again */ } }
async function connect() {
  if (OWN || !window.claude || !window.claude.use) return;
  try {
    const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = u && await u.id(); if (!d || !id) return;
    const ref = d.doc('data/users/' + id + '/bar'), snap = await Promise.race([ref.get(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 10000))]); if (snap.metadata && snap.metadata.fromCache) return;
    const v = snap.exists ? clean(snap.data()) : null; doc = ref; if (v && (v.at || 0) > pref.at) { take(v); local(); load(); if (S.at === 'home' || S.at === 'stock') show(false); } else if (pref.at) push();
  } catch { /* this device only */ }
}
const WINS = new Set(WIN.drinks().map(d => E.strip(d.name)));
const POOL = [...P.catalogue(MENUS), ...(OWN ? OWN.filter(o => !W.from[o.d.name] && !WINS.has(o.k)) : [])], LIB = K.learn(POOL), SHELF = K.shelves(POOL);
let cs, S, have, stock, aisles; // every drink in play; the screen's state; the bottles on the bar; the aisles with something ticked
// Ticking a bottle is the person saying what they have, so from then on drinks are limited to it. They can switch that off; it is never switched back on behind their back.
const mineOnly = on => { if (on) { pref.only = true; pref.place = 'home'; } else { pref.only = false; if (pref.place === 'home') pref.place = 'any'; } };
const canPour = c => K.pours(c.d, have, aisles);
const load = () => {
  const all = [...SHELF, ...pref.extra.map(n => K.item(n)).filter(i => !SHELF.some(x => x.id === i.id))]; have = new Set([...pref.have, ...pref.extra.map(n => K.item(n).id)]);
  if (!pref.barv) { pref.barv = 1; if (have.size && have.size < SHELF.length) mineOnly(true); } // bottles ticked before this rule
  aisles = new Set(all.filter(i => have.has(i.id)).map(i => i.shelf)); const own = pref.only && have.size;
  stock = all.filter(i => !own || K.shelfHas(i, have, aisles));
  cs = [...(pref.list ? P.catalogue(MENUS, pref.list) : POOL), ...pref.saved.map(revive)].filter(c => !own || !c.d.win && canPour(c));
};
const revive = s => ({ d: s.d, x: F.score(s.d), spirits: s.spirits, measured: true, k: s.k, list: 'Drinks you kept', lists: ['Drinks you kept'], year: 9999, key: s.key, made: s.made, saved: true });
const fresh = () => ({ at: 'home', step: 0, a: P.EMPTY(), first: '', axis: '', seen: [], drink: '', made: [], seed: 1 + Math.floor(Math.random() * 1e6), back: [], paper: true, find: '', q: '', kept: false, near: '', no: [], asked: [], most: 40, wide: [], card: '', ring: [], many: 1, deal: 0, edit: false, y: 0, src: '', like: '', spare: [], eased: false, dry: false, wet: false, alone: false });
load(); S = fresh();
// ---- the person at the bar ----
// Their drinks come from published classics a bar will know, or from the menu in front of them. Never from a house list, unless one was picked in Settings.
const byKey = k => POOL.find(c => c.k === k), known = n => { const k = E.strip(n); return POOL.find(c => c.k === k && c.measured && !c.year) || null; };
let CARD = []; const readCard = () => { CARD = pref.menu ? pref.menu.drinks.map(m => O.fromMenu(m, byKey)).filter(Boolean) : []; };
const menuOn = () => S.src === 'menu' && CARD.length > 0, homeOn = () => pref.place === 'home' && have.size > 0;
const had = k => { const e = pref.log.find(x => x.k === k); return e && e.items ? O.fromMenu({ name: e.name, items: e.items }, byKey) : null; }; // a drink from a menu that is gone
const guests = () => menuOn() ? CARD : pref.list ? cs.filter(c => OWN || c.measured).map(c => ({ ...c, menu: true, known: true })) : homeOn() ? POOL.filter(c => c.measured && !c.year && canPour(c)) : POOL.filter(c => O.canGet(c, pref.place === 'home' ? 'good' : pref.place));
// "Always alcohol-free" in Settings. Every guest screen passes through here, so no answer, favorite or link can get around it. Only the person's own switch turns it off.
const held = a => pref.dry ? { ...a, spirits: ['zero'], strength: '', base: '' } : a, mayShow = c => P.allowed(c, held(S.a));
const ranked = (a, skip) => O.rank(guests(), held(a), { place: homeOn() ? 'craft' : pref.place === 'home' ? 'good' : pref.place, log: pref.log, get: k => byKey(k) || get(k), skip });
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, can = () => OWN ? cs : cs.filter(c => c.measured || c.d.win), get = k => S.made.find(c => c.k === k) || k && k.startsWith('menu:') && (CARD.find(c => c.k === k) || had(k)) || cs.find(c => c.k === k) || POOL.find(c => c.k === k);
readCard();
// New drinks for these answers, each different from the ones already shown.
const invent = (n, a = S.a) => { const r = P.invent(POOL, a, { stock, lib: LIB, seed: S.seed++, n, skip: [...S.made, ...pref.saved].map(c => c.key), names: [...S.made, ...pref.saved].map(c => c.d.name), mine: pref.only && !!have.size }); S.made.push(...r); return r; };

// The room is a glass: each answer raises the liquid, tinted by the drinks still in the running.
function liquid(level, list) {
  const el = $('#liq'); el.style.height = level + '%'; if (!list.length) return; let h, sat, l;
  if (list.length > 1) { const v = list.reduce((n, c) => n + c.x.sweet - c.x.sour, 0) / list.length, k = Math.max(0, Math.min(1, (v + 5) / 11)); h = 46 - 56 * k; sat = 74; l = 50; } // lemon for sour, cherry for sweet
  else {
    const d = list[0].d, m = D.mixOf(D.asBuilt(d).pours.filter(q => E.volOf(q) > 0)), [r, g, b] = (m ? m[0] : [200, 120, 60]).map(q => q / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), w = hi - lo || 1;
    h = 60 * (hi === r ? ((g - b) / w + 6) % 6 : hi === g ? (b - r) / w + 2 : (r - g) / w + 4); sat = w < .08 ? 30 : 68; l = Math.max(34, Math.min(56, (hi + lo) * 50));
  }
  el.style.setProperty('--liq', `hsl(${Math.round(h)} ${sat}% ${Math.round(l)}%)`);
}
const crop = (svg, d) => { const p = window.ART.g.g[D.FILE[D.asBuilt(d).glass] || 'collins'], top = Math.max(0, 10.25 - (p[p.length - 1][1] - 9.65) * Math.cos(Math.PI / 20) - 3.4); svg.setAttribute('viewBox', `0 ${top.toFixed(2)} 13.5 ${(20.5 - top).toFixed(2)}`); };
const picture = d => { const p = D.picture(d); crop(p.firstChild, d); return p; };
const seg = (name, opts, on) => `<div class="seg" role="group" aria-label="${name}">${opts.map(([v, n]) => `<button data-act="${name}" data-v="${v}" aria-pressed="${String(v) === String(on)}">${n}</button>`).join('')}</div>`;
const PHONE = matchMedia('(max-width: 760px)'), SOLO = NATIVE || navigator.standalone || matchMedia('(display-mode: standalone)').matches, IOS = /iPhone|iPod/.test(navigator.userAgent);
const bar = (right = '') => `<header class="top"><button class="txt back" data-act="back">Back</button><button class="txt logo" data-act="home">Surprise me</button><span class="right">${right}</span></header>`;
// The bar at the bottom of every screen. On a phone it is where the thumb is, so Back lives there too.
const foot = (inner, cls = '') => `<div class="foot ${cls}"><button class="go alt nav" data-act="back" aria-label="Back"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${inner}</div>`;
// A picture for every answer: the drink it stands for, the fruit or herb, or the bottle.
const MODEL = { shaken: 'Daiquiri', tall: 'Tom Collins', stirred: 'Old Fashioned', bitter: 'Negroni', creamy: 'Alexander' }, FRUIT = { citrus: 'grapefruit-wedge', berry: 'blackberry', orchard: 'dried-pear-chip', tropical: 'dried-pineapple', garden: 'mint-sprig', floral: 'dried-flower', spice: 'cinnamon-stick', smoke: 'smoke-dome', coffee: 'coffee-beans', nut: 'nutmeg', bitter: 'orange-twist',
  lemon: 'lemon-wheel', lemonlime: 'lime-wheel', orange: 'orange-slice', yuzu: 'dried-lemon', raspberry: 'strawberry-slices', cherry: 'cherry', pom: 'cranberries', pomegranate: 'cranberries', peach: 'dried-orange', apricot: 'dried-orange', stone: 'dried-orange', banana: 'dried-banana', passion: 'dried-blood-orange', mint: 'mint-sprig', basil: 'basil-leaf', herb: 'basil-leaf', cucumber: 'cucumber-slice', rosemary: 'rosemary-sprig', alpine: 'sage-leaf', tea: 'matcha-dust', hibiscus: 'dried-flower', ginger: 'candied-ginger', hot: 'jalapeno', pepper: 'jalapeno', cinnamon: 'cinnamon-stick', warm: 'cinnamon-stick', salt: 'lime-wedge', savory: 'lime-wedge',
  dry: 'lemon-twist', mid: 'orange-twist', sweet: 'cherry', any: 'tin' };
const BOTTLE = { vodka: 'Vodka', gin: 'Gin', lightrum: 'White Rum', tequila: 'Blanco Tequila', pisco: 'Pisco', bourbon: 'Bourbon', rye: 'Rye', irish: 'Irish Whiskey', japanese: 'Toki Whisky', scotch: 'Glenfiddich', rum: 'Dark Rum', reposado: 'Hornitos', cognac: 'Hennessy VS', apple: 'Calvados', mezcal: 'Mezcal', other: 'Sweet Vermouth', zero: 'Soda Water', light: 'Gin', dark: 'Bourbon', smoky: 'Mezcal' };
const LOOK = { light: 'Tom Collins', medium: 'Daiquiri', strong: 'Old Fashioned' };
function art(q, id) {
  if (id === 'any') return pics('tin'); if (q === 'style') return `<span class="art gl" data-m="${MODEL[id]}"></span>`; if (q === 'strength') return `<span class="art gl" data-m="${LOOK[id]}"></span>`;
  if (q === 'spirit' || q === 'side') return `<span class="art bo">${D.bottle({ name: BOTTLE[id], shelf: E.shelfOf(BOTTLE[id]) }, true).replace(/<i class="lab".*<\/i>/, '')}</span>`;
  if (q === 'avoid') return ''; const f = F.FINES[id], n = F.NOTES.find(x => x[0] === id); return pics(FRUIT[id] || FRUIT[f ? f.group : n ? n[2] : 'any']);
}
const pics = k => `<span class="art"><img src="a/p-${k}.webp" alt="" draggable="false"></span>`;
const tile = (i, name, sub, act, v, on, n, multi, best, q, shut) => { const pic = art(q, v); return `<button class="tile${pic ? '' : ' plain'}" data-act="${act}" data-v="${esc(v)}"${multi ? ` aria-pressed="${on}"` : ''}${shut ? ' disabled' : ''}><b aria-hidden="true">${LET[i]}</b>${pic}<span class="t">${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}${best ? '<em><span class="sr">, </span>Great match</em>' : ''}</span>${n == null ? '' : `<i>${n}</i>`}</button>`; };
const glasses = () => document.querySelectorAll('.gl').forEach(e => { const c = POOL.find(x => x.d.name === e.dataset.m); c && e.append(picture(c.d)); });

const ago = t => { const d = Math.round((Date.now() - t) / 864e5); return d < 1 ? 'today' : d < 2 ? 'yesterday' : d < 14 ? `${d} days ago` : new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
const loved = () => pref.log.filter(e => e.v > 0 && byKey(e.k) && (!pref.dry || byKey(e.k).x.none)).slice(0, 1)[0];
function home() {
  liquid(0, []); const love = loved(), hero = love ? byKey(love.k) : POOL.find(x => x.d.name === (pref.dry ? 'Shirley Temple' : 'Cosmopolitan')) || POOL[0], w = pref.wait && Date.now() - pref.wait.t < 1728e5 && Date.now() - pref.wait.t > 6e5 ? pref.wait : null;
  $('#view').innerHTML = `<div class="doors">
    <section class="door guest"><div class="hero" aria-hidden="true"></div>
      <div class="say"><h1>What should I drink?</h1><p>Four quick questions. You get a drink you’ll like and the words to order it.</p>
      ${w ? `<div class="how"><strong>How was the ${esc(w.name)}?</strong>${rate(w.k)}<button class="txt" data-act="log" data-v="-1|${esc(w.k)}">Add the bar and a note</button></div>` : ''}
      <div class="btns"><button class="go huge" data-act="ask">Surprise me</button><button class="go alt" data-act="menu">Pick from this bar’s menu</button>${love ? `<div class="usualone" role="group" aria-label="${esc(love.name)}"><span>${esc(love.name)}</span><button class="go alt" data-act="same" data-v="${esc(love.k)}">Same</button><button class="go alt" data-act="likeit" data-v="${esc(love.k)}">Similar</button></div>` : ''}<button class="go alt" data-act="${pref.log.length ? 'mine' : 'tick'}">${pref.log.length ? 'My drinks' : 'Tick a few things'}</button>${pref.log.length ? '' : '<button class="go alt" data-act="likes">Pick drinks I like</button>'}</div></div></section>
    <section class="door bar"><div class="shelf" aria-hidden="true">${['Vodka', 'Gin', 'Blanco Tequila', 'Rye', 'Dark Rum', 'Bourbon'].map(n => D.bottle({ name: n, shelf: E.shelfOf(n) }, true)).join('')}</div>
      <div class="say"><h2>Behind the bar</h2><p>Read a guest in four questions and get a list with every recipe.</p><div class="btns"><button class="go" data-act="bar">Read a guest</button><button class="go alt" data-act="find">Look up a drink</button><button class="go alt" data-act="stock">${have.size ? `My bar: ${plural(have.size, 'bottle')}` : 'Set up my bar'}</button></div></div></section>
  </div><footer class="set"><button class="txt" data-act="settings">Settings</button>${OWN && IOS && !SOLO && !NATIVE ? '<button class="txt" data-act="install">Put it on your Home Screen</button>' : '<button class="txt" data-act="about">How it works</button>'}${TRAINER ? `<a class="go alt" href="${TRAINER}"${OWN ? '' : ' target="_blank" rel="noopener"'}><span class="wide">Open Bartender </span>Trainer</a>` : ''}${OWN && !NATIVE ? '<a class="by" href="/">By Sapienza Systems</a>' : ''}</footer>`;
  $('.hero').append(picture(hero.d));
}
const rate = k => `<div class="rate" role="group" aria-label="How was it?">${[[1, 'Loved it'], [0, 'It was fine'], [-1, 'Not for me']].map(([v, n]) => { const e = pref.log.find(x => x.k === k); return `<button class="chip" data-act="rate" data-v="${v}|${esc(k)}" aria-pressed="${!!e && e.v === v}">${n}</button>`; }).join('')}</div>`;

function settings() {
  $('#about').innerHTML = `<h2 id="ab-h" tabindex="-1" autofocus>Settings</h2><label class="f">Drinks from <select id="list" data-ch="list"><option value="">${OWN ? 'Every drink' : 'Every list'}</option>${MENUS.map(m => `<option value="${m.id}"${m.id === pref.list ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
    <div class="f"><label class="chk"><input type="checkbox" id="dry" data-ch="dry"${pref.dry ? ' checked' : ''}> Always alcohol-free</label><small>Every pick for you has no alcohol until you turn this off. A few have dashes of bitters, and say so.</small></div>
    <div class="f">Questions ${seg('mode', [[0, 'Quick'], [1, 'In depth']], +pref.deep)}<small>In depth adds the exact flavor, what goes with it, strength, and what to leave out.</small></div>
    <label class="f">Open the app on <select id="open" data-ch="open">${[['', 'The home screen'], ['bar', 'Read a guest'], ['ask', 'The first question'], ['find', 'Look up a drink']].map(([v, n]) => `<option value="${v}"${v === pref.open ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
    ${OWN ? '' : `<label class="chk"><input type="checkbox" id="amt" data-ch="amounts"${pref.amounts ? ' checked' : ''}> Show guests the amounts</label>`}<div class="btns"><button class="go" data-act="shut">Done</button><button class="txt" data-act="about">How drinks are sorted</button><button class="txt" data-act="wipe">Erase what it knows about me</button>${NATIVE && NATIVE.pro && NATIVE.refund ? '<button class="txt" data-act="refund">Ask Apple for a refund</button>' : ''}</div>`;
}
const INSTALL = '<h2 id="ab-h" tabindex="-1" autofocus>Put it on your Home Screen</h2><ol><li>Tap the Share button in Safari. On newer iPhones it is behind the three dots.</li><li>Choose Add to Home Screen.</li><li>Tap Add.</li></ol><p>It then opens full screen like any app, and works with no signal.</p><button class="go" data-act="shut">Done</button>';

// ---- behind the bar ----
const STEPS = () => P.flow(pref.deep ? 'bardeep' : 'barquick', S.first, S.a), LOW = { light: 'Light', dark: 'Dark', smoky: 'Smoky', low: 'No alcohol' };
const has = (a, q, o) => P.single(q.field) ? a[q.field] === o.id : o.put ? o.put.every(k => a[q.field].includes(k)) && a[q.field].length === o.put.length : a[q.field].includes(o.id);
const badge = n => n ? n : 'new';
// What to say across the bar, for a guest who has no idea.
const SAYIT = { style: 'Refreshing, or slow and strong?', palate: 'More tart and dry, or a little sweeter?', flavor: 'Any flavor you always go for?', strength: 'Easy, or do you want to feel it?', spirit: 'Any spirit you love?' };
// What they usually order says as much as four answers. Each one points at its neighbors, not at itself.
const CLASSIC = n => POOL.find(c => c.k === E.strip(n));
const wide = n => Math.max(4, ...n.split(/[\s-]+/).map(w => w.length));
const USUAL = [['No alcohol', { spirits: ['zero'] }], ['Vodka soda', { styles: ['tall'], palate: 'dry', spirits: ['vodka', 'tequila', 'gin'] }], ['Margarita', { styles: ['shaken'], palate: 'mid', spirits: ['tequila', 'reposado', 'mezcal'] }], ['Beer', { styles: ['tall'], groups: ['spice', 'bitter', 'citrus'], palate: 'dry' }], ['Red wine', { base: 'red' }], ['White wine', { styles: ['shaken', 'tall'], palate: 'dry', groups: ['floral', 'orchard'] }], ['Old Fashioned', { styles: ['stirred'], spirits: ['bourbon', 'rye', 'rum'] }], ['Gin and tonic', { styles: ['tall'], spirits: ['gin'] }], ['Espresso Martini', { styles: ['creamy'], groups: ['coffee'] }], ['Aperol Spritz', { styles: ['tall'], groups: ['bitter'] }], ['Mojito', { styles: ['tall', 'shaken'], groups: ['garden'] }], ['Cosmo', { styles: ['shaken'], groups: ['berry'], spirits: ['vodka', 'gin'] }], ['Champagne', { styles: ['tall'], groups: ['berry', 'floral', 'orchard'] }], ['Martini', { styles: ['stirred'], palate: 'dry', spirits: ['gin', 'vodka'] }], ['Manhattan', { styles: ['stirred'], spirits: ['rye', 'bourbon', 'scotch'], palate: 'mid' }], ['Piña Colada', { palate: 'sweet', groups: ['tropical'] }]];
const usual = (who, more = '') => `<div class="usual"><h2 id="us-h">${who}</h2><div class="slide" role="group" aria-labelledby="us-h">${USUAL.map(([n], i) => `<button class="chip" data-act="usual" data-v="${i}">${n}</button>${i ? '' : more}`).join('')}</div></div>`;
function hintFor(q, a) {
  if (q.id === 'avoid') return 'Read from the recipes. For an allergy, check the bottles too.';
  if (P.limitOf(a) === 'zero' && ['spirit', 'strength'].includes(q.id)) return 'Nothing with alcohol will come up. Tap No alcohol again to pick a spirit.';
  if (q.id === 'spirit') { const c = P.carriers(a, LIB); return c.length ? `${P.listed(c.map(k => K.SP[k].name)).replace(/, (.)/g, ', $1')} carry those flavors best.` : `Ask them: “${SAYIT.spirit}”`; }
  if (q.id === 'flavor' && a.spirits.length) { const p = P.pairings(POOL, a.spirits); return p.length ? `With ${P.listed(a.spirits.map(s => K.SP[s].name))}, these recipes lean toward ${P.listed(p.map(x => F.SAY[x.key]))}.` : ''; }
  if (q.id === 'pair') return 'The six best matches for what they picked, from classic pairings and from these recipes.';
  return SAYIT[q.id] ? `Ask them: “${SAYIT[q.id]}”` : '';
}
const baseOf = (q, a) => ({ ...a, [q.field]: P.single(q.field) ? '' : [], ...(q.field === 'groups' ? { fines: [], pair: [] } : {}) });
function tiles(q, a, act, multi) {
  const best = q.id === 'spirit' ? P.carriers(a, LIB) : [], base = baseOf(q, a); let side = '';
  const mineOn = q.id === 'spirit' && have.size && !menuOn() && (multi ? pref.only : homeOn()), got = new Set([...have].map(id => (stock.find(i => i.id === id) || {}).spirit).filter(Boolean)); // only the spirits on their bar
  const out = q.opts.filter(o => !mineOn || o.id === 'zero' || got.has(o.id) || has(a, q, o)).map((o, i) => { const h = o.side && o.side !== side ? `<h2 class="side">${LOW[side = o.side]}</h2>` : ''; return h + tile(i, o.name, o.sub, act, o.id, has(a, q, o), !multi || q.id === 'avoid' ? null : badge(P.count(cs, P.put(base, q, o))), multi, best.includes(o.id) && !P.blocked(a, q.field, o.id), q.id, multi && P.blocked(a, q.field, o.id)); }).join('');
  return `<div class="tiles n${q.opts.length + (multi ? 0 : 1)} q-${q.id}">${out}${multi ? '' : tile(q.opts.length, q.any, '', act, 'any', 0, null, 0, 0, q.id)}</div>`;
}
// The flowchart so far: one stop per question, showing what was answered. Tap a stop to change it.
const said = (q, a) => { const on = q.opts.filter(o => has(a, q, o)); return on.length ? on[0].name + (on.length > 1 ? ` +${on.length - 1}` : '') : ''; };
const rail = (steps, a, at) => `<nav class="rail" aria-label="Your answers so far">${steps.map((id, i) => { const q = P.Q[id](a, LIB), w = said(q, a); return `<button data-act="step" data-v="${i}"${i === at ? ' aria-current="step"' : ''}${w ? ' class="set-on"' : ''} aria-label="${q.tab}: ${w ? esc(w) : 'not answered'}"><i></i><span>${w ? esc(w) : q.tab}</span></button>`; }).join('')}</nav>`;
const railTo = () => { const r = $('.rail'), c = r && r.querySelector('[aria-current]'); if (c) r.scrollLeft = c.offsetLeft - r.clientWidth / 2 + c.clientWidth / 2; };
const tally = n => n ? `${plural(n, 'drink')} ${n === 1 ? 'fits' : 'fit'}${n < 5 ? ', plus new ones' : ''}` : 'Nothing on the lists yet, so you’ll get new ones';
function barStep() {
  const steps = STEPS(); S.step = Math.min(S.step, steps.length - 1); const a = S.a, q = P.Q[steps[S.step]](a, LIB), last = S.step === steps.length - 1, n = P.count(cs, a);
  liquid(8 + 60 * S.step / steps.length, P.fits(cs, a));
  const many = pref.multi || q.id === 'avoid';
  $('#view').innerHTML = `${bar(seg('mode', [[0, 'Quick'], [1, 'In depth']], +pref.deep))}<div class="q flow">${rail(steps, a, S.step)}<div class="hd"><h1>${q.ask}</h1>${q.id === 'avoid' || P.single(q.field) ? '' : `<button class="chip small" data-act="multi" aria-pressed="${pref.multi}">Pick several</button>`}</div><p class="hint">${esc(hintFor(q, a))}</p>${tiles(q, a, 'mark', true)}${S.step ? '' : usual('Or start from what they usually drink')}
    ${foot(barFoot(steps, a, q, n, many))}</div>`; glasses(); railTo();
}
const barFoot = (steps, a, q, n, many) => { const last = S.step === steps.length - 1, any = P.summary(a).length, here = said(q, a); return `<span class="left" role="status">${tally(n)}</span>${last || S.edit ? '' : `<button class="go alt" data-act="next">${here ? 'Next' : 'Skip'}</button>`}${any || last ? `<button class="go" data-act="results">${n ? `See ${plural(n, 'drink')}` : 'Invent some'}</button>` : ''}`; };
// A tap changes only what it changed, so the pictures stay put.
function marked() {
  const steps = STEPS(), a = S.a, q = P.Q[steps[S.step]](a, LIB), n = P.count(cs, a); liquid(8 + 60 * S.step / steps.length, P.fits(cs, a));
  document.querySelectorAll('.tile').forEach((t, i) => { t.setAttribute('aria-pressed', has(a, q, q.opts[i])); t.disabled = P.blocked(a, q.field, q.opts[i].id); }); $('.hint').textContent = hintFor(q, a); $('.rail').outerHTML = rail(steps, a, S.step); railTo(); const f = $('.foot'); f.outerHTML = foot(barFoot(steps, a, q, n));
}
// One tap answers. With "Pick several" on, taps add up and Next moves on.
function mark(v) {
  const a = S.a, q = P.Q[STEPS()[S.step]](a, LIB), f = q.field, many = q.id === 'avoid' || pref.multi && !P.single(f), lift = f === 'spirits' && ['zero', 'other'].includes(v) && a.spirits.includes(v); if (P.blocked(a, f, v)) return true;
  const b = S.a = many || lift ? P.toggle(a, f, v) : P.settled({ ...a, [f]: P.single(f) ? v : [v] }); if (f === 'strength') S.eased = false; // a limit tapped again is lifted, and the question stays up
  if (f === 'groups' && JSON.stringify(a.groups) !== JSON.stringify(b.groups)) { b.fines = b.fines.filter(k => !b.groups.length || b.groups.includes(F.FINES[k].group)); b.pair = []; }
  return many || lift;
}
const short = n => n.replace(/ (Juice|Liqueur)$/, ''), what = d => d.lines.filter(l => l.unit !== 'rinse' && l.shelf !== 'bitters').map(l => short(l.name)).join(', ') + (F.trace(d) ? ', dashes of Angostura' : '');
const times = (l, n) => n === 1 || l.amount === null ? l : { ...l, amount: l.amount * n, max: l.max ? l.max * n : l.max };
const amount = l => l.unit === 'add' && !l.note ? '' : l.unit === 'top' ? 'Top' : E.pour(l).replace(/^0?\.5 barspoons?/, '½ barspoon').replace(/^./, m => m.toUpperCase());
// What could stand in for each ingredient, worked out once per drink and per set of limits.
const LORE = TRADE.study(POOL), swaps = new Map(), tradesOf = (c, i) => { const a = held(S.a), k = [c.k, i, JSON.stringify(c.d.lines.map(l => [l.name, l.amount])), P.limitOf(a), a.avoid.join()].join('|'); if (!swaps.has(k)) swaps.set(k, TRADE.trades(c, i, LORE, { a })); return swaps.get(k); };
const swapName = (c, l, i, on) => on && tradesOf(c, i).length ? `<button class="swap" data-act="trade" data-v="${i}|${esc(c.k)}" aria-label="${esc(l.name)}, see what could replace it">${esc(l.name)}</button>` : esc(l.name);
const TIP = '<p class="note tip">Tap an ingredient to see what could replace it.</p>';
function tradeForm(c, i) {
  const l = c.d.lines[i], list = tradesOf(c, i), brings = PARTS.wordsOf(l.name), full = c.measured, up = t => t[0].toUpperCase() + t.slice(1), qty = t => full && t.line.amount !== null && t.line.unit !== 'top' ? `${amount(t.line)}. ` : '';
  const say = (t, j) => { const w = PARTS.wordsOf(t.name), txt = `<strong>${esc(t.name)}</strong><span>${esc(qty(t))}${esc(t.how ? up(t.how) : full ? 'About as sweet and strong' : 'Does the same job')}.${w ? ` ${esc(up(P.listed(w.split(', '))))}.` : ''}${t.has.length ? ` Adds ${esc(P.listed(t.has))}.` : ''}</span>${t.known && t.known.k !== c.k && mayShow(t.known) ? `<small>Much like ${esc(O.an(t.known.d.name))} ${esc(t.known.d.name)}</small>` : ''}`; return `<li>${full ? `<button data-act="put" data-v="${i}|${j}|${esc(c.k)}">${txt}</button>` : `<div>${txt}</div>`}</li>`; };
  $('#about').innerHTML = `<h2 id="ab-h" tabindex="-1" autofocus>Instead of ${esc(l.name)}</h2>${brings ? `<p>${esc(l.name)} brings ${esc(P.listed(brings.split(', ')))}.</p>` : ''}<ul class="trades">${list.map(say).join('')}</ul><p class="note">${full ? 'Tap one to see the new recipe. ' : ''}Worked out from what each ingredient adds, not tasted.</p><button class="go" data-act="shut">Done</button>`;
  $('#about').open || $('#about').showModal(); $('#about').scrollTop = 0;
}
function spec(c, show = true, jobs = true, n = 1, trade = false) {
  const d = c.d, how = (OWN || d.win) && !c.measured ? [] : [['Glass', d.glass], ['Ice', d.ice], ['Method', howTo(d)], ['Garnish', d.garnish]].filter(x => x[1]);
  return `<div class="spec">${show && !c.measured ? `<p class="note">${d.win ? `<strong>${esc(d.win.award)}</strong><br>By ${esc(d.win.by)}. We don’t print the amounts, because they aren’t ours to share. <a href="${d.win.url}" target="_blank" rel="noopener">Read about it at ${esc(d.win.at)}</a>` : OWN ? 'A house recipe, so the amounts aren\u2019t shown.' : 'This one comes from a printed menu, which didn\'t give amounts.'}</p>` : ''}<ul class="pours${show && c.measured ? '' : ' bare'}">${d.lines.map((l, i) => `<li>${show && c.measured ? `<b>${esc(amount(times(l, n)))}</b>` : ''}<span>${swapName(c, l, i, trade)}${(show && c.measured) || !['rim', 'rinse'].includes(l.unit) ? '' : ' ' + l.unit}</span>${jobs ? `<em>${P.job(l, d)}</em>` : ''}</li>`).join('')}</ul>${how.length ? `<dl>${how.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}${show ? '' : '<p class="note">Ask your bartender for this one by name.</p>'}</div>`;
}
const METERS = [['sweet', 'Sweet'], ['sour', 'Sour'], ['bitter', 'Bitter'], ['strong', 'Strong'], ['rich', 'Rich']];
const meters = c => `<div class="meters">${METERS.map(([k, n]) => `<div role="img" aria-label="${n}: ${Math.round(c.x[k])} out of 10"><span>${n}</span><i><b class="m-${k}" style="width:${c.x[k] * 10}%"></b></i></div>`).join('')}</div>`;
// A flavor that is only just there is called a hint, and never one of the things the drink tastes of.
const tastes = c => { const l = c.x.level || {}, say = xs => esc(P.listed(xs.map(n => F.SAY[n]))), main = c.x.notes.filter(n => l[n] !== 1), hints = c.x.notes.filter(n => l[n] === 1).slice(0, 2); return main.length ? ` Tastes of ${say(main)}${hints.length ? `, with a hint of ${say(hints)}` : ''}.` : hints.length ? ` There’s a hint of ${say(hints)}.` : ''; };
// With a bar set up, each drink says what is missing.
const also = c => { if (!have.size || c.d.win || c.menu && !c.known) return ''; const m = K.lack(c.d, have, aisles); return m.hard.length || !m.soft.length ? '' : `You also need ${P.listed(m.soft.map(x => x.toLowerCase()))}`; };
function lacks(c) { if (!have.size || c.d.win) return ''; if (pref.only) { const s = also(c); return s ? `<small class="lack">${esc(s)}</small>` : ''; } const m = K.missing(c.d, have); return m.length > 3 ? '' : m.length ? `<small class="lack">You need ${esc(P.listed(m))}</small>` : '<small class="lack">You can pour this</small>'; }
const isKept = c => pref.fav.includes(c.k) || pref.saved.some(s => s.k === c.k);
const keepBox = (c, show = true) => `<div class="acts2"><button class="go alt" data-act="save" data-v="${esc(c.k)}" aria-pressed="${isKept(c)}">${isKept(c) ? 'Kept. Remove it' : 'Keep it'}</button>${show ? `<button class="go alt" data-act="copy" data-v="${esc(c.k)}">${c.measured ? 'Copy recipe' : 'Copy ingredients'}</button>` : ''}</div>`;
const goes = c => `<p class="with"><strong>Good with</strong> ${esc(P.food(c))}.</p>`;
function row(c, axis, off, tag = '') {
  const t = c.x;
  return `<li class="row" ${tag ? '' : `id="r-${D.slug(c.k)}"`}><button class="head" data-act="open" data-v="${esc(c.k)}"><span class="thumb" data-k="${esc(c.k)}"></span><span class="nm">${tag ? `<em class="tag">${tag}</em>` : ''}<strong>${esc(c.d.name)}</strong><small>${esc(what(c.d))}</small>${tag ? `<small class="how">${esc(P.describe(c))}</small>` : ''}${c.made && !c.saved && !tag ? '<small class="off">New, not tasted yet</small>' : ''}${c.d.win ? `<small class="off">${esc(c.d.win.award)}</small>` : ''}${off ? `<small class="off">${esc(off)}</small>` : ''}${lacks(c)}</span>
    ${tag ? '' : `<span class="bal" role="img" aria-label="Sour ${Math.round(t.sour)}, sweet ${Math.round(t.sweet)} out of 10">${axis === 'balance' ? `<i class="so" style="width:${t.sour * 5}%"></i><i class="sw" style="width:${t.sweet * 5}%"></i>` : `<i class="one m-${axis}" style="width:${Math.max(2, P.AXES[axis].v(c) * 10)}%"></i>`}</span>`}</button></li>`;
}
function source(c) {
  if (c.d.win) return `${esc(c.d.win.by)}. ${esc(c.d.win.award)}. From <a href="${c.d.win.url}" target="_blank" rel="noopener">${esc(c.d.win.at)}</a>.`;
  const w = c.list === 'Published classics and winners' && W.from[c.d.name]; if (w && !w.url) return `${w.by ? esc(w.by) + '. ' : ''}Our house recipe, in our own measures. The drink itself belongs to everyone.`; if (w) return `${w.by ? esc(w.by) + '. ' : ''}Recipe: <a href="${w.url}" target="_blank" rel="noopener">${esc(w.name)}</a>${/Savoy/.test(w.name) ? '. The book measures in parts and glasses, turned into ounces here' : /Straub|Ensslin/.test(w.name) ? '. The book measures in jiggers and ponies, shown here as 2 ounces and 1 ounce' : /IBA|Difford|Bar Magazine|Australian|Barsol|Drinks Ireland|Mr Black|open recipes/.test(w.name) ? ', rounded to the quarter ounce' : ''}.`;
  return OWN ? c.measured ? 'A classic.' : 'A house drink.' : `From ${esc(c.list)}${c.lists.length > 1 ? `. Also on ${esc(P.listed(c.lists.filter(l => l !== c.list).slice(0, 3)) || c.list)}` : ''}.`;
}
const madeBox = c => `<h2 class="sm">Why it should work</h2><ul class="why">${c.made.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul><p class="note">${c.saved ? 'You kept this one.' : 'Nobody has made this one yet. Taste it, then adjust.'}</p><div class="acts2"><button class="go alt" data-act="tweak" data-v="sweeter|${esc(c.k)}">Sweeter</button><button class="go alt" data-act="tweak" data-v="drier|${esc(c.k)}">Drier</button></div>`;
// Near enough, but not quite: move one answer a notch.
const WAYS = [['drier', 'Drier', 'palate', ['dry', 'mid', 'sweet'], -1], ['sweeter', 'Sweeter', 'palate', ['dry', 'mid', 'sweet'], 1], ['lighter', 'Lighter', 'strength', ['light', 'medium', 'strong'], -1], ['stronger', 'Stronger', 'strength', ['light', 'medium', 'strong'], 1]];
const nudged = (a, way, from) => { const [, , f, xs, by] = WAYS.find(w => w[0] === way), at = xs.indexOf(from ? from[f] : a[f]), to = at < 0 ? (by < 0 ? xs[0] : xs[2]) : xs[at + by]; return to ? { ...structuredClone(a), [f]: to } : null; };
// With an alcohol limit on, strength is settled: neither button shows. Only a drink made lighter with the Lighter button can go back up.
const ways = a => WAYS.filter(w => w[2] !== 'strength' || !P.limitOf(a) || S.eased && a.strength === 'light' && !a.spirits.includes('other'));
const nudges = (a, from) => `<div class="nudge" role="group" aria-label="Not quite right?">${ways(a).map(([k, n]) => `<button class="chip${k === 'stronger' ? ' quiet' : ''}" data-act="nudge" data-v="${k}"${nudged(a, k, from) ? '' : ' disabled'}>${n}</button>`).join('')}</div>`;
// One word, several meanings: smoky can be mezcal or a peaty Scotch. After the pick, the guest can say which they meant.
function senses(c) {
  const a = S.a, g = a.groups.length === 1 && a.groups[0], mine = a.fines.filter(f => F.FINES[f].group === g); if (!g || c.made || S.like || S.near || a.pair.length || a.fines.length > 1 || a.fines.length !== mine.length) return '';
  const pool = guests(), xs = F.FINE[g].filter(f => mine.includes(f[0]) || pool.some(o => P.allowed(o, held(a)) && F.hasFine(o, f[0]) && O.fits(o, a))); if (xs.length < 2) return '';
  return `<p class="means" id="means">${esc(F.GROUPS.find(q => q[0] === g)[1])} can mean a few things. Closer to:</p><div class="kinds" role="group" aria-labelledby="means">${xs.map(f => `<button class="chip" data-act="sense" data-v="${f[0]}" aria-pressed="${mine.includes(f[0])}">${esc(f[1])}</button>`).join('')}</div>`;
}
const listOf = () => { const a = S.a, axis = S.axis || P.axisFor(a), all = P.fits(cs, a); return { a, axis, all, list: P.order(all.filter(c => S.paper || c.measured), axis) }; };
function controls() {
  const { a, axis, all, list } = listOf(), paper = OWN ? 0 : all.filter(c => !c.measured).length;
  return `<h2 id="ab-h" tabindex="-1" autofocus>Not quite right?</h2>${nudges(a)}${list.length > 1 ? `<label class="f">Order the list <select id="axis" data-ch="axis">${Object.entries(P.AXES).map(([k, x]) => `<option value="${k}"${k === axis ? ' selected' : ''}>${x.name}</option>`).join('')}</select></label>` : ''}${have.size ? `<label class="chk"><input type="checkbox" id="only" data-ch="only"${pref.only ? ' checked' : ''}> Only what I can pour</label>` : ''}${paper ? `<label class="chk"><input type="checkbox" id="paper" data-ch="paper"${S.paper ? ' checked' : ''}> Include ${paper} without amounts</label>` : ''}${list.length > 1 ? '<button class="go alt" data-act="dice">Pick one for me</button>' : ''}`;
}
function results() {
  const { a, axis, all, list } = listOf(), X = P.AXES[axis], few = list.length < 5; S.made = S.made.filter(c => P.allowed(c, a)); if (!S.made.length) invent(few ? 4 : 3);
  const close = list.length < 3 ? P.order(P.near(cs, a).filter(c => S.paper || c.measured), axis).slice(0, 5) : []; liquid(100, all.length ? all : S.made); let band = '';
  const WHY = { palate: 'Drier or sweeter than they asked', styles: 'A different style', flavor: 'A different flavor', pair: 'Without that partner', spirits: 'A different spirit', base: 'No wine in it', strength: 'A different strength' };
  const top = few ? [] : P.shortlist(list.filter(c => !S.like || E.strip(c.d.name) !== E.strip(S.like)), S.made, S.deal, c => (have.size ? K.missing(c.d, have).length : 0) - (a.spirits[0] && c.spirits.includes(a.spirits[0]) ? .8 : 0)), steps = STEPS(), extra = [['strength', a.strength && !steps.includes('strength')], ['avoid', a.avoid.length && !steps.includes('avoid')]].filter(x => x[1]);
  const TAG = { classic: 'Classic', own: 'From your lists', made: 'New, not tasted yet' };
  const fresh = S.made.length ? `<section class="fresh"><h2 class="near">New, built for this guest</h2><p class="sub">Made up from what ${OWN ? 'these' : 'your'} recipes do with these flavors${pref.only && have.size ? ', using only your bottles' : ''}.</p><ol class="rows plain">${S.made.map(c => row(c, axis)).join('')}</ol><button class="go alt" data-act="more">Three more</button></section>` : `<p class="none">${pref.only && have.size ? 'Your bar is missing something this needs. Add a bottle in My bar, or change an answer.' : P.limitOf(a) ? `Nothing new stays inside ${P.limitOf(a) === 'zero' ? 'no alcohol' : 'one standard drink'}, so nothing is offered. ${INSTEAD[P.limitOf(a)]}` : 'Nothing new works for that mix. Change an answer.'}</p>`;
  S.ring = [...new Set([...top.map(t => t[1].k), ...list.map(c => c.k), ...S.made.map(c => c.k), ...close.map(c => c.k)])];
  $('#view').innerHTML = `${bar('<button class="txt" data-act="again">Start over</button>')}<div class="res">${rail(steps, a, -1)}<h1>${list.length ? plural(list.length, 'drink') : 'New drinks'}${S.like ? `<small>For someone who drinks ${/s$|wine|Beer|Champagne|No alcohol|soda|tonic/.test(S.like) ? S.like[0].toLowerCase() + S.like.slice(1) : S.like + 's'}</small>` : ''}</h1>${pref.only && have.size ? `<button class="chip small" data-act="allbar" aria-label="Stop using only my bottles">Only from your ${plural(have.size, 'bottle')} <span aria-hidden="true">✕</span></button>` : ''}${extra.map(([k]) => `<button class="chip small" data-act="drop" data-v="${k}">${esc(P.summary({ ...P.EMPTY(), [k]: a[k] })[0])}, remove</button>`).join('')}
    ${PHONE.matches ? '' : `<aside>${controls()}</aside>`}<div class="scale x-${axis}">${top.length ? `<section class="top3"><h2 class="near">Start with these</h2><ol class="rows plain">${top.map(([t, c]) => row(c, axis, '', TAG[t])).join('')}</ol><button class="go alt" data-act="deal">Three others</button></section><h2 class="near">All ${list.length}, in order</h2>` : ''}${list.length ? '' : fresh}${list.length ? `${few ? '' : `<p class="end">${X.from}</p>`}<ol class="rows${few ? ' plain' : ''}">${list.map(c => { const b = P.bandOf(axis, c), h = few || b === band ? '' : `<li class="band"><h3>${b}</h3></li>`; band = b; return h + row(c, axis); }).join('')}</ol>${few ? '' : `<p class="end">${X.to}</p>`}${fresh}` : ''}
    ${close.length ? `<h2 class="near">Close, but one thing is off</h2><ol class="rows plain">${close.map(c => row(c, axis, WHY[P.misses(c, a)[0]])).join('')}</ol>` : ''}</div>${foot('<button class="go alt" data-act="again">New guest</button><button class="go" data-act="adjust">Adjust</button>', 'phone')}</div>`;
  thumbs();
}
let eye; function thumbs() { eye && eye.disconnect(); eye = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; eye.unobserve(e.target); const c = get(e.target.dataset.k); if (c && !e.target.firstChild) e.target.append(picture(c.d)); }), { rootMargin: '300px' }); document.querySelectorAll('.thumb').forEach(t => eye.observe(t)); }

// ---- for guests ----
// What to order when nothing verified fits. Bitters hold alcohol, so the alcohol-free one says to leave them out.
const INSTEAD = { zero: 'Any bar can pour soda with fresh lime, or ginger beer with lime. Ask for no bitters.', light: 'Any bar can pour a white wine spritzer: half wine, half soda, over ice.' };
// An answer that no drink here can meet says so on its tile. It stays on offer, and the closest drink comes up.
const RARE = () => menuOn() ? 'Not on this menu' : homeOn() ? 'Not from your bottles' : pref.list ? 'Not on this list' : pref.place === 'any' ? 'Rare at an ordinary bar' : 'Rare here';
const rare = (q, o) => ['flavor', 'fine', 'pair', 'side', 'spirit'].includes(q.id) && !guests().some(c => P.fits([c], P.put({ ...P.EMPTY(), spirits: S.a.spirits, ...(q.id === 'pair' ? { groups: S.a.groups, fines: S.a.fines } : {}) }, q, o)).length);
const where = () => menuOn() ? `<button class="chip small" data-act="offmenu" aria-label="Stop using this menu">This menu: ${plural(CARD.length, 'drink')} <span aria-hidden="true">✕</span></button>` : pref.list ? '' : `<label class="where"><span>I’m at</span><select id="place" data-ch="place">${[...O.PLACES.map(p => [p[0], { any: 'any bar', good: 'a restaurant', craft: 'a cocktail bar' }[p[0]]]), ...(have.size ? [['home', 'home, with my bottles']] : [])].map(([v, n]) => `<option value="${v}"${v === pref.place ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
function ask() {
  const steps = P.flow(pref.deep ? 'deep' : 'quick', S.first, S.a = held(S.a)).filter(k => !pref.dry || k !== 'side' && k !== 'spirit'); if (S.step >= steps.length) return reveal(); const q = P.Q[steps[S.step]](S.a, LIB); S.q = q;
  liquid(8 + 70 * S.step / steps.length, ranked(S.a, []).slice(0, 12).map(r => r.c));
  $('#view').innerHTML = `${bar(where())}<div class="q flow"><ol class="dots" aria-hidden="true">${steps.map((_, i) => `<li${i < S.step ? ' class="did"' : i === S.step ? ' class="now"' : ''}></li>`).join('')}</ol><h1 tabindex="-1"><span class="sr">Question ${S.step + 1} of ${steps.length}. </span>${q.guest}</h1><p class="hint">${q.id === 'avoid' ? 'Read from the recipes. If you have an allergy, tell your bartender.' : ''}</p>${tiles({ ...q, opts: q.opts.map(o => ({ ...o, sub: rare(q, o) ? RARE() : q.id === 'spirit' ? '' : o.sub })) }, S.a, 'answer', false)}${S.step || S.first ? '' : usual('Or tell me what you usually drink', pref.dry ? '' : '<button class="chip pick1" data-act="first">I know the spirit</button>')}${foot(`<button class="go" data-act="enough">${S.step || S.first ? 'That’s enough, surprise me' : 'Just surprise me'}</button>`, 'phone')}</div>`; glasses();
}
const TICKS = () => ['style', 'palate', 'flavor', 'spirit'].map(id => { const q = P.Q[id](P.EMPTY(), LIB); return [{ style: 'Mood', palate: 'Taste', flavor: 'Flavor', spirit: 'Spirit' }[id], q.field, q.opts]; }).filter(r => !pref.dry || r[1] !== 'spirits');
function tick() {
  const a = S.a = held(S.a), fit = P.fits(guests(), a), n = fit.length; liquid(n ? 22 : 10, fit); const on = (k, v) => Array.isArray(a[k]) ? a[k].includes(v) : a[k] === v;
  $('#view').innerHTML = `${bar(where())}<div class="q tick"><h1>Tick what sounds good</h1><p class="hint">Or tick nothing and take your chances.</p>${TICKS().map(([h, k, xs]) => `<fieldset><legend>${h}${k === 'spirits' && P.limitOf(a) === 'zero' ? ' <small>Untick No alcohol to pick one</small>' : ''}</legend>${xs.map(o => `<button class="chip" data-act="chip" data-v="${k}:${o.id}" aria-pressed="${on(k, o.id)}"${P.blocked(a, k, o.id) ? ' disabled' : ''}>${esc(o.name)}</button>`).join('')}</fieldset>`).join('')}
    ${foot(`<span class="left" role="status">${n ? `${plural(n, 'drink')} to draw from` : guests().some(c => P.allowed(c, a)) ? 'Nothing has all of that, so you’d get the closest' : 'Nothing here stays inside that limit'}</span><button class="go big" data-act="surprise">Surprise me</button>`)}</div>`;
}
// A drink they were told no about is not offered again until they start over.
const spares = c => O.backups(ranked(S.a, [c.k, ...(S.no || [])]), c).map(x => x.k);
// The best match this bar can make. When nothing has every answer, the closest one, and it says what it gave up.
function draw() {
  S.a = P.settled(held(S.a)); let r = ranked(S.a, [...S.seen, ...(S.no || []), S.near || E.strip(S.like || '')]); if (!r.length && S.seen.length > 1) { S.seen = [S.drink]; r = ranked(S.a, [...S.seen, ...(S.no || [])]); }
  const c = O.choose(r, Math.random, S.a); if (!c) return false; S.alone = false; S.drink = c.k; S.seen.push(c.k); S.spare = spares(c); return true;
}
// Somebody whose every drink so far had no alcohol is not handed one that does, unless they ask.
const dryBy = () => { const xs = pref.log.filter(e => e.v >= 0).map(e => get(e.k)); return xs.length > 0 && xs.every(c => c && c.x.none); };
function reveal() {
  S.from = S.at === 'tick' ? 'tick' : S.at === 'ask' ? 'ask' : S.from; S.at = 'drink'; S.a = held(S.a); if (!S.wet && !S.like && !menuOn() && !S.a.spirits.length && !S.a.strength && dryBy()) { S.a = { ...S.a, spirits: ['zero'] }; S.dry = true; }
  if (!draw()) S.drink = ''; buzz(); drink(true);
}
const buzz = () => { try { NATIVE ? NATIVE.haptic() : navigator.vibrate && navigator.vibrate(12); } catch { /* no motor */ } };
const line = c => c.d.win ? `${esc(c.d.win.say)}. ${esc(P.describe(c))}.` : `${esc(P.describe(c))}.${tastes(c)}`;
// On a menu with one drink that qualifies there is nothing to draw again.
const sole = () => menuOn() && ranked(S.a, []).length === 1;
function drink(anim) {
  let c = get(S.drink); const lim = P.limitOf(S.a = held(S.a)); if (c && !mayShow(c)) c = null; // the last check before anything is shown, whatever picked it
  if (!c) {
    const [h, p] = lim === 'zero' ? [menuOn() ? 'I can’t confirm that anything on this menu is alcohol-free' : 'No alcohol-free drink fits here', (menuOn() ? 'Menus often leave the spirit out. ' : '') + INSTEAD.zero] : lim ? [menuOn() ? 'This menu doesn’t say how much alcohol is in its drinks' : 'Nothing here stays inside one standard drink', INSTEAD.light] : [menuOn() ? 'That’s the whole menu' : 'Nothing here fits that', 'Change an answer, or ask your bartender for their favorite.'];
    $('#view').innerHTML = `${bar()}<div class="q nothing"><h1>${h}</h1><p class="hint">${p}</p>${lim && menuOn() ? '<button class="go alt" data-act="nomenupick">Pick one that isn’t on the menu</button>' : ''}${foot('<button class="go" data-act="again">Start over</button>')}</div>`; return;
  }
  const b = D.asBuilt(c.d), told = S.like ? (S.near ? [] : [S.like === 'No alcohol' ? S.like : `Usually ${S.like}`]).concat(S.asked || []) : S.dry ? [] : P.summary(S.a), gone = c.made || S.near ? '' : O.gives(c, S.a), near = S.near && c.k !== S.near && get(S.near), use = !near && !c.made && S.like && /^Vodka soda$/.test(S.like) && !c.spirits.includes('vodka') && CLASSIC(S.like), before = pref.log.find(e => e.k === c.k.replace(/^menu:/, '') || e.k === c.k), spare = (S.spare || []).map(get).filter(o => o && P.allowed(o, S.a)), facts = [c.x.trace ? 'Has a few dashes of bitters, which contain alcohol' : c.x.none ? '' : O.drinks(c), F.flags(c.d).length ? `Has ${P.listed(F.flags(c.d))}` : ''].filter(Boolean), full = c.measured; liquid(100, [c]);
  $('#view').innerHTML = `${bar('<button class="txt" data-act="again">Start over</button>')}<article class="one pick"><div class="cup" aria-hidden="true"></div><div class="tell"><h1 class="nm-h" style="--n:${wide(c.d.name)}">${esc(c.d.name)}</h1><p class="line">${c.made && !c.saved ? c.made.build === 'trade' ? 'One ingredient traded. ' : 'Invented for you just now. ' : ''}${line(c)}${facts.length ? `<span class="facts">${esc(facts.join('. '))}.</span>` : ''}</p>
    ${told.length ? `<ul class="ans" aria-label="You said">${told.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${gone ? `<p class="gone">${esc(gone)}</p>` : ''}${homeOn() && !menuOn() && also(c) ? `<p class="gone">From your bottles. ${esc(also(c))}.</p>` : ''}${use ? `<p class="gone">${esc(O.kin(use, c))}</p>` : ''}${near ? `<p class="gone">Like your ${esc(near.d.name)}. ${esc(O.kin(near, c))}</p>` : ''}${S.dry && lim === 'zero' ? '<p class="gone">Alcohol-free, like the drinks you’ve liked. <button class="txt" data-act="wet">Include alcohol</button></p>' : ''}${S.alone && !sole() ? '<p class="gone" role="status">That’s the only one here that fits.</p>' : ''}${before ? `<p class="gone">You had this ${ago(before.t)}${before.v > 0 ? ' and loved it' : before.v < 0 ? ' and it wasn’t for you' : ''}.</p>` : ''}
    <section class="order"><h2>${c.made ? 'Ask first, then show the recipe' : 'Say this'}</h2><p class="words${O.ask(c).length > 62 ? ' long' : ''}">“${esc(O.ask(c))}”</p>${O.nameless(c) ? `<p>In the books it’s called ${esc(O.an(c.d.name))} ${esc(c.d.name)}. Few bartenders know the name.</p>` : c.made || !O.help(c) ? '' : `<p><strong>If they don’t know it:</strong> ${esc(O.help(c).replace(/^It’s /, ''))}</p>`}${full ? '<button class="go" data-act="showit">Show the bartender</button>' : ''}</section>
    <h2 class="sm">Not quite you?</h2>${nudges(S.a, { palate: P.palateOf(c), strength: P.strengthOf(c) })}${senses(c)}
    ${spare.length && !c.made ? `<h2 class="sm">If they can’t make it</h2><ol class="rows plain spare">${spare.map(o => `<li class="row"><button class="head" data-act="swap" data-v="${esc(o.k)}"><span class="thumb" data-k="${esc(o.k)}"></span><span class="nm"><strong>${esc(o.d.name)}</strong><small>${esc(P.describe(o))}</small><small class="say2">“${esc(O.ask(o))}”</small></span></button></li>`).join('')}</ol>` : ''}
    <details class="spec"${c.made ? ' open' : ''}><summary>What’s in it</summary>${meters(c)}${spec(c, true, false, 1, true)}${TIP}${O.drinks(c) && !c.x.none ? `<p class="with"><strong>Alcohol</strong> ${O.drinks(c)}, if it’s poured by the recipe.</p>` : ''}${goes(c)}${c.made ? madeBox(c) + keepBox(c) : c.menu && !c.known ? '' : `<p class="src">${source(c)}</p>`}</details>
    <div class="acts"><button class="go alt" data-act="share" data-v="${esc(c.k)}">Send it to a friend</button>${menuOn() || pref.list ? '' : '<button class="go alt" data-act="newone">Invent me a new one</button>'}</div></div></article>${foot(`${sole() ? '<span class="left only" role="status">Only match on this menu</span>' : '<button class="go alt" data-act="another">Another</button>'}<button class="go" data-act="got">I’ll have it</button>`, 'duo')}`;
  pour(c, b, anim); thumbs();
}
// Handed across the bar: one drink, big and plain, nothing to tap by accident.
function showit() {
  const c = get(S.drink); if (!c) return ACT.home(); const d = c.d; liquid(0, []);
  $('#view').innerHTML = `<article class="paper"><h1 class="nm-h" style="--n:${wide(d.name)}">${esc(d.name)}</h1><ul class="pours">${d.lines.map(l => `<li><b>${esc(amount(l))}</b><span>${esc(l.name)}</span></li>`).join('')}</ul><p>${esc([howTo(d), d.glass && d.glass + ' glass', d.ice && d.ice !== 'None' ? 'Ice: ' + d.ice.toLowerCase() : d.ice && 'No ice in the glass', d.garnish && 'Garnish: ' + d.garnish.toLowerCase()].filter(Boolean).join('. '))}.</p>${foot('<button class="go" data-act="back">Done</button>')}</article>`;
}
// Everything they have had here. The answer to "what was that drink I liked, and where did I have it?"
// An entry holds the drink and how it went over; e.at holds each time they wrote down: { bar, stars, note, t }, newest first.
const visits = e => e.at || [], STARS = n => `<span class="st" role="img" aria-label="${plural(n, 'star')}">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
const bars = () => [...new Map(pref.log.flatMap(visits).filter(x => x.bar).sort((p, q) => p.t - q.t).map(x => [x.bar.toLowerCase(), x.bar])).values()].reverse();
const tasteOf = () => T.profile(pref.log.map(e => ({ c: get(e.k), v: e.v })).filter(d => d.c), POOL);
function tasteCard() {
  const p = tasteOf(); if (!p.ready) return `<section class="taste"><h2>Your taste</h2><p>Tell me ${p.more > 1 ? 'two drinks' : 'one more drink'} you like and I can describe your taste.</p><div class="btns"><button class="go" data-act="likes">Pick drinks I like</button></div></section>`;
  return `<section class="taste"><h2>Your taste</h2><p class="big">${esc(T.say(p))}</p>${T.more(p) ? `<p>${esc(T.more(p))}</p>` : ''}${meters(p)}<div class="btns"><button class="go" data-act="mytaste">Pick one for my taste</button><button class="txt" data-act="likes">Add drinks I like</button><button class="txt" data-act="tell">Share my taste</button></div></section>`;
}
const time = (e, x, n, where) => `<li><button class="visit" data-act="log" data-v="${n}|${esc(e.k)}" aria-label="Change: ${esc(e.name)}${x.bar ? ' at ' + esc(x.bar) : ''}">${x.stars ? STARS(x.stars) : ''}<span>${where && x.bar ? esc(x.bar) + ', ' : ''}${ago(x.t)}</span>${x.note ? `<q>${esc(x.note)}</q>` : ''}</button></li>`;
function mine() {
  liquid(0, []); const xs = pref.log.slice().sort((p, q) => q.v - p.v || q.t - p.t), H = { 1: 'Loved', 0: 'Fine', '-1': 'Not for me' }, places = bars(), by = S.by === 'bar' && places.length; let v = null;
  const head = (e, sub) => { const c = get(e.k); return `<button class="head" data-act="${c ? 'swap' : 'none'}" data-v="${esc(e.k)}"><span class="thumb" data-k="${esc(e.k)}"></span><span class="nm"><strong>${esc(e.name)}</strong>${sub ? `<small>${sub(c)}</small>` : ''}</span></button>`; };
  const rows = by ? places.map(b => `<li class="band"><h2>${esc(b)}</h2></li>${pref.log.map(e => [e, visits(e).map((x, n) => [x, n]).filter(([x]) => (x.bar || '').toLowerCase() === b.toLowerCase())]).filter(r => r[1].length).sort((p, q) => (q[1][0][0].stars || 0) - (p[1][0][0].stars || 0)).map(([e, l]) => `<li class="row">${head(e)}<ul class="visits">${l.map(([x, n]) => time(e, x, n)).join('')}</ul></li>`).join('')}`).join('')
    : xs.map(e => `${e.v === v ? '' : `<li class="band"><h2>${H[v = e.v]}</h2></li>`}<li class="row">${head(e, c => (e.like && !visits(e).length ? 'You like it' : ago(e.t).replace(/^./, m => m.toUpperCase())) + (c ? '. ' + esc(P.describe(c)) : ''))}${visits(e).length ? `<ul class="visits">${visits(e).map((x, n) => time(e, x, n, true)).join('')}</ul>` : ''}${visits(e).some(x => x.stars) ? '' : rate(e.k)}<div class="under"><button class="txt" data-act="log" data-v="-1|${esc(e.k)}">${visits(e).length ? 'Had it again' : 'Add the bar and a note'}</button><button class="txt" data-act="forget" data-v="${esc(e.k)}" aria-label="Remove ${esc(e.name)}">Remove</button></div></li>`).join('');
  $('#view').innerHTML = `${bar()}<div class="q mine"><h1>My drinks</h1><p class="hint">${xs.length ? 'The more you rate, the better the next pick.' : 'Tap “I’ll have it” on a drink and it lands here, with the bar and your rating if you like.'}</p>${tasteCard()}<div class="sort">${places.length ? seg('by', [['', 'By rating'], ['bar', 'By bar']], by ? 'bar' : '') : ''}<button class="go alt" data-act="log" data-v="-1|">Log a drink</button></div><ol class="rows plain">${rows}</ol>${foot('<button class="go" data-act="ask">Surprise me</button>', 'phone')}</div>`; thumbs();
}
// Stars decide the rating the next pick learns from: 4 and up is loved, 2 and down is not for me.
const settle = e => { const s = visits(e).map(x => x.stars).filter(Boolean); if (s.length) { const m = s.reduce((p, q) => p + q, 0) / s.length; e.v = m >= 3.5 ? 1 : m < 2.5 ? -1 : 0; } };
// The quickest way to a profile: tap the drinks you already like.
const LIKES = ['Margarita', 'Old Fashioned', 'Espresso Martini', 'Moscow Mule', 'Mojito', 'Aperol Spritz', 'Whiskey Sour', 'Negroni', 'Paloma', 'Dirty Martini', 'Cosmopolitan', 'Manhattan', 'Piña Colada', 'Gin and Tonic', 'Daiquiri', 'French 75', 'Mimosa', 'Long Island Iced Tea', 'Lemon Drop Martini', 'White Russian'];
const liked = k => pref.log.some(e => e.k === k && e.v > 0);
function likesForm() {
  const more = pref.log.filter(e => e.v > 0 && !LIKES.some(n => E.strip(n) === e.k));
  $('#about').innerHTML = `<h2 id="ab-h" tabindex="-1" autofocus>Which drinks do you like?</h2><p>Tap at least two. Every pick from now on leans your way.</p><div class="acts2 likes">${[...LIKES.map(n => [E.strip(n), n]), ...more.map(e => [e.k, e.name])].map(([k, n]) => `<button class="chip" data-act="like" data-v="${esc(k)}" aria-pressed="${liked(k)}">${esc(n)}</button>`).join('')}</div>
    <label class="f">Something else <input type="text" id="lk-name" list="lk-all" maxlength="60" autocomplete="off" autocapitalize="words"></label><datalist id="lk-all">${POOL.filter(c => c.measured && !c.year).map(c => `<option value="${esc(c.d.name)}">`).join('')}</datalist><p class="note" id="lk-say" role="status"></p><button class="go" data-act="liked">Done</button>`;
  $('#about').open || $('#about').showModal(); 
}
// Writing one down: where, how many stars, a line to remember it by.
let L = null;
function logForm(k, n) {
  const e = pref.log.find(x => x.k === k), c = k && get(k), x = e && n >= 0 ? visits(e)[n] : null, last = bars()[0], recent = pref.log.flatMap(visits).some(y => y.bar === last && Date.now() - y.t < 288e5); L = { k, n: x ? n : -1, stars: x ? x.stars || 0 : 0 };
  $('#about').innerHTML = `<h2 id="ab-h" tabindex="-1" autofocus>${k ? esc(e ? e.name : c.d.name) : 'Log a drink'}</h2>${k ? '' : '<label class="f">What was it? <input type="text" id="lg-name" maxlength="60" autocomplete="off" autocapitalize="words"></label>'}
    <div class="f"><span id="lg-s">Your rating</span><div class="stars" role="group" aria-labelledby="lg-s">${[1, 2, 3, 4, 5].map(i => `<button data-act="star" data-v="${i}" aria-pressed="${i <= L.stars}" aria-label="${plural(i, 'star')}">★</button>`).join('')}</div></div>
    <label class="f">Which bar? <input type="text" id="lg-bar" maxlength="60" autocomplete="off" autocapitalize="words" value="${esc(x ? x.bar || '' : recent ? last : '')}"></label>${bars().length ? `<div class="acts2 past">${bars().slice(0, 4).map(b => `<button class="chip" data-act="here" data-v="${esc(b)}">${esc(b)}</button>`).join('')}</div>` : ''}
    <label class="f">Note <textarea id="lg-note" rows="2" maxlength="280">${esc(x ? x.note || '' : '')}</textarea></label><p class="note" id="lg-say" role="status"></p>
    <button class="go" data-act="savelog">Save</button>${x ? '<button class="txt" data-act="droplog">Remove this one</button>' : ''}<button class="txt" data-act="shut">Cancel</button><p class="note">Only you can see this.</p>`;
  $('#about').open || $('#about').showModal(); $('#about').scrollTop = 0;
}
// The menu in front of them: a photo, a screenshot, or its words. Read on this phone, sent nowhere.
// Every drink found is listed the way the menu prints it, even one that can't be scored.
const TONIGHT = 12 * 36e5, sameMenu = () => pref.menu && Date.now() - pref.menu.t < TONIGHT; // another picture within the evening is another page of the same menu
function menuScreen() {
  liquid(0, []); const m = pref.menu, n = m ? m.drinks.length : 0, left = NATIVE && !NATIVE.pro ? Math.max(0, FREE - pref.scans) : null, add = n ? 'Add another picture' : 'Add a picture of the menu';
  const rows = n ? m.drinks.map(x => { const c = CARD.find(o => o.k === 'menu:' + E.strip(x.name)), has = (x.all && x.all.length ? x.all : x.items).join(', '), cell = `<span class="nm"><strong>${esc(x.name)}</strong><small>${has ? esc(has) : c ? `The menu doesn’t say. Usually ${esc(O.parts(c.d))}` : 'The menu doesn’t say what’s in it'}</small></span>`; return `<li class="row">${c ? `<button class="head" data-act="swapmenu" data-v="${esc(c.k)}"><span class="thumb" data-k="${esc(c.k)}"></span>${cell}</button>` : `<div class="head"><span class="thumb"></span>${cell}</div>`}</li>`; }).join('') : '';
  $('#view').innerHTML = `${bar()}<div class="q menu"><h1>This bar’s menu</h1><p class="hint">Take a photo, or use a screenshot of the menu online. I’ll list every drink with what’s in it, then pick the one that suits you. The picture stays on your phone.</p>
    <div class="snap">${NATIVE ? `<button class="go huge" data-act="scan">${add}</button>` : `<label class="go huge"><input type="file" id="shot" data-ch="shot" accept="image/*">${add}</label>`}${left === null ? '' : `<small>${left ? `${plural(left, 'free menu')} left` : 'Your free menus are used'}</small>`}</div><p class="note" id="reading" role="status">${esc(S.note || '')}</p>
    <details${S.typed ? ' open' : ''}><summary>Paste or type it instead</summary><textarea id="words" rows="6" aria-label="The menu’s words" placeholder="Garden Gimlet&#10;gin, basil, cucumber, lime&#10;&#10;Smoke Signal&#10;mezcal, Aperol, grapefruit">${esc(S.typed || '')}</textarea><button class="go" data-act="typed">Read this</button></details>
    ${n ? `<h2 class="near">${plural(n, 'drink')} on the menu <small>read ${ago(m.t)}</small></h2><ol class="rows plain">${rows}</ol>` : ''}
    ${foot(n ? `<button class="go alt" data-act="nomenu">Clear</button>${CARD.length ? '<button class="go" data-act="askmenu">Pick one for me</button>' : ''}` : '<button class="go alt" data-act="ask">No menu, just ask me</button>', n ? '' : 'phone')}</div>`; thumbs();
}
const say = t => { const n = $('#reading'); if (n) n.textContent = t; };
const PRIVACY = 'https://www.sapienzasystems.com/surprise-me/privacy.html', FREE = 3; let busy = false;
function takeMenu(text, photo) {
  const drinks = O.readMenu(text, known), some = Array.isArray(text) ? text.some(r => r.t) : !!text.trim();
  if (!drinks.length) S.note = some ? 'I could read the words, but found no cocktails in them. Try a picture that shows the drink names with what’s in them, or paste the words.' : 'I couldn’t read any words in that picture. Try one that’s closer, flat and in better light.';
  else {
    const old = sameMenu() ? pref.menu.drinks : [], fresh = new Map(drinks.map(x => [E.strip(x.name), x])), more = [...fresh.keys()].filter(k => !old.some(x => E.strip(x.name) === k)).length;
    if (photo && !old.length) pref.scans++;
    pref.menu = { t: old.length ? pref.menu.t : Date.now(), drinks: [...old.map(x => { const k = E.strip(x.name), y = fresh.get(k); fresh.delete(k); return y && (y.all || []).length >= (x.all || x.items).length ? y : x; }), ...fresh.values()] };
    S.note = old.length ? more ? `Added ${plural(more, 'drink')}.` : 'Those drinks were already on the list.' : ''; keep(); readCard(); buzz();
  }
  S.at === 'menu' && show(false); return drinks.length;
}
async function shot(file) {
  if (busy || !file) return; busy = true;
  try { if (!window.SCAN) await new Promise((ok, no) => { const x = document.createElement('script'); x.src = 'scan.js'; x.onload = ok; x.onerror = () => no(new Error('The photo reader didn’t load. Check your signal, or type a few names.')); document.head.append(x); }); say('Getting ready to read. The first time takes a little longer.'); takeMenu(await window.SCAN.read(file, say), true); }
  catch (e) { S.note = e && e.message && e.message.length > 12 ? e.message : 'That photo couldn’t be read. Try another, or type a few names.'; show(false); } busy = false;
}
// The iPhone app is free for guests. One payment, once, opens the rest. On the web everything is open.
const unlockFor = () => 'Unlock' + (NATIVE.price ? ' for ' + esc(NATIVE.price) : ''), paidUp = () => { if ($('#about').open && $('#about [data-act=buy]')) $('#about').close(); show(false); };
// Apple can answer after the page is up: the price a moment later, or a payment a parent approved tomorrow.
if (NATIVE) { NATIVE.reading = () => say('Reading the picture. A long one takes a few seconds.'); let had = NATIVE.pro; NATIVE.changed = () => { const b = $('#about [data-act=buy]'); if (NATIVE.pro !== had) { had = NATIVE.pro; if (had) return paidUp(); $('#about').open && $('#about').close(); S = fresh(); show(); $('#about').innerHTML = '<h2 id="ab-h" tabindex="-1" autofocus>Your purchase was refunded</h2><p>The paid parts are locked again. Everything free still works, and your saved drinks are here.</p><button class="go" data-act="shut">Done</button>'; return $('#about').showModal(); } if (b && !b.disabled) b.textContent = unlockFor(); }; }
const PAY = { waiting: 'Waiting for approval. Everything unlocks as soon as it comes through.', unavailable: 'The App Store didn’t answer. Nothing was charged. Check your connection and try again.' };
// Anything fizzy goes in after the shaking or stirring, however the recipe lists it.
const howTo = d => { const fizz = d.lines.filter(l => l.shelf === 'bubbles'); return d.method && /shake|stir|muddle/i.test(d.method) && fizz.length ? `${d.method}, then add the ${fizz.length > 1 ? 'bubbles' : fizz[0].name.toLowerCase().replace('champagne', 'Champagne').replace('prosecco', 'Prosecco')}` : d.method; };
const locked = why => { if (!NATIVE || NATIVE.pro) return false; $('#about').innerHTML = `<h2 id="ab-h" tabindex="-1" autofocus>Unlock everything</h2><p>${why}</p><ul><li>Read any bar’s menu, as often as you like</li><li>New drinks invented for you</li><li>Behind the bar: every recipe, your own bottles, and the longer questions</li></ul><p>One payment. No subscription. It works on every iPhone signed in to your Apple account.</p><button class="go" data-act="buy">${unlockFor()}</button><p class="note" id="paid" role="status"></p><button class="txt" data-act="restore">I already paid</button><button class="txt" data-act="shut">Not now</button><p class="src"><a href="${PRIVACY}">Privacy</a> <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Terms</a></p>`; $('#about').open || $('#about').showModal(); return true; };
function pour(c, b, anim) { const g = new D.Glass($('.cup')); crop(g.svg, c.d); if (!anim || window.CALM) return g.set(b); g.set({ ...b, pours: b.pours.slice(0, 0), garnish: [], ice: b.ice }); setTimeout(() => g.svg.isConnected && g.set(b, true), 180); }
// One drink for the person making it: the recipe first, big enough to read with a tin in your hand.
function card(anim) {
  const c = get(S.card); if (!c) return ACT.home(); liquid(100, [c]); const i = S.ring.indexOf(c.k), next = i >= 0 && S.ring.length > 1, scale = c.measured && c.d.lines.some(l => l.unit === 'oz');
  $('#view').innerHTML = `${bar()}<article class="one card"><div class="cup" aria-hidden="true"></div><div class="tell"><h1 class="nm-h" style="--n:${wide(c.d.name)}">${esc(c.d.name)}</h1><p class="line">${line(c)}</p>${lacks(c)}<div class="spec main">${scale ? `<div class="many"><span>Makes</span>${seg('many', [[1, 1], [2, 2], [3, 3], [4, 4]], S.many)}</div>` : ''}${spec(c, true, !PHONE.matches, S.many, true)}${TIP}</div>
    <div class="spec more">${meters(c)}${goes(c)}${c.made ? madeBox(c) : ''}${c.d.win && c.d.win.like && c.d.win.like.some(n => P.allowed(byKey(E.strip(n)) || c, S.a)) ? `<h2 class="sm">Ours, in the same spirit</h2><p class="cous">${c.d.win.like.filter(n => P.allowed(byKey(E.strip(n)) || c, S.a)).map(n => `<button class="txt" data-act="cousin" data-v="${esc(E.strip(n))}">${esc(n)}</button>`).join(' ')}</p>` : ''}${keepBox(c)}<p class="cous">Close to it: ${P.cousins(cs.length > 3 ? cs : POOL, c, 3, S.a).map(o => `<button class="txt" data-act="cousin" data-v="${esc(o.k)}">${esc(o.d.name)}</button>`).join(' ')}</p>${c.made || c.d.win ? '' : `<p class="src">${source(c)}</p>`}</div></div></article>${foot(`<button class="go alt" data-act="save" data-v="${esc(c.k)}" aria-pressed="${isKept(c)}">${isKept(c) ? 'Kept' : 'Keep it'}</button>${next ? '<button class="go" data-act="onward">Next drink</button>' : ''}`, 'duo')}`;
  pour(c, D.asBuilt(c.d), anim);
}

// ---- my bar ----
const AISLE = [['spirits', 'Spirits'], ['liqueurs', 'Liqueurs and amari'], ['wine', 'Vermouth and wine'], ['bitters', 'Bitters'], ['syrups', 'Syrups and purées'], ['juices', 'Juices'], ['bubbles', 'Bubbles'], ['extras', 'Fresh, cream and coffee']];
const ODDS = /prebatch|no alcohol|mix$|\bNA\b|\boil$|rose water|worcestershire|hot sauce|soaked|gochujang|nori|^house /i;
function stockScreen() {
  const items = [...SHELF, ...pref.extra.map(n => ({ ...K.item(n), own: true })).filter(i => !SHELF.some(x => x.id === i.id))], q = E.strip(S.find), full = have.size ? POOL.filter(c => !c.d.win && canPour(c)).length : 0, next = have.size ? K.nextBottle(POOL.filter(c => !c.d.win), have) : [], soft = [['bitters', 'bitters'], ['syrups', 'syrups'], ['juices', 'juices'], ['bubbles', 'mixers'], ['extras', 'fresh things']].filter(x => !aisles.has(x[0])).map(x => x[1]);
  liquid(0, []);
  $('#view').innerHTML = `${bar()}<div class="q stock"><h1>My bar</h1><p class="hint">Tap what you have. From then on you only get drinks you can pour, and new ones invented from your bottles.</p>
    <div class="row1"><button class="go alt" data-act="fill" data-v="std">Start with a standard bar</button><button class="go alt" data-act="fill" data-v="all">I have everything</button><button class="go alt" data-act="fill" data-v="none">Clear</button></div>
    <label class="chk"><input type="checkbox" id="only" data-ch="only"${pref.only && have.size ? ' checked' : ''}${have.size ? '' : ' disabled'}> Only what I can pour</label>
    <details${S.paste ? ' open' : ''}><summary>Paste an inventory list</summary><textarea id="inv" rows="5" aria-label="Your inventory, one bottle on each line" placeholder="One bottle on each line, like&#10;Maker's Mark&#10;Campari&#10;Fig syrup"></textarea><button class="go" data-act="paste">Add these</button><p class="note" role="status">${esc(S.paste || '')}</p></details>
    <label class="find">Find a bottle <input id="find" type="search" value="${esc(S.find)}" autocomplete="off"></label>
    ${AISLE.map(([k, name]) => { const xs = items.filter(i => i.shelf === k && (!q || E.strip(i.kind + ' ' + i.name).includes(q))); if (!xs.length) return ''; const all = q || S.wide.includes(k), top = all ? xs : xs.slice().sort((a, b) => ODDS.test(a.kind) - ODDS.test(b.kind) || (b.n || 0) - (a.n || 0)).filter((i, n) => n < 14 && !ODDS.test(i.kind) || have.has(i.id)), more = xs.length - top.length, on = xs.filter(i => have.has(i.id)).length; return `<fieldset><legend>${name}${on ? ` <small>${on} of yours</small>` : ''}</legend>${top.sort((a, b) => a.kind.localeCompare(b.kind)).map(i => `<button class="chip" data-act="have" data-v="${esc(i.id)}" aria-pressed="${have.has(i.id)}">${esc(i.kind)}</button>`).join('')}${more ? `<button class="chip more" data-act="wide" data-v="${k}">${more} more</button>` : ''}</fieldset>`; }).join('')}
    ${next.length ? `<h2 class="near">One more bottle opens up</h2><ul class="next">${next.map(([n, d]) => `<li><strong>${esc(n)}</strong> ${plural(d.length, 'drink')}, like ${esc(P.listed(d.slice(0, 2)))}</li>`).join('')}</ul>` : ''}
    ${have.size && soft.length ? `<p class="note">You haven’t ticked any ${esc(P.listed(soft).replace(/ and ([^,]*)$/, ' or $1'))}, so the usual ones are taken as easy to get, and each drink says what else it needs. Tick one and that shelf counts too.</p>` : ''}
    ${foot(`<span class="left" role="status">${have.size ? `${plural(have.size, 'bottle')}. ${pref.only ? 'You get only the' : 'You can pour'} ${plural(full, 'drink')}${pref.only ? ' you can pour' : ''}.` : 'Nothing ticked yet'}</span><button class="go" data-act="bar">${have.size && pref.only ? `Pick from ${plural(full, 'drink')}` : 'Find drinks'}</button>`)}</div>`;
}
function paste(text) {
  const miss = []; let n = 0; for (const raw of text.split(/[\n,;]+/)) {
    const t0 = raw.replace(/\(.*?\)|\b\d+(\.\d+)?\s*(ml|l|oz|btl|bottles?|cases?|x)\b/gi, ' ').replace(/^[\s\d.*•-]+|[\s\d]+$/g, '').replace(/\s+/g, ' ').trim(); if (!t0) continue; const t = K.stocked(t0);
    const i = K.item(t), k = E.strip(t), hit = SHELF.find(x => x.id === i.id) || SHELF.find(x => E.strip(x.name) === k || E.strip(x.kind) === k) || (k.length > 4 && SHELF.find(x => E.strip(x.name).startsWith(k) || k.startsWith(E.strip(x.kind))));
    if (hit) { if (!pref.have.includes(hit.id)) pref.have.push(hit.id); n++; } else if (i.shelf !== 'spirits' || i.spirit) { if (!pref.extra.includes(t)) pref.extra.push(t); n++; } else miss.push(t);
  }
  S.paste = `Added ${plural(n, 'bottle')}.${miss.length ? ` Not sure what these are: ${miss.join(', ')}. Try the type, like “${miss[0]} gin”.` : ''}`; if (n > 0) mineOnly(true); keep(); load();
}

// ---- every drink, by name ----
const keptList = () => [...pref.saved.map(revive), ...POOL.filter(c => pref.fav.includes(c.k))];
function matches() {
  const from = S.kept ? keptList() : [...pref.saved.map(revive), ...POOL], q = E.strip(S.q).split(' ').filter(Boolean), by = (a, b) => a.d.name.localeCompare(b.d.name); if (!q.length) return from.sort(by);
  const text = c => E.strip([c.d.name, ...c.d.lines.map(l => l.name), ...c.spirits.map(s => K.SP[s] ? K.SP[s].name : '')].join(' ')), rank = c => { const n = E.strip(c.d.name); return n.startsWith(q[0]) ? 0 : n.includes(q[0]) ? 1 : 2; };
  return from.map(c => [c, text(c)]).filter(([, t]) => q.every(w => t.includes(w))).map(p => p[0]).sort((a, b) => rank(a) - rank(b) || by(a, b));
}
function findList() {
  const l = matches(), show = l.slice(0, S.most); S.ring = l.map(c => c.k);
  $('#hits').innerHTML = `<p class="sub" role="status">${l.length ? plural(l.length, 'drink') : S.kept && !S.q ? 'Nothing kept yet. Open any drink and press Keep it.' : `Nothing called that, and nothing made with it.`}</p><ol class="rows plain">${show.map(c => row(c, 'balance')).join('')}</ol>${l.length > show.length ? `<button class="go alt" data-act="most">Show ${Math.min(40, l.length - show.length)} more</button>` : ''}`; thumbs();
}
function findScreen() {
  liquid(0, []); const n = keptList().length;
  $('#view').innerHTML = `${bar()}<div class="q lookup"><h1>Look up a drink</h1><div class="ask"><input id="q" type="search" value="${esc(S.q)}" placeholder="A name, a bottle or a flavor" aria-label="Search every drink by name or ingredient" autocomplete="off" enterkeyhint="search">${seg('kept', [['', 'All'], ['1', `Kept${n ? ' ' + n : ''}`]], S.kept ? '1' : '')}</div><div id="hits"></div>${foot('<button class="go alt" data-act="bar">Read a guest</button>', 'phone')}</div>`; findList();
}

// ---- moving around ----
const SCREEN = { showit, mine, menu: menuScreen, stock: stockScreen, find: findScreen, home, bar: barStep, results, ask, tick, drink, card };
// The browser's own Back button, and a swipe on a phone, go back one step in the app. Each step is one entry, numbered by how deep it is.
let depth = (history.state && history.state.n) || 0, live = true;
function pop() { const p = S.back.pop(); if (!p) return ACT.home(); const back = S.back, now = S.made; S = { ...fresh(), ...JSON.parse(p), back }; S.a = P.settled({ ...P.EMPTY(), ...S.a }); S.made = S.made.map(m => now.find(x => x.k === m.k) || m); }
addEventListener('popstate', e => { const n = (e.state && e.state.n) || 0; depth = n; if (S.back.length <= n) return trail(); while (S.back.length > n) pop(); show(); });
function trail() { const want = S.back.length; if (!live || want === depth) return; const was = depth; depth = want; try { if (want > was) for (let i = was + 1; i <= want; i++) history.pushState({ n: i }, ''); else history.go(want - was); } catch { live = false; } }
// The phone stays awake while a recipe is up.
let lock = null, shown = 0;
async function awake() { const on = ['card', 'drink', 'showit'].includes(S.at); try { if (on && !lock && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); if (!['card', 'drink', 'showit'].includes(S.at)) lock.release(); } else if (!on && lock) lock.release(); } catch { /* not on this phone */ } }
// A phone drops the page when it is put away mid-shift. Come back to the same place.
const HERE = KEY + '-here';
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') return awake(); const { q, ...s } = S; s.y = scrollY; try { localStorage.setItem(HERE, JSON.stringify({ t: Date.now(), s })); } catch { /* full or private */ } });
const resume = () => { try { const h = JSON.parse(localStorage.getItem(HERE)); return h && Date.now() - h.t < 9e5 && SCREEN[h.s.at] && h.s.at !== 'home' && (SOLO || history.state && history.state.n) ? h.s : null; } catch { return null; } };
function show(top = true) { SCREEN[S.at](); trail(); document.body.dataset.at = S.at; const h = { bar: 'bar', results: 'bar', card: 'drinks', stock: 'mybar', find: 'drinks', home: '' }[S.at] ?? 'guest'; if (location.hash.slice(1) !== h) { try { history.replaceState(history.state, '', h ? '#' + h : location.pathname + location.search); } catch { /* the frame may refuse */ } } document.body.classList.toggle('home', S.at === 'home'); awake(); shown = performance.now(); if (top) { scrollTo(0, S.y || 0); ($('#view h1[tabindex]') || $('#view')).focus({ preventScroll: true }); } }
const snap = () => { const { back, q, ...s } = S; return JSON.stringify({ ...s, y: scrollY }); };
function go(at, o = {}) { const back = [...S.back, snap()]; S = { ...S, y: 0, ...o, at, back }; show(); }
const redraw = sel => redo(sel);
function redo(sel) { const y = scrollY; show(false); scrollTo(0, y); const b = sel && $(sel); b && b.focus({ preventScroll: true }); }
const start = at => { S = { ...fresh(), back: [snap()], at }; show(); };
const ACT = {
  home: () => { S = fresh(); show(); }, bar: () => { if (!locked('Reading a guest is part of the full app.')) start('bar'); }, ask: () => start('ask'), tick: () => start('tick'), stock: () => { if (!locked('Your own bar is part of the full app.')) go('stock'); }, find: () => { if (locked('The recipe book is part of the full app.')) return; start('find'); $('#q').focus(); },
  menu: () => start('menu'), askmenu: () => { start('ask'); S.src = 'menu'; show(false); }, offmenu: () => { S.src = ''; Object.assign(S, { seen: [] }); redo('#place'); }, nomenu: () => { pref.menu = null; keep(); readCard(); S.note = ''; show(); }, typed: () => { const t = $('#words').value; S.typed = takeMenu(t) ? '' : t; show(false); }, scan: async () => {
    if (busy || pref.scans >= FREE && !sameMenu() && locked('You have used your three free menus.')) return; busy = true;
    try { const pages = await NATIVE.scan(); if (pages && pages.length) takeMenu(pages.flatMap(p => [...O.laid(p), { t: '' }]), true); else say(''); }
    catch (e) { S.note = /picture/.test(String(e && e.message || e)) ? 'That picture wouldn’t open. If it’s in iCloud, open it in Photos first, or try a screenshot of it.' : 'The camera didn’t open. Check that Surprise me may use it, in Settings.'; show(false); } busy = false;
  },
  likes: () => { likesForm(); $('#about').scrollTop = 0; }, like: v => {
    const i = pref.log.findIndex(e => e.k === v), e = pref.log[i], c = byKey(v); if (e && e.like && !visits(e).length) pref.log.splice(i, 1); else if (e) { e.v = e.v > 0 ? 0 : 1; } else if (c) pref.log.unshift({ k: v, name: c.d.name, v: 1, t: Date.now(), like: true });
    keep(); buzz(); const b = [...document.querySelectorAll('#about [data-act=like]')].find(x => x.dataset.v === v); b && b.setAttribute('aria-pressed', liked(v));
  },
  liked: () => { const n = $('#lk-name').value.trim(), c = n && byKey(E.strip(n)); if (n && !c) { $('#lk-say').textContent = `I don’t know the ${n}. Pick the closest one from the list.`; return; } if (c && !liked(c.k)) ACT.like(c.k); $('#about').close(); start('mine'); }, mine: () => start('mine'), by: v => { S.by = v; redo(`[data-act=by][data-v="${v}"]`); }, log: v => { const i = v.indexOf('|'); logForm(v.slice(i + 1), +v.slice(0, i)); },
  star: v => { $('#lg-say').textContent = ''; L.stars = L.stars === +v ? 0 : +v; $('#about').querySelectorAll('.stars button').forEach((b, i) => b.setAttribute('aria-pressed', i < L.stars)); buzz(); }, here: v => { $('#lg-bar').value = v; },
  savelog: () => {
    const val = id => { const f = $(id); return f ? f.value.trim().replace(/\s+/g, ' ') : ''; }, bar = val('#lg-bar'), note = val('#lg-note'), typed = val('#lg-name'); let k = L.k, name = '';
    if (!k) { if (!typed) { $('#lg-say').textContent = 'Type the drink’s name first.'; return $('#lg-name').focus(); } const c = byKey(E.strip(typed)); k = c ? c.k : 'own:' + E.strip(typed); name = c ? c.d.name : typed; }
    if (!bar && !note && !L.stars) { $('#lg-say').textContent = 'Add a rating, a bar or a note.'; return; }
    let e = pref.log.find(x => x.k === k); if (!e) { const c = get(k); e = { k, name: name || c.d.name, v: 0, t: Date.now() }; pref.log.unshift(e); pref.log.length = Math.min(pref.log.length, 300); }
    const now = Date.now(), old = L.n >= 0 && visits(e)[L.n], x = { bar: bars().find(b => b.toLowerCase() === bar.toLowerCase()) || bar, note, stars: L.stars, t: old ? old.t : now }; if (old) e.at[L.n] = x; else { e.at = [x, ...visits(e)].slice(0, 20); e.t = now; }
    settle(e); if (pref.wait && pref.wait.k === k && L.stars) pref.wait = null; keep(); buzz(); $('#about').close(); S.at === 'mine' ? show(false) : S.at === 'home' && redo('.huge');
  },
  droplog: () => { const e = pref.log.find(x => x.k === L.k); e.at.splice(L.n, 1); settle(e); keep(); $('#about').close(); show(false); },
  mytaste: () => { start('ask'); reveal(); show(); }, tell: async (_, b) => { const p = tasteOf(), text = `My taste in cocktails: ${[T.say(p), T.more(p)].join(' ').replace(/You keep/g, 'I keep').replace(/You /g, 'I ').trim()} What should I try?`; try { if (NATIVE) return NATIVE.share(text, ''); if (navigator.share) return await navigator.share({ text }); await navigator.clipboard.writeText(text); b.textContent = 'Copied, paste it anywhere'; } catch (e) { if (!e || e.name !== 'AbortError') b.textContent = 'Sharing is blocked here'; } }, swapmenu: k => go('drink', { drink: k, seen: [k], a: P.EMPTY(), src: 'menu', spare: [], from: 'ask' }), swap: k => { const no = S.at === 'drink' ? [...new Set([...(S.no || []), S.drink])] : []; go('drink', { drink: k, no, alone: false, seen: [...new Set([...S.seen, k])], spare: [], from: S.from || 'ask' }); S.spare = spares(get(k)); show(); }, none: () => {}, showit: () => go('showit'), forget: k => { pref.log = pref.log.filter(e => e.k !== k); keep(); redo('.mine h1'); },
  likeit: k => { const c = byKey(k), n = c.x.notes.map(x => F.NOTES.find(y => y[0] === x)[2]).filter(Boolean); start('ask'); Object.assign(S, { near: k, a: { ...P.EMPTY(), styles: [c.x.shape], palate: P.palateOf(c), groups: [...new Set(n)].slice(0, 2), spirits: c.spirits.includes('zero') ? ['zero'] : [] }, like: c.d.name }); reveal(); show(); },
  same: k => { start('ask'); Object.assign(S, { at: 'drink', from: 'ask', drink: k, seen: [k], spare: [] }); S.spare = spares(byKey(k)); show(); },
  got: () => { const c = get(S.drink), k = c.menu && c.known ? c.k.replace(/^menu:/, '') : c.k, e = { k, name: c.d.name, v: 0, t: Date.now() }, i = pref.log.findIndex(x => x.k === k); if (i >= 0) e.v = pref.log.splice(i, 1)[0].v; if (c.menu && !c.known) e.items = c.d.lines.map(l => l.name); pref.log.unshift(e); pref.log.length = Math.min(pref.log.length, 300); pref.wait = { k, name: c.d.name, t: Date.now() }; keep(); buzz(); $('#about').innerHTML = `<h2 id="ab-h" tabindex="-1" autofocus>Enjoy it</h2><p>It’s in My drinks. Next time you open the app, I’ll ask how it was.</p><button class="txt" data-act="log" data-v="-1|${esc(k)}">Add the bar and a note</button><p class="note">Pace yourself, have some water, and never drink and drive.</p><button class="go" data-act="shut">Done</button>`; $('#about').showModal(); },
  rate: v => { const at = v.indexOf('|'), k = v.slice(at + 1), e = pref.log.find(x => x.k === k) || pref.wait && { k, name: pref.wait.name, t: pref.wait.t }; if (!e) return; if (!pref.log.includes(e)) pref.log.unshift(e); e.v = +v.slice(0, at); if (pref.wait && pref.wait.k === k) pref.wait = null; if (NATIVE && e.v > 0 && !pref.asked && pref.log.filter(x => x.v > 0).length >= 3) { pref.asked = true; NATIVE.happy(); } keep(); buzz(); if ($('#about').open) { $('#about').close(); return ACT.home(); } redo(S.at === 'home' ? '.huge' : `[data-act=rate][data-v="${CSS.escape(v)}"]`); },
  share: async (k, b) => { const c = get(k), url = c.menu && !c.known || c.made ? '' : `https://www.sapienzasystems.com/surprise-me/index.html#d/${D.slug(c.k.replace(/^menu:/, ''))}`, text = `You should try ${c.made ? 'this' : O.an(c.d.name) + ' ' + c.d.name}: ${O.parts(c.d)}.`; try { if (NATIVE) return NATIVE.share(text, url); if (navigator.share) return await navigator.share({ text, ...(url ? { url } : {}) }); await navigator.clipboard.writeText([text, url].filter(Boolean).join(' ')); b.textContent = 'Copied, paste it anywhere'; } catch (e) { if (!e || e.name !== 'AbortError') b.textContent = 'Sharing is blocked here'; } },
  buy: async (_, b) => { b.disabled = true; const r = await NATIVE.buy().catch(() => 'unavailable'); b.disabled = false; if (NATIVE.pro || r === 'paid') { NATIVE.pro = true; paidUp(); } else { const p = $('#paid'); if (p) p.textContent = PAY[r] || ''; } }, restore: async (_, b) => { if (await NATIVE.restore()) { NATIVE.pro = true; paidUp(); } else b.textContent = 'No purchase found on this Apple account'; }, refund: async (_, b) => { b.disabled = true; const r = await NATIVE.refund().catch(() => 'unavailable'); b.disabled = false; if (NATIVE.pro && r !== 'stopped') b.textContent = r === 'asked' ? 'Apple has your request and will email you' : 'The App Store didn’t answer. Try again later.'; }, most: () => { S.most += 40; findList(); }, wide: v => { S.wide = [...S.wide, v]; redo(`#view fieldset:nth-of-type(${1 + AISLE.findIndex(x => x[0] === v)}) .chip`); }, kept: v => { S.kept = !!v; S.most = 40; redo(`[data-act=kept][data-v="${v}"]`); }, settings: () => { settings(); $('#about').showModal(); },
  back: () => { if (live && depth) return history.back(); pop(); show(); },
  mode: v => { if (v === '1' && locked('The longer questions are part of the full app.')) return; pref.deep = v === '1'; keep(); const was = S.at === 'bar' && P.flow(v === '1' ? 'barquick' : 'bardeep', S.first)[S.step]; if (!pref.deep) Object.assign(S.a, { fines: [], pair: [], strength: S.a.strength === 'light' ? 'light' : '' }); S.step = was ? Math.max(0, STEPS().indexOf(was)) : S.step; if (S.at === 'ask' && S.step) { S.step = 0; S.a = { ...P.EMPTY(), spirits: P.limitOf(S.a) ? S.a.spirits : [], strength: S.a.strength === 'light' ? 'light' : '', avoid: S.a.avoid }; } if ($('#about').open) { settings(); $(`#about [data-act=mode][data-v="${v}"]`).focus(); } else redo(`[data-act=mode][data-v="${v}"]`); },
  mark: v => { if (mark(v)) return marked(); S.edit || S.step === STEPS().length - 1 ? ACT.results() : go('bar', { step: S.step + 1, a: structuredClone(S.a) }); },
  step: v => go('bar', { step: +v, a: structuredClone(S.a), edit: S.at === 'results' || S.edit }), next: () => S.step < STEPS().length - 1 ? go('bar', { step: S.step + 1, a: structuredClone(S.a) }) : ACT.results(), multi: () => { pref.multi = !pref.multi; keep(); redo('[data-act=multi]'); },
  usual: i => { const [like, x] = USUAL[i], a = { ...P.EMPTY(), ...structuredClone(x) }; if (S.at === 'bar') return ACT.results(null, null, a, like); S.back.push(snap()); Object.assign(S, { a, like, made: [], seen: [], from: 'ask' }); reveal(); show(); }, enough: () => { S.back.push(snap()); Object.assign(S, { made: [], seen: [] }); reveal(); show(); },
  nudge: way => {
    const eased = way === 'lighter' || way !== 'stronger' && S.eased; if (S.at !== 'drink') { const a = nudged(S.a, way); ACT.results(null, null, a); S.eased = eased; results(); return; }
    const c = get(S.drink), a = P.settled(nudged(S.a, way, { palate: P.palateOf(c), strength: P.strengthOf(c) })); S.back.push(snap()); Object.assign(S, { a, eased, asked: S.like ? [...new Set([...(S.asked || []), WAYS.find(w => w[0] === way)[1]])] : [], near: '', made: S.made.filter(m => m.k === c.k), seen: [c.k], y: 0 }); if (!draw()) { S.alone = true; if (!P.allowed(c, a)) S.drink = ''; } show();
  },
  wet: () => { S.back.push(snap()); Object.assign(S, { wet: true, dry: false, seen: [], a: { ...S.a, spirits: [] } }); if (!draw()) S.drink = ''; show(); },
  nomenupick: () => { S.back.push(snap()); Object.assign(S, { src: '', seen: [] }); if (!draw()) S.drink = ''; show(); },
  allbar: () => { mineOnly(false); keep(); load(); S.made = []; results(); },
  drop: k => ACT.results(null, null, { ...structuredClone(S.a), [k]: k === 'avoid' ? [] : '' }), deal: () => { S.deal++; if (S.made.length <= S.deal) invent(1); results(); const t = $('.top3'); t && t.scrollIntoView({ block: 'nearest' }); $('[data-act=deal]')?.focus({ preventScroll: true }); }, adjust: () => { $('#about').innerHTML = controls() + '<button class="go" data-act="shut">Done</button>'; $('#about').showModal(); },
  many: v => { S.many = +v; redo(`[data-act=many][data-v="${v}"]`); }, onward: () => { const i = S.ring.indexOf(S.card); Object.assign(S, { card: S.ring[(i + 1) % S.ring.length], y: 0 }); card(true); scrollTo(0, 0); $('#view').focus({ preventScroll: true }); }, install: () => { $('#about').innerHTML = INSTALL; $('#about').showModal(); },
  results: (_, __, a = structuredClone(S.a), like = '') => go('results', { a, like, axis: '', made: [], deal: 0, edit: false }), again: () => start(S.at === 'results' ? 'bar' : S.from || 'ask'),
  open: k => go('card', { card: k, many: 1 }), cousin: k => go('card', { card: k, many: 1, ring: [] }),
  more: () => { const r = invent(3); results(); if (r.length) jump(r[0].k); },
  first: () => { S.first = 'spirit'; show(); }, newone: () => { if (locked('Inventing drinks is part of the full app.')) return; const was = snap(), r = invent(1, S.a); if (r.length) { S.back.push(was); S.alone = false; S.drink = r[0].k; S.seen.push(r[0].k); drink(true); scrollTo(0, 0); $('#view').focus({ preventScroll: true }); } else { const b = $('[data-act=newone]'); b.textContent = P.limitOf(S.a) ? 'Nothing new stays inside that limit' : 'That’s every idea for those answers'; b.disabled = true; } },
  sense: v => { const c = get(S.drink), a = { ...S.a, fines: S.a.fines.includes(v) ? [] : [v] }; S.back.push(snap()); Object.assign(S, { a, near: '', seen: a.fines.length && F.hasFine(c, v) ? [] : [c.k], y: 0 }); if (!draw()) S.alone = true; show(); },
  trade: v => { const i = v.indexOf('|'), c = get(v.slice(i + 1)); c && tradeForm(c, +v.slice(0, i)); },
  put: v => {
    const [i, j] = v.split('|'), c = get(v.split('|').slice(2).join('|')), t = c && tradesOf(c, +i)[+j], m = t && TRADE.put(c, +i, t); if (!m || !P.allowed(m, held(S.a))) return; $('#about').close(); const made = [...S.made.filter(x => x.k !== m.k), m];
    if (S.at === 'drink') go('drink', { made, drink: m.k, near: '', alone: false, seen: [...new Set([...S.seen, m.k])], spare: [], from: S.from || 'ask' }); else go('card', { made, card: m.k, ring: [] });
  },
  tweak: v => { const [way, k] = v.split('|'), c = get(k), u = c && K.tweak(c, way), t = u && P.allowed(u, S.a) ? u : null; if (!t) { const b = document.querySelector(`[data-act=tweak][data-v="${CSS.escape(v)}"]`); b.textContent = way === 'sweeter' ? 'As sweet as it goes' : 'As dry as it goes'; b.disabled = true; return; } const i = S.made.findIndex(x => x.k === k); if (i >= 0) S.made[i] = t; const j = pref.saved.findIndex(x => x.k === k); if (j >= 0) { pref.saved[j] = { ...pref.saved[j], d: t.d, made: t.made }; keep(); load(); } redraw(`[data-act=tweak][data-v="${CSS.escape(v)}"]`); },
  save: k => { const c = get(k); if (!c.made) { pref.fav = pref.fav.includes(k) ? pref.fav.filter(x => x !== k) : [...pref.fav, k]; keep(); return redraw(`[data-act=save][data-v="${CSS.escape(k)}"]`); } const i = pref.saved.findIndex(s => s.k === k); if (i >= 0) { if (!S.made.some(x => x.k === k)) S.made.push({ ...c, saved: false }); pref.saved.splice(i, 1); } else pref.saved.push(clean({ k: c.k, key: c.key, d: c.d, spirits: c.spirits, made: c.made })); keep(); load(); redraw(`[data-act=save][data-v="${CSS.escape(k)}"]`); },
  copy: async (k, b) => { const c = get(k), t = [c.d.name, ...c.d.lines.map(l => `${amount(l)} ${l.name}`.trim()), [c.d.glass, howTo(c.d), c.d.garnish && 'Garnish: ' + c.d.garnish].filter(Boolean).join('. '), OWN && !c.made ? `${location.origin}${location.pathname}#d/${D.slug(c.k)}` : ''].filter(Boolean).join('\n'); try { await (NATIVE ? NATIVE.copy(t) : navigator.clipboard.writeText(t)); b.textContent = 'Copied'; } catch { b.textContent = 'Copying is blocked here'; } },
  have: v => { const x = pref.extra.findIndex(n => K.item(n).id === v); if (x >= 0) pref.extra.splice(x, 1); else pref.have = pref.have.includes(v) ? pref.have.filter(k => k !== v) : [...pref.have, v]; const on = pref.have.includes(v); if (!pref.have.length && !pref.extra.length) mineOnly(false); else if (on) mineOnly(true); keep(); load(); redo(`[data-act=have][data-v="${CSS.escape(v)}"]`); },
  fill: v => { pref.have = v === 'std' ? [...new Set([...pref.have, ...K.STANDARD.map(n => K.item(n).id)])] : v === 'all' ? SHELF.map(i => i.id) : []; if (v === 'none') { pref.extra = []; mineOnly(false); } else if (v === 'std') mineOnly(true); else mineOnly(false); keep(); load(); redo(`[data-act=fill][data-v="${v}"]`); }, paste: () => { paste($('#inv').value); redo('#inv'); },
  dice: () => { const l = P.fits(cs, S.a).filter(c => c.measured); if (l.length) go('card', { card: l[Math.floor(Math.random() * l.length)].k, many: 1 }); },
  answer: v => { const q = S.q; go('ask', { a: v === 'any' ? structuredClone(S.a) : P.put(S.a, q, q.opts.find(o => o.id === v)), step: S.step + 1, made: [], seen: [] }); },
  chip: v => { const [k, x] = v.split(':'); S.a = P.toggle(S.a, k, x); S.made = []; redo(`[data-act=chip][data-v="${v}"]`); },
  surprise: () => { S.back.push(snap()); S.seen = []; reveal(); show(); }, another: () => { const was = snap(); if (draw()) S.back.push(was); else S.alone = true; drink(true); scrollTo(0, 0); $('#view').focus({ preventScroll: true }); },
  wipe: (_, b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to erase it all'; return; } Object.assign(pref, { log: [], wait: null, menu: null, list: '', deep: false, amounts: true, have: [], extra: [], only: false, saved: [], fav: [], multi: false, open: '' }); keep(); clearTimeout(keep.t); push(); try { localStorage.removeItem(HERE); } catch { /* private window */ } load(); readCard(); $('#about').close(); ACT.home(); },
  adult: async (_, b) => { b.disabled = true; let r = ''; try { r = await NATIVE.age(); } catch { /* where no law asks, the person's own answer counts */ } b.disabled = false; if (r === 'minor') { b.remove(); return ACT.minor(); } pref.adult = true; keep(); $('#about').close(); }, minor: () => { $('#young').textContent = 'Then this one has to wait. Come back when you’re 21.'; },
  about: () => { $('#about').innerHTML = ABOUT; $('#about').open || $('#about').showModal(); $('#about').scrollTop = 0; }, shut: () => $('#about').close(),
};
const jump = k => { const r = document.getElementById('r-' + D.slug(k)); r && (r.scrollIntoView({ block: 'start', behavior: window.CALM ? 'auto' : 'smooth' }), r.querySelector('.head').focus({ preventScroll: true })); };
document.addEventListener('input', e => { if (e.target.id === 'q') { S.q = e.target.value; S.most = 40; return findList(); } if (e.target.id !== 'find') return; S.find = e.target.value; const at = e.target.selectionStart, y = scrollY; stockScreen(); scrollTo(0, y); const f = $('#find'); f.focus({ preventScroll: true }); try { f.setSelectionRange(at, at); } catch { /* fine */ } });
const CHANGE = { dry: t => { pref.dry = t.checked; keep(); S.seen = []; S.made = []; show(false); }, place: t => { pref.place = t.value; keep(); redo('#place'); }, shot: t => shot(t.files[0]), only: t => { mineOnly(t.checked); keep(); load(); S.made = []; S.at === 'results' ? (results(), $('#only')?.focus()) : redo('#only'); }, list: t => { pref.list = t.value; keep(); load(); }, open: t => { pref.open = t.value; keep(); }, amounts: t => { pref.amounts = t.checked; keep(); }, axis: t => { S.axis = t.value; results(); $('#axis')?.focus(); }, paper: t => { S.paper = t.checked; results(); $('#paper')?.focus(); } };
const ABOUT = `<h2 id="ab-h" tabindex="-1" autofocus>How drinks are sorted</h2><p>Every score is worked out from the recipe: how much sugar, citrus, bitter liqueur and alcohol is in the glass, and how far water or bubbles stretch it. Nobody tasted these for the app, so trust your palate over the number.</p><p>In a recipe, each line has a job. The core is what the drink is about, usually the spirit. The balance is the sweet and sour around it. The seasoning is bitters, herbs and rims. That way of reading a drink comes from the Death & Co team's book Cocktail Codex.</p><p>The questions go the way a good bartender reads a guest: the kind of drink, how dry, the flavor, and only then the bottle that carries it. Dryness is judged inside each style, because a dry sour and a dry Old Fashioned are different things.</p><p>A flavor counts by how strong it is: a hint, easy to taste, or out in front. A word can mean several things, so smoky can be mezcal, a peaty Scotch or a smoked tea, and you can say which. How sweet a balanced drink should be was learned from nearly 300 of the best recipes here, famous classics and award winners, then checked against recipes held back. Sugar comes from published figures for the bottles that have them, and from typical values for the rest.</p><p>New drinks start from a build that already works, like a Manhattan or a Collins. The app picks flavors that belong with the spirit, using classic pairings and what these recipes do, then moves the sweet and sour by quarter ounces until it lands where you asked. Nobody has tasted them. You should.</p><p>Published drinks come from the International Bartenders Association list, three old bar books (Jacques Straub 1913, Hugo Ensslin 1917 and The Savoy Cocktail Book 1930), Haus Alpenz, Bar Assistant’s open collection and other named sources, linked under each recipe. Metric recipes are rounded to the nearest quarter ounce. The old books measure in parts, glasses, jiggers and ponies, turned into ounces here, and spirit-only drinks are stirred where the books shake them. Bar Assistant’s collection is © 2026 Bar Assistant, used under the MIT License.</p><p>Sources: <a href="https://vinepair.com/articles/6-important-cocktails-recipe-guide/">VinePair on the six root cocktails</a>, <a href="https://fashioned.deathandcompany.com/pages/the-mr-potato-head-method">Death & Co on swapping ingredients</a>, <a href="https://punchdrink.com/articles/the-history-of-bartenders-choice-drinks-and-how-to-order/">Punch on bartender's choice</a>.</p><h3>Know your limit</h3><p>For people 21 and over. A strong cocktail can hold two or more standard drinks. Eat something, have water in between, and never drink and drive. Worried about your drinking or somebody else’s? In the US, SAMHSA’s helpline is free, private and open all day: <a href="tel:18006624357">1-800-662-4357</a>.</p>${OWN ? `<p><a href="${PRIVACY}">Privacy: what you tell the app stays on your phone</a></p>` : ''}<button class="go" data-act="shut">Close</button>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) { if (b.closest('.tile,.usual') && performance.now() - shown < 220) return; if (b.closest('#about') && ['nudge', 'dice'].includes(b.dataset.act)) $('#about').close(); ACT[b.dataset.act](b.dataset.v, b); trail(); } });
document.addEventListener('change', e => { const f = CHANGE[e.target.dataset.ch]; f && f(e.target); });
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || $('#about').open || /SELECT|INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const i = LET.indexOf(e.key.toUpperCase()), t = document.querySelectorAll('.tile'); if (e.key.length === 1 && i >= 0 && t[i]) { e.preventDefault(); t[i].click(); }
  else if (e.key === 'Enter' && !e.target.closest('button,a') || e.key === 'Enter' && e.target.closest('.tile[aria-pressed]')) { const g = $('.foot .go:last-child'); if (g) { e.preventDefault(); g.click(); } }
  else if (e.key === 'Backspace') { e.preventDefault(); S.at !== 'home' && ACT.back(); }
});
// The iPhone app asks once.
const grown = () => { if (!NATIVE || pref.adult) return; const a = $('#about'); a.innerHTML = '<h2 id="ab-h" tabindex="-1" autofocus>Are you 21 or older?</h2><p id="young">Surprise me picks alcoholic drinks, so it is for people of legal drinking age.</p><button class="go" data-act="adult">I’m 21 or older</button><button class="txt" data-act="minor">I’m not</button>'; a.oncancel = e => pref.adult || e.preventDefault(); a.open || a.showModal(); };
const boot = d => { const h = resume(); if (d && d.S && SCREEN[d.S.at]) S = { ...fresh(), ...d.S }; else if (h && !location.hash.startsWith('#d/')) S = { ...fresh(), ...h }; else if (location.hash === '#bar') S.at = 'bar'; else if (location.hash === '#guest') S.at = 'ask'; else if (location.hash === '#mybar') S.at = 'stock'; else if (location.hash === '#drinks') S.at = 'find'; else if (location.hash.startsWith('#d/')) { const c = POOL.find(x => D.slug(x.k) === location.hash.slice(3)); if (c) Object.assign(S, { at: 'card', card: c.k }); } else if (!location.hash && pref.open && (!NATIVE || NATIVE.pro || pref.open === 'ask') && SCREEN[pref.open]) S.at = pref.open; S.a = P.settled({ ...P.EMPTY(), ...S.a }); show(); connect(); grown(); };
PHONE.addEventListener('change', () => show(false));
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => { const { q, ...s } = S; return { S: s }; });
hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
})();
