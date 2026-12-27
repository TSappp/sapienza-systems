// Service: tickets come up, glasses go on the coasters, drinks get built and served, and every fact is checked.
(function () {
const E = BT, C = CARDS, D = DRAW, T = STORE, esc = D.esc, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let G = null, root, views = [];
const AMOUNTS = { oz: [.25, .5, .75, 1, 1.25, 1.5, 2, 2.5, 3, 4], dash: [1, 2, 3, 4, 5], drop: [1, 2, 3, 4, 5, 6], leaves: [2, 3, 4, 6, 8, 10], slices: [1, 2, 3, 4], barspoon: [1, 2, 3] }, WORD = { top: 'Top it up', rinse: 'Rinse', splash: 'Splash', rim: 'Rim', add: 'Add it' };
const METHOD_ART = m => /muddle/i.test(m) ? ['tin', 'Muddle, shake, double strain'] : /double/i.test(m) ? ['tin', 'Shake, double strain'] : /shake/i.test(m) ? ['tin', 'Shake, strain'] : /stir/i.test(m) ? ['mixing-glass', 'Stir, strain'] : ['spoon', /build/i.test(m) ? 'Build in glass' : m];
const ICE_ART = { None: '', Cubes: 'ice-cube', 'Big rock': 'ice-rock', Crushed: 'ice-crushed', Spear: 'ice-spear', 'Cubes, topped with crushed': 'ice-crushed' };
const amounts = u => u === 'oz' ? [...new Set([.25, .5, .75, 1, 1.5, 2, 2.5, 3, ...(G.fit ? [4, 5, 6, ...G.oz.filter(a => a * 4 % 1)] : G.oz)])].sort((a, b) => a - b) : u === 'barspoon' ? [...new Set([...G.bsp, ...AMOUNTS[u]])].sort((a, b) => a - b) : AMOUNTS[u];
const blank = () => ({ glass: '', ice: '', method: '', garnish: [], early: [], pours: [], mixed: 0, slips: [] });
// Until a drink is shaken or stirred its pours wait in the tin. Building it in the glass, or a menu that names no method, skips the tin.
const wetIn = b => b.pours.filter(l => E.volOf(l) > 0 && l.unit !== 'rinse'), where = o => { const b = o.b, m = o.x.d.method; return b.method ? (E.mixes(b.method) ? (b.mixed || b.did ? 'glass' : 'tin') : 'glass') : !m || G.mode === 'open' && !E.mixes(m) ? 'glass' : 'tin'; };
const served = o => where(o) === 'glass' && !!(o.b.mixed || o.b.did || o.b.pours.some(l => l.unit !== 'rim' && l.unit !== 'rinse')), COATS = ['rim', 'rinse'];
const shown = o => where(o) === 'glass' ? o.b : { ...o.b, pours: o.b.pours.filter(l => COATS.includes(l.unit)), mixed: 0 };
const slip = (o, t) => { (o.b.slips = o.b.slips || []).includes(t) || o.b.slips.push(t); };
const count = b => b.pours.filter(l => l.late !== true && E.volOf(l) > 0).length;
function tell(t, say) { const h = $('#inglass'); $$('.warn', h).forEach(x => x.remove()); h.insertAdjacentHTML('afterbegin', `<p class="warn" role="alert">${esc(t)}</p>`); h.scrollLeft = 0; h.scrollTop = 0; if (say !== 0) SOUND('wrong'); }
// Taking back something that is already mixed means going back to before the shake.
function rewind(o) { const b = o.b, had = b.mixed || b.did; b.method = ''; b.mixed = 0; b.did = false; b.pours = b.pours.filter(l => !l.late || COATS.includes(l.unit)); for (const l of b.pours) if (!COATS.includes(l.unit)) l.late = false; b.early = b.garnish.filter(E.needsDrink); if (had) slip(o, 'went back to before the mix'); return had; }
// With the recipe open, a step that would ruin the drink is stopped and explained. From memory it is allowed, and counted.
function guide(o, a, v) {
  if (G.mode !== 'open') return ''; const d = o.x.d, b = o.b, mixed = E.mixes(d.method), has = l => b.pours.some(p => p.name === l.name);
  if (a === 'pour') { const l = d.lines.find(x => x.name === v.name && x.unit === v.unit) || d.lines.find(x => x.name === v.name); if (!l) return ''; const st = E.stage(l, d); if (st === 'base' && !mixed) { const r = d.lines.find(x => E.stage(x, d) === 'rim' && !has(x)); if (r) return `Rim the glass first: ${r.name}.`; } if (st !== 'last') return ''; if (mixed && !b.mixed) return `Hold the ${l.name}. It goes in after you ${/stir/i.test(d.method) ? 'stir' : 'shake'} and strain.`; const miss = !mixed && d.lines.find(x => E.stage(x, d) === 'base' && E.ozOf(x) > .2 && !has(x)); return miss ? `Pour the ${miss.name} first. The ${l.name} goes on top.` : ''; }
  if (a === 'method' && mixed && E.mixes(v)) { const miss = E.inOrder(d).find(l => ['rim', 'rinse', 'base'].includes(E.stage(l, d)) && !has(l)); return miss ? miss.unit === 'rim' || miss.unit === 'rinse' ? `The ${miss.unit} comes first: ${miss.name} goes on the empty glass.` : `The ${miss.name} is not in yet. Add it before you ${/stir/i.test(v) ? 'stir' : 'shake'}.` : ''; }
  if (a === 'garnish' && E.needsDrink(v) && !served(o)) return `${v} goes on last, once the drink is in the glass.`; return '';
}
const uniq = a => [...new Set(a.filter(Boolean))];

function open(opt) { // { pool, per, pace, mode: 'service' | 'open' | 'closed', onDone }
  const cat = T.catalogue(), menuIds = new Set(opt.pool.flatMap(x => x.menus)), around = opt.pool.length > 24 || menuIds.size > 3 ? [] : cat.filter(x => x.menus.some(m => menuIds.has(m))).map(x => x.d), ds = [...new Set([...opt.pool.map(x => x.d), ...around])], st = E.stationOf(ds);
  G = { ...opt, station: st, no: 0, recent: [], right: 0, total: 0, served: 0, perfect: 0, streak: 0, best: 0, tickets: 0, misses: {}, log: [], left: opt.pace ? opt.pace * 60 : 0, spent: 0, cat: E.SHELVES.find(([k]) => st[k].length)[0], tab: 'glass', q: '', reaches: 0, paused: false,
    ices: uniq([...E.ICES.slice(0, 3), 'Crushed', ...(ds.some(d => d.ice === 'Spear') ? ['Spear'] : []), ...ds.map(d => d.ice)]), methods: uniq([...E.METHODS, ...ds.map(d => d.method)]), glasses: uniq([...E.GLASSES, ...ds.map(d => d.glass)]), garnish: uniq([...ds.flatMap(d => E.list(d.garnish))].sort((a, b) => a.localeCompare(b))) };
  G.bsp = ds.flatMap(d => d.lines.filter(l => l.unit === 'barspoon' && l.amount % 1).map(l => l.amount)); G.oz = ds.flatMap(d => d.lines.filter(l => l.unit === 'oz').map(l => l.amount));
  G.fit = ds.some(d => d.fit && !d.fit.stay);
  for (const k in st) st[k].sort((a, b) => a.name.localeCompare(b.name));
  if (opt.live) Object.assign(G, opt.live.g, { at: Date.now(), orders: opt.live.orders.map(o => ({ x: cat.find(x => x.key === o.key), b: { early: [], slips: [], mixed: o.b.method ? o.b.pours.length : 0, did: !!o.b.method, ...o.b }, peek: o.peek })).filter(o => o.x) });
  root = $('#stage'); document.body.classList.add('in-service'); shell(); if (opt.live && G.orders.length) paintTicket(); else nextTicket();
  clearInterval(G.tick); G.tick = setInterval(second, 1000);
}
function second() { if (!G || G.paused || document.hidden) return; G.spent++; if (G.pace) { G.left--; if (G.left <= 0) G.left = 0; /* last call: the ticket on the bar still counts */ } clock(); }
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function clock() { const c = $('#clock'); if (c) { c.textContent = G.pace ? (G.left ? mmss(G.left) : 'Last call') : mmss(G.spent); c.classList.toggle('hot', !!G.pace && G.left < 30); } }

const glassBtn = g => `<button class="gl" data-g="glass" data-v="${esc(g)}"><span><img src="${D.glassImg(g)}" alt="" draggable="false"></span><b>${esc(g)}</b></button>`;
const iceBtn = i => `<button class="ic" data-g="ice" data-v="${esc(i)}"><span>${ICE_ART[i] ? `<img src="a/p-${ICE_ART[i]}.webp" alt="" draggable="false">` : '<i class="noice"></i>'}</span><b>${esc(i === 'None' ? 'No ice' : i === 'Cubes, topped with crushed' ? 'Cubes + crushed' : i)}</b></button>`;
const metBtn = m => { const [a, t] = METHOD_ART(m); return `<button class="mt" data-g="method" data-v="${esc(m)}"><span><img src="a/p-${a}.webp" alt="" draggable="false"></span><b>${esc(t)}</b></button>`; };
const garBtn = g => `<button class="gn" data-g="garnish" data-v="${esc(g)}"><span>${D.garnishArt(g)[0] ? `<img src="a/p-${D.garnishArt(g)[0]}.webp" alt="" loading="lazy" draggable="false">` : ''}</span><b>${esc(g)}</b></button>`;
const botBtn = b => `<button class="bt" data-g="bottle" data-shelf="${b.shelf}" data-v="${esc(b.name)}">${D.bottle(b)}<b>${esc(b.name)}</b></button>`;

function shell() {
  const cats = E.SHELVES.filter(([k]) => G.station[k].length);
  root.innerHTML = `<div class="svc m-${G.mode}" data-tab="${G.tab}">
    <header class="s-top"><button class="ghost" data-g="leave">End shift</button><p id="s-score" aria-live="polite"></p><p class="clock" id="clock" aria-label="Clock">0:00</p></header>
    <aside class="rack"><section class="p-glass"><h2>Glasses</h2><div class="gls">${G.glasses.map(glassBtn).join('')}</div></section><section class="p-ice"><h2>Ice</h2><div class="ics">${G.ices.map(iceBtn).join('')}</div></section></aside>
    <section class="back" aria-label="Back bar"><nav class="cats">${cats.map(([k, n]) => `<button data-g="cat" data-v="${k}">${n}</button>`).join('')}<button data-g="cat" data-v="garnish">Garnish</button><label class="find"><span class="sr">Find a bottle</span><input id="find" type="search" placeholder="Find" autocomplete="off" enterkeyhint="search"></label></nav>
      <div class="shelves" id="shelves" tabindex="-1">${cats.map(([k, n]) => `<section data-shelf="${k}"><h3>${n}</h3><div class="row">${G.station[k].map(botBtn).join('')}</div></section>`).join('')}<section data-shelf="garnish"><h3>Garnish</h3><div class="row tray">${G.garnish.map(garBtn).join('')}</div></section></div></section>
    <nav class="tabs" aria-label="Station">${[['glass', 'Glass'], ['ice', 'Ice'], ...cats.map(([k, n]) => [k, n.replace('Vermouth and wine', 'Wine')]), ['method', 'Method'], ['garnish', 'Garnish']].map(([k, n]) => `<button data-g="tab" data-v="${k}">${n}</button>`).join('')}</nav>
    <section class="hand" id="hand" aria-live="polite"></section>
    <section class="bar" id="bar" aria-label="Bar top"></section>
    <aside class="side"><div class="ticket" id="ticket"></div><section class="p-method"><h2>Method</h2><div class="mts">${G.methods.map(metBtn).join('')}</div></section><button class="serve" data-g="serve">Serve</button></aside>
  </div><div id="slip"></div>`;
  $('#find').addEventListener('input', e => { G.q = e.target.value; filter(); });
  $('#shelves').addEventListener('scroll', spy, { passive: true });
  if (window.ResizeObserver) { sized && sized.disconnect(); sized = new ResizeObserver(fit); sized.observe($('#shelves')); } fit();
  score(); clock(); hand(); marks();
}
let sized; // shelves are always a whole number high, so nothing is ever cut off at the bottom edge
function fit() {
  const box = $('#shelves'); if (!box || !box.clientHeight) return; const H = box.clientHeight, n = Math.max(1, Math.floor(H / (innerWidth < 900 ? 138 : 156))), h = H / n;
  const top = $$('.bt', box).find(b => b.offsetTop >= box.scrollTop - 4 && !b.hidden);
  box.style.setProperty('--h', h + 'px'); box.style.setProperty('--cm', Math.max(1.6, Math.min(4.6, (h - 61) / 31)) + 'px'); box.style.setProperty('--g', h / Math.max(1, Math.floor(h / 90)) + 'px');
  if (top && box.scrollTop) box.scrollTop = top.offsetTop;
}
function score() { $('#s-score').innerHTML = G.mode === 'service' ? (G.total ? `<b>${G.right}</b> of ${G.total} right${G.streak > 1 ? `, ${G.streak} perfect in a row` : ''}` : 'First ticket') : G.mode === 'open' ? 'With the recipe' : 'From memory'; }
function filter() { const q = E.strip(G.q); $$('#shelves section').forEach(s => { let n = 0; $$('button', s).forEach(b => { const hit = !q || E.strip(b.dataset.v).includes(q); b.hidden = !hit; n += hit; }); s.hidden = !n; }); $('.svc').classList.toggle('finding', !!q); }
function spy() { if (G.jump) return; const box = $('#shelves'), y = box.scrollTop + box.clientHeight / 4, s = $$('#shelves section').filter(x => !x.hidden && x.offsetTop <= y).pop(); if (s && s.dataset.shelf !== G.cat) { G.cat = s.dataset.shelf; marks(); } }
function marks() {
  const o = cur(); $$('.cats [data-g=cat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === G.cat)); $$('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === G.tab));
  $('.svc').dataset.tab = ['glass', 'ice', 'method'].includes(G.tab) ? G.tab : 'shelf'; $('.svc').dataset.at = G.tab;
  if (!o) return; for (const k of ['glass', 'ice', 'method']) $$(`[data-g=${k}]`).forEach(b => b.setAttribute('aria-pressed', o.b[k] === b.dataset.v)); $$('[data-g=garnish]').forEach(b => b.setAttribute('aria-pressed', o.b.garnish.includes(b.dataset.v))); $$('[data-g=bottle]').forEach(b => b.setAttribute('aria-pressed', !!G.hand && G.hand.name === b.dataset.v));
}
const cur = () => G.orders && G.orders[G.cur];

function nextTicket() {
  const want = G.mode === 'service' ? Math.min(G.per, G.pool.length) : 1, xs = G.mode === 'service' ? C.ticket(G.pool, want, T.S.mem, Date.now(), G.recent) : G.pool.slice(0, 1);
  G.recent = xs.map(x => x.key).concat(G.recent).slice(0, Math.min(G.pool.length - 1, want * 2)); G.no++; G.cur = 0; G.hand = null; G.reaches = 0; G.at = Date.now(); G.paused = false; G.orders = xs.map(x => ({ x, b: blank(), peek: G.mode === 'open' })); G.tab = 'glass';
  $('#slip').innerHTML = ''; $('.svc').inert = false; paintTicket(); SOUND('paper'); $('#ticket').animate && !CALM && $('#ticket').animate([{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(-14px)' }, { clipPath: 'inset(0 0 -20px 0)', transform: 'none' }], { duration: 420, easing: 'steps(9)' });
}
function paintTicket() {
  $('#bar').innerHTML = `<div class="mats n${G.orders.length}">${G.orders.map((o, i) => `<div class="mat" data-i="${i}"><button class="spot" data-g="mat" data-v="${i}"><span class="gv"></span><span class="tin" hidden><img src="a/p-tin.webp" alt="" draggable="false"><i></i></span><span class="coast"></span><b>${esc(o.x.d.name)}</b></button></div>`).join('')}</div><div class="inglass" id="inglass"></div>`;
  views = $$('.gv').map(h => new D.Glass(h)); refresh(false);
}
const facts = o => E.factsOf(o.x.d);
function card(o) { const g = E.grade(o.x.d, o.b), r = k => g.rows.filter(x => x.kind === k), li = (x, t) => `<li class="${x.state === 'right' ? 'ok' : ''}">${t}</li>`; ord = E.inOrder(o.x.d), P = r('pour').sort((a, b) => ord.indexOf(a.want) - ord.indexOf(b.want)), mix = E.mixes(o.x.d.method), at = (...s) => P.filter(x => s.includes(x.stage === 'free' ? (x.want.unit === 'rinse' ? 'last' : 'base') : x.stage)).map(x => li(x, `<em>${esc(E.pour(x.want))}</em> ${esc(x.want.name)}${x.stage === 'last' && x.want.unit !== 'top' ? (x.want.last ? ', over the top' : ', after straining') : ''}`)).join(''), how = r('method').map(x => li(x, esc(x.want))).join('');
  return `<ul class="rec">${r('glass').map(x => li(x, esc(x.want) + ' glass')).join('')}${at('rim', 'rinse')}${r('ice').map(x => li(x, x.want === 'None' ? (mix ? 'Served without ice' : 'No ice') : mix ? 'Serve on ' + esc(x.want === 'Big rock' || x.want === 'Spear' ? 'a ' + x.want.toLowerCase() : x.want.toLowerCase()) : esc(x.want))).join('')}${mix ? '' : how}${at('base')}${mix ? how : ''}${at('last')}${r('garnish').map(x => li(x, esc(x.want))).join('')}</ul>`; }
function ticketBody() {
  $('#ticket').innerHTML = `<div class="tk"><header><b>${G.mode === 'service' ? 'Order ' + G.no : 'Recipe'}</b><span>${G.mode === 'service' ? (G.orders.length === 1 ? '1 drink' : G.orders.length + ' drinks') : esc(G.orders[0].x.menuName)}</span></header><ol>${G.orders.map((o, i) => `<li class="${i === G.cur ? 'on' : ''}"><button data-g="mat" data-v="${i}">1 ${esc(o.x.d.name)}</button>${o.x.d.zero ? '<small>zero proof</small>' : ''}${o.peek ? card(o) : (i === G.cur || G.orders.length === 1) ? `<button class="peek" data-g="peek" data-v="${i}">Show recipe</button>` : ''}</li>`).join('')}</ol></div>`;
}
function refresh(anim = true) {
  G.orders.forEach((o, i) => { views[i].set(shown(o), anim); const m = $$('.mat')[i]; { const t = $('.tin', m), w = where(o) === 'tin' && o.b.pours.filter(l => !COATS.includes(l.unit)), oz = w ? w.reduce((s, l) => s + E.ozOf(l), 0) : 0; t.hidden = !w || !w.length; m.classList.toggle('mixing', !t.hidden); if (!t.hidden) { const g = G.mode === 'open' && /stir/i.test(o.x.d.method) ? 'mixing-glass' : 'tin', src = `a/p-${g}.webp`, im = $('img', t); if (im.getAttribute('src') !== src) im.src = src; $('i', t).textContent = E.measured(o.x.d) && oz >= .2 ? E.nice(Math.round(oz * 4) / 4) + ' oz' : w.length + ' in'; } } m.classList.toggle('on', i === G.cur); m.classList.toggle('empty', !o.b.glass); m.classList.toggle('done', served(o) && !!o.b.glass); $('.spot', m).setAttribute('aria-pressed', i === G.cur); $('.spot', m).setAttribute('aria-label', `${o.x.d.name}: ${o.b.glass ? o.b.glass + ' glass, ' + (o.b.pours.length || 'no') + ' pours' + ($('.tin', m).hidden ? '' : ', still in the tin') : 'no glass yet'}`); });
  ticketBody(); inside(); marks(); if (G.hand && $('#hand').dataset.m !== String(E.measured(cur().x.d))) hand(); const live = { ...G, orders: undefined }; T.S.live = G.mode === 'service' ? { at: Date.now(), g: { no: G.no, right: G.right, total: G.total, served: G.served, perfect: G.perfect, streak: G.streak, best: G.best, tickets: G.tickets, misses: G.misses, helped: G.helped, left: G.left, spent: G.spent, cur: G.cur, reaches: G.reaches, log: G.log }, per: G.per, pace: G.pace, pool: G.pool.map(x => x.key), orders: G.orders.map(o => ({ key: o.x.key, b: o.b, peek: o.peek })) } : null; T.save();
}
function inside() {
  const o = cur(), b = o.b, chip = (t, act, v, c) => `<button class="chip" data-g="${act}" data-v="${esc(v)}" aria-label="Take out ${esc(t)}">${c ? `<i style="background:${c}"></i>` : ''}${esc(t)}<span aria-hidden="true">×</span></button>`;
  const has = b.glass || b.pours.length || b.ice || b.method || b.garnish.length;
  const rp = G.mode === 'open' ? '' : `<button class="chip mp" data-g="peek" data-v="${G.cur}">Recipe</button>`;
  $('#inglass').innerHTML = rp + (has ? [b.glass && chip(b.glass, 'un', 'glass'), b.ice && chip(b.ice === 'None' ? 'No ice' : b.ice, 'un', 'ice'), ...b.pours.map((l, i) => chip(`${E.pour(l)} ${l.name}`, 'unpour', i, D.colour(l))), b.method && chip(METHOD_ART(b.method)[1], 'un', 'method'), ...b.garnish.map(g => chip(g, 'ungarnish', g))].filter(Boolean).join('') + (b.pours.length > 1 ? '<button class="chip dump" data-g="dump">Dump it</button>' : '') : `<p>${G.orders.length > 1 ? 'Line up all your glasses first, then build.' : 'Start with the glass.'}</p>`);
}
function hand() {
  const h = $('#hand'), b = G.hand, o = cur(), full = !o || E.measured(o.x.d); h.dataset.m = full; if (!b) { h.className = 'hand idle'; h.innerHTML = `<p>Pick up a bottle, then tap how much. Pours go in the tin until you shake or stir. To build in the glass, pick that method first.</p>`; return; }
  const us = full ? E.unitsFor(b) : ['add'], num = us.filter(u => AMOUNTS[u]), wd = us.filter(u => WORD[u]); let n = 0;
  h.className = 'hand'; h.innerHTML = `<div class="held">${D.bottle(b, true)}<b>${esc(b.name)}</b></div><div class="pours">${num.map((u, i) => `<div class="unit" role="group" aria-label="${u}">${i || num.length > 1 || u !== 'oz' ? `<small>${{ oz: 'oz', dash: 'dashes', drop: 'drops', leaves: 'leaves', slices: 'slices', barspoon: 'barspoons' }[u]}</small>` : ''}${amounts(u).map(a => `<button data-g="pour" data-u="${u}" data-v="${a}"${n++ < 9 ? ` title="Key ${n}"` : ''} aria-label="${E.pour({ unit: u, amount: a })}">${E.nice(a)}</button>`).join('')}</div>`).join('')}${wd.length ? `<div class="unit words">${wd.map(u => `<button data-g="pour" data-u="${u}">${WORD[u]}</button>`).join('')}</div>` : ''}</div><button class="down" data-g="down" aria-label="Put the bottle back">×</button>`;
}

const fx = (html, cls) => { const e = document.createElement('div'); e.className = 'fx ' + cls; e.innerHTML = html; document.body.append(e); return e; };
function pourFx(b, i, unit) {
  if (CALM) return; const v = $$('.gv')[i]; if (!v) return; const tin = COATS.includes(unit) ? null : $$('.mat')[i].querySelector('.tin:not([hidden])'), r = v.getBoundingClientRect(), cm = r.width / 13.5, dash = unit === 'dash' || unit === 'drop', e = fx(D.bottle(b, true) + (dash ? '' : `<i class="stream" style="background:${D.colour({ ...b, unit: 'oz', amount: 1 })}"></i>`), 'pourer');
  const rim = G.orders[i].b.glass ? prefRim(G.orders[i].b.glass) : 10; e.style.fontSize = cm + 'px'; const q = tin && tin.getBoundingClientRect(), x = q ? q.left + q.width / 2 : r.left + r.width / 2, y = q ? q.top + 4 : r.top + rim * cm;
  e.style.left = x + 'px'; e.style.top = y + 'px'; const s = $('.stream', e); if (s) { s.style.height = (tin ? 3 : (20.5 - rim - 6) * cm) + 'px'; s.animate([{ transform: 'scaleY(0)', transformOrigin: 'top' }, { transform: 'scaleY(1)', transformOrigin: 'top', offset: .25 }, { transform: 'scaleY(1)', transformOrigin: 'bottom', offset: .75 }, { transform: 'scaleY(0)', transformOrigin: 'bottom' }], { duration: 560, delay: 130, fill: 'both' }); }
  const bt = $('.btl', e), tilt = dash ? 150 : 112;
  bt.animate(dash ? [{ transform: 'rotate(60deg)', opacity: 0 }, { transform: `rotate(${tilt}deg)`, opacity: 1, offset: .25 }, { transform: `rotate(${tilt}deg) translateY(-1.4em)`, offset: .4 }, { transform: `rotate(${tilt}deg)`, offset: .55 }, { transform: `rotate(${tilt}deg) translateY(-1.4em)`, offset: .7 }, { transform: 'rotate(60deg)', opacity: 0 }] : [{ transform: 'rotate(40deg)', opacity: 0 }, { transform: `rotate(${tilt}deg)`, opacity: 1, offset: .2 }, { transform: `rotate(${tilt + 5}deg)`, opacity: 1, offset: .75 }, { transform: 'rotate(50deg)', opacity: 0 }], { duration: dash ? 560 : 760, easing: 'ease-in-out', fill: 'both' });
  setTimeout(() => e.remove(), 800);
}
const prefRim = g => { const p = ART.g.g[D.FILE[g] || 'collins']; return 10.25 - (p[p.length - 1][1] - 9.65) * .9877; };
function mixFx(m, i) {
  if (CALM) return; const v = $$('.gv')[i], r = v.getBoundingClientRect(), a = METHOD_ART(m)[0], cm = r.width / 13.5, s = ART.p[a], e = fx(`<img src="a/p-${a}.webp" alt="" style="width:${s[0]}em;height:${s[1]}em">${a === 'mixing-glass' ? `<img class="sp" src="a/p-spoon.webp" alt="" style="height:26em">` : ''}`, 'mixer ' + a);
  e.style.fontSize = Math.min(cm, 190 / s[1]) + 'px'; e.style.left = r.left + r.width / 2 + 'px'; e.style.top = Math.max(8, r.top - (a === 'tin' ? 10 : 0)) + 'px'; v.classList.add('hid');
  const k = a === 'tin' ? Array.from({ length: 9 }, (_, j) => ({ transform: `translate(${j % 2 ? 1.2 : -1.2}em,${j % 2 ? -2.6 : 1.6}em) rotate(${j % 2 ? 24 : 12}deg)` })) : [0, 1, 2, 3, 4, 5, 6].map(j => ({ transform: `translateX(${Math.sin(j * 1.6) * .5}em) rotate(${Math.cos(j * 1.6) * 3}deg)` }));
  e.animate([{ opacity: 0, transform: 'translateY(2em)' }, ...k.map(q => ({ ...q, opacity: 1 })), { opacity: 0, transform: 'translateY(-1em) rotate(50deg)' }], { duration: 960 }); const sp = $('.sp', e); if (sp) sp.animate([0, 1, 2, 3, 4, 5, 6, 7, 8].map(j => ({ transform: `translateX(${Math.sin(j * 1.57) * 2.2}em) rotate(${Math.sin(j * 1.57) * 9}deg)` })), { duration: 960 });
  setTimeout(() => { e.remove(); v.classList.remove('hid'); }, 940);
}

function act(a, v, btn) {
  const o = cur(); if (!G || (G.paused && !['next', 'finish', 'again', 'after'].includes(a))) return;
  if (a === 'glass') { const i = G.cur; o.b.glass = v; SOUND('glass'); const e = G.orders.findIndex((x, j) => j > i && !x.b.glass), f = e < 0 ? G.orders.findIndex(x => !x.b.glass) : e; refresh(); const m = $$('.gv')[i]; !CALM && m.animate([{ transform: 'translateY(-22px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 190, easing: 'ease-in' }); if (f >= 0) { G.cur = f; refresh(); } else { if (G.orders.length > 1 && G.orders.every(x => !x.b.pours.length)) G.cur = 0; if (G.tab === 'glass') { G.tab = 'ice'; } refresh(); } }
  else if (a === 'ice') { o.b.ice = v; SOUND(v === 'None' ? 'tap' : 'ice'); refresh(); }
  else if (a === 'method') {
    const no = guide(o, a, v), b = o.b, mix = E.mixes(v); if (no) return tell(no);
    if (mix) {
      if (!b.pours.some(l => !COATS.includes(l.unit))) return tell('There is nothing in the tin yet. Pour first, then mix.'); if (!b.glass) return tell('Put a glass down first, so there is something to strain into.');
      // Mixing again takes in whatever was forgotten. What belongs on top stays on top.
      const d = o.x.d, top = l => l.late && (COATS.includes(l.unit) || d.lines.some(x => x.name === l.name && E.stage(x, d) === 'last')); if (b.did && b.pours.some(l => l.late && !top(l))) slip(o, 'mixed it a second time');
      const was = b.method && !E.mixes(b.method); for (const l of b.pours) if (!COATS.includes(l.unit) && (was || !top(l))) l.late = false;
      b.pours = [...b.pours.filter(l => l.late !== true), ...b.pours.filter(l => l.late === true)]; b.mixed = count(b); b.did = true;
    } else { if (b.did) rewind(o); b.mixed = 0; b.early = []; if (!b.pours.some(l => l.first)) { const f = b.pours.find(l => !COATS.includes(l.unit)); if (f) f.first = true; } }
    b.method = v; SOUND(/stir/i.test(v) ? 'stir' : /shake/i.test(v) ? 'shake' : 'stir'); if (o.b.glass && mix) mixFx(v, G.cur); refresh(); }
  else if (a === 'garnish') { const i = o.b.garnish.indexOf(v), no = i < 0 && guide(o, a, v); if (no) return tell(no); o.b.early = (o.b.early || []).filter(x => x !== v); if (i < 0) { o.b.garnish.push(v); if (o.x.d.method && E.needsDrink(v) && !served(o)) o.b.early.push(v); } else o.b.garnish.splice(i, 1); SOUND('garnish'); refresh(); }
  else if (a === 'bottle') { const b = G.station[btn.dataset.shelf].find(x => x.name === v); if (G.hand && G.hand.name === v) { G.hand = null; } else { G.hand = b; G.reaches++; } SOUND('bottle'); hand(); marks(); }
  else if (a === 'down') { G.hand = null; hand(); marks(); }
  else if (a === 'pour') { const b = G.hand; if (!b) return; const u = btn.dataset.u, l = { name: b.name, shelf: b.shelf, unit: u, amount: v == null ? null : +v }; const no = guide(o, a, l); if (no) return tell(no); if (where(o) === 'glass' && !served(o) && !COATS.includes(u)) l.first = true; l.late = served(o); const same = o.b.pours.find(x => x.name === l.name && x.unit === l.unit && !!x.late === l.late) || (l.late && !o.b.mixed && o.b.pours.find(x => x.name === l.name && x.unit === l.unit)); if (same && l.amount != null) same.amount = +(same.amount + l.amount).toFixed(2); else if (!same) o.b.pours.push(l); SOUND(u === 'dash' || u === 'drop' ? 'dash' : u === 'top' || b.shelf === 'bubbles' ? 'top' : ['leaves', 'slices', 'add', 'rim', 'barspoon'].includes(u) ? 'garnish' : 'pour'); refresh(); if ((o.b.glass || where(o) === 'tin') && !['leaves', 'slices', 'add', 'rim', 'barspoon'].includes(u)) pourFx(b, G.cur, u); }
  else if (a === 'un') { let back = 0; if (v === 'method') back = rewind(o); else o.b[v] = ''; SOUND('tap'); refresh(); if (back) tell('Back to before the mix.', 0); }
  else if (a === 'unpour') { const l = o.b.pours[+v]; let back = 0; if (l) { if (o.b.did && !l.late && !COATS.includes(l.unit)) back = rewind(o); o.b.pours.splice(o.b.pours.indexOf(l), 1); if (o.b.mixed) o.b.mixed = count(o.b); } SOUND('tap'); refresh(); if (back) tell('You can’t take it out of a mixed drink, so this is back to before the mix. Pour what you need and mix again.', 0); }
  else if (a === 'ungarnish') { o.b.garnish = o.b.garnish.filter(x => x !== v); o.b.early = (o.b.early || []).filter(x => x !== v); SOUND('tap'); refresh(); }
  else if (a === 'dump') { if (o.b.did) slip(o, 'made it again'); o.b.did = false; o.b.pours = []; o.b.method = ''; o.b.mixed = 0; o.b.garnish = []; o.b.early = []; SOUND('top'); refresh(); }
  else if (a === 'mat') { G.cur = +v; SOUND('tap'); refresh(); }
  else if (a === 'peek') { G.orders[+v].peek = true; ticketBody(); SOUND('paper'); if (innerWidth < 900) slipRecipe(G.orders[+v]); }
  else if (a === 'cat' || a === 'tab') { if (G.q) { G.q = ''; $('#find').value = ''; filter(); } if (a === 'tab') G.tab = v; else G.cat = v; const s = $(`#shelves [data-shelf="${v}"]`); if (s) { G.cat = v; G.jump = 1; marks(); const box = $('#shelves'); box.scrollTo({ top: s.offsetTop, behavior: CALM ? 'auto' : 'smooth' }); setTimeout(() => { G && (G.jump = 0); }, 450); } marks(); SOUND('tap'); }
  else if (a === 'closerec') { $('#slip').innerHTML = ''; }
  else if (a === 'serve') serve();
  else if (a === 'next') { if (G.mode === 'service') G.pace && !G.left ? end() : nextTicket(); }
  else if (a === 'after') { const f = G.onDone, r = G.result; close(); f && f(r); }
  else if (a === 'finish' || a === 'leave') { if (G.mode !== 'service') { const f = G.onLeave; close(); f && f(); } else if (G.served) end(); else { close(); APP.go('home'); } }
  else if (a === 'again') { const p = G.pool, m = Object.keys(G.misses); const o2 = { pool: btn.dataset.v === 'miss' ? p.filter(x => m.includes(x.key)) : p, per: G.per, pace: G.pace, mode: 'service' }; close(); open(o2); }
}
function slipRecipe(o) { $('#slip').innerHTML = `<div class="veil" data-g="closerec"><div class="paper small"><h2>${esc(o.x.d.name)}</h2>${card(o)}<button class="go" data-g="closerec">Got it</button></div></div>`; }

const want = r => r.kind === 'pour' ? `${E.pour(r.want)} ${r.want.name}` : r.kind === 'glass' ? r.want + ' glass' : r.kind === 'ice' ? (r.want === 'None' ? 'No ice' : r.want) : r.want;
const gave = r => !r.got ? 'left out' : r.state === 'order' ? (/^(it went in after|the drink was already)/.test(r.off) ? 'too late' : 'too early') : r.kind === 'pour' ? 'you poured ' + E.pour(r.got) : 'you used ' + (r.got === 'None' ? 'no ice' : r.got);
function serve() {
  if (!G.orders.some(o => o.b.glass || o.b.pours.length)) { const h = $('.serve'); !CALM && h.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 160 }); SOUND('wrong'); return; }
  const undone = G.orders.findIndex(o => !o.b.glass || !o.b.pours.length || o.x.d.method && !served(o)); if (undone >= 0 && G.warn !== undone) { G.warn = undone; G.cur = undone; refresh(); $('#inglass').insertAdjacentHTML('afterbegin', `<p class="warn">${esc(G.orders[undone].x.d.name)} ${G.orders[undone].b.glass && G.orders[undone].b.pours.length ? 'is still in the tin' : 'isn’t finished'}. Serve anyway?</p>`); SOUND('wrong'); return; }
  G.warn = -1; G.paused = true; const now = Date.now(), res = G.orders.map(o => ({ o, g: E.grade(o.x.d, o.b) })), right = res.reduce((s, r) => s + r.g.right, 0), total = res.reduce((s, r) => s + r.g.total, 0), perfect = res.filter(r => r.g.perfect).length;
  const all = G.orders.flatMap(o => o.b.pours.map(p => p.name)), few = new Set(all).size, secs = Math.round((now - G.at) / 1000);
  if (G.mode !== 'open') {
    for (const { o, g } of res) { if (!o.peek) { const up = C.fromService(o.x, g, T.S.mem, now, T.S.set.keep); for (const id in up) T.card(id, up[id]); } T.missed(o.x.key, g.rows.map(r => [r.kind === 'pour' ? r.want.name : r.kind === 'garnish' ? 'Garnish' : r.kind[0].toUpperCase() + r.kind.slice(1), r.state === 'right'])); }
    T.count({ right, total, drinks: res.length, perfect });
  }
  G.right += right; G.total += total; G.served += res.length; G.tickets++; G.perfect += perfect; for (const r of res) { if (r.g.first) { G.streak++; G.best = Math.max(G.best, G.streak); } else { G.streak = 0; G.misses[r.o.x.key] = (G.misses[r.o.x.key] || 0) + 1; } } G.log.push([right, total, secs]);
  G.result = { right, total, perfect: right === total, first: res.every(r => r.g.first), x: G.orders[0].x }; score(); SOUND('serve'); setTimeout(() => SOUND(right === total ? 'right' : 'paper'), 280); T.S.live = null; T.save();
  const first = res.every(r => r.g.first), peeked = G.mode === 'service' ? res.filter(r => r.o.peek).length : 0; G.helped = (G.helped || 0) + peeked;
  const words = right === total ? G.mode === 'open' ? 'Built right, with the recipe' : !first ? 'Right in the end, after a correction' : peeked ? (peeked === res.length ? 'Built right, with the recipe' : 'All right, some with the recipe') : (res.length > 1 ? 'A perfect round' : 'Perfect') : right / total >= .8 ? 'Nearly there' : right / total >= .5 ? 'Send some of it back' : 'That round needs another go';
  $('.svc').inert = true;
  $('#slip').innerHTML = `<div class="veil"><div class="paper receipt" role="dialog" aria-modal="true" aria-labelledby="r-h" tabindex="-1"><header><h2 id="r-h"><strong>${right}</strong> of ${total} right</h2><p>${words}.${G.mode === 'service' ? ` ${mmss(secs)} for the round${few && G.reaches > few ? `, and you picked up a bottle ${G.reaches} times when ${few} would do` : ''}.` : ''}</p></header>
    <div class="res n${res.length}">${res.map(({ o, g }) => `<article class="${g.perfect ? 'perfect' : ''}"><div class="rv"></div><h3>${esc(o.x.d.name)}</h3><p class="n">${g.first ? (o.peek ? 'Built right' : 'Perfect') : g.perfect ? `Fixed: you ${esc(o.b.slips.join(', and '))}` : `${g.right} of ${g.total}`}${o.peek && G.mode === 'service' ? ', with the recipe' : ''}</p>${g.perfect ? '' : `<ul>${g.rows.filter(r => r.state !== 'right').map(r => `<li><b>${esc(want(r))}</b><span>${esc(gave(r))}</span>${(w => w ? `<em>${esc(w[0].toUpperCase() + w.slice(1))}.</em>` : '')(E.why(r, o.x.d, o.b) || r.off || '')}</li>`).join('')}${g.extra.map(e => `<li class="x"><b>No ${esc(e.kind === 'pour' ? e.got.name : e.got)}</b><span>it is not in this drink</span></li>`).join('')}</ul>`}</article>`).join('')}</div>
    <footer>${G.mode === 'service' ? '<button class="go" data-g="next">Next ticket</button><button class="ghost dark" data-g="finish">End shift</button>' : `<button class="go" data-g="after">${G.mode === 'open' ? 'Now try it from memory' : right === total ? 'Done' : 'Continue'}</button>`}</footer></div></div>`;
  $$('.rv').forEach((h, i) => new D.Glass(h).set({ ...D.asBuilt(res[i].o.x.d) })); const p = $('.receipt'); p.focus({ preventScroll: true }); !CALM && p.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
}
function end() {
  G.paused = true; clearInterval(G.tick); T.S.live = null; const pc = G.total ? Math.round(100 * G.right / G.total) : 0, key = G.pace ? 'p' + G.pace : '', was = key && T.S.best[key] || 0, rec = key && G.right > was; if (rec) T.pref({ best: { ...T.S.best, [key]: G.right } });
  const miss = Object.keys(G.misses).map(k => G.pool.find(x => x.key === k)).filter(Boolean);
  $('.svc').inert = true; $('#slip').innerHTML = `<div class="veil"><div class="paper receipt" role="dialog" aria-modal="true" aria-labelledby="r-h" tabindex="-1"><header><h2 id="r-h"><strong>${G.right}</strong> of ${G.total} right</h2><p>${G.pace && !G.left ? 'Last call. ' : ''}${G.served} ${G.served === 1 ? 'drink' : 'drinks'} in ${mmss(G.spent)}, ${G.perfect} of them right${G.helped ? `, ${G.helped} with the recipe open` : ''}.${rec && was ? ` A new best for ${G.pace} minutes; it was ${was}.` : ''}</p></header>
    <div class="shiftbar" role="img" aria-label="${pc} percent right">${G.log.map(([r, t]) => `<i style="--p:${Math.round(100 * r / t)}%"></i>`).join('')}</div>
    ${miss.length ? `<h3>Look at these again</h3><ul class="again">${miss.slice(0, 8).map(x => `<li><button data-act="drink" data-v="${esc(x.key)}">${esc(x.d.name)}</button></li>`).join('')}</ul>` : G.served ? `<h3>${G.helped ? 'All built right. Now run them with the recipes closed.' : 'Nothing to fix. Try more drinks per ticket.'}</h3>` : '<h3>No drinks went out this time.</h3>'}
    <footer>${miss.length ? '<button class="go" data-g="again" data-v="miss">Run the misses</button>' : ''}<button class="${miss.length ? 'ghost dark' : 'go'}" data-g="again" data-v="all">Another shift</button><button class="ghost dark" data-act="home">Done</button></footer></div></div>`; $('.receipt').focus({ preventScroll: true });
}
function close() { if (!G) return; clearInterval(G.tick); T.S.live = null; T.save(); G = null; views = []; document.body.classList.remove('in-service'); $('#stage').innerHTML = ''; }

// Mouse users can drag a glass or a bottle onto a drink. Everything also works by tapping.
let drag = null;
addEventListener('pointerdown', e => { if (!G || G.paused || e.pointerType !== 'mouse' || e.button) return; const b = e.target.closest('[data-g=glass],[data-g=bottle],[data-g=garnish]'); if (b) drag = { b, x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', e => { if (!drag) return; if (!drag.e) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return; const s = $('.btl', drag.b) || $('span', drag.b), r = s.getBoundingClientRect(); drag.e = fx(s.outerHTML, 'ghosted'); drag.e.style.fontSize = getComputedStyle(s).fontSize; const i = drag.e.firstElementChild; i.style.width = r.width + 'px'; i.style.height = r.height + 'px'; document.body.classList.add('dragging'); } drag.e.style.left = e.clientX + 'px'; drag.e.style.top = e.clientY + 'px'; const m = document.elementFromPoint(e.clientX, e.clientY)?.closest('.mat'); $$('.mat').forEach(x => x.classList.toggle('over', x === m)); });
addEventListener('pointerup', e => { if (!drag) return; const d = drag; drag = null; if (!d.e) return; d.e.remove(); document.body.classList.remove('dragging'); addEventListener('click', x => { x.stopPropagation(); x.preventDefault(); }, { capture: true, once: true }); setTimeout(() => {}, 0); const m = document.elementFromPoint(e.clientX, e.clientY)?.closest('.mat'); $$('.mat').forEach(x => x.classList.remove('over')); if (!m || !G) return; const i = +m.dataset.i, k = d.b.dataset.g; G.cur = i;
  if (k === 'glass') { G.orders[i].b.glass = d.b.dataset.v; SOUND('glass'); refresh(); } else if (k === 'garnish') act('garnish', d.b.dataset.v, d.b); else { if (!G.hand || G.hand.name !== d.b.dataset.v) act('bottle', d.b.dataset.v, d.b); refresh(); } });

document.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b || !G) return; if (b.classList.contains('veil') && e.target !== b) return; act(b.dataset.g, b.dataset.v, b); });
document.addEventListener('keydown', e => {
  if (!G || e.metaKey || e.ctrlKey || e.altKey) return; const typing = e.target.matches && e.target.matches('input,textarea');
  if (e.key === 'Escape') { if (G.hand) { act('down'); } else if (typing) { e.target.value = ''; G.q = ''; filter(); e.target.blur(); } return; }
  if (typing) { if (e.key === 'Enter') { const f = $$('#shelves [data-g]').find(x => !x.hidden && !x.closest('section').hidden); if (f) { act(f.dataset.g, f.dataset.v, f); e.target.value = ''; G.q = ''; filter(); e.target.blur(); } } return; }
  if (G.paused) return; if (e.key === '/') { e.preventDefault(); $('#find').focus(); } else if (/^[0-9]$/.test(e.key) && G.hand) { const p = $$('#hand [data-g=pour]')[(+e.key || 10) - 1]; if (p) p.click(); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (e.target.closest && e.target.closest('.cats,.tabs')) return; G.cur = (G.cur + (e.key === 'ArrowRight' ? 1 : G.orders.length - 1)) % G.orders.length; refresh(); }
});
window.GAME = { open, close, get on() { return !!G; }, _state: () => G };
})();
