// The screens. Behind the bar: pick, pick, a list on a scale. For guests: a few taps, one drink.
(function () {
const E = window.BT, F = window.FLAVOR, K = window.MAKE, P = window.PICK, D = window.DRAW, W = window.WORLD, esc = D.esc, $ = s => document.querySelector(s), LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
window.CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MENUS = Object.keys(window.MENUS).map(id => ({ id, ...window.MENUS[id], drinks: E.parseMenu(window.MENUS[id].text).drinks })).sort((a, b) => !!a.classic - !!b.classic || b.year - a.year).concat({ id: 'world', name: 'Published classics and winners', year: 0, classic: true, drinks: W.drinks(E) });
const OWN = window.OWN; // only in the public version: the bar's drinks, already scored, with no amounts
const KEY = 'surprise-me', kept = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const TRAINER = '/bartender-trainer';
const pref = { list: '', deep: false, amounts: true, have: [], extra: [], only: false, saved: [], fav: [], at: 0 };
const take = v => { for (const k in pref) if (v[k] !== undefined && typeof v[k] === typeof pref[k]) pref[k] = v[k]; if (!MENUS.some(m => m.id === pref.list)) pref.list = ''; };
take(kept);
const local = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch { /* private window: nothing to remember */ } };
const keep = () => { pref.at = Date.now(); local(); clearTimeout(keep.t); keep.t = setTimeout(push, 1200); };
// Signed in, the bar and the kept drinks also live in the person's own private space, so they follow them to other devices. Newest wins.
let doc = null; const clean = o => JSON.parse(JSON.stringify(o));
async function push() { if (doc) try { await doc.set(clean(pref)); } catch { /* still on this device; the next change tries again */ } }
async function connect() {
  if (OWN || !window.claude || !window.claude.use) return;
  try {
    const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = u && await u.id(); if (!d || !id) return;
    const ref = d.doc('data/users/' + id + '/bar'), snap = await Promise.race([ref.get(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 10000))]); if (snap.metadata && snap.metadata.fromCache) return;
    const v = snap.exists ? clean(snap.data()) : null; doc = ref; if (v && (v.at || 0) > pref.at) { take(v); local(); load(); if (S.at === 'home' || S.at === 'stock') show(false); } else if (pref.at) push();
  } catch { /* this device only */ }
}
const POOL = [...P.catalogue(MENUS), ...(OWN ? OWN.filter(o => !W.from[o.d.name]) : [])], LIB = K.learn(POOL), SHELF = K.shelves(POOL);
let cs, S, have, stock; // every drink in play; the screen's state; the bottles on the bar
const load = () => {
  have = new Set([...pref.have, ...pref.extra.map(n => K.item(n).id)]); const own = pref.only && have.size;
  stock = [...SHELF, ...pref.extra.map(n => K.item(n)).filter(i => !SHELF.some(x => x.id === i.id))].filter(i => !own || have.has(i.id));
  cs = [...(pref.list ? P.catalogue(MENUS, pref.list) : POOL), ...pref.saved.map(revive)].filter(c => !own || !K.missing(c.d, have).length);
};
const revive = s => ({ d: s.d, x: F.score(s.d), spirits: s.spirits, measured: true, k: s.k, list: 'Drinks you kept', lists: ['Drinks you kept'], year: 9999, key: s.key, made: s.made, saved: true });
const fresh = () => ({ at: 'home', step: 0, a: P.EMPTY(), first: '', axis: '', open: '', seen: [], drink: '', made: [], eased: [], seed: 1 + Math.floor(Math.random() * 1e6), back: [], paper: true, find: '', q: '', kept: false, most: 40, wide: [] });
load(); S = fresh();
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, can = () => OWN ? cs : cs.filter(c => c.measured), get = k => S.made.find(c => c.k === k) || cs.find(c => c.k === k) || POOL.find(c => c.k === k);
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
const bar = (right = '') => `<header class="top"><button class="txt" data-act="back">Back</button><button class="txt logo" data-act="home">Surprise me</button><span class="right">${right}</span></header>`;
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
const tile = (i, name, sub, act, v, on, n, multi, best, q) => { const pic = art(q, v); return `<button class="tile${pic ? '' : ' plain'}" data-act="${act}" data-v="${esc(v)}"${multi ? ` aria-pressed="${on}"` : ''}><b aria-hidden="true">${LET[i]}</b>${pic}<span class="t">${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}${best ? '<em>Great match</em>' : ''}</span>${n == null ? '' : `<i>${n}</i>`}</button>`; };
const glasses = () => document.querySelectorAll('.gl').forEach(e => { const c = POOL.find(x => x.d.name === e.dataset.m); c && e.append(picture(c.d)); });

function home() {
  liquid(0, []); const hero = POOL.find(x => x.d.name === 'Cosmopolitan') || POOL[0];
  $('#view').innerHTML = `<div class="doors">
    <section class="door bar"><div class="shelf" aria-hidden="true">${['Tito\'s', 'Roku Gin', 'Campari', 'Green Chartreuse', 'Zacapa Rum', 'Maker\'s Mark'].map(n => D.bottle({ name: n, shelf: E.shelfOf(n) }, true)).join('')}</div>
      <div class="say"><h2>Behind the bar</h2><p>Read the guest: style, dryness, flavor, spirit. See every drink that fits, and new ones built for them.</p><div class="btns"><button class="go" data-act="bar">Read a guest</button><button class="go alt" data-act="find">Look up a drink</button><button class="go alt" data-act="stock">${have.size ? `My bar: ${plural(have.size, 'bottle')}` : 'Set up my bar'}</button></div></div></section>
    <section class="door guest"><div class="hero" aria-hidden="true"></div>
      <div class="say"><h1>Surprise me</h1><p>Say what you’re in the mood for and get one drink picked, or invented, for you.</p><div class="btns"><button class="go" data-act="ask">Ask me</button><button class="go alt" data-act="tick">Tick a few things</button></div></div></section>
  </div><footer class="set"><button class="txt" data-act="settings">Settings</button><button class="txt" data-act="about">How drinks are sorted</button><a class="go alt" href="${TRAINER}"${OWN ? '' : ' target="_blank" rel="noopener"'}>Open Bartender Trainer</a>${OWN ? '<a class="by" href="/">By Sapienza Systems</a>' : ''}</footer>`;
  $('.hero').append(picture(hero.d));
}

function settings() {
  $('#about').innerHTML = `<h2 id="ab-h">Settings</h2><label class="f">Drinks from <select id="list" data-ch="list"><option value="">${OWN ? 'Every drink' : 'Every list'}</option>${MENUS.map(m => `<option value="${m.id}"${m.id === pref.list ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
    <div class="f">Questions ${seg('mode', [[0, 'Quick'], [1, 'In depth']], +pref.deep)}<small>In depth adds the exact flavor, what goes with it, strength, and what to leave out.</small></div>
    ${OWN ? '' : `<label class="chk"><input type="checkbox" id="amt" data-ch="amounts"${pref.amounts ? ' checked' : ''}> Show guests the amounts</label>`}<button class="go" data-act="shut">Done</button>`;
}

// ---- behind the bar ----
const STEPS = () => P.flow(pref.deep ? 'bardeep' : 'barquick', S.first), LOW = { light: 'Light', dark: 'Dark', smoky: 'Smoky', low: 'Less or no alcohol' };
const has = (a, q, o) => P.single(q.field) ? a[q.field] === o.id : o.put ? o.put.every(k => a[q.field].includes(k)) && a[q.field].length === o.put.length : a[q.field].includes(o.id);
const badge = n => n ? n : 'new';
function hintFor(q, a) {
  if (q.id === 'avoid') return 'Read from the recipes. For an allergy, check the bottles too.';
  if (q.id === 'spirit') { const c = P.carriers(a, LIB); return c.length ? `${P.listed(c.map(k => K.SP[k].name)).replace(/, (.)/g, ', $1')} carry those flavors best.` : 'Tap as many as they named.'; }
  if (q.id === 'flavor' && a.spirits.length) { const p = P.pairings(POOL, a.spirits); return p.length ? `With ${P.listed(a.spirits.map(s => K.SP[s].name))}, these recipes lean toward ${P.listed(p.map(x => F.SAY[x.key]))}.` : ''; }
  if (q.id === 'pair') return 'The six best matches for what they picked, from classic pairings and from these recipes.';
  return q.id === 'style' ? 'Tap as many as sound right. Skip anything they didn’t say.' : q.id === 'flavor' ? 'One or more. The number is how many drinks fit.' : '';
}
const baseOf = (q, a) => ({ ...a, [q.field]: P.single(q.field) ? '' : [], ...(q.field === 'groups' ? { fines: [], pair: [] } : {}) });
function tiles(q, a, act, multi) {
  const best = q.id === 'spirit' ? P.carriers(a, LIB) : [], base = baseOf(q, a); let side = '';
  const out = q.opts.map((o, i) => { const h = o.side && o.side !== side ? `<h2 class="side">${LOW[side = o.side]}</h2>` : ''; return h + tile(i, o.name, o.sub, act, o.id, has(a, q, o), !multi || q.id === 'avoid' ? null : badge(P.count(cs, P.put(base, q, o))), multi, best.includes(o.id), q.id); }).join('');
  return `<div class="tiles n${q.opts.length + (multi ? 0 : 1)} q-${q.id}">${out}${multi ? '' : tile(q.opts.length, q.any, '', act, 'any', 0, null, 0, 0, q.id)}</div>`;
}
const stepsNav = (steps, a) => steps.map((id, i) => { const t = P.Q[id](a, LIB), on = t.field === 'palate' || t.field === 'strength' ? !!a[t.field] : a[t.field].length; return `<button data-act="step" data-v="${i}"${i === S.step ? ' aria-current="step"' : ''}${on ? ' class="set-on"' : ''}>${t.tab}</button>`; }).join('');
const tally = n => n ? `${plural(n, 'drink')} ${n === 1 ? 'fits' : 'fit'}${n < 5 ? ', plus new ones' : ''}` : 'Nothing on the lists yet, so you’ll get new ones';
function barStep() {
  const steps = STEPS(); S.step = Math.min(S.step, steps.length - 1); const a = S.a, q = P.Q[steps[S.step]](a, LIB), last = S.step === steps.length - 1, n = P.count(cs, a);
  liquid(8 + 60 * S.step / steps.length, P.fits(cs, a));
  $('#view').innerHTML = `${bar(seg('mode', [[0, 'Quick'], [1, 'In depth']], +pref.deep))}<div class="q"><nav class="tabs" aria-label="Questions">${stepsNav(steps, a)}</nav><h1>${q.ask}</h1><p class="hint">${esc(hintFor(q, a))}</p>${tiles(q, a, 'mark', true)}
    <div class="foot"><span class="left" role="status">${tally(n)}</span>${last ? '' : `<button class="go alt" data-act="results">Show me now</button>`}<button class="go" data-act="next">${last ? 'Show the drinks' : 'Next'}</button></div></div>`; glasses();
}
// A tap changes only what it changed, so the pictures stay put.
function marked() {
  const steps = STEPS(), a = S.a, q = P.Q[steps[S.step]](a, LIB), n = P.count(cs, a); liquid(8 + 60 * S.step / steps.length, P.fits(cs, a));
  document.querySelectorAll('.tile').forEach((t, i) => t.setAttribute('aria-pressed', has(a, q, q.opts[i]))); $('.tabs').innerHTML = stepsNav(steps, a); $('.foot .left').textContent = tally(n);
}
function mark(v) {
  const q = P.Q[STEPS()[S.step]](S.a, LIB), a = S.a, f = q.field;
  if (P.single(f)) a[f] = a[f] === v ? '' : v; else a[f] = a[f].includes(v) ? a[f].filter(x => x !== v) : [...a[f], v];
  if (f === 'groups') { a.fines = a.fines.filter(k => !a.groups.length || a.groups.includes(F.FINES[k].group)); a.pair = []; }
}
const short = n => n.replace(/ (Juice|Liqueur)$/, ''), what = d => d.lines.filter(l => l.unit !== 'rinse' && l.shelf !== 'bitters').map(l => short(l.name)).join(', ');
const amount = l => l.unit === 'add' && !l.note ? '' : l.unit === 'top' ? 'Top' : E.pour(l).replace(/^./, m => m.toUpperCase());
function spec(c, show = true, jobs = true) {
  const d = c.d, how = OWN && !c.measured ? [] : [['Glass', d.glass], ['Ice', d.ice], ['Method', d.method], ['Garnish', d.garnish]].filter(x => x[1]);
  return `<div class="spec">${show && !c.measured ? `<p class="note">${OWN ? 'A house recipe, so the amounts aren\u2019t shown.' : 'This one comes from a printed menu, which didn\'t give amounts.'}</p>` : ''}<ul class="pours${show && c.measured ? '' : ' bare'}">${d.lines.map(l => `<li>${show && c.measured ? `<b>${esc(amount(l))}</b>` : ''}<span>${esc(l.name)}${(show && c.measured) || !['rim', 'rinse'].includes(l.unit) ? '' : ' ' + l.unit}</span>${jobs ? `<em>${P.job(l, d)}</em>` : ''}</li>`).join('')}</ul>${how.length ? `<dl>${how.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}${show ? '' : '<p class="note">Ask your bartender for this one by name.</p>'}</div>`;
}
const METERS = [['sweet', 'Sweet'], ['sour', 'Sour'], ['bitter', 'Bitter'], ['strong', 'Strong'], ['rich', 'Rich']];
const meters = c => `<div class="meters">${METERS.map(([k, n]) => `<div role="img" aria-label="${n}: ${Math.round(c.x[k])} out of 10"><span>${n}</span><i><b class="m-${k}" style="width:${c.x[k] * 10}%"></b></i></div>`).join('')}</div>`;
const notesOf = c => c.x.notes.map(n => F.SAY[n]);
// With a bar set up, each drink says what is missing.
function lacks(c) { if (!have.size || pref.only) return ''; const m = K.missing(c.d, have); return m.length > 3 ? '' : m.length ? `<small class="lack">You need ${esc(P.listed(m))}</small>` : '<small class="lack">You can pour this</small>'; }
const isKept = c => pref.fav.includes(c.k) || pref.saved.some(s => s.k === c.k);
const keepBox = (c, show = true) => `<div class="acts2"><button class="go alt" data-act="save" data-v="${esc(c.k)}" aria-pressed="${isKept(c)}">${isKept(c) ? 'Kept. Remove it' : 'Keep it'}</button>${show ? `<button class="go alt" data-act="copy" data-v="${esc(c.k)}">${c.measured ? 'Copy recipe' : 'Copy ingredients'}</button>` : ''}</div>`;
const goes = c => `<p class="with"><strong>Good with</strong> ${esc(P.food(c))}.</p>`;
function row(c, axis, off) {
  const open = S.open === c.k, t = c.x;
  return `<li class="row${open ? ' open' : ''}" id="r-${D.slug(c.k)}"><button class="head" data-act="open" data-v="${esc(c.k)}" aria-expanded="${open}"><span class="thumb" data-k="${esc(c.k)}"></span><span class="nm"><strong>${esc(c.d.name)}</strong><small>${esc(what(c.d))}</small>${c.made && !c.saved ? '<small class="off">New, not tasted yet</small>' : ''}${off ? `<small class="off">${esc(off)}</small>` : ''}${lacks(c)}</span>
    <span class="bal" role="img" aria-label="Sour ${Math.round(t.sour)}, sweet ${Math.round(t.sweet)} out of 10">${axis === 'balance' ? `<i class="so" style="width:${t.sour * 5}%"></i><i class="sw" style="width:${t.sweet * 5}%"></i>` : `<i class="one m-${axis}" style="width:${Math.max(2, P.AXES[axis].v(c) * 10)}%"></i>`}</span></button>
    ${open ? `<div class="behind"><p class="line">${esc(P.describe(c))}.${notesOf(c).length ? ` Tastes of ${esc(P.listed(notesOf(c)))}.` : ''}</p>${spec(c)}${meters(c)}${goes(c)}${c.made ? madeBox(c) : ''}${keepBox(c)}<p class="cous">Close to it: ${P.cousins(cs.length > 3 ? cs : POOL, c).map(o => `<button class="txt" data-act="cousin" data-v="${esc(o.k)}">${esc(o.d.name)}</button>`).join(' ')}</p>${c.made ? '' : `<p class="src">${source(c)}</p>`}</div>` : ''}</li>`;
}
function source(c) {
  const w = c.list === 'Published classics and winners' && W.from[c.d.name]; if (w) return `${w.by ? esc(w.by) + '. ' : ''}Recipe: <a href="${w.url}" target="_blank" rel="noopener">${esc(w.name)}</a>${/IBA|Difford/.test(w.name) ? ', rounded to the quarter ounce' : ''}.`;
  return OWN ? c.measured ? 'A classic.' : 'A house drink.' : `From ${esc(c.list)}${c.lists.length > 1 ? `. Also on ${esc(P.listed(c.lists.filter(l => l !== c.list).slice(0, 3)) || c.list)}` : ''}.`;
}
const madeBox = c => `<h2 class="sm">Why it should work</h2><ul class="why">${c.made.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul><p class="note">${c.saved ? 'You kept this one.' : 'Nobody has made this one yet. Taste it, then adjust.'}</p><div class="acts2"><button class="go alt" data-act="tweak" data-v="sweeter|${esc(c.k)}">Sweeter</button><button class="go alt" data-act="tweak" data-v="drier|${esc(c.k)}">Drier</button></div>`;
function results() {
  const a = S.a, axis = S.axis || P.axisFor(a), ok = c => S.paper || c.measured, all = P.fits(cs, a), list = P.order(all.filter(ok), axis), X = P.AXES[axis], few = list.length < 5; if (!S.made.length) invent(few ? 4 : 3);
  const close = list.length < 3 ? P.order(P.near(cs, a).filter(ok), axis).slice(0, 5) : [], paper = OWN ? 0 : all.filter(c => !c.measured).length; liquid(100, all.length ? all : S.made); let band = '';
  const WHY = { palate: 'Drier or sweeter than they asked', styles: 'A different style', flavor: 'A different flavor', pair: 'Without that partner', spirits: 'A different spirit', strength: 'A different strength' };
  const visiting = S.open && ![...list, ...close, ...S.made].some(c => c.k === S.open) && get(S.open);
  const fresh = S.made.length ? `<section class="fresh"><h2 class="near">New, built for this guest</h2><p class="sub">Put together from what ${OWN ? 'these' : 'your'} recipes do with these flavors${pref.only && have.size ? ', using only your bottles' : ''}.</p><ol class="rows plain">${S.made.map(c => row(c, axis)).join('')}</ol><button class="go alt" data-act="more">Three more</button></section>` : `<p class="none">${pref.only && have.size ? 'Your bar is missing something this needs. Add a bottle in My bar, or change an answer.' : 'Nothing new works for that mix. Change an answer.'}</p>`;
  $('#view').innerHTML = `${bar('<button class="txt" data-act="again">Start over</button>')}<div class="res"><aside><h1>${list.length ? plural(list.length, 'drink') : 'New drinks'}</h1><ul class="ans">${P.summary(a).map(s => `<li>${esc(s)}</li>`).join('') || '<li>Anything</li>'}</ul><button class="go alt" data-act="edit">Change answers</button>
    ${list.length > 1 ? `<label>Order <select id="axis" data-ch="axis">${Object.entries(P.AXES).map(([k, x]) => `<option value="${k}"${k === axis ? ' selected' : ''}>${x.name}</option>`).join('')}</select></label>` : ''}${have.size ? `<label class="chk"><input type="checkbox" id="only" data-ch="only"${pref.only ? ' checked' : ''}> Only what I can pour</label>` : ''}${paper ? `<label class="chk"><input type="checkbox" id="paper" data-ch="paper"${S.paper ? ' checked' : ''}> Include ${paper} without amounts</label>` : ''}${list.length > 1 ? '<button class="go alt" data-act="dice">Pick one for me</button>' : ''}</aside>
    <div class="scale x-${axis}">${visiting ? `<ol class="visit">${row(visiting, axis)}</ol>` : ''}${list.length ? '' : fresh}${list.length ? `${few ? '' : `<p class="end">${X.from}</p>`}<ol class="rows${few ? ' plain' : ''}">${list.map(c => { const b = P.bandOf(axis, c), h = few || b === band ? '' : `<li class="band"><h2>${b}</h2></li>`; band = b; return h + row(c, axis); }).join('')}</ol>${few ? '' : `<p class="end">${X.to}</p>`}${fresh}` : ''}
    ${close.length ? `<h2 class="near">Close, but one thing is off</h2><ol class="rows plain">${close.map(c => row(c, axis, WHY[P.misses(c, a)[0]])).join('')}</ol>` : ''}</div></div>`;
  thumbs();
}
let eye; function thumbs() { eye && eye.disconnect(); eye = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; eye.unobserve(e.target); const c = get(e.target.dataset.k); if (c && !e.target.firstChild) e.target.append(picture(c.d)); }), { rootMargin: '300px' }); document.querySelectorAll('.thumb').forEach(t => eye.observe(t)); }

// ---- for guests ----
function ask() {
  const steps = P.flow(pref.deep ? 'deep' : 'quick', S.first); if (S.step >= steps.length) return reveal(); const q = P.Q[steps[S.step]](S.a, LIB); S.q = q;
  liquid(8 + 70 * S.step / steps.length, P.fits(can(), S.a));
  $('#view').innerHTML = `${bar(seg('mode', [[0, 'Quick'], [1, 'In depth']], +pref.deep))}<div class="q"><ol class="dots" aria-label="Question ${S.step + 1} of ${steps.length}">${steps.map((_, i) => `<li${i < S.step ? ' class="did"' : i === S.step ? ' class="now"' : ''}></li>`).join('')}</ol><h1>${q.guest}</h1><p class="hint">${q.id === 'avoid' ? 'Read from the recipes. If you have an allergy, tell your bartender.' : !S.step && !S.first ? '<button class="txt" data-act="first">I’d rather start with the spirit</button>' : ''}</p>${tiles({ ...q, opts: q.opts.map(o => ({ ...o, sub: q.id === 'spirit' ? '' : o.sub })) }, S.a, 'answer', false)}</div>`; glasses();
}
const TICKS = () => ['style', 'palate', 'flavor', 'spirit'].map(id => { const q = P.Q[id](P.EMPTY(), LIB); return [{ style: 'Mood', palate: 'Taste', flavor: 'Flavor', spirit: 'Spirit' }[id], q.field, q.opts]; });
function tick() {
  const a = S.a, n = P.count(can(), a); liquid(n ? 22 : 10, P.fits(can(), a)); const on = (k, v) => Array.isArray(a[k]) ? a[k].includes(v) : a[k] === v;
  $('#view').innerHTML = `${bar()}<div class="q tick"><h1>Tick what sounds good</h1><p class="hint">Or tick nothing and take your chances.</p>${TICKS().map(([h, k, xs]) => `<fieldset><legend>${h}</legend>${xs.map(o => `<button class="chip" data-act="chip" data-v="${k}:${o.id}" aria-pressed="${on(k, o.id)}">${esc(o.name)}</button>`).join('')}</fieldset>`).join('')}
    <div class="foot"><span class="left" role="status">${n ? `${plural(n, 'drink')} to draw from` : 'Nobody makes that yet, so you’d get a new one'}</span><button class="go big" data-act="surprise">Surprise me</button></div></div>`;
}
// Too few real drinks to be a surprise: new ones join the draw.
// If even an invented drink can't meet every answer, let go of the least telling one and say so. Never what they left out, or the spirit.
const EASE = [['strength', '', 'the strength'], ['pair', [], 'the second flavor'], ['fines', [], 'the exact flavor'], ['palate', '', 'how dry it is'], ['groups', [], 'the flavor'], ['styles', [], 'the kind of drink']];
function draw() {
  const gather = a => { let l = P.fits(can(), a); if (l.length < 4) { if (!S.made.length) invent(4, a); l = [...l, ...S.made]; } return l; };
  let a = S.a, pool = gather(a); for (const [k, none, say] of EASE) { if (pool.length) break; if (!a[k].length) continue; a = { ...a, [k]: none }; S.eased.push(say); pool = gather(a); }
  if (S.eased.length) S.a = a; if (!pool.length) return false; let left = pool.filter(c => !S.seen.includes(c.k)); if (!left.length) { left = pool.length < 8 ? invent(3) : []; if (!left.length) { S.seen = pool.length > 1 ? [S.drink] : []; left = pool.filter(c => !S.seen.includes(c.k)); } } const c = left[Math.floor(Math.random() * left.length)]; S.drink = c.k; S.seen.push(c.k); return true; }
function reveal() { S.from = S.at === 'tick' ? 'tick' : S.at === 'ask' ? 'ask' : S.from; S.at = 'drink'; S.eased = []; if (!draw()) S.drink = ''; drink(true); }
function drink(anim) {
  const c = get(S.drink); if (!c) { $('#view').innerHTML = `${bar()}<div class="q"><h1>This bar can’t make that tonight</h1><p class="hint">Try one answer fewer, or ask your bartender.</p><button class="go" data-act="again">Start over</button></div>`; return; } const b = D.asBuilt(c.d), said = P.summary(S.a); liquid(100, [c]);
  $('#view').innerHTML = `${bar('<button class="txt" data-act="again">Start over</button>')}<article class="one"><div class="cup" aria-hidden="true"></div><div class="tell">${said.length ? `<ul class="ans" aria-label="You said">${said.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<h1>${esc(c.d.name)}</h1><p class="line">${S.eased.length ? `No drink had all of that, so this one lets go of ${esc(P.listed(S.eased))}. ` : ''}${c.made && !c.saved ? 'Invented for you just now. ' : ''}${esc(P.describe(c))}.${notesOf(c).length ? ` Tastes of ${esc(P.listed(notesOf(c)))}.` : ''}</p>${meters(c)}${spec(c, OWN || pref.amounts, false)}<div class="spec more">${goes(c)}${c.made ? madeBox(c) : ''}${keepBox(c, OWN || pref.amounts)}</div></div></article><div class="foot duo"><button class="go alt" data-act="newone">Make me a new one</button><button class="go" data-act="another">Another one</button></div>`;
  const g = new D.Glass($('.cup')); crop(g.svg, c.d); if (!anim || window.CALM) return g.set(b);
  g.set({ ...b, pours: b.pours.slice(0, 0), garnish: [], ice: b.ice }); setTimeout(() => g.svg.isConnected && g.set(b, true), 180);
}

// ---- my bar ----
const AISLE = [['spirits', 'Spirits'], ['liqueurs', 'Liqueurs and amari'], ['wine', 'Vermouth and wine'], ['bitters', 'Bitters'], ['syrups', 'Syrups and purées'], ['juices', 'Juices'], ['bubbles', 'Bubbles'], ['extras', 'Fresh, cream and coffee']];
const ODDS = /prebatch|no alcohol|mix$|\bNA\b|\boil$|rose water|worcestershire|hot sauce|soaked|gochujang|nori|^house /i;
function stockScreen() {
  const items = [...SHELF, ...pref.extra.map(n => ({ ...K.item(n), own: true })).filter(i => !SHELF.some(x => x.id === i.id))], q = E.strip(S.find), full = have.size ? POOL.filter(c => !K.missing(c.d, have).length).length : 0, next = have.size ? K.nextBottle(POOL, have) : [];
  liquid(0, []);
  $('#view').innerHTML = `${bar()}<div class="q stock"><h1>My bar</h1><p class="hint">Tap what you have. The app then shows what you can pour, and invents drinks from it.</p>
    <div class="row1"><button class="go alt" data-act="fill" data-v="std">Start with a standard bar</button><button class="go alt" data-act="fill" data-v="all">I have everything</button><button class="go alt" data-act="fill" data-v="none">Clear</button></div>
    <details${S.paste ? ' open' : ''}><summary>Paste an inventory list</summary><textarea id="inv" rows="5" aria-label="Your inventory, one bottle on each line" placeholder="One bottle on each line, like&#10;Maker's Mark&#10;Campari&#10;Fig syrup"></textarea><button class="go" data-act="paste">Add these</button><p class="note" role="status">${esc(S.paste || '')}</p></details>
    <label class="find">Find a bottle <input id="find" type="search" value="${esc(S.find)}" autocomplete="off"></label>
    ${AISLE.map(([k, name]) => { const xs = items.filter(i => i.shelf === k && (!q || E.strip(i.kind + ' ' + i.name).includes(q))); if (!xs.length) return ''; const all = q || S.wide.includes(k), top = all ? xs : xs.slice().sort((a, b) => ODDS.test(a.kind) - ODDS.test(b.kind) || (b.n || 0) - (a.n || 0)).filter((i, n) => n < 14 && !ODDS.test(i.kind) || have.has(i.id)), more = xs.length - top.length, on = xs.filter(i => have.has(i.id)).length; return `<fieldset><legend>${name}${on ? ` <small>${on} of yours</small>` : ''}</legend>${top.sort((a, b) => a.kind.localeCompare(b.kind)).map(i => `<button class="chip" data-act="have" data-v="${esc(i.id)}" aria-pressed="${have.has(i.id)}">${esc(i.kind)}</button>`).join('')}${more ? `<button class="chip more" data-act="wide" data-v="${k}">${more} more</button>` : ''}</fieldset>`; }).join('')}
    ${next.length ? `<h2 class="near">One more bottle opens up</h2><ul class="next">${next.map(([n, d]) => `<li><strong>${esc(n)}</strong> ${plural(d.length, 'drink')}, like ${esc(P.listed(d.slice(0, 2)))}</li>`).join('')}</ul>` : ''}
    <div class="foot"><span class="left" role="status">${have.size ? `${plural(have.size, 'bottle')}. You can pour ${plural(full, 'drink')}.` : 'Nothing ticked yet'}</span>${have.size ? `<label class="chk"><input type="checkbox" id="only" data-ch="only"${pref.only ? ' checked' : ''}> Only what I can pour</label>` : ''}<button class="go" data-act="bar">Find drinks</button></div></div>`;
}
function paste(text) {
  const miss = []; let n = 0; for (const raw of text.split(/[\n,;]+/)) {
    const t0 = raw.replace(/\(.*?\)|\b\d+(\.\d+)?\s*(ml|l|oz|btl|bottles?|cases?|x)\b/gi, ' ').replace(/^[\s\d.*•-]+|[\s\d]+$/g, '').replace(/\s+/g, ' ').trim(); if (!t0) continue; const t = K.stocked(t0);
    const i = K.item(t), k = E.strip(t), hit = SHELF.find(x => x.id === i.id) || SHELF.find(x => E.strip(x.name) === k || E.strip(x.kind) === k) || (k.length > 4 && SHELF.find(x => E.strip(x.name).startsWith(k) || k.startsWith(E.strip(x.kind))));
    if (hit) { if (!pref.have.includes(hit.id)) pref.have.push(hit.id); n++; } else if (i.shelf !== 'spirits' || i.spirit) { if (!pref.extra.includes(t)) pref.extra.push(t); n++; } else miss.push(t);
  }
  S.paste = `Added ${plural(n, 'bottle')}.${miss.length ? ` Not sure what these are: ${miss.join(', ')}. Try the type, like “${miss[0]} gin”.` : ''}`; pref.only = pref.only || n > 0; keep(); load();
}

// ---- every drink, by name ----
const keptList = () => [...pref.saved.map(revive), ...POOL.filter(c => pref.fav.includes(c.k))];
function matches() {
  const from = S.kept ? keptList() : [...pref.saved.map(revive), ...POOL], q = E.strip(S.q).split(' ').filter(Boolean), by = (a, b) => a.d.name.localeCompare(b.d.name); if (!q.length) return from.sort(by);
  const text = c => E.strip([c.d.name, ...c.d.lines.map(l => l.name), ...c.spirits.map(s => K.SP[s] ? K.SP[s].name : '')].join(' ')), rank = c => { const n = E.strip(c.d.name); return n.startsWith(q[0]) ? 0 : n.includes(q[0]) ? 1 : 2; };
  return from.map(c => [c, text(c)]).filter(([, t]) => q.every(w => t.includes(w))).map(p => p[0]).sort((a, b) => rank(a) - rank(b) || by(a, b));
}
function findList() {
  const l = matches(), show = l.slice(0, S.most), out = S.open && !show.some(c => c.k === S.open) && get(S.open);
  $('#hits').innerHTML = `<p class="sub" role="status">${l.length ? plural(l.length, 'drink') : S.kept && !S.q ? 'Nothing kept yet. Open any drink and press Keep it.' : `Nothing called that, and nothing made with it.`}</p>${out ? `<ol class="visit">${row(out, 'balance')}</ol>` : ''}<ol class="rows plain">${show.map(c => row(c, 'balance')).join('')}</ol>${l.length > show.length ? `<button class="go alt" data-act="most">Show ${Math.min(40, l.length - show.length)} more</button>` : ''}`; thumbs();
}
function findScreen() {
  liquid(0, []); const n = keptList().length;
  $('#view').innerHTML = `${bar()}<div class="q lookup"><h1>Look up a drink</h1><div class="ask"><input id="q" type="search" value="${esc(S.q)}" placeholder="A name, a bottle or a flavor" aria-label="Search every drink by name or ingredient" autocomplete="off" enterkeyhint="search">${seg('kept', [['', 'All'], ['1', `Kept${n ? ' ' + n : ''}`]], S.kept ? '1' : '')}</div><div id="hits"></div></div>`; findList();
}

// ---- moving around ----
const SCREEN = { stock: stockScreen, find: findScreen, home, bar: barStep, results, ask, tick, drink };
// The browser's own Back button, and a swipe on a phone, go back one step in the app. Each step is one entry, numbered by how deep it is.
let depth = 0, live = true;
function pop() { const p = S.back.pop(); if (!p) return ACT.home(); const back = S.back; S = { ...fresh(), ...JSON.parse(p), back }; }
addEventListener('popstate', e => { const n = (e.state && e.state.n) || 0; depth = n; if (S.back.length <= n) return trail(); while (S.back.length > n) pop(); show(); });
function trail() { const want = S.back.length; if (!live || want === depth) return; const was = depth; depth = want; try { if (want > was) for (let i = was + 1; i <= want; i++) history.pushState({ n: i }, ''); else history.go(want - was); } catch { live = false; } }
function show(top = true) { SCREEN[S.at](); trail(); document.body.dataset.at = S.at; const h = { bar: 'bar', results: 'bar', stock: 'mybar', find: 'drinks', home: '' }[S.at] ?? 'guest'; if (location.hash.slice(1) !== h) { try { history.replaceState(history.state, '', h ? '#' + h : location.pathname + location.search); } catch { /* the frame may refuse */ } } if (top) { scrollTo(0, 0); $('#view').focus({ preventScroll: true }); } }
const snap = () => { const { back, q, ...s } = S; return JSON.stringify(s); };
function go(at, o = {}) { const back = [...S.back, snap()]; S = { ...S, ...o, at, back }; show(); }
const redraw = sel => redo(sel);
function redo(sel) { const y = scrollY; show(false); scrollTo(0, y); const b = sel && $(sel); b && b.focus({ preventScroll: true }); }
const start = at => { S = { ...fresh(), back: [snap()], at }; show(); };
const ACT = {
  home: () => { S = fresh(); show(); }, bar: () => start('bar'), ask: () => start('ask'), tick: () => start('tick'), stock: () => go('stock'), find: () => { start('find'); $('#q').focus(); }, most: () => { S.most += 40; findList(); }, wide: v => { S.wide = [...S.wide, v]; redo(`#view fieldset:nth-of-type(${1 + AISLE.findIndex(x => x[0] === v)}) .chip`); }, kept: v => { S.kept = !!v; S.open = ''; S.most = 40; redo(`[data-act=kept][data-v="${v}"]`); }, settings: () => { settings(); $('#about').showModal(); },
  back: () => { if (live && depth) return history.back(); pop(); show(); },
  mode: v => { pref.deep = v === '1'; keep(); const was = S.at === 'bar' && P.flow(v === '1' ? 'barquick' : 'bardeep', S.first)[S.step]; if (!pref.deep) Object.assign(S.a, { fines: [], pair: [], strength: '', avoid: [] }); S.step = was ? Math.max(0, STEPS().indexOf(was)) : S.step; if (S.at === 'ask' && S.step) { S.step = 0; S.a = P.EMPTY(); } if ($('#about').open) { settings(); $(`#about [data-act=mode][data-v="${v}"]`).focus(); } else redo(`[data-act=mode][data-v="${v}"]`); },
  mark: v => { mark(v); marked(); }, step: v => go('bar', { step: +v, a: structuredClone(S.a) }), next: () => S.step < STEPS().length - 1 ? go('bar', { step: S.step + 1, a: structuredClone(S.a) }) : ACT.results(),
  results: () => go('results', { a: structuredClone(S.a), axis: '', open: '', made: [] }), edit: () => go('bar', { step: 0, a: structuredClone(S.a), open: '' }), again: () => start(S.at === 'results' ? 'bar' : S.from || 'ask'),
  open: v => { S.open = S.open === v ? '' : v; redo(`[data-act=open][data-v="${CSS.escape(v)}"]`); }, cousin: v => { S.open = v; SCREEN[S.at](); jump(v); },
  more: () => { const r = invent(3); results(); if (r.length) jump(r[0].k); },
  first: () => { S.first = 'spirit'; show(); }, newone: () => { S.back.push(snap()); const r = invent(1, S.a); if (r.length) { S.drink = r[0].k; S.seen.push(r[0].k); drink(true); scrollTo(0, 0); $('#view').focus({ preventScroll: true }); } else { const b = $('[data-act=newone]'); b.textContent = 'That’s every idea for those answers'; b.disabled = true; } },
  tweak: v => { const [way, k] = v.split('|'), c = get(k), t = c && K.tweak(c, way); if (!t) { const b = document.querySelector(`[data-act=tweak][data-v="${CSS.escape(v)}"]`); b.textContent = way === 'sweeter' ? 'As sweet as it goes' : 'As dry as it goes'; b.disabled = true; return; } const i = S.made.findIndex(x => x.k === k); if (i >= 0) S.made[i] = t; const j = pref.saved.findIndex(x => x.k === k); if (j >= 0) { pref.saved[j] = { ...pref.saved[j], d: t.d, made: t.made }; keep(); load(); } redraw(`[data-act=tweak][data-v="${CSS.escape(v)}"]`); },
  save: k => { const c = get(k); if (!c.made) { pref.fav = pref.fav.includes(k) ? pref.fav.filter(x => x !== k) : [...pref.fav, k]; keep(); return redraw(`[data-act=save][data-v="${CSS.escape(k)}"]`); } const i = pref.saved.findIndex(s => s.k === k); if (i >= 0) { if (!S.made.some(x => x.k === k)) S.made.push({ ...c, saved: false }); pref.saved.splice(i, 1); } else pref.saved.push(clean({ k: c.k, key: c.key, d: c.d, spirits: c.spirits, made: c.made })); keep(); load(); redraw(`[data-act=save][data-v="${CSS.escape(k)}"]`); },
  copy: async (k, b) => { const c = get(k), t = [c.d.name, ...c.d.lines.map(l => `${amount(l)} ${l.name}`.trim()), [c.d.glass, c.d.method, c.d.garnish && 'Garnish: ' + c.d.garnish].filter(Boolean).join('. '), OWN && !c.made ? `${location.origin}${location.pathname}#d/${D.slug(c.k)}` : ''].filter(Boolean).join('\n'); try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch { b.textContent = 'Copying is blocked here'; } },
  have: v => { const x = pref.extra.findIndex(n => K.item(n).id === v); if (x >= 0) pref.extra.splice(x, 1); else pref.have = pref.have.includes(v) ? pref.have.filter(k => k !== v) : [...pref.have, v]; if (!pref.have.length && !pref.extra.length) pref.only = false; keep(); load(); redo(`[data-act=have][data-v="${CSS.escape(v)}"]`); },
  fill: v => { pref.have = v === 'std' ? [...new Set([...pref.have, ...K.STANDARD.map(n => K.item(n).id)])] : v === 'all' ? SHELF.map(i => i.id) : []; if (v === 'none') { pref.extra = []; pref.only = false; } keep(); load(); redo(`[data-act=fill][data-v="${v}"]`); }, paste: () => { paste($('#inv').value); redo('#inv'); },
  dice: () => { const l = P.fits(cs, S.a).filter(c => (S.paper || c.measured) && c.k !== S.open); if (!l.length) return; const c = l[Math.floor(Math.random() * l.length)]; S.open = c.k; results(); jump(c.k); },
  answer: v => { const q = S.q; go('ask', { a: v === 'any' ? structuredClone(S.a) : P.put(S.a, q, q.opts.find(o => o.id === v)), step: S.step + 1, made: [], seen: [] }); },
  chip: v => { const [k, x] = v.split(':'), a = S.a; if (Array.isArray(a[k])) a[k] = a[k].includes(x) ? a[k].filter(y => y !== x) : [...a[k], x]; else a[k] = a[k] === x ? '' : x; S.made = []; redo(`[data-act=chip][data-v="${v}"]`); },
  surprise: () => { S.back.push(snap()); S.seen = []; reveal(); show(); }, another: () => { S.back.push(snap()); draw(); drink(true); scrollTo(0, 0); $('#view').focus({ preventScroll: true }); },
  about: () => { $('#about').innerHTML = ABOUT; $('#about').showModal(); }, shut: () => $('#about').close(),
};
const jump = k => { const r = document.getElementById('r-' + D.slug(k)); r && (r.scrollIntoView({ block: 'start', behavior: window.CALM ? 'auto' : 'smooth' }), r.querySelector('.head').focus({ preventScroll: true })); };
document.addEventListener('input', e => { if (e.target.id === 'q') { S.q = e.target.value; S.open = ''; S.most = 40; return findList(); } if (e.target.id !== 'find') return; S.find = e.target.value; const at = e.target.selectionStart, y = scrollY; stockScreen(); scrollTo(0, y); const f = $('#find'); f.focus({ preventScroll: true }); try { f.setSelectionRange(at, at); } catch { /* fine */ } });
const CHANGE = { only: t => { pref.only = t.checked; keep(); load(); S.made = []; redo('#only'); }, list: t => { pref.list = t.value; keep(); load(); }, amounts: t => { pref.amounts = t.checked; keep(); }, axis: t => { S.axis = t.value; results(); $('#axis').focus(); }, paper: t => { S.paper = t.checked; results(); $('#paper')?.focus(); } };
const ABOUT = `<h2 id="ab-h">How drinks are sorted</h2><p>Every score is worked out from the recipe: how much sugar, citrus, bitter liqueur and alcohol is in the glass, and how far water or bubbles stretch it. Nobody tasted these for the app, so trust your palate over the number.</p><p>In a recipe, each line has a job. The core is what the drink is about, usually the spirit. The balance is the sweet and sour around it. The seasoning is bitters, herbs and rims. That way of reading a drink comes from the Death & Co team's book Cocktail Codex.</p><p>The questions go the way a good bartender reads a guest: the kind of drink, how dry, the flavor, and only then the bottle that carries it. Dryness is judged inside each style, because a dry sour and a dry Old Fashioned are different things.</p><p>New drinks start from a build that already works, like a Manhattan or a Collins. The app picks flavors that belong with the spirit, using classic pairings and what these recipes do, then moves the sweet and sour by quarter ounces until it lands where you asked. Nobody has tasted them. You should.</p><p>Published drinks come from the International Bartenders Association list, Difford’s Guide, Punch and other named sources, linked under each recipe. Metric recipes are rounded to the nearest quarter ounce.</p><p>Sources: <a href="https://vinepair.com/articles/6-important-cocktails-recipe-guide/">VinePair on the six root cocktails</a>, <a href="https://fashioned.deathandcompany.com/pages/the-mr-potato-head-method">Death & Co on swapping ingredients</a>, <a href="https://punchdrink.com/articles/the-history-of-bartenders-choice-drinks-and-how-to-order/">Punch on bartender's choice</a>.</p><button class="go" data-act="shut">Close</button>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) { ACT[b.dataset.act](b.dataset.v, b); trail(); } });
document.addEventListener('change', e => { const f = CHANGE[e.target.dataset.ch]; f && f(e.target); });
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || $('#about').open || /SELECT|INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const i = LET.indexOf(e.key.toUpperCase()), t = document.querySelectorAll('.tile'); if (e.key.length === 1 && i >= 0 && t[i]) { e.preventDefault(); t[i].click(); }
  else if (e.key === 'Enter' && !e.target.closest('button,a') || e.key === 'Enter' && e.target.closest('.tile[aria-pressed]')) { const g = $('.foot .go:last-child'); if (g) { e.preventDefault(); g.click(); } }
  else if (e.key === 'Backspace') { e.preventDefault(); S.at !== 'home' && ACT.back(); }
});
const boot = d => { if (d && d.S && SCREEN[d.S.at]) S = { ...fresh(), ...d.S }; else if (location.hash === '#bar') S.at = 'bar'; else if (location.hash === '#guest') S.at = 'ask'; else if (location.hash === '#mybar') S.at = 'stock'; else if (location.hash === '#drinks') S.at = 'find'; else if (location.hash.startsWith('#d/')) { const c = POOL.find(x => D.slug(x.k) === location.hash.slice(3)); if (c) Object.assign(S, { at: 'find', q: c.d.name, open: c.k }); } show(); connect(); };
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => { const { q, ...s } = S; return { S: s }; });
hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
})();
