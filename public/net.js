// A small room with the same netcode idea as VALTARA: predict, rewind to the server's answer, replay, blend.
const $ = id => document.getElementById(id), cv = $('arena'), g = cv.getContext('2d');
const DT = 1 / 60, SPEED = 7, W = 16, H = 10, R = .55, POSTS = [[5, 3.2, .9], [11, 6.8, .9]];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const step = (p, i) => { // shared by both sides, like the real one
  const s = {x: p.x, y: p.y, vx: p.vx * .9, vy: p.vy * .9};
  s.x += (i.x * SPEED + s.vx) * DT; s.y += (i.y * SPEED + s.vy) * DT;
  for (const [x, y, r] of POSTS) { const dx = s.x - x, dy = s.y - y, d = Math.hypot(dx, dy) || 1, m = r + R; if (d < m) { s.x = x + dx / d * m; s.y = y + dy / d * m; } }
  s.x = Math.min(W - R, Math.max(R, s.x)); s.y = Math.min(H - R, Math.max(R, s.y)); return s;
};
const start = {x: 8, y: 7.6, vx: 0, vy: 0};
let server = {...start}, ack = 0, me = {...start}, seen = {...start}, off = {x: 0, y: 0}, pending = [], up = [], down = [], seq = 0, now = 0, tick = 0, fix = 0, face = 0, used = false, drag = null, trail = [];
const keys = new Set(), dirs = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1]};
const lag = () => +$('lag').value / 1000;
function input() {
  let x = 0, y = 0;
  if (drag) { x = drag.x - me.x; y = drag.y - me.y; const d = Math.hypot(x, y); return d < .25 ? {x: 0, y: 0} : {x: x / d, y: y / d}; }
  for (const k of keys) { x += dirs[k][0]; y += dirs[k][1]; }
  if (!used && !calm) { const a = now * 1.1; x = Math.cos(a); y = -Math.sin(a) * .62; return {x, y}; } // a loop until someone takes over
  const d = Math.hypot(x, y) || 1; return {x: x / d, y: y / d};
}
function run() {
  now += DT; tick++;
  const cmd = {seq: ++seq, ...input()};
  if (cmd.x || cmd.y) face = Math.atan2(cmd.y, cmd.x);
  up.push({at: now + lag() / 2, cmd}); pending.push(cmd); me = step(me, cmd);
  while (up[0]?.at <= now) { const {cmd: c} = up.shift(); if (c.shove) { server.vx += c.shove[0]; server.vy += c.shove[1]; } else { server = step(server, c); ack = c.seq; } }
  if (tick % 2 === 0) down.push({at: now + lag() / 2, s: {...server}, ack}); // 30 updates a second
  while (down[0]?.at <= now) {
    const m = down.shift(), was = me; seen = m.s;
    pending = pending.filter(c => c.seq > m.ack);
    me = pending.reduce(step, m.s); // rewind, then replay what the server hasn't seen
    const dx = was.x - me.x, dy = was.y - me.y, err = Math.hypot(dx, dy);
    off.x += dx; off.y += dy; if (err > .01) fix = Math.max(fix, err);
  }
  const k = Math.pow(.0005, DT); off.x *= k; off.y *= k; fix *= .985;
}
function draw() {
  const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const u = cv.width / W; g.setTransform(u, 0, 0, u, 0, 0);
  g.fillStyle = '#0e2440'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#1d3a5f'; g.lineWidth = .04; g.beginPath();
  for (let x = 1; x < W; x++) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = 1; y < H; y++) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke();
  for (const [x, y, r] of POSTS) { g.fillStyle = '#35608f'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#4b7cb1'; g.beginPath(); g.arc(x, y - .16, r * .86, 0, 7); g.fill(); }
  const on = $('predict').checked, p = on ? {x: me.x + off.x, y: me.y + off.y} : seen, gap = Math.hypot(p.x - seen.x, p.y - seen.y);
  trail.push([p.x, p.y]); if (trail.length > 26) trail.shift();
  trail.forEach(([x, y], i) => { g.globalAlpha = i / 90; g.fillStyle = '#ffcb3d'; g.beginPath(); g.arc(x, y, R * .8, 0, 7); g.fill(); }); g.globalAlpha = 1;
  if (drag) { g.strokeStyle = '#ffffff90'; g.lineWidth = .06; g.beginPath(); g.arc(drag.x, drag.y, .3, 0, 7); g.stroke(); }
  g.save(); g.translate(p.x, p.y); g.rotate(face); g.fillStyle = '#ff5a3c'; g.beginPath(); g.roundRect(-R, -R, R * 2, R * 2, .2); g.fill(); g.fillStyle = '#12213a'; g.beginPath(); g.roundRect(.12, -.34, .32, .68, .1); g.fill(); g.fillStyle = '#4fe3ff'; g.fillRect(.24, -.24, .12, .16); g.fillRect(.24, .08, .12, .16); g.restore();
  g.strokeStyle = '#fff'; g.lineWidth = .08; g.setLineDash([.22, .16]); g.beginPath(); g.roundRect(seen.x - R - .1, seen.y - R - .1, R * 2 + .2, R * 2 + .2, .26); g.stroke(); g.setLineDash([]);
  if (tick % 12 === 0 && used) $('readout').textContent = !on ? `Every move waits ${$('lag').value} ms.` : fix > .05 ? `Server disagreed by ${fix.toFixed(1)} m. Blending it away.` : `Server is ${gap.toFixed(1)} m behind you.`;
}
const at = e => { const b = cv.getBoundingClientRect(); return {x: (e.clientX - b.left) / b.width * W, y: (e.clientY - b.top) / b.height * H}; };
const take = () => { used = true; go(); };
cv.addEventListener('pointerdown', e => { take(); drag = at(e); cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (drag) drag = at(e); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => drag = null);
const name = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
cv.addEventListener('keydown', e => { if (dirs[name(e)] && !e.metaKey && !e.ctrlKey) { keys.add(name(e)); take(); e.preventDefault(); } });
cv.addEventListener('keyup', e => keys.delete(name(e))); cv.addEventListener('blur', () => { keys.clear(); drag = null; });
$('lag').oninput = () => { $('ms').textContent = `${$('lag').value} ms`; take(); };
$('predict').onchange = take;
$('shove').onclick = () => { take(); const a = Math.atan2(H / 2 - server.y, W / 2 - server.x) + .7; up.push({at: now, cmd: {shove: [Math.cos(a) * 26, Math.sin(a) * 26]}}); up.sort((a, b) => a.at - b.at); };
let last = 0, acc = 0, live = false, shown = true;
function frame(t) { if (!shown) { live = false; return; } acc += Math.min(.1, (t - last) / 1000); last = t; while (acc >= DT) { run(); acc -= DT; } draw(); requestAnimationFrame(frame); }
function go() { if (live || !shown) return; live = true; last = performance.now(); requestAnimationFrame(frame); }
new IntersectionObserver(([e]) => { shown = e.isIntersecting; if (shown && (!calm || used)) go(); }).observe(cv);
draw(); window.net = {get s() { return {me, server, seen, fix, off, pending: pending.length}; }};
