// Plays back one recorded round, seen from above. Nothing here is live: each file is positions taken from the real game.
const $ = id => document.getElementById(id), cv = $('fight'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const files = {}; let rec = null, at = 0, playing = false, want = !calm, last = 0, shown = false, cam = null, busy = 0;
const load = n => files[n] ??= fetch(`fights/${n}.json`).then(r => { if (!r.ok) throw 0; return r.json(); });
const mix = (a, b, t) => a + (b - a) * t;
function draw(jump) {
  const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0e2440'; g.fillRect(0, 0, cv.width, cv.height); if (!rec) return;
  const i = Math.min(rec.frames.length - 1, Math.floor(at)), f = rec.frames[i], n = rec.frames[Math.min(rec.frames.length - 1, i + 1)], t = at - i;
  const P = k => [mix(f[k], n[k], t), mix(f[k + 1], n[k + 1], t)], me = P(0), foe = P(3);
  const span = Math.max(150, Math.abs(me[0] - foe[0]) + 90, (Math.abs(me[1] - foe[1]) + 90) * w / h), to = [(me[0] + foe[0]) / 2, (me[1] + foe[1]) / 2, span];
  cam = cam && !jump ? cam.map((v, k) => mix(v, to[k], .06)) : to;
  const s = cv.width / cam[2]; g.setTransform(s, 0, 0, s, cv.width / 2 - cam[0] * s, cv.height / 2 - cam[1] * s);
  g.strokeStyle = '#1d3a5f'; g.lineWidth = .8; g.beginPath(); for (let x = -480; x <= 480; x += 40) { g.moveTo(x, -480); g.lineTo(x, 480); g.moveTo(-480, x); g.lineTo(480, x); } g.stroke();
  g.fillStyle = '#35608f'; for (const [a, b, c, d] of rec.boxes) { g.beginPath(); g.roundRect(a, b, c - a, d - b, 2); g.fill(); } for (const [x, y, r] of rec.cyls) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const next = new Map(); for (let k = 6; k < n.length; k += 4) next.set(n[k + 1], [n[k + 2], n[k + 3]]);
  for (let k = 6; k < f.length; k += 4) { const e = next.get(f[k + 1]) ?? [f[k + 2], f[k + 3]], x = mix(f[k + 2], e[0], t), y = mix(f[k + 3], e[1], t); g.strokeStyle = g.fillStyle = f[k] ? '#fff' : '#ffcb3d'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - (e[0] - f[k + 2]) * .7, y - (e[1] - f[k + 3]) * .7); g.stroke(); g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }
  const hurt = v => rec.hits.some(([k, who]) => who === v && i >= k && i - k < 4);
  for (const [p, c, o, v] of [[foe, '#dfe8f3', me, 1], [me, '#ff5a3c', foe, 0]]) { g.save(); g.translate(...p); g.rotate(Math.atan2(o[1] - p[1], o[0] - p[0])); if (hurt(v)) { g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.stroke(); } g.fillStyle = c; g.beginPath(); g.roundRect(-6.5, -6.5, 13, 13, 2.4); g.fill(); g.fillStyle = '#12213a'; g.beginPath(); g.roundRect(1.4, -4, 3.8, 8, 1.2); g.fill(); g.restore(); }
  $('hp-me').style.setProperty('--h', f[2] / 100); $('hp-foe').style.setProperty('--h', f[5] / 100); $('hp-me-n').textContent = f[2]; $('hp-foe-n').textContent = f[5];
}
function loop(t) {
  if (!playing || !shown) { playing = false; return; }
  at += Math.max(0, Math.min(.1, (t - last) / 1000)) * 20; last = t;
  if (at >= rec.frames.length - 1) { at = rec.frames.length - 1; draw(); want = false; label(); playing = false; end(); return; }
  draw(); requestAnimationFrame(loop);
}
const label = () => $('play').textContent = want ? 'Pause' : rec && at >= rec.frames.length - 1 ? 'Watch again' : 'Play';
const end = () => $('fight-said').textContent = `${rec.won === 1 ? 'It won' : rec.won === 0 ? 'It lost' : 'A draw'} after ${rec.secs} seconds, with ${rec.frames.at(-1)[2]}% health left to the hard bot’s ${rec.frames.at(-1)[5]}%.`;
const go = () => { label(); if (want && shown && rec && !playing) { playing = true; last = performance.now(); requestAnimationFrame(loop); } };
async function pick(b, play) {
  const mine = ++busy; for (const x of $('stages').children) x.setAttribute('aria-pressed', x === b);
  $('fight-said').textContent = b.dataset.say;
  try { const r = await load(b.dataset.f); if (mine !== busy) return; rec = r; at = 0; want = play; draw(true); go(); } catch { $('fight-said').textContent = 'That recording didn’t load. Try another one.'; }
}
$('stages').onclick = e => { const b = e.target.closest('button'); if (b) pick(b, true); };
$('play').onclick = () => { if (!rec) return; if (at >= rec.frames.length - 1) { at = 0; want = true; draw(true); } else want = !want; go(); };
addEventListener('resize', () => { if (!playing) draw(true); });
let begun = false; new IntersectionObserver(([e]) => { shown = e.isIntersecting; if (shown && !begun) { begun = true; pick($('stages').querySelector('[aria-pressed=true]'), !calm); } else go(); }, {threshold: .25}).observe(cv);
