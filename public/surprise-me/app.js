// The screens. Behind the bar: pick, pick, a list on a scale. For guests: a few taps, one drink.
(function () {
const E = window.BT, F = window.FLAVOR, P = window.PICK, D = window.DRAW, esc = D.esc, $ = s => document.querySelector(s), LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
window.CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MENUS = Object.keys(window.MENUS).map(id => ({ id, ...window.MENUS[id], drinks: E.parseMenu(window.MENUS[id].text).drinks })).sort((a, b) => !!a.classic - !!b.classic || b.year - a.year);
const OWN = window.OWN; // only in the public version: the bar's drinks, already scored, with no amounts
const KEY = 'surprise-me', kept = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const pref = { list: MENUS.some(m => m.id === kept.list) ? kept.list : '', deep: !!kept.deep, amounts: kept.amounts !== false };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch { /* private window: nothing to remember */ } };
let cs, S; // every drink in play; the screen's state
const load = () => { cs = P.catalogue(MENUS, pref.list); if (OWN && !pref.list) cs = [...cs, ...OWN]; };
const fresh = () => ({ at: 'home', step: 0, a: P.EMPTY(), axis: '', open: '', seen: [], drink: '', back: [], paper: true });
load(); S = fresh();
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, can = () => OWN ? cs : cs.filter(c => c.measured), inPlay = () => S.at === 'ask' || S.at === 'tick' ? can() : cs;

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
const tile = (i, name, sub, act, v, on, n, multi) => `<button class="tile" data-act="${act}" data-v="${esc(v)}"${multi ? ` aria-pressed="${on}"` : ''}><b>${LET[i]}</b><span>${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>${n == null ? '' : `<i>${n}</i>`}</button>`;

function home() {
  liquid(0, []); const c = can(), hero = c.find(x => x.d.name === 'Bramble') || c[0];
  $('#view').innerHTML = `<div class="doors">
    <section class="door bar"><div class="shelf" aria-hidden="true">${['Tito\'s', 'Roku Gin', 'Campari', 'Green Chartreuse', 'Zacapa Rum', 'Maker\'s Mark'].map(n => D.bottle({ name: n, shelf: E.shelfOf(n) }, true)).join('')}</div>
      <div class="say"><h2>Behind the bar</h2><p>Tap the spirits and tastes they gave you. See every drink that fits${OWN ? ', with specs for the classics' : ', with the recipe'}.</p><button class="go" data-act="bar">Find drinks</button></div></section>
    <section class="door guest"><div class="hero" aria-hidden="true"></div>
      <div class="say"><h1>Surprise me</h1><p>Answer a few quick questions and get one drink picked for you.</p><button class="go" data-act="ask">Ask me</button><button class="go alt" data-act="tick">Let me tick a few things</button></div></section>
  </div><footer class="set"><label>Drinks from <select id="list" data-ch="list"><option value="">${OWN ? 'Every drink' : 'Every list'}</option>${MENUS.map(m => `<option value="${m.id}"${m.id === pref.list ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
    <span class="how">Questions ${seg('mode', [[0, 'Quick'], [1, 'In depth']], +pref.deep)}</span>
    ${OWN ? '' : `<label class="chk"><input type="checkbox" id="amt" data-ch="amounts"${pref.amounts ? ' checked' : ''}> Show guests the amounts</label>`}<button class="txt" data-act="about">How drinks are sorted</button>${OWN ? '<a class="by" href="/">By Sapienza Systems</a>' : ''}</footer>`;
  $('.hero').append(picture(hero.d));
}

// ---- behind the bar ----
const STEPS = () => pref.deep ? ['spirit', 'taste', 'shape', 'group', 'note', 'avoid'] : ['spirit', 'taste'];
const TASTE = [['sweet', 'yes', 'Sweet'], ['sweet', 'no', 'Not sweet'], ['sour', 'yes', 'Sour'], ['sour', 'no', 'Not sour']];
function barStep() {
  const steps = STEPS(), id = steps[S.step], last = S.step === steps.length - 1, a = S.a, n = P.count(cs, a); let ask, opts, hint = '';
  liquid(8 + 60 * S.step / steps.length, P.fits(cs, a));
  if (id === 'taste') { ask = 'How should it taste?'; opts = TASTE.map(([k, v, name]) => ({ id: k + ':' + v, name, on: a[k] === v, n: P.count(cs, { ...a, [k]: v }) })); hint = 'Pick one from each pair, or leave a pair alone.'; }
  else {
    const q = P.Q[id](a), base = { ...a, [q.field]: [], ...(id === 'group' ? { notes: [] } : {}) }; ask = q.ask;
    opts = q.opts.map(o => ({ id: o.id, name: o.name, sub: o.sub, on: a[q.field].includes(o.id), n: id === 'note' ? P.count(cs, { ...base, groups: [], notes: [o.id] }) : P.count(cs, o.put(base)) }));
    if (id === 'spirit') hint = 'Tap as many as they named.';
    if (id === 'avoid') { opts = opts.map(o => ({ ...o, n: null })); hint = 'Read from the recipes. For an allergy, check the bottles too.'; }
    if (id === 'note') opts = opts.filter(o => o.n || o.on);
    if (id === 'group' || id === 'note') { const p = P.pairings(cs, a.spirits); if (p.length) hint = `With ${a.spirits.map(s => P.SPIRITS.find(x => x[0] === s)[1].toLowerCase()).join(' or ')}, ${OWN ? 'these drinks' : 'your lists'} lean toward ${P.listed(p.map(x => F.SAY[x.key]))}.`; }
  }
  $('#view').innerHTML = `${bar(seg('mode', [[0, 'Quick'], [1, 'In depth']], +pref.deep))}<div class="q"><h1>${ask}</h1><p class="hint">${esc(hint)}</p><div class="tiles n${opts.length}">${opts.map((o, i) => tile(i, o.name, o.sub, 'mark', o.id, o.on, o.n, true)).join('')}</div>
    <div class="foot"><span class="left" role="status">${plural(n, 'drink')} ${n === 1 ? 'fits' : 'fit'}</span>${last ? '' : `<button class="go alt" data-act="results">Show them now</button>`}<button class="go" data-act="next">${last ? `Show ${plural(n, 'drink')}` : 'Next'}</button></div></div>`;
}
function mark(v) {
  const id = STEPS()[S.step], a = S.a;
  if (id === 'taste') { const [k, x] = v.split(':'); a[k] = a[k] === x ? '' : x; }
  else { const f = P.Q[id](a).field; a[f] = a[f].includes(v) ? a[f].filter(x => x !== v) : [...a[f], v]; if (id === 'group') a.notes = a.notes.filter(n => !a.groups.length || a.groups.includes(F.NOTES.find(q => q[0] === n)[2])); }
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
  return `<li class="row${open ? ' open' : ''}" id="r-${D.slug(c.k)}"><button class="head" data-act="open" data-v="${esc(c.k)}" aria-expanded="${open}"><span class="thumb" data-k="${esc(c.k)}"></span><span class="nm"><strong>${esc(c.d.name)}</strong><small>${esc(what(c.d))}</small>${off ? `<small class="off">${esc(off)}</small>` : ''}</span>
    <span class="bal" role="img" aria-label="Sour ${Math.round(t.sour)}, sweet ${Math.round(t.sweet)} out of 10">${axis === 'balance' ? `<i class="so" style="width:${t.sour * 5}%"></i><i class="sw" style="width:${t.sweet * 5}%"></i>` : `<i class="one m-${axis}" style="width:${Math.max(2, P.AXES[axis].v(c) * 10)}%"></i>`}</span></button>
    ${open ? `<div class="behind"><p class="line">${esc(P.describe(c))}.${notesOf(c).length ? ` Tastes of ${esc(P.listed(notesOf(c)))}.` : ''}</p>${spec(c)}${meters(c)}<p class="cous">Close to it: ${P.cousins(cs, c).map(o => `<button class="txt" data-act="cousin" data-v="${esc(o.k)}">${esc(o.d.name)}</button>`).join(' ')}</p>${OWN ? '' : `<p class="src">From ${esc(c.list)}${c.lists.length > 1 ? `. Also on ${esc(P.listed(c.lists.filter(l => l !== c.list).slice(0, 3)) || c.list)}` : ''}.</p>`}</div>` : ''}</li>`;
}
function results() {
  const a = S.a, axis = S.axis || P.axisFor(a), ok = c => S.paper || c.measured, all = P.fits(cs, a), list = P.order(all.filter(ok), axis), X = P.AXES[axis];
  const close = list.length < 5 ? P.order(P.near(cs, a).filter(ok), axis).slice(0, 8) : [], paper = OWN ? 0 : all.filter(c => !c.measured).length; liquid(100, all); let band = '';
  const WHY = { sweet: () => a.sweet === 'yes' ? 'Not as sweet as they asked' : 'Sweeter than they asked', sour: () => a.sour === 'yes' ? 'Less sour than they asked' : 'More sour than they asked', shapes: () => 'Served a different way', flavor: () => 'A different flavor' };
  const visiting = S.open && ![...list, ...close].some(c => c.k === S.open) && cs.find(c => c.k === S.open);
  $('#view').innerHTML = `${bar('<button class="txt" data-act="again">Start over</button>')}<div class="res"><aside><h1>${plural(list.length, 'drink')}</h1><ul class="ans">${P.summary(a).map(s => `<li>${esc(s)}</li>`).join('')}</ul><button class="go alt" data-act="edit">Change answers</button>
    <label>Order <select id="axis" data-ch="axis">${Object.entries(P.AXES).map(([k, x]) => `<option value="${k}"${k === axis ? ' selected' : ''}>${x.name}</option>`).join('')}</select></label>${paper ? `<label class="chk"><input type="checkbox" id="paper" data-ch="paper"${S.paper ? ' checked' : ''}> Include ${paper} without amounts</label>` : ''}${list.length ? '<button class="go alt" data-act="dice">Pick one for me</button>' : ''}</aside>
    <div class="scale x-${axis}">${visiting ? `<ol class="visit">${row(visiting, axis)}</ol>` : ''}${list.length ? `<p class="end">${X.from}</p><ol class="rows">${list.map(c => { const b = P.bandOf(axis, c), h = b === band ? '' : `<li class="band"><h2>${b}</h2></li>`; band = b; return h + row(c, axis); }).join('')}</ol><p class="end">${X.to}</p>` : '<p class="none">Nothing on these lists has all of that. Change an answer, or try one of the close ones below.</p>'}
    ${close.length ? `<h2 class="near">Close, but one thing is off</h2><ol class="rows plain">${close.map(c => row(c, axis, WHY[P.misses(c, a)[0]]())).join('')}</ol>` : ''}</div></div>`;
  thumbs();
}
let eye; function thumbs() { eye && eye.disconnect(); eye = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; eye.unobserve(e.target); const c = cs.find(x => x.k === e.target.dataset.k); if (c && !e.target.firstChild) e.target.append(picture(c.d)); }), { rootMargin: '300px' }); document.querySelectorAll('.thumb').forEach(t => eye.observe(t)); }

// ---- for guests ----
function ask() {
  const mode = pref.deep ? 'deep' : 'quick', q = P.nextQ(can(), S.a, mode, S.step); if (!q) return reveal(); S.step = q.at; S.q = q;
  liquid(8 + 70 * q.at / P.FLOW[mode].length, P.fits(can(), S.a));
  $('#view').innerHTML = `${bar(seg('mode', [[0, 'Quick'], [1, 'In depth']], +pref.deep))}<div class="q"><h1>${q.guest}</h1><p class="hint">${q.id === 'avoid' ? 'Read from the recipes. If you have an allergy, tell your bartender.' : ''}</p><div class="tiles n${q.opts.length + 1}">${q.opts.map((o, i) => tile(i, o.name, o.sub, 'answer', i)).join('')}${tile(q.opts.length, q.any, '', 'answer', 'any')}</div></div>`;
}
const TICKS = () => [['Spirit', P.SPIRITS.map(([k, n]) => ['spirits', k, n])], ['Taste', TASTE], ['Flavor', F.GROUPS.map(([k, n]) => ['groups', k, n])], ['Style', P.SHAPES.map(([k, n]) => ['shapes', k, n])]];
function tick() {
  const a = S.a, n = P.count(can(), a); liquid(n ? 22 : 4, P.fits(can(), a)); const on = (k, v) => Array.isArray(a[k]) ? a[k].includes(v) : a[k] === v;
  $('#view').innerHTML = `${bar()}<div class="q tick"><h1>Tick what sounds good</h1><p class="hint">Or tick nothing and take your chances.</p>${TICKS().map(([h, xs]) => `<fieldset><legend>${h}</legend>${xs.map(([k, v, name]) => `<button class="chip" data-act="chip" data-v="${k}:${v}" aria-pressed="${on(k, v)}">${name}</button>`).join('')}</fieldset>`).join('')}
    <div class="foot"><span class="left" role="status">${n ? `${plural(n, 'drink')} to draw from` : 'No drink has all of that. Untick one.'}</span><button class="go big" data-act="surprise"${n ? '' : ' disabled'}>Surprise me</button></div></div>`;
}
function draw() { const pool = P.fits(can(), S.a); let left = pool.filter(c => !S.seen.includes(c.k)); if (!left.length) { S.seen = S.drink && pool.length > 1 ? [S.drink] : []; left = pool.filter(c => !S.seen.includes(c.k)); } const c = left[Math.floor(Math.random() * left.length)]; S.drink = c.k; S.seen.push(c.k); }
function reveal() { S.from = S.at === 'tick' ? 'tick' : S.at === 'ask' ? 'ask' : S.from; draw(); S.at = 'drink'; drink(true); }
function drink(anim) {
  const c = cs.find(x => x.k === S.drink); if (!c) return go('home'); const n = P.fits(can(), S.a).length, b = D.asBuilt(c.d); liquid(100, [c]);
  $('#view').innerHTML = `${bar('<button class="txt" data-act="again">Start over</button>')}<article class="one"><div class="cup" aria-hidden="true"></div><div class="tell"><h1>${esc(c.d.name)}</h1><p class="line">${esc(P.describe(c))}.${notesOf(c).length ? ` Tastes of ${esc(P.listed(notesOf(c)))}.` : ''}</p>${meters(c)}<div class="acts">${n > 1 ? '<button class="go" data-act="another">Another one</button>' : '<span class="left">This is the only drink that fits.</span>'}</div>${spec(c, OWN || pref.amounts, false)}</div></article>`;
  const g = new D.Glass($('.cup')); crop(g.svg, c.d); if (!anim || window.CALM) return g.set(b);
  g.set({ ...b, pours: b.pours.slice(0, 0), garnish: [], ice: b.ice }); setTimeout(() => g.svg.isConnected && g.set(b, true), 180);
}

// ---- moving around ----
const SCREEN = { home, bar: barStep, results, ask, tick, drink };
function show(top = true) { SCREEN[S.at](); document.body.dataset.at = S.at; const h = { bar: 'bar', results: 'bar', home: '' }[S.at] ?? 'guest'; if (location.hash.slice(1) !== h) { try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch { /* the frame may refuse */ } } if (top) { scrollTo(0, 0); $('#view').focus({ preventScroll: true }); } }
const snap = () => { const { back, q, ...s } = S; return JSON.stringify(s); };
function go(at, o = {}) { const back = [...S.back, snap()].slice(-30); S = { ...S, ...o, at, back }; show(); }
function redo(sel) { const y = scrollY; show(false); scrollTo(0, y); const b = sel && $(sel); b && b.focus({ preventScroll: true }); }
const start = at => { S = { ...fresh(), back: [snap()], at }; show(); };
const ACT = {
  home: () => { S = fresh(); show(); }, bar: () => start('bar'), ask: () => start('ask'), tick: () => start('tick'),
  back: () => { const p = S.back.pop(); if (!p) return ACT.home(); const back = S.back; S = { ...fresh(), ...JSON.parse(p), back }; show(); },
  mode: v => { pref.deep = v === '1'; keep(); if (S.at === 'bar') S.step = Math.min(S.step, STEPS().length - 1); if (!pref.deep) Object.assign(S.a, { shapes: [], notes: [], avoid: [] }, S.at === 'bar' ? { groups: [] } : {}); redo(`[data-act=mode][data-v="${v}"]`); },
  mark: v => { mark(v); redo(`[data-act=mark][data-v="${v}"]`); }, next: () => S.step < STEPS().length - 1 ? go('bar', { step: S.step + 1, a: structuredClone(S.a) }) : go('results', { a: structuredClone(S.a), axis: '', open: '' }),
  results: () => go('results', { a: structuredClone(S.a), axis: '', open: '' }), edit: () => go('bar', { step: 0, a: structuredClone(S.a), open: '' }), again: () => start(S.at === 'results' ? 'bar' : S.from || 'ask'),
  open: v => { S.open = S.open === v ? '' : v; redo(`[data-act=open][data-v="${CSS.escape(v)}"]`); }, cousin: v => { S.open = v; results(); jump(v); },
  dice: () => { const l = P.fits(cs, S.a).filter(c => (S.paper || c.measured) && c.k !== S.open); if (!l.length) return; const c = l[Math.floor(Math.random() * l.length)]; S.open = c.k; results(); jump(c.k); },
  answer: v => { const q = S.q; go('ask', { a: v === 'any' ? S.a : q.opts[v].put(S.a), step: q.at + 1 }); },
  chip: v => { const [k, x] = v.split(':'), a = S.a; if (Array.isArray(a[k])) a[k] = a[k].includes(x) ? a[k].filter(y => y !== x) : [...a[k], x]; else a[k] = a[k] === x ? '' : x; redo(`[data-act=chip][data-v="${v}"]`); },
  surprise: () => { S.back.push(snap()); S.seen = []; reveal(); show(); }, another: () => { S.back.push(snap()); draw(); drink(true); scrollTo(0, 0); $('#view').focus({ preventScroll: true }); },
  about: () => { $('#about').innerHTML = ABOUT; $('#about').showModal(); }, shut: () => $('#about').close(),
};
const jump = k => { const r = document.getElementById('r-' + D.slug(k)); r && (r.scrollIntoView({ block: 'start', behavior: window.CALM ? 'auto' : 'smooth' }), r.querySelector('.head').focus({ preventScroll: true })); };
const CHANGE = { list: t => { pref.list = t.value; keep(); load(); home(); $('#list').focus(); }, amounts: t => { pref.amounts = t.checked; keep(); }, axis: t => { S.axis = t.value; results(); $('#axis').focus(); }, paper: t => { S.paper = t.checked; results(); $('#paper')?.focus(); } };
const ABOUT = `<h2 id="ab-h">How drinks are sorted</h2><p>Every score is worked out from the recipe: how much sugar, citrus, bitter liqueur and alcohol is in the glass, and how far water or bubbles stretch it. Nobody tasted these for the app, so trust your palate over the number.</p><p>In a recipe, each line has a job. The core is what the drink is about, usually the spirit. The balance is the sweet and sour around it. The seasoning is bitters, herbs and rims. That way of reading a drink comes from the Death & Co team's book Cocktail Codex.</p><p>The questions follow the order bartenders use for a bartender's choice: spirit first, then bright and sour or strong and stirred, then a flavor.</p><p>Sources: <a href="https://vinepair.com/articles/6-important-cocktails-recipe-guide/">VinePair on the six root cocktails</a>, <a href="https://fashioned.deathandcompany.com/pages/the-mr-potato-head-method">Death & Co on swapping ingredients</a>, <a href="https://punchdrink.com/articles/the-history-of-bartenders-choice-drinks-and-how-to-order/">Punch on bartender's choice</a>.</p><button class="go" data-act="shut">Close</button>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act](b.dataset.v); });
document.addEventListener('change', e => { const f = CHANGE[e.target.dataset.ch]; f && f(e.target); });
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || $('#about').open || /SELECT|INPUT/.test(e.target.tagName)) return;
  const i = LET.indexOf(e.key.toUpperCase()), t = document.querySelectorAll('.tile'); if (e.key.length === 1 && i >= 0 && t[i]) { e.preventDefault(); t[i].click(); }
  else if (e.key === 'Enter' && !e.target.closest('button,a') || e.key === 'Enter' && e.target.closest('.tile[aria-pressed]')) { const g = $('.foot .go:last-child'); if (g) { e.preventDefault(); g.click(); } }
  else if (e.key === 'Backspace') { e.preventDefault(); S.at !== 'home' && ACT.back(); }
});
const boot = d => { if (d && d.S && SCREEN[d.S.at]) S = { ...fresh(), ...d.S }; else if (location.hash === '#bar') S.at = 'bar'; else if (location.hash === '#guest') S.at = 'ask'; show(); };
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => { const { q, ...s } = S; return { S: s }; });
hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
})();
