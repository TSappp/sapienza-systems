// Learning: guided first builds, then flashcards on the FSRS schedule.
(function () {
const E = BT, C = CARDS, D = DRAW, T = STORE, esc = D.esc, $ = s => document.querySelector(s);
const STEP = ['strong', 'liqueur', 'sour', 'sweet', 'bitter', 'long', 'other'], ROLE_NAME = { strong: 'Spirit', liqueur: 'Liqueur or vermouth', sour: 'Sour', sweet: 'Sweet', bitter: 'Bitters', long: 'Lengthener', other: 'Other' };
function specBar(d) {
  const by = {}; for (const l of d.lines) { const r = E.ROLE(l), v = E.ozOf(l); if (v > .02) by[r] = (by[r] || 0) + v; } const ks = STEP.filter(k => by[k]), sum = ks.reduce((s, k) => s + by[k], 0); if (!sum) return '';
  return `<div class="spec" role="img" aria-label="${ks.map(k => `${ROLE_NAME[k]} ${E.nice(+by[k].toFixed(2))} ounces`).join(', ')}">${ks.map(k => `<i class="r-${k}" style="flex:${Math.max(by[k] / sum, .035).toFixed(3)}"></i>`).join('')}</div><p class="speckey">${ks.map(k => `<span><i class="r-${k}"></i>${ROLE_NAME[k]}</span>`).join('')}</p>`;
}
const kin = x => T.catalogue().filter(y => y !== x && !y.d.zero === !x.d.zero && y.family === x.family && x.family !== 'other').sort((a, b) => (b.status === 'classic') - (a.status === 'classic') || C.strength(b, T.S.mem, Date.now()) - C.strength(a, T.S.mem, Date.now()));
const near = x => { const s = d => new Set((d.raw || d).lines.map(l => E.ROLE(l) + ':' + (l.amount || l.unit))); const a = s(x.d); return kin(x).filter(y => y.status === 'classic' || C.met(y, T.S.mem)).map(y => [y, [...s(y.d)].filter(k => a.has(k)).length - Math.abs(y.d.lines.length - x.d.lines.length) * .5 + (y.d.lines.some(l => x.d.lines.some(m => m.shelf === 'spirits' && m.name === l.name)) ? 1 : 0)]).sort((p, q) => q[1] - p[1]).slice(0, 1).map(p => p[0])[0]; };
const HOW = { shaken: 'Shaking', stirred: 'Stirring' }, qt = v => E.nice(Math.round(v * 4) / 4), fitNote = d => (d.fit ? `<p class="fitnote">Poured to fill your ${E.nice(d.fit.size)} oz glass.</p>` : '');
const recipe = (d, mark) => `<ul class="recipe">${E.inOrder(d).map(l => `<li><em>${esc(E.pour(l))}</em><span>${esc(l.name)}${mark === 'exact' && l.exact && Math.abs(l.exact - l.amount) > .02 ? `<small>exact ${l.exact.toFixed(2)}</small>` : ''}</span><i class="r-${E.ROLE(l)}"></i></li>`).join('')}</ul>`;
const stepList = d => { const s = E.steps(d); return s.length ? `<details class="steps"><summary>How to build it, step by step</summary><ol>${s.map(t => `<li>${esc(t)}</li>`).join('')}</ol></details>` : ''; };
const serveList = d => `<dl class="serveas">${[['Glass', d.glass], ['Ice', d.ice === 'None' ? 'No ice' : d.ice], ['Method', d.method], ['Garnish', d.garnish]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v ? esc(v) : '<span class="none">not on the menu</span>'}</dd></div>`).join('')}</dl>`;
const changesList = x => x.changes ? `<div class="changed"><h3>Changed since ${esc(x.wasOn)}</h3><ul>${x.changes.map(c => `<li><b>${esc(c.what)}</b>${c.was ? `<s>${esc(c.was)}</s>` : ''}${c.now ? `<span>${esc(c.now)}</span>` : ''}</li>`).join('')}</ul></div>` : '';

// ---- learning a drink ----
function toLearn(pool) { const n = Date.now(), un = pool.filter(x => !C.met(x, T.S.mem)), order = Object.keys(E.FAMILIES); return un.sort((a, b) => order.indexOf(a.family) - order.indexOf(b.family) || a.d.lines.length - b.d.lines.length); }
function look(x) {
  const y = near(x), left = toLearn(APP.pool()).length;
  $('#view').innerHTML = `<div class="learn"><button class="back-link" data-act="home">Back</button><div class="paper look"><div class="lp" id="lp"></div><div class="lt"><h1>${esc(x.d.name)}</h1><p class="fam"><b>${E.FAMILIES[x.family][0]}.</b> ${E.FAMILIES[x.family][1]}${y ? ` Closest one you can lean on: <button class="link" data-act="drink" data-v="${esc(y.key)}">${esc(y.d.name)}</button>.` : ''}</p>${specBar(x.d)}${recipe(x.d)}${fitNote(x.d)}${serveList(x.d)}${stepList(x.d).replace('<details', '<details open')}${x.d.remember ? `<p class="hint">${esc(x.d.remember)}</p>` : ''}${changesList(x)}
    <div class="cta"><button class="go" data-act="build-open" data-v="${esc(x.key)}">Build it with the recipe</button><button class="ghost dark" data-act="skip-learn" data-v="${esc(x.key)}">Skip for now</button></div><p class="hint">Then you build it once from memory, and it joins your flashcards. ${left} left to learn in this set.</p></div></div></div>`;
  $('#lp').append(D.picture(x.d));
}
const skipped = new Set();
function learnNext() { const l = toLearn(APP.pool()), x = l.find(y => !skipped.has(y.key)) || l[0]; if (!x) return APP.go('home', 'You have met every drink in this set. Work a shift or run the flashcards.'); look(x); }
function build(x) {
  GAME.open({ pool: [x], per: 1, mode: 'open', onLeave: () => APP.go('home'), onDone: () => GAME.open({ pool: [x], per: 1, mode: 'closed', onLeave: () => APP.go('home'), onDone: r => {
    const rest = toLearn(APP.pool()); APP.shell(); $('#view').innerHTML = `<div class="learn"><div class="paper after"><div class="lp" id="lp"></div><div><h1>${r.first ? 'You know the ' : r.perfect ? 'You fixed the ' : 'Nearly. Look again at the '}${esc(x.d.name)}</h1><p>${r.first ? 'It is in your flashcards now, and it will come back just before you would forget it.' : r.perfect ? 'It went out right after a correction. It is in your flashcards and will come back a little sooner.' : `${r.right} of ${r.total} right. It will come up again soon in your flashcards.`}</p>${r.perfect ? '' : recipe(x.d) + serveList(x.d) + stepList(x.d)}<div class="cta">${r.perfect ? '' : `<button class="ghost dark" data-act="build-open" data-v="${esc(x.key)}">Build it again</button>`}${rest.length ? `<button class="go" data-act="learn">Next drink: ${esc(rest[0].d.name)}</button>` : '<button class="go" data-act="home">That is all of them</button>'}</div></div></div></div>`; $('#lp').append(D.picture(x.d));
  } }) });
}

// ---- flashcards ----
let Q = null;
const all = () => APP.pool().flatMap(x => C.cardsOf(x, T.S.set.kinds));
const plan = () => { const d = T.day(C.dayOf(Date.now())), s = T.S.set; return C.queue(all(), T.S.mem, Date.now(), { fresh: s.fresh + (Q ? Q.more : 0), max: s.max, doneNew: d.fresh, doneRev: d.rev - d.fresh }); };
const counts = () => { const q = plan(); return { n: q.learning.length + q.due.length + q.fresh.length, fresh: q.fresh.length, due: q.due.length, again: q.learning.length, later: q.later.length, first: q.later[0] }; };
function cards() { Q = { last: '', count: 0, undo: [], more: 0, ahead: [], ok: 0 }; deal(); }
function deal() {
  const q = plan(), now = Date.now(), c = Q.ahead.length ? Q.ahead.shift() : C.next(q, T.S.mem, now, Q.last, Q.count); Q.c = c; Q.open = false; Q.miss = new Set(); Q.seen = new Set();
  if (!c) return finished(q);
  const d = c.x.d, m = T.S.mem[c.id], ask = { spec: 'What goes in it?', serve: 'How is it served?', amounts: 'How much of each?', name: 'Which drink is this?', change: 'What changed?' }[c.kind];
  const front = c.kind === 'name' ? `<h1 class="ask">${ask}</h1>${recipe(d)}${d.garnish ? `<p class="under">Garnish: ${esc(d.garnish)}</p>` : ''}` : `<h1>${esc(d.name)}</h1><p class="ask">${c.kind === 'change' ? `What changed since ${esc(c.x.wasOn)}?` : ask}</p>`;
  $('#view').innerHTML = `<div class="study"><header class="st-top"><button class="back-link" data-act="home">Done</button><p class="left"><b class="n1">${q.fresh.length}</b> new <b class="n2">${q.learning.length}</b> learning <b class="n3">${q.due.length}</b> to review</p><div class="more"><button data-act="undo"${Q.undo.length ? '' : ' disabled'}>Undo</button><button data-act="bury">Not today</button><button data-act="suspend">Never show</button></div></header>
    <div class="fc" id="fc"><article class="paper face">${front}<div id="ans">${c.kind === 'name' ? '' : hidden(c)}</div></article></div><div class="grade" id="grade"><button class="go wide" data-act="show">Show ${c.kind === 'name' ? 'the name' : 'all of it'} <kbd>Space</kbd></button>${c.kind === 'name' ? '' : '<p class="hint">Say it out loud first. Tap one line to check just that line.</p>'}</div></div>`;
  !CALM && $('.face').animate([{ transform: 'translateX(40px) rotate(1.2deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' });
}
function lines(c) {
  const d = c.x.d; if (c.kind === 'spec') return E.inOrder(d).map(l => [E.pour(l), l.name]); if (c.kind === 'amounts') return d.lines.filter(l => l.amount != null).map(l => [E.pour(l), l.name]);
  if (c.kind === 'serve') return [['Glass', d.glass], ['Ice', d.ice === 'None' ? 'No ice' : d.ice], ['Method', d.method], ['Garnish', d.garnish]].filter(x => x[1]); if (c.kind === 'change') return c.x.changes.map(x => [x.what, (x.was ? `was ${x.was}` : '') + (x.was && x.now ? ', now ' : '') + (x.now || (x.was ? ', now gone' : ''))]); return [];
}
const row = (c, l, i) => { const vis = Q.open || Q.seen.has(i), a = c.kind === 'amounts', s = c.kind === 'serve' || c.kind === 'change', miss = Q.miss.has(i); return `<li class="${vis ? 'vis' : ''}${miss ? ' miss' : ''}"><button data-act="line" data-v="${i}" aria-pressed="${miss}"><em>${vis || s ? esc(l[0]) : '<u></u>'}</em><span>${vis || a ? esc(l[1]) : `<u style="width:${5 + (i * 37 % 4)}em"></u>`}</span>${vis ? `<small>${miss ? 'Missed' : 'Got it'}</small>` : ''}</button></li>`; };
const hidden = c => `<ul class="lines k-${c.kind}">${lines(c).map((l, i) => row(c, l, i)).join('')}</ul>`;
function show() {
  if (!Q || !Q.c || Q.open) return; Q.open = true; const c = Q.c, d = c.x.d, now = Date.now(), iv = C.preview(T.S.mem[c.id], now, T.S.set.keep); SOUND('flip');
  $('#ans').innerHTML = c.kind === 'name' ? `<h2 class="name">${esc(d.name)}</h2>` : hidden(c); const p = document.createElement('div'); p.className = 'fcpic'; p.append(D.picture(d)); $('.face').append(p); $('.face').classList.add('shown');
  $('#grade').innerHTML = `<div class="gr">${['Again', 'Hard', 'Good', 'Easy'].map((n, i) => `<button class="g${i + 1}" data-act="grade" data-v="${i + 1}"><b>${n}</b><small>${C.gap(iv[i])}</small></button>`).join('')}</div><p class="hint">${c.kind === 'name' ? 'Keys 1 to 4.' : 'Tap the lines you missed and it will suggest a grade. Keys 1 to 4.'}</p>`; suggest();
}
function suggest() { const n = Q.c.kind === 'name' ? 0 : Q.miss.size, t = lines(Q.c).length, g = !n ? 3 : n === 1 && t > 3 ? 2 : 1; document.querySelectorAll('.gr button').forEach((b, i) => b.classList.toggle('sug', i + 1 === g)); }
function tapLine(i) { const c = Q.c; if (!Q.open && !Q.seen.has(i)) { Q.seen.add(i); SOUND('tap'); if (Q.seen.size === lines(c).length) return show(); } else { Q.miss.has(i) ? Q.miss.delete(i) : Q.miss.add(i); SOUND('tap'); } $('#ans').innerHTML = hidden(c); const b = document.querySelector(`[data-act=line][data-v="${i}"]`); b && b.focus({ preventScroll: true }); if (Q.open) suggest(); }
function grade(g) {
  if (!Q || !Q.c || !Q.open) return; const c = Q.c, old = T.S.mem[c.id], isNew = !old || !old.n; Q.undo.push([c, old ? { ...old } : null, isNew, g]); if (Q.undo.length > 30) Q.undo.shift();
  T.card(c.id, C.review(old, g, Date.now(), T.S.set.keep)); T.count({ rev: 1, fresh: +isNew, ok: +(g > 1) }); if (c.kind !== 'name' && c.kind !== 'change') T.missed(c.x.key, lines(c).map((l, i) => [c.kind === 'serve' ? l[0] : l[1], !Q.miss.has(i)]));
  Q.last = c.x.key; Q.count++; Q.ok += g > 1; SOUND(g > 1 ? 'right' : 'tap'); deal();
}
function undo() { const u = Q && Q.undo.pop(); if (!u) return; const [c, old, isNew, g] = u; if (g) T.count({ rev: -1, fresh: -isNew, ok: -(g > 1) }); if (old) T.card(c.id, old); else T.unCard(c.id); Q.last = ''; Q.ahead.unshift(c); deal(); }
function putOff(kind) { const c = Q.c; if (!c) return; const old = T.S.mem[c.id]; Q.undo.push([c, old ? { ...old } : null, 0, 0]); T.card(c.id, kind === 'suspend' ? { ...old, off: 1, at: old && old.at || 1 } : { ...old, bury: C.dayEnd(Date.now()), at: old && old.at || 1 }); Q.last = c.x.key; deal(); }
function finished(q) {
  const f = q.later[0], hidden = all().filter(c => !(T.S.mem[c.id] || {}).n && !(T.S.mem[c.id] || {}).off).length;
  $('#view').innerHTML = `<div class="study"><div class="paper after solo"><div><h1>${Q.count ? 'That is today’s cards' : 'Nothing is due right now'}</h1><p>${Q.count ? `${Q.count} ${Q.count === 1 ? 'card' : 'cards'}, ${Q.ok} remembered. ` : ''}${f ? `The next one comes back in ${C.gap(Math.max(6e4, T.S.mem[f.id].due - Date.now()))}.` : ''}</p><div class="cta">${hidden ? `<button class="go" data-act="more-new">Add ${Math.min(10, hidden)} more new cards</button>` : ''}${q.later.length ? '<button class="ghost dark" data-act="ahead">Practise early</button>' : ''}<button class="ghost dark" data-act="home">Done</button></div></div></div></div>`;
}
const acts = { show, grade: v => grade(+v), line: v => tapLine(+v), undo, bury: () => putOff('bury'), suspend: () => putOff('suspend'), 'more-new': () => { Q.more += 10; deal(); }, ahead: () => { Q.ahead = plan().later.slice(0, 20); deal(); }, learn: learnNext, 'build-open': v => build(T.catalogue().find(x => x.key === v)), 'skip-learn': v => { skipped.add(v); learnNext(); } };
document.addEventListener('keydown', e => { if (!Q || !Q.c || GAME.on || !$('#fc') || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return; if (e.key === ' ' || (e.key === 'Enter' && e.target === document.body)) { if (!Q.open) { e.preventDefault(); show(); } else if (e.target === document.body) { e.preventDefault(); const b = $('.gr .sug'); b && b.click(); } } else if (/^[1-4]$/.test(e.key) && Q.open) grade(+e.key); else if (e.key === 'u') undo(); });
window.STUDY = { cards, counts, learnNext, look, toLearn, specBar, recipe, serveList, stepList, changesList, near, qt, HOW, acts, leave() { Q = null; } };
})();
