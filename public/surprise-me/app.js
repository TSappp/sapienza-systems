// The screens. Behind the bar: pick, pick, a list on a scale. For guests: a few taps, one drink.
(function () {
const E = window.BT, F = window.FLAVOR, K = window.MAKE, P = window.PICK, D = window.DRAW, W = window.WORLD, esc = D.esc, $ = s => document.querySelector(s), LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
window.CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MENUS = Object.keys(window.MENUS).map(id => ({ id, ...window.MENUS[id], drinks: E.parseMenu(window.MENUS[id].text).drinks })).sort((a, b) => !!a.classic - !!b.classic || b.year - a.year).concat({ id: 'world', name: 'Published classics and winners', year: 0, classic: true, drinks: W.drinks(E) });
const OWN = window.OWN; // only in the public version: the bar's drinks, already scored, with no amounts
const KEY = 'surprise-me', kept = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const TRAINER = '/bartender-trainer';
const pref = { list: '', deep: false, amounts: true, have: [], extra: [], only: false, saved: [], at: 0 };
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
const fresh = () => ({ at: 'home', step: 0, a: P.EMPTY(), first: '', axis: '', open: '', seen: [], drink: '', made: [], eased: [], seed: 1 + Math.floor(Math.random() * 1e6), back: [], paper: true, find: '' });
load(); S = fresh();
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, can = () => OWN ? cs : cs.filter(c => c.measured), get = k => S.made.find(c => c.k === k) || cs.find(c => c.k === k) || POOL.find(c => c.k === k);
// New drinks for these answers, each different from the ones already shown.
const invent = (n, a = S.a) => { const r = P.invent(POOL, a, { stock, lib: LIB, seed: S.seed++, n, skip: [...S.made, ...pref.saved].map(c => c.key), names: [...S.made, ...pref.saved].map(c => c.d.name) }); S.made.push(...r); return r; };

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
const tile = (i, name, sub, act, v, on, n, multi, best) => `<button class="tile" data-act="${act}" data-v="${esc(v)}"${multi ? ` aria-pressed="${on}"` : ''}><b>${LET[i]}</b><span>${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}${best ? '<em>Great match</em>' : ''}</span>${n == null ? '' : `<i>${n}</i>`}</button>`;

function home() {
  liquid(0, []); const hero = POOL.find(x => x.d.name === 'Bramble') || POOL[0];
  $('#view').innerHTML = `<div class="doors">
    <section class="door bar"><div class="shelf" aria-hidden="true">${['Tito\'s', 'Roku Gin', 'Campari', 'Green Chartreuse', 'Zacapa Rum', 'Maker\'s Mark'].map(n => D.bottle({ name: n, shelf: E.shelfOf(n) }, true)).join('')}</div>
      <div class="say"><h2>Behind the bar</h2><p>Read the guest: style, dryness, flavor, spirit. See every drink that fits, and new ones built for them.</p><button class="go" data-act="bar">Find drinks</button><button class="go alt" data-act="stock">${have.size ? `My bar: ${plural(have.size, 'bottle')}` : 'Set up my bar'}</button></div></section>
    <section class="door guest"><div class="hero" aria-hidden="true"></div>
      <div class="say"><h1>Surprise me</h1><p>Say what you’re in the mood for and get one drink picked, or invented, for you.</p><button class="go" data-act="ask">Ask me</button><button class="go alt" data-act="tick">Let me tick a few things</button></div></section>
  </div><footer class="set"><label>Drinks from <select id="list" data-ch="list"><option value="">${OWN ? 'Every drink' : 'Every list'}</option>${MENUS.map(m => `<option value="${m.id}"${m.id === pref.list ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
    <span class="how">Questions ${seg('mode', [[0, 'Quick'], [1, 'In depth']], +pref.deep)}</span>
    ${OWN ? '' : `<label class="chk"><input type="checkbox" id="amt" data-ch="amounts"${pref.amounts ? ' checked' : ''}> Show guests the amounts</label>`}<button class="txt" data-act="about">How drinks are sorted</button><a class="go alt" href="${TRAINER}"${OWN ? '' : ' target="_blank" rel="noopener"'}>Open Bartender Trainer</a>${OWN ? '<a class="by" href="/">By Sapienza Systems</a>' : ''}</footer>`;
  $('.hero').append(picture(hero.d));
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
  return q.id === 'style' ? 'Tap as many as sound right. Skip anything they didn’t say.' : '';
}
function tiles(q, a, act, multi) {
  const best = q.id === 'spirit' ? P.carriers(a, LIB) : [], base = { ...a, [q.field]: P.single(q.field) ? '' : [], ...(q.field === 'groups' ? { fines: [], pair: [] } : {}) }; let side = '';
  const pool = multi ? cs : can(), out = q.opts.map((o, i) => { const h = o.side && o.side !== side ? `<h2 class="side">${LOW[side = o.side]}</h2>` : ''; return h + tile(i, o.name, o.sub, act, o.id, has(a, q, o), q.id === 'avoid' ? null : badge(P.count(pool, P.put(base, q, o))), multi, best.includes(o.id)); }).join('');
  return `<div class="tiles n${q.opts.length + (multi ? 0 : 1)} q-${q.id}">${out}${multi ? '' : tile(q.opts.length, q.any, '', act, 'any')}</div>`;
}
function barStep() {
  const steps = STEPS(); S.step = Math.min(S.step, steps.length - 1); const a = S.a, q = P.Q[steps[S.step]](a, LIB), last = S.step === steps.length - 1, n = P.count(cs, a);
  liquid(8 + 60 * S.step / steps.length, P.fits(cs, a));
  $('#view').innerHTML = `${bar(seg('mode', [[0, 'Quick'], [1, 'In depth']], +pref.deep))}<div class="q"><nav class="tabs" aria-label="Questions">${steps.map((id, i) => { const t = P.Q[id](a, LIB), on = t.field === 'palate' || t.field === 'strength' ? !!a[t.field] : a[t.field].length; return `<button data-act="step" data-v="${i}"${i === S.step ? ' aria-current="step"' : ''}${on ? ' class="set-on"' : ''}>${t.tab}</button>`; }).join('')}</nav><h1>${q.ask}</h1><p class="hint">${esc(hintFor(q, a))}</p>${tiles(q, a, 'mark', true)}
    <div class="foot"><span class="left" role="status">${n ? `${plural(n, 'drink')} ${n === 1 ? 'fits' : 'fit'}${n < 5 ? ', plus new ones' : ''}` : 'Nothing on the lists yet, so you’ll get new ones'}</span>${last ? '' : `<button class="go alt" data-act="results">Show me now</button>`}<button class="go" data-act="next">${last ? 'Show the drinks' : 'Next'}</button></div></div>`;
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
function row(c, axis, off) {
  const open = S.open === c.k, t = c.x;
  return `<li class="row${open ? ' open' : ''}" id="r-${D.slug(c.k)}"><button class="head" data-act="open" data-v="${esc(c.k)}" aria-expanded="${open}"><span class="thumb" data-k="${esc(c.k)}"></span><span class="nm"><strong>${esc(c.d.name)}</strong><small>${esc(what(c.d))}</small>${c.made && !c.saved ? '<small class="off">New, not tasted yet</small>' : ''}${off ? `<small class="off">${esc(off)}</small>` : ''}</span>
    <span class="bal" role="img" aria-label="Sour ${Math.round(t.sour)}, sweet ${Math.round(t.sweet)} out of 10">${axis === 'balance' ? `<i class="so" style="width:${t.sour * 5}%"></i><i class="sw" style="width:${t.sweet * 5}%"></i>` : `<i class="one m-${axis}" style="width:${Math.max(2, P.AXES[axis].v(c) * 10)}%"></i>`}</span></button>
    ${open ? `<div class="behind"><p class="line">${esc(P.describe(c))}.${notesOf(c).length ? ` Tastes of ${esc(P.listed(notesOf(c)))}.` : ''}</p>${spec(c)}${meters(c)}${c.made ? madeBox(c) : ''}<p class="cous">Close to it: ${P.cousins(cs.length > 3 ? cs : POOL, c).map(o => `<button class="txt" data-act="cousin" data-v="${esc(o.k)}">${esc(o.d.name)}</button>`).join(' ')}</p>${c.made ? '' : `<p class="src">${source(c)}</p>`}</div>` : ''}</li>`;
}
function source(c) {
  const w = c.list === 'Published classics and winners' && W.from[c.d.name]; if (w) return `${w.by ? esc(w.by) + '. ' : ''}Recipe: <a href="${w.url}" target="_blank" rel="noopener">${esc(w.name)}</a>${/IBA|Difford/.test(w.name) ? ', rounded to the quarter ounce' : ''}.`;
  return OWN ? c.measured ? 'A classic.' : 'A house drink.' : `From ${esc(c.list)}${c.lists.length > 1 ? `. Also on ${esc(P.listed(c.lists.filter(l => l !== c.list).slice(0, 3)) || c.list)}` : ''}.`;
}
const madeBox = c => `<h3>Why it should work</h3><ul class="why">${c.made.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul><p class="note">${c.saved ? 'You kept this one.' : 'This drink is new. Taste it before it goes to a guest, then adjust.'}</p><div class="acts2"><button class="go alt" data-act="tweak" data-v="sweeter|${esc(c.k)}">Sweeter</button><button class="go alt" data-act="tweak" data-v="drier|${esc(c.k)}">Drier</button><button class="go alt" data-act="save" data-v="${esc(c.k)}">${pref.saved.some(s => s.k === c.k) ? 'Kept. Remove it' : 'Keep it'}</button><button class="go alt" data-act="copy" data-v="${esc(c.k)}">Copy recipe</button></div>`;
function results() {
  const a = S.a, axis = S.axis || P.axisFor(a), ok = c => S.paper || c.measured, all = P.fits(cs, a), list = P.order(all.filter(ok), axis), X = P.AXES[axis], few = list.length < 5; if (!S.made.length) invent(few ? 4 : 3);
  const close = list.length < 3 ? P.order(P.near(cs, a).filter(ok), axis).slice(0, 5) : [], paper = OWN ? 0 : all.filter(c => !c.measured).length; liquid(100, all.length ? all : S.made); let band = '';
  const WHY = { palate: 'Drier or sweeter than they asked', styles: 'A different style', flavor: 'A different flavor', pair: 'Without that partner', spirits: 'A different spirit', strength: 'A different strength' };
  const visiting = S.open && ![...list, ...close, ...S.made].some(c => c.k === S.open) && get(S.open);
  const fresh = S.made.length ? `<section class="fresh"><h2 class="near">New, built for this guest</h2><p class="sub">Put together from what ${OWN ? 'these' : 'your'} recipes do with these flavors${pref.only && have.size ? ', using only your bottles' : ''}.</p><ol class="rows plain">${S.made.map(c => row(c, axis)).join('')}</ol><button class="go alt" data-act="more">Three more</button></section>` : `<p class="none">${pref.only && have.size ? 'Your bar is missing something this needs. Add a bottle in My bar, or change an answer.' : 'Nothing new works for that mix. Change an answer.'}</p>`;
  $('#view').innerHTML = `${bar('<button class="txt" data-act="again">Start over</button>')}<div class="res"><aside><h1>${list.length ? plural(list.length, 'drink') : 'New drinks'}</h1><ul class="ans">${P.summary(a).map(s => `<li>${esc(s)}</li>`).join('') || '<li>Anything</li>'}</ul><button class="go alt" data-act="edit">Change answers</button>
    <label>Order <select id="axis" data-ch="axis">${Object.entries(P.AXES).map(([k, x]) => `<option value="${k}"${k === axis ? ' selected' : ''}>${x.name}</option>`).join('')}</select></label>${have.size ? `<label class="chk"><input type="checkbox" id="only" data-ch="only"${pref.only ? ' checked' : ''}> Only what I can pour</label>` : ''}${paper ? `<label class="chk"><input type="checkbox" id="paper" data-ch="paper"${S.paper ? ' checked' : ''}> Include ${paper} without amounts</label>` : ''}${list.length > 1 ? '<button class="go alt" data-act="dice">Pick one for me</button>' : ''}</aside>
    <div class="scale x-${axis}">${visiting ? `<ol class="visit">${row(visiting, axis)}</ol>` : ''}${list.length ? '' : fresh}${list.length ? `<p class="end">${X.from}</p><ol class="rows">${list.map(c => { const b = P.bandOf(axis, c), h = b === band ? '' : `<li class="band"><h2>${b}</h2></li>`; band = b; return h + row(c, axis); }).join('')}</ol><p class="end">${X.to}</p>${fresh}` : ''}
    ${close.length ? `<h2 class="near">Close, but one thing is off</h2><ol class="rows plain">${close.map(c => row(c, axis, WHY[P.misses(c, a)[0]])).join('')}</ol>` : ''}</div></div>`;
  thumbs();
}
let eye; function thumbs() { eye && eye.disconnect(); eye = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; eye.unobserve(e.target); const c = get(e.target.dataset.k); if (c && !e.target.firstChild) e.target.append(picture(c.d)); }), { rootMargin: '300px' }); document.querySelectorAll('.thumb').forEach(t => eye.observe(t)); }

// ---- for guests ----
function ask() {
  const steps = P.flow(pref.deep ? 'deep' : 'quick', S.first); if (S.step >= steps.length) return reveal(); const q = P.Q[steps[S.step]](S.a, LIB); S.q = q;
  liquid(8 + 70 * S.step / steps.length, P.fits(can(), S.a));
  $('#view').innerHTML = `${bar(seg('mode', [[0, 'Quick'], [1, 'In depth']], +pref.deep))}<div class="q"><h1>${q.guest}</h1><p class="hint">${q.id === 'avoid' ? 'Read from the recipes. If you have an allergy, tell your bartender.' : !S.step && !S.first ? '<button class="txt" data-act="first">I’d rather start with the spirit</button>' : ''}</p>${tiles({ ...q, opts: q.opts.map(o => ({ ...o, sub: q.id === 'spirit' ? '' : o.sub })) }, S.a, 'answer', false).replace(/<i>[^<]*<\/i>/g, '')}</div>`;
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
  const c = get(S.drink); if (!c) { $('#view').innerHTML = `${bar()}<div class="q"><h1>This bar can’t make that tonight</h1><p class="hint">Try one answer fewer, or ask your bartender.</p><button class="go" data-act="again">Start over</button></div>`; return; } const b = D.asBuilt(c.d); liquid(100, [c]);
  $('#view').innerHTML = `${bar('<button class="txt" data-act="again">Start over</button>')}<article class="one"><div class="cup" aria-hidden="true"></div><div class="tell"><h1>${esc(c.d.name)}</h1><p class="line">${S.eased.length ? `No drink had all of that, so this one lets go of ${esc(P.listed(S.eased))}. ` : ''}${c.made && !c.saved ? 'Invented for you just now. ' : ''}${esc(P.describe(c))}.${notesOf(c).length ? ` Tastes of ${esc(P.listed(notesOf(c)))}.` : ''}</p>${meters(c)}<div class="acts"><button class="go" data-act="another">Another one</button><button class="go alt" data-act="newone">Make me something new</button></div>${spec(c, OWN || pref.amounts, false)}${c.made ? `<div class="spec">${madeBox(c)}</div>` : ''}</div></article>`;
  const g = new D.Glass($('.cup')); crop(g.svg, c.d); if (!anim || window.CALM) return g.set(b);
  g.set({ ...b, pours: b.pours.slice(0, 0), garnish: [], ice: b.ice }); setTimeout(() => g.svg.isConnected && g.set(b, true), 180);
}

// ---- my bar ----
const AISLE = [['spirits', 'Spirits'], ['liqueurs', 'Liqueurs and amari'], ['wine', 'Vermouth and wine'], ['bitters', 'Bitters'], ['syrups', 'Syrups and purées'], ['juices', 'Juices'], ['bubbles', 'Bubbles'], ['extras', 'Fresh, cream and coffee']];
function stockScreen() {
  const items = [...SHELF, ...pref.extra.map(n => ({ ...K.item(n), own: true })).filter(i => !SHELF.some(x => x.id === i.id))], q = E.strip(S.find), full = have.size ? POOL.filter(c => !K.missing(c.d, have).length).length : 0, next = have.size ? K.nextBottle(POOL, have) : [];
  liquid(0, []);
  $('#view').innerHTML = `${bar()}<div class="q stock"><h1>My bar</h1><p class="hint">Tap what you have. The app then shows what you can pour, and invents drinks from it.</p>
    <div class="row1"><button class="go alt" data-act="fill" data-v="std">Start with a standard bar</button><button class="go alt" data-act="fill" data-v="all">I have everything</button><button class="go alt" data-act="fill" data-v="none">Clear</button></div>
    <details${S.paste ? ' open' : ''}><summary>Paste an inventory list</summary><textarea id="inv" rows="5" aria-label="Your inventory, one bottle on each line" placeholder="One bottle on each line, like&#10;Maker's Mark&#10;Campari&#10;Fig syrup"></textarea><button class="go" data-act="paste">Add these</button><p class="note" role="status">${esc(S.paste || '')}</p></details>
    <label class="find">Find a bottle <input id="find" type="search" value="${esc(S.find)}" autocomplete="off"></label>
    ${AISLE.map(([k, name]) => { const xs = items.filter(i => i.shelf === k && (!q || E.strip(i.kind + ' ' + i.name).includes(q))).sort((a, b) => a.kind.localeCompare(b.kind)); return xs.length ? `<fieldset><legend>${name}</legend>${xs.map(i => `<button class="chip" data-act="have" data-v="${esc(i.id)}" aria-pressed="${have.has(i.id)}">${esc(i.kind)}</button>`).join('')}</fieldset>` : ''; }).join('')}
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

// ---- moving around ----
const SCREEN = { stock: stockScreen, home, bar: barStep, results, ask, tick, drink };
function show(top = true) { SCREEN[S.at](); document.body.dataset.at = S.at; const h = { bar: 'bar', results: 'bar', stock: 'mybar', home: '' }[S.at] ?? 'guest'; if (location.hash.slice(1) !== h) { try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch { /* the frame may refuse */ } } if (top) { scrollTo(0, 0); $('#view').focus({ preventScroll: true }); } }
const snap = () => { const { back, q, ...s } = S; return JSON.stringify(s); };
function go(at, o = {}) { const back = [...S.back, snap()].slice(-30); S = { ...S, ...o, at, back }; show(); }
const redraw = sel => redo(sel);
function redo(sel) { const y = scrollY; show(false); scrollTo(0, y); const b = sel && $(sel); b && b.focus({ preventScroll: true }); }
const start = at => { S = { ...fresh(), back: [snap()], at }; show(); };
const ACT = {
  home: () => { S = fresh(); show(); }, bar: () => start('bar'), ask: () => start('ask'), tick: () => start('tick'), stock: () => go('stock'),
  back: () => { const p = S.back.pop(); if (!p) return ACT.home(); const back = S.back; S = { ...fresh(), ...JSON.parse(p), back }; show(); },
  mode: v => { pref.deep = v === '1'; keep(); const was = S.at === 'bar' && P.flow(v === '1' ? 'barquick' : 'bardeep', S.first)[S.step]; if (!pref.deep) Object.assign(S.a, { fines: [], pair: [], strength: '', avoid: [] }); S.step = was ? Math.max(0, STEPS().indexOf(was)) : S.step; if (S.at === 'ask' && S.step) { S.step = 0; S.a = P.EMPTY(); } redo(`[data-act=mode][data-v="${v}"]`); },
  mark: v => { mark(v); redo(`[data-act=mark][data-v="${v}"]`); }, step: v => go('bar', { step: +v, a: structuredClone(S.a) }), next: () => S.step < STEPS().length - 1 ? go('bar', { step: S.step + 1, a: structuredClone(S.a) }) : ACT.results(),
  results: () => go('results', { a: structuredClone(S.a), axis: '', open: '', made: [] }), edit: () => go('bar', { step: 0, a: structuredClone(S.a), open: '' }), again: () => start(S.at === 'results' ? 'bar' : S.from || 'ask'),
  open: v => { S.open = S.open === v ? '' : v; redo(`[data-act=open][data-v="${CSS.escape(v)}"]`); }, cousin: v => { S.open = v; results(); jump(v); },
  more: () => { const r = invent(3); results(); if (r.length) jump(r[0].k); },
  first: () => { S.first = 'spirit'; show(); }, newone: () => { S.back.push(snap()); const r = invent(1, S.a); if (r.length) { S.drink = r[0].k; S.seen.push(r[0].k); drink(true); scrollTo(0, 0); $('#view').focus({ preventScroll: true }); } else { const b = $('[data-act=newone]'); b.textContent = 'That’s every idea for those answers'; b.disabled = true; } },
  tweak: v => { const [way, k] = v.split('|'), c = get(k), t = c && K.tweak(c, way); if (!t) { const b = document.querySelector(`[data-act=tweak][data-v="${CSS.escape(v)}"]`); b.textContent = way === 'sweeter' ? 'As sweet as it goes' : 'As dry as it goes'; b.disabled = true; return; } const i = S.made.findIndex(x => x.k === k); if (i >= 0) S.made[i] = t; const j = pref.saved.findIndex(x => x.k === k); if (j >= 0) { pref.saved[j] = { ...pref.saved[j], d: t.d, made: t.made }; keep(); load(); } redraw(`[data-act=tweak][data-v="${CSS.escape(v)}"]`); },
  save: k => { const c = get(k), i = pref.saved.findIndex(s => s.k === k); if (i >= 0) { if (!S.made.some(x => x.k === k)) S.made.push({ ...c, saved: false }); pref.saved.splice(i, 1); } else pref.saved.push(clean({ k: c.k, key: c.key, d: c.d, spirits: c.spirits, made: c.made })); keep(); load(); redraw(`[data-act=save][data-v="${CSS.escape(k)}"]`); },
  copy: async (k, b) => { const c = get(k), t = [c.d.name, ...c.d.lines.map(l => `${E.pour(l)} ${l.name}`.trim()), [c.d.glass, c.d.method, c.d.garnish && 'Garnish: ' + c.d.garnish].filter(Boolean).join('. ')].join('\n'); try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch { b.textContent = 'Copying is blocked here'; } },
  have: v => { const x = pref.extra.findIndex(n => K.item(n).id === v); if (x >= 0) pref.extra.splice(x, 1); else pref.have = pref.have.includes(v) ? pref.have.filter(k => k !== v) : [...pref.have, v]; if (!pref.have.length && !pref.extra.length) pref.only = false; keep(); load(); redo(`[data-act=have][data-v="${CSS.escape(v)}"]`); },
  fill: v => { pref.have = v === 'std' ? [...new Set([...pref.have, ...K.STANDARD.map(n => K.item(n).id)])] : v === 'all' ? SHELF.map(i => i.id) : []; if (v === 'none') { pref.extra = []; pref.only = false; } keep(); load(); redo(`[data-act=fill][data-v="${v}"]`); }, paste: () => { paste($('#inv').value); redo('#inv'); },
  dice: () => { const l = P.fits(cs, S.a).filter(c => (S.paper || c.measured) && c.k !== S.open); if (!l.length) return; const c = l[Math.floor(Math.random() * l.length)]; S.open = c.k; results(); jump(c.k); },
  answer: v => { const q = S.q; go('ask', { a: v === 'any' ? structuredClone(S.a) : P.put(S.a, q, q.opts.find(o => o.id === v)), step: S.step + 1, made: [], seen: [] }); },
  chip: v => { const [k, x] = v.split(':'), a = S.a; if (Array.isArray(a[k])) a[k] = a[k].includes(x) ? a[k].filter(y => y !== x) : [...a[k], x]; else a[k] = a[k] === x ? '' : x; S.made = []; redo(`[data-act=chip][data-v="${v}"]`); },
  surprise: () => { S.back.push(snap()); S.seen = []; reveal(); show(); }, another: () => { S.back.push(snap()); draw(); drink(true); scrollTo(0, 0); $('#view').focus({ preventScroll: true }); },
  about: () => { $('#about').innerHTML = ABOUT; $('#about').showModal(); }, shut: () => $('#about').close(),
};
const jump = k => { const r = document.getElementById('r-' + D.slug(k)); r && (r.scrollIntoView({ block: 'start', behavior: window.CALM ? 'auto' : 'smooth' }), r.querySelector('.head').focus({ preventScroll: true })); };
document.addEventListener('input', e => { if (e.target.id !== 'find') return; S.find = e.target.value; const at = e.target.selectionStart, y = scrollY; stockScreen(); scrollTo(0, y); const f = $('#find'); f.focus({ preventScroll: true }); try { f.setSelectionRange(at, at); } catch { /* fine */ } });
const CHANGE = { only: t => { pref.only = t.checked; keep(); load(); S.made = []; redo('#only'); }, list: t => { pref.list = t.value; keep(); load(); home(); $('#list').focus(); }, amounts: t => { pref.amounts = t.checked; keep(); }, axis: t => { S.axis = t.value; results(); $('#axis').focus(); }, paper: t => { S.paper = t.checked; results(); $('#paper')?.focus(); } };
const ABOUT = `<h2 id="ab-h">How drinks are sorted</h2><p>Every score is worked out from the recipe: how much sugar, citrus, bitter liqueur and alcohol is in the glass, and how far water or bubbles stretch it. Nobody tasted these for the app, so trust your palate over the number.</p><p>In a recipe, each line has a job. The core is what the drink is about, usually the spirit. The balance is the sweet and sour around it. The seasoning is bitters, herbs and rims. That way of reading a drink comes from the Death & Co team's book Cocktail Codex.</p><p>The questions go the way a good bartender reads a guest: the kind of drink, how dry, the flavor, and only then the bottle that carries it. Dryness is judged inside each style, because a dry sour and a dry Old Fashioned are different things.</p><p>New drinks start from a build that already works, like a Manhattan or a Collins. The app picks flavors that belong with the spirit, using classic pairings and what these recipes do, then moves the sweet and sour by quarter ounces until it lands where you asked. Nobody has tasted them. You should.</p><p>Published drinks come from the International Bartenders Association list, Difford’s Guide, Punch and other named sources, linked under each recipe. Metric recipes are rounded to the nearest quarter ounce.</p><p>Sources: <a href="https://vinepair.com/articles/6-important-cocktails-recipe-guide/">VinePair on the six root cocktails</a>, <a href="https://fashioned.deathandcompany.com/pages/the-mr-potato-head-method">Death & Co on swapping ingredients</a>, <a href="https://punchdrink.com/articles/the-history-of-bartenders-choice-drinks-and-how-to-order/">Punch on bartender's choice</a>.</p><button class="go" data-act="shut">Close</button>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act](b.dataset.v, b); });
document.addEventListener('change', e => { const f = CHANGE[e.target.dataset.ch]; f && f(e.target); });
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || $('#about').open || /SELECT|INPUT|TEXTAREA/.test(e.target.tagName)) return;
  const i = LET.indexOf(e.key.toUpperCase()), t = document.querySelectorAll('.tile'); if (e.key.length === 1 && i >= 0 && t[i]) { e.preventDefault(); t[i].click(); }
  else if (e.key === 'Enter' && !e.target.closest('button,a') || e.key === 'Enter' && e.target.closest('.tile[aria-pressed]')) { const g = $('.foot .go:last-child'); if (g) { e.preventDefault(); g.click(); } }
  else if (e.key === 'Backspace') { e.preventDefault(); S.at !== 'home' && ACT.back(); }
});
const boot = d => { if (d && d.S && SCREEN[d.S.at]) S = { ...fresh(), ...d.S }; else if (location.hash === '#bar') S.at = 'bar'; else if (location.hash === '#guest') S.at = 'ask'; else if (location.hash === '#mybar') S.at = 'stock'; show(); connect(); };
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => { const { q, ...s } = S; return { S: s }; });
hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
})();
