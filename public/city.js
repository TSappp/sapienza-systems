// The city. Every building is drawn from code: no models or downloads.
import * as T from 'three';
import {projects, lot} from './projects.js';
const $ = id => document.getElementById(id), canvas = $('scene'), section = $('city');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, V = (x, y, z) => new T.Vector3(x, y, z);
const renderer = new T.WebGLRenderer({canvas, antialias: true, alpha: true});
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 200);
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

// ---------- materials and small helpers ----------
const mats = {}, boxG = new T.BoxGeometry(1, 1, 1);
const mat = c => mats[c] ??= new T.MeshStandardMaterial({color: c, roughness: .85, flatShading: true});
let here;                                   // the building being drawn
const put = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; here.add(m); return m; };
const box = (w, h, d, c, x = 0, y = 0, z = 0) => { const m = new T.Mesh(boxG, typeof c === 'string' ? mat(c) : c); m.scale.set(w, h, d); return put(m, x, y + h / 2, z); };
const cyl = (r1, r2, h, c, x = 0, y = 0, z = 0, n = 24) => put(new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), typeof c === 'string' ? mat(c) : c), x, y + h / 2, z);
const cone = (r, h, c, x, y, z, n = 4) => put(new T.Mesh(new T.ConeGeometry(r, h, n), mat(c)), x, y + h / 2, z);
const orb = (r, c, x, y, z) => put(new T.Mesh(new T.SphereGeometry(r, 20, 14), typeof c === 'string' ? mat(c) : c), x, y, z);
// Light parts start dark and switch on with their building.
const glow = (c, k = 1.5) => { const m = new T.MeshStandardMaterial({color: new T.Color(c).multiplyScalar(.28), emissive: c, emissiveIntensity: 0, roughness: .6}); here.userData.glow.push([m, k]); return m; };
// Two rows of windows per floor on the walls that face the camera.
function windows(w, h, d, x, y, z, c = '#ffe2a0', gap = .52, size = .27) {
  const a = [], cols = n => Math.max(1, Math.floor((n - .2) / gap));
  for (let j = 0; j < Math.floor((h - .2) / .62); j++) {
    for (let i = 0; i < cols(w); i++) a.push([x + (i - (cols(w) - 1) / 2) * gap, y + .42 + j * .62, z + d / 2, 0]);
    for (let i = 0; i < cols(d); i++) a.push([x + w / 2, y + .42 + j * .62, z + (i - (cols(d) - 1) / 2) * gap, 1]);
  }
  const on = a.filter(() => rnd() > .16); if (!on.length) return; const m = new T.InstancedMesh(boxG, glow(c, 1.35), on.length), o = new T.Object3D();
  on.forEach(([X, Y, Z, s], i) => { o.position.set(X, Y, Z); o.scale.set(s ? .05 : size, .34, s ? size : .05); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  here.add(m);
}
const block = (w, h, d, c, x = 0, y = 0, z = 0, win) => { box(w, h, d, c, x, y, z); windows(w, h, d, x, y, z, win); };

// ---------- the buildings ----------
const make = {
  valtara() { // round arena, light rings, two robots, a crowd
    cyl(2.25, 2.35, .5, '#26313f', 0, 0, 0, 40); cyl(1.62, 1.62, .06, '#101820', 0, .5, 0, 40);
    for (const [r, y] of [[1.68, .58], [2.2, 1.02]]) { const t = put(new T.Mesh(new T.TorusGeometry(r, .055, 8, 60), glow('#42e4ff', 2)), 0, y, 0); t.rotation.x = Math.PI / 2; }
    const people = new T.InstancedMesh(boxG, new T.MeshStandardMaterial({roughness: .9}), 74), o = new T.Object3D(), cs = ['#ff7a5c', '#ffd15c', '#8de0c5', '#c9b6ff', '#fff3d8', '#6fb7ff'];
    for (let i = 0; i < 74; i++) { const row = i % 2, a = Math.PI * (.62 + 1.26 * i / 74), r = 1.86 + row * .23; o.position.set(Math.cos(a) * r, .66 + row * .16, Math.sin(a) * r); o.scale.set(.12, .3, .12); o.updateMatrix(); people.setMatrixAt(i, o.matrix); people.setColorAt(i, new T.Color(cs[i * 5 % 6])); }
    here.add(people);
    for (const [s, c] of [[-1, '#e8f4f7'], [1, '#ff6a4d']]) { const x = s * .62; for (const l of [-.13, .13]) box(.16, .42, .18, '#1b2530', x, .56, l); box(.36, .46, .5, c, x, .94, 0); box(.26, .24, .28, c, x, 1.42, 0); box(.04, .08, .24, glow('#42e4ff', 3), x - s * .14, 1.5, 0); for (const l of [-.33, .33]) box(.5, .14, .14, '#33404d', x - s * .16, 1.14, l); }
    for (const [x, z] of [[-2, -1.7], [1.9, -1.9]]) { cyl(.05, .05, 2.9, '#5b6978', x, 0, z, 8); box(.5, .26, .16, glow('#e9fbff', 2.4), x, 2.85, z).rotation.y = Math.PI / 4; }
  },
  table() { // a very large cup of coffee, and three chairs for three AIs
    cyl(2.1, 2.1, .16, '#c98f5a', 0, .62, 0, 40); cyl(.3, .5, .62, '#7a4a2b', 0, 0, 0, 12);
    cyl(1.05, 1.05, .08, '#fff6e6', 0, .78, 0, 32); cyl(.86, .6, 1.2, '#fff6e6', 0, .86, 0, 32); cyl(.74, .74, .02, glow('#c4742c', .9), 0, 2.05, 0, 32);
    const h = put(new T.Mesh(new T.TorusGeometry(.36, .1, 10, 24), mat('#fff6e6')), .62, 1.5, .62); h.rotation.y = -Math.PI / 4;
    [['#e2885f', -1.35, 1.25], ['#3fae90', 1.55, -1.1], ['#8f9bb8', -1.5, -1.2]].forEach(([c, x, z]) => { orb(.27, c, x, 1.24, z); cyl(.2, .27, .38, c, x, .76, z, 14); for (const e of [-.09, .09]) orb(.04, glow('#fff', 1.5), x + .17 + e, 1.29, z + .17 - e); });
    for (let i = 0; i < 3; i++) { const s = orb(.2 - i * .03, new T.MeshStandardMaterial({color: '#fff', transparent: true, opacity: .55}), 0, 2.5, 0); s.castShadow = false; (here.userData.steam ??= []).push(s); }
  },
  empires() { // a keep with four towers and banners
    block(2.6, 1.3, 2.6, '#4c8d80'); for (let i = 0; i < 5; i++) for (const s of [0, 1]) box(.28, .22, .28, '#5da394', s ? 1.16 : -1.04 + i * .52, 1.3, s ? -1.04 + i * .52 : 1.16);
    for (const [x, z] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) { cyl(.46, .5, 2.1, '#3b7469', x, 0, z, 8); cone(.62, .8, '#d9973f', x, 2.1, z, 8); box(.05, .34, .16, glow('#ffd08a', 2), x + .47, 1.2, z); }
    block(1.2, 2.8, 1.2, '#64a998', -.2, 0, -.2); cone(1, 1, '#d9973f', -.2, 2.8, -.2).rotation.y = Math.PI / 4;
    cyl(.03, .03, .8, '#e9e2cf', -.2, 3.7, -.2, 6); box(.5, .3, .04, '#ff6a4d', .06, 4.15, -.2); box(.05, .8, .7, '#5a3a22', 1.31, 0, 0);
  },
  council() { // a temple
    for (let i = 0; i < 3; i++) box(3.9 - i * .4, .22, 3.1 - i * .4, '#d9cbae', 0, i * .22, 0);
    box(2.1, 1.7, 1.2, glow('#ffc978', .8), 0, .66, 0);
    for (let i = 0; i < 5; i++) for (const z of [-1, 1]) cyl(.15, .17, 1.7, '#f4ead3', -1.36 + i * .68, .66, z, 12); cyl(.15, .17, 1.7, '#f4ead3', 1.36, .66, 0, 12);
    box(3.2, .24, 2.5, '#e6d9bd', 0, 2.36, 0);
    const s = new T.Shape(); s.moveTo(-1.3, 0); s.lineTo(1.3, 0); s.lineTo(0, .85); const roof = put(new T.Mesh(new T.ExtrudeGeometry(s, {depth: 3.3, bevelEnabled: false}), mat('#b86a4b')), -1.65, 2.6, 0); roof.rotation.y = Math.PI / 2;
  },
  film() { // cinema with a reel on the roof
    box(3.2, 1.9, 2.7, '#a8344a'); box(3.5, .3, 3, '#7c2335', 0, 1.9, 0); box(2.4, .9, .1, glow('#fff1c9', 1.1), 0, .75, 1.36);
    box(2.7, .16, .7, '#f3d98b', 0, .52, 1.6); for (let i = 0; i < 9; i++) orb(.055, glow('#ffd35c', 2.6), -1.2 + i * .3, .5, 1.96);
    windows(3.2, 1.9, 2.7, 0, 0, 0); const r = cyl(.82, .82, .22, '#2d3342', 0, 3.02, 0, 28); r.rotation.x = Math.PI / 2; r.position.y = 3.05; here.userData.spin = r;
    for (let i = 0; i < 5; i++) { const h = new T.Mesh(new T.CylinderGeometry(.19, .19, .24, 16), glow('#fff1c9', 1.3)), a = i * Math.PI * .4; h.position.set(Math.cos(a) * .5, 0, Math.sin(a) * .5); r.add(h); }
  },
  houselist() { // corner restaurant with an awning
    block(2.7, 2.3, 2.5, '#d3673a', 0, .85, 0); box(2.7, .85, 2.5, '#7e3a22'); box(1.9, .55, .06, glow('#ffe2a0', 1.4), 0, .14, 1.26); box(.06, .55, 1.7, glow('#ffe2a0', 1.4), 1.36, .14, 0);
    for (let i = 0; i < 7; i++) { const c = i % 2 ? '#fff4e2' : '#e23f3f'; const a = box(.39, .08, .75, c, -1.17 + i * .39, .92, 1.52); a.rotation.x = .38; const b = box(.75, .08, .36, c, 1.62, .92, -1.05 + i * .35); b.rotation.z = -.38; }
    box(3, .18, 2.8, '#8f4528', 0, 3.15, 0); for (const x of [-.9, .3]) { cyl(.3, .3, .05, '#fff4e2', x, .4, 2.15, 14); cyl(.04, .04, .4, '#555', x, 0, 2.15, 6); }
    cyl(.32, .32, .6, '#8b8f98', -.6, 3.33, -.4, 10); cone(.4, .3, '#6b707a', -.6, 3.93, -.4, 10);
  },
  bar() { // bar with a cocktail glass on the roof
    block(2.7, 1.8, 2.5, '#6a45a0'); box(2.9, .18, 2.7, '#4c2f78', 0, 1.8, 0); box(.9, .24, .07, glow('#ff5fa8', 2.4), -.5, 1.42, 1.28);
    cyl(.5, .5, .07, '#e8f6ff', 0, 1.98, 0, 24); cyl(.06, .06, .85, '#e8f6ff', 0, 2, 0, 10);
    cyl(1, .08, .95, new T.MeshStandardMaterial({color: '#dff4ff', transparent: true, opacity: .42, roughness: .2}), 0, 2.84, 0, 28); cyl(.84, .08, .76, glow('#ff7d5c', 1.5), 0, 2.88, 0, 28);
    orb(.17, '#7fae3c', .3, 3.72, .2); const s = cyl(.025, .025, 1.5, '#f3d98b', .35, 3.1, .2, 6); s.rotation.z = -.6;
  },
  orator() { // open stage with a tall microphone
    cyl(2, 2.1, .36, '#8c2f49', 0, 0, 0, 36); cyl(1.7, 1.7, .05, '#e9b27c', 0, .36, 0, 36);
    const shell = put(new T.Mesh(new T.SphereGeometry(1.75, 24, 12, Math.PI * 1.08, Math.PI * .85, 0, Math.PI / 2), new T.MeshStandardMaterial({color: '#e0587a', side: 2, roughness: .85, flatShading: true})), 0, .4, 0); shell.rotation.y = Math.PI * .72;
    cyl(.32, .4, .1, '#2d3342', .35, .4, .35, 18); cyl(.055, .055, 1.6, '#aab4c4', .35, .45, .35, 8); const m = orb(.36, glow('#ffe9b8', 1), .35, 2.3, .35); m.scale.y = 1.25; cyl(.38, .38, .1, '#2d3342', .35, 2.1, .35, 18);
    for (let i = 0; i < 5; i++) { const a = -.35 + i * .56; orb(.07, glow('#ffd35c', 3), Math.cos(a) * 1.9, .42, Math.sin(a) * 1.9); }
  },
  news() { // newsroom tower with a mast
    block(2.5, 1.5, 2.5, '#3e69b0'); block(1.7, 3.5, 1.7, '#5b8ad6', -.25, 0, -.25, '#d8f0ff'); box(1.9, .16, 1.9, '#2c4c85', -.25, 3.5, -.25);
    box(2.2, .34, .08, glow('#ff4d4d', 2), .1, 1.02, 1.28); cyl(.05, .12, 1.7, '#e6ecf5', -.25, 3.6, -.25, 6); orb(.12, glow('#ff4d4d', 4), -.25, 5.35, -.25);
    const d = put(new T.Mesh(new T.SphereGeometry(.45, 18, 8, 0, 6.3, 0, 1.1), new T.MeshStandardMaterial({color: '#f1f5fb', side: 2})), .85, 1.95, .8); d.rotation.set(-2.2, 0, .8);
  },
  office() { // the tall one
    block(2.2, 5, 2.2, '#6d9a59', 0, 0, 0, '#e9ffd0'); box(2.4, .2, 2.4, '#48703a', 0, 5, 0); block(1.2, .8, 1.2, '#86b371', -.2, 5.2, -.2); box(2.6, .5, 2.6, '#48703a');
    for (const [x, z] of [[.7, .7], [.7, -.8], [-.8, .75]]) { cyl(.05, .07, .3, '#7a4a2b', x, 5.2, z, 6); orb(.24, '#3d7f4f', x, 5.65, z); }
  },
  post() { // post office with a letterbox
    block(2.8, 1.5, 2.3, '#4a8fb8', 0, 0, -.2); cone(2.3, 1, '#2c5f80', 0, 1.5, -.2).rotation.y = Math.PI / 4;
    box(1.2, .8, .1, '#fff', .1, 1.05, 1.08); for (const s of [-1, 1]) { const l = box(.74, .06, .05, '#4a8fb8', .1 + s * .29, 1.5, 1.15); l.rotation.z = s * .6; }
    box(.5, .72, .5, '#e23f3f', 1.35, 0, 1.45); const t = cyl(.25, .25, .5, '#e23f3f', 1.35, .5, 1.45, 18); t.rotation.x = Math.PI / 2; t.position.y = .72; box(.06, .07, .32, glow('#fff', 1), 1.61, .62, 1.45);
  },
  lot() { // empty, with a crane
    box(4, .1, 4, '#c49a62'); box(3.1, .06, 3.1, '#9c7646', 0, .1, 0);
    const lotG = here, frame = here = new T.Group(); frame.userData.glow = []; lotG.add(frame); lotG.userData.frame = frame;
    for (const [x, z] of [[-1, -1], [.6, -1], [-1, .6], [.6, .6]]) box(.13, .8, .13, '#e9e2cf', x, .1, z); box(1.73, .13, .13, '#e9e2cf', -.2, .9, -1); box(.13, .13, 1.73, '#e9e2cf', -1, .9, -.2); here = lotG;
    const c = '#ffcb3d'; box(.7, .2, .7, '#555e6d', -1.85, .1, -1.85); box(.26, 5, .26, c, -1.85, .2, -1.85); const arm = new T.Group(); arm.position.set(-1.85, 5, -1.85); const root = here; root.add(arm); here = arm; here.userData.glow = root.userData.glow;
    box(4, .2, .2, c, 1.2, 0, 0); box(.6, .5, .4, '#555e6d', -.95, -.2, 0); box(.4, .4, .4, '#e8f6ff', 0, .15, 0); box(.03, 2.2, .03, '#333', 2.5, -2.2, 0); box(.7, .34, .5, '#ff5a3c', 2.5, -2.5, 0); orb(.09, glow('#ff4d4d', 4), 3.2, .3, 0); here = root; root.userData.arm = arm;
    for (let i = 0; i < 4; i++) for (const s of [0, 1]) { const m = box(s ? .08 : .9, .34, s ? .9 : .08, i % 2 ? '#fff' : '#ff5a3c', s ? 1.96 : -1.45 + i * .97, .14, s ? -1.45 + i * .97 : 1.96); m.castShadow = false; }
  },
};
// Shapes for whatever a visitor types. The first pattern that matches wins.
const kinds = [
  ['pets', 'dog|cat|pet|vet|puppy|animal|groom\\w*'], ['robot', 'ai|bot|robot|agent|automat\\w*|e-?mail|inbox|assistant|chat\\w*'], ['game', 'game|play|pirate|shooter|puzzle|arcade|quest|racing'],
  ['time', 'book|booking|appointment|schedul\\w*|calendar|reserv\\w*|remind\\w*|barber\\w*|salon|clock'], ['food', 'restaurant|food|burger|pizza\\w*|cafe|coffee|baker\\w*|recipe|menu|kitchen|bar|truck|meal|cook\\w*'], ['gym', 'gym|fitness|workout|train\\w*|coach\\w*|yoga|sport'],
  ['music', 'music|band|song|dj|podcast|concert|album'], ['shop', 'shop|store|sell\\w*|buy\\w*|market\\w*|clothes|clothing|brand|product'], ['money', 'money|budget\\w*|invoic\\w*|pay\\w*|bank\\w*|tax|taxes|financ\\w*|invest\\w*|price'], ['site', 'site|website|web|page|portfolio|blog|landing'],
].map(([k, w]) => [k, new RegExp(`\\b(${w})s?\\b`, 'i')]);
const ideas = {
  game() { box(2.3, 3.5, 2.1, C); box(1.7, 1.2, .08, glow('#7df0ff', 1.6), 0, 1.95, 1.06); box(2.5, .55, 1.3, '#22304a', 0, 1.15, .75); orb(.2, '#ff5a3c', -.55, 2.02, 1.1); cyl(.05, .05, .35, '#eee', -.55, 1.68, 1.1, 8); for (const x of [.15, .55, .9]) cyl(.13, .13, .1, glow(['#ffcb3d', '#7df0ff', '#ff6fae'][Math.round(x * 2) % 3], 2), x, 1.7, 1.1, 14); box(2.5, .6, 2.3, glow('#ffcb3d', 1), 0, 3.5, 0); windows(0, 0, 0, 0, 0, 0); box(.06, 2.6, 1.3, '#ffffff', 1.16, .4, 0); box(.07, 1.6, .5, '#ff5a3c', 1.17, .9, 0); },
  food() { block(2.7, 1.6, 2.5, C); awning(); cyl(1.05, 1.05, .34, '#d98f43', 0, 1.7, 0, 24); cyl(1.18, 1.12, .12, '#6bb04a', 0, 2.04, 0, 9); cyl(1.08, 1.08, .3, '#5e3420', 0, 2.16, 0, 24); const ch = box(1.6, .08, 1.6, '#ffc53d', 0, 2.46, 0); ch.rotation.y = .5; const t = orb(1.06, '#e3a04f', 0, 2.55, 0); t.scale.y = .72; for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .2 + i * .055; orb(.055, '#fff1cf', Math.cos(a) * r, 2.55 + .74 * Math.sqrt(1 - r * r / 1.12), Math.sin(a) * r); } },
  shop() { block(2.7, 1.7, 2.5, C); awning(); box(1.5, 1.7, .9, '#fff', 0, 1.7, 0); box(1.52, .5, .92, '#ff5a3c', 0, 2.2, 0); const h = put(new T.Mesh(new T.TorusGeometry(.38, .06, 8, 20, Math.PI), mat('#22304a')), 0, 3.4, .3); },
  time() { block(2.6, 1.6, 2.4, C); block(1.5, 1.6, 1.5, C, 0, 1.6, 0); box(1.8, 1.5, 1.8, '#fff6e6', 0, 3, 0); for (const s of [0, 1]) { const f = cyl(.62, .62, .06, glow('#fff3cf', 1), s ? .92 : 0, 3.7, s ? 0 : .92, 28); f.rotation[s ? 'z' : 'x'] = Math.PI / 2; f.position.y = 3.75; const a = box(s ? .05 : .08, .42, s ? .08 : .05, '#22304a', s ? .97 : 0, 3.75, s ? 0 : .97); box(s ? .05 : .34, .08, s ? .34 : .05, '#22304a', s ? .97 : .15, 3.72, s ? -.15 : .97); } cone(1.5, .9, '#c8452f', 0, 4.5, 0).rotation.y = Math.PI / 4; },
  robot() { block(2.6, 1.3, 2.4, C); cyl(.45, .55, .3, '#7b879b', 0, 1.3, 0, 12); box(2.2, 1.7, 1.9, '#e9eef5', 0, 1.6, 0); box(1.8, .95, .07, '#1c2740', 0, 2, .96); for (const x of [-.42, .42]) box(.32, .4, .07, glow('#6ff2c4', 2.4), x, 2.28, 1); cyl(.05, .05, .5, '#7b879b', 0, 3.3, 0, 8); orb(.17, glow('#ff5a3c', 3), 0, 3.95, 0); box(.2, .7, .7, '#7b879b', 1.18, 2.1, 0); },
  music() { block(2.6, 1.3, 2.4, C); box(2.4, 2.5, 1.7, '#2a2f45', 0, 1.3, 0); for (const [y, r] of [[2.05, .62], [3.22, .36]]) { const o = cyl(r, r, .1, '#d7dce8', 0, y, .87, 26); o.rotation.x = Math.PI / 2; o.position.y = y; const i = cyl(r * .55, r * .55, .13, glow('#ff6fae', 1.5), 0, y, .9, 22); i.rotation.x = Math.PI / 2; i.position.y = y; } for (let i = 0; i < 5; i++) box(.07, .3 + (i * 7 % 5) * .3, .2, glow('#7df0ff', 1.6), 1.22, 1.6, -.6 + i * .3); },
  gym() { block(2.7, 2, 2.5, C); box(2.9, .16, 2.7, '#22304a', 0, 2, 0); const b = cyl(.12, .12, 2.6, '#c6ceda', 0, 1.7, 0, 12); b.rotation.z = Math.PI / 2; b.position.y = 3; for (const s of [-1, 1]) for (const [x, r] of [[.75, .8], [1.02, .62]]) { const w = cyl(r, r, .24, r > .7 ? '#22304a' : '#ff5a3c', s * x, 3, 0, 22); w.rotation.z = Math.PI / 2; w.position.y = 3; } },
  pets() { block(2.7, 1.3, 2.5, C); const c = '#d99a5b'; for (const [x, z] of [[-.6, -.35], [-.6, .35], [.45, -.35], [.45, .35]]) box(.28, .7, .28, c, x, 1.3, z); box(1.7, .85, 1, c, -.05, 1.95, 0); box(.95, .9, .95, c, .85, 2.55, 0); box(.5, .4, .55, '#f3dcc0', 1.45, 2.6, 0); box(.16, .15, .22, '#22304a', 1.7, 2.92, 0); for (const z of [-.5, .5]) box(.35, .65, .14, '#8a5330', .75, 2.75, z); box(.07, .16, .14, '#22304a', 1.33, 3.08, .28); box(.07, .16, .14, '#22304a', 1.33, 3.08, -.28); const t = box(.16, .8, .16, c, -.95, 2.6, 0); t.rotation.z = .5; box(1, .12, 1, '#ff5a3c', .8, 2.5, 0); },
  site() { block(2.6, 1.2, 2.4, C); box(3.1, 2.2, .3, '#fff', 0, 1.5, .3); box(3.1, .34, .34, '#22304a', 0, 3.4, .3); for (let i = 0; i < 3; i++) orb(.08, ['#ff5a3c', '#ffcb3d', '#5fd38a'][i], -1.3 + i * .25, 3.57, .5); box(1.2, 1, .05, glow('#7df0ff', 1.1), -.7, 1.85, .47); for (const [y, w] of [[2.6, 1.1], [2.25, .8]]) box(w, .16, .05, C, .8 - (1.1 - w) / 2, y, .47); box(.7, .3, .05, glow('#ff5a3c', 1.2), .6, 1.85, .47); },
  money() { block(2.6, 1.7, 2.4, C); for (let i = 0; i < 6; i++) cyl(.8, .8, .22, i % 2 ? '#ffd65c' : '#eeb52b', (i % 2) * .08, 1.75 + i * .24, 0, 26); const c = cyl(.75, .75, .16, glow('#ffd65c', .8), 0, 3.3, 0, 26); c.rotation.x = Math.PI / 2; c.position.y = 3.95; },
  spark() { block(2.6, 1.6, 2.4, C); cyl(.5, .42, .5, '#7b879b', 0, 1.6, 0, 16); cyl(.72, .5, .5, glow('#ffe58a', 1.3), 0, 2.1, 0, 22); orb(1.05, glow('#ffe58a', 1.3), 0, 3.25, 0); },
};
const awning = () => { for (let i = 0; i < 7; i++) { const a = box(.39, .08, .7, i % 2 ? '#fff4e2' : '#22304a', -1.17 + i * .39, 1.02, 1.5); a.rotation.x = .38; } box(1.8, .6, .06, glow('#ffe2a0', 1.4), 0, .15, 1.26); };
let C = '#4c8df0'; // the colour of the visitor's building, picked from their words
const X = 10.6, Z = 8.1;
const spots = {office: [-7.6, -5.2], film: [-2.6, -5.2], news: [2.6, -5.2], council: [7.6, -5.2], bar: [-7.6, 0], table: [-2.6, 0], houselist: [2.6, 0], valtara: [7.6, 0], orator: [-7.6, 5.2], empires: [-2.6, 5.2], post: [2.6, 5.2], lot: [7.6, 5.2]};
const tall = {office: 6.6, news: 5.8, empires: 4.9, lot: 5.6, bar: 4.4, houselist: 4.5, film: 4.2, council: 3.9, table: 3.3, valtara: 3.4, orator: 3.2, post: 3};

// ---------- the ground ----------
const ground = here = new T.Group(); scene.add(ground);
box(X * 2, .5, Z * 2, '#54657a', 0, -.5, 0); box(X * 2, .9, Z * 2, '#8a5f45', 0, -1.4, 0); box(X * 2 - 1.2, .8, Z * 2 - 1.2, '#6d4835', 0, -2.2, 0); box(X * 2 - 3.6, .7, Z * 2 - 3.6, '#553628', 0, -2.9, 0);
for (const id in spots) { const [x, z] = spots[id]; box(4.5, .1, 4.6, ['lot', 'valtara', 'council'].includes(id) ? '#78916b' : '#93a2ad', x, 0, z); }
{ // road paint, trees and people, each drawn as one mesh
  const paint = [], o = new T.Object3D();
  for (const z of [-2.6, 2.6]) for (let x = -10; x < 10.2; x += 1.1) paint.push([x, z, .5, .07]);
  for (const x of [-5.1, 0, 5.1]) for (let z = -7.6; z < 7.8; z += 1.1) if (Math.abs(Math.abs(z) - 2.6) > .7) paint.push([x, z, .07, .5]);
  const m = new T.InstancedMesh(boxG, mat('#e8edf0'), paint.length); paint.forEach(([x, z, w, d], i) => { o.position.set(x, .01, z); o.scale.set(w, .02, d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.receiveShadow = true; ground.add(m);
  for (const [x, z] of [[-9.6, -7.1], [-5.7, -7], [-4.4, 7.1], [.7, 7.2], [4.4, 7.1], [9.5, -7.1], [5.7, -6.9], [-9.6, 2], [-9.7, -1.9], [.6, -1.9], [-.6, 2], [4.5, 1.9], [9.6, 2], [-9.6, 7], [-.7, -7.1], [4.4, -7.1]]) { cyl(.07, .1, .4, '#6d4a30', x, .1, z, 6); const k = .8 + rnd() * .4; cone(.42 * k, .75 * k, '#3f8a63', x, .4, z, 7); cone(.3 * k, .6 * k, '#58a877', x, .75 * k + .15, z, 7); }
  const cs = ['#ff7a5c', '#ffd15c', '#8de0c5', '#c9b6ff', '#fff3d8', '#6fb7ff'];
  for (let i = 0; i < 26; i++) { const [x, z] = Object.values(spots)[i % 12], s = rnd() > .5; const px = x + (s ? (rnd() - .5) * 4 : 2.1), pz = z + (s ? 2.15 : (rnd() - .5) * 4); box(.13, .24, .13, cs[i % 6], px, .1, pz); orb(.075, ['#f1c9a5', '#8d5a3b', '#d49a6a'][i % 3], px, .43, pz); }
}
const lamps = []; here.userData.glow = lamps;
for (const [x, z] of [[-5.1, -2.6], [0, -2.6], [5.1, -2.6], [-5.1, 2.6], [0, 2.6], [5.1, 2.6]]) for (const s of [-1, 1]) { cyl(.035, .05, 1.1, '#2d3a4c', x + s * .62, .05, z - s * .62, 6); orb(.11, glow('#ffe2a0', 2.6), x + s * .62, 1.22, z - s * .62); }
lamps.forEach(([m, k]) => m.emissiveIntensity = k);

const places = [...projects, lot].map(p => {
  const g = here = new T.Group(); g.userData.glow = []; make[p.id](); const [x, z] = spots[p.id]; g.position.set(x, .1, z); scene.add(g);
  return {...p, g, x, z, h: tall[p.id], r: ['valtara', 'orator', 'table', 'lot'].includes(p.id) ? 2.05 : 1.75, start: 0, built: 0, power: 0, hop: 0};
});
const by = id => places.find(p => p.id === id);

// ---------- light and sky ----------
const hemi = new T.HemisphereLight('#8fb7e8', '#2b2f45', .8), key = new T.DirectionalLight('#9cc2ff', 1); scene.add(hemi, key, key.target);
key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 60}); key.shadow.bias = -.0006; key.shadow.normalBias = .03;
const mix = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t); let day = -1, dayTo = 0;
function setDay(t) {
  day = t; hemi.intensity = 1.05 + t * .85; hemi.color = mix('#7fa6dd', '#fff0dc', t); hemi.groundColor = mix('#232a44', '#c98d70', t);
  key.intensity = 1.25 + t * 1.95; key.color = mix('#8db4ff', '#ffd3a0', t); key.position.set(9 - t * 16, 20 - t * 7, 6 + t * 6);
  const ease = t * t * (3 - 2 * t); section.style.setProperty('--sky1', '#' + mix('#0b1e38', '#1d63b0', ease).getHexString()); section.style.setProperty('--sky2', '#' + mix('#1c4c66', '#ffa57a', ease).getHexString()); section.style.setProperty('--sky3', '#' + mix('#143350', '#b9708f', ease).getHexString());
}
// ---------- putting a building up, piece by piece ----------
const parts = g => g.children.map((m, i) => ({m, y: m.position.y, s: m.scale.clone(), o: i / Math.max(1, g.children.length - 1)})).map(p => (p.at = p.o * .62, p));
const pop = x => x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
function raise(p, t) { p.built = t; p.g.visible = t > 0; for (const q of p.parts ??= parts(p.g)) { const k = Math.min(1, Math.max(0, (t - q.at) / .38)); q.m.visible = k > 0; q.m.scale.copy(q.s).multiplyScalar(Math.max(.001, pop(k))); q.m.position.y = q.y + (1 - k) ** 2 * 4.5; } }
const bits = [], bitG = new T.BoxGeometry(.14, .14, .14);
function burst(x, y, z, color, n = 18, up = 5) { if (calm) return; for (let i = 0; i < n; i++) { const m = new T.Mesh(bitG, new T.MeshBasicMaterial({color: i % 2 ? '#ffe2a0' : color})), a = rnd() * 6.3; m.position.set(x, y, z); scene.add(m); bits.push({m, v: V(Math.cos(a) * 3.4, up * (.7 + rnd() * .6), Math.sin(a) * 3.4), t: 1}); } }

// ---------- the crew: one colour for each AI at the Coffee Table ----------
const crew = [];
for (let i = 0; i < 18; i++) {
  const g = here = new T.Group(); g.userData.glow = []; const c = ['#e2805a', '#35a98a', '#8c98b5'][i % 3];
  box(.3, .26, .22, c, 0, .12, 0); box(.26, .22, .24, '#f3f6fa', 0, .42, 0); for (const x of [-.06, .06]) box(.05, .07, .03, '#1c2740', x, .5, .12); for (const x of [-.08, .08]) box(.09, .14, .1, '#1c2740', x, 0, 0);
  if (i < 7) cyl(.17, .19, .09, '#ffcb3d', 0, .62, 0, 10); scene.add(g); g.scale.setScalar(1.25);
  crew.push(i < 7 ? {g, job: true, a: i / 7 * 6.28, x: 5.1 + (i % 2 ? .35 : -.35), z: 3.2 + i * .62, i} : {g, x: 0, z: 0, i, road: i % 2, lane: [[-2.6, 2.6][i % 2 ? (i >> 1) % 2 : i >> 2 & 1], [-5.1, 0, 5.1][i % 3]], at: rnd() * 20, v: (.5 + rnd() * .4) * (i % 4 < 2 ? 1 : -1)});
}
let working = 0;
function walk(dt) {
  for (const w of crew) {
    let tx, tz, hop;
    if (w.job) {
      if (working > 0) { const a = w.a + clock * .55; tx = lotX + Math.cos(a) * 2.25; tz = lotZ + Math.sin(a) * 2.25; hop = Math.abs(Math.sin(clock * 9 + w.i)) * .32; }
      else { tx = 5.1 + (w.i % 2 ? .38 : -.38); tz = 3.3 + w.i * .6; hop = Math.max(0, Math.sin(clock * 2.2 + w.i * 1.7) - .86) * 1.6; }
      const k = Math.min(1, dt * 4), dx = (tx - w.x) * k, dz = (tz - w.z) * k; w.x += dx; w.z += dz; w.g.rotation.y = working > 0 ? Math.atan2(lotX - w.x, lotZ - w.z) : Math.PI / 4;
    } else { w.at += w.v * dt; const len = w.road ? 19 : 14, u = ((w.at % len) + len) % len - len / 2, s = w.v > 0 ? .32 : -.32; if (w.road) { w.x = u; w.z = w.lane[0] + s; w.g.rotation.y = w.v > 0 ? Math.PI / 2 : -Math.PI / 2; } else { w.x = w.lane[1] - s; w.z = u; w.g.rotation.y = w.v > 0 ? 0 : Math.PI; } hop = Math.abs(Math.sin(clock * 6 + w.i)) * .06; }
    w.g.position.set(w.x, .02 + hop + (w.job && working > 0 ? .15 : 0), w.z);
  }
}
const [lotX, lotZ] = spots.lot;

// ---------- cards ----------
const card = $('card'), el = (t, s, c) => { const e = document.createElement(t); if (s) e.textContent = s; if (c) e.className = c; return e; };
let current = null;
function open(title, small, text, img, alt, actions) {
  card.replaceChildren(); if (img) { const i = el('img'); i.src = `img/${img}.jpg`; i.alt = alt; card.append(i); }
  const x = el('button', '×', 'x'), d = el('div'), g = el('p', '', 'go'); x.type = 'button'; x.setAttribute('aria-label', 'Close and see the whole city'); x.onclick = close;
  d.append(el('h3', title), el('small', small), el('p', text)); for (const [l, h] of actions) { if (typeof h === 'string') { const a = el('a', l); a.href = h; g.append(a); } else { const b = el('button', l, 'btn'); b.type = 'button'; b.onclick = h; g.append(b); } }
  if (actions.length) d.append(g); card.append(d, x); card.hidden = false;
}
function close() { card.hidden = true; current?.sign?.classList.remove('now'); current = null; look(null); }
function visit(p) {
  if (p.id === 'lot' && !mine) { $('idea').focus(); return; }
  current?.sign.classList.remove('now'); current = p; p.sign.classList.add('now'); p.hop = 1; burst(p.x, p.h * .7, p.z, p.color, 14); look(p, p.h * .42);
  if (p.id === 'lot') return done(); open(p.line, `${p.name}. ${p.status}.`, p.text, p.img, p.alt, p.links); wake();
}
for (const p of places) { const b = el('button', p.name, p.id === 'lot' ? 'empty' : 'on'); b.type = 'button'; b.onclick = () => visit(p); $('signs').append(b); p.sign = b; }

// ---------- the visitor's idea ----------
let mine = null, words = '', stamp = 0; const lotPlace = places.find(p => p.id === 'lot');
const pick = s => (kinds.find(([, r]) => r.test(s)) ?? ['spark'])[0];
function build(text) {
  words = text.trim().replace(/[.!?]+$/, ''); if (!words) { $('idea').focus(); return; }
  if (mine) { scene.remove(mine.g); mine = null; }
  const hash = [...words].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7); C = ['#4c8df0', '#8a5be0', '#e8648c', '#2fa38b', '#f08a3c', '#3b6fb8'][hash % 6]; seed = hash % 2147483646 + 1;
  const g = here = new T.Group(); g.userData.glow = []; ideas[pick(words)](); g.position.set(lotX, .22, lotZ); scene.add(g);
  mine = {g, x: lotX, z: lotZ, h: 4.4, power: 0, hop: 0, built: 0, sign: lotPlace.sign, color: C, run: true}; raise(mine, calm ? 1 : 0); lotPlace.g.userData.frame.visible = false;
  current?.sign.classList.remove('now'); current = null; card.hidden = true; working = 1; look(lotPlace, 1.7); lotPlace.sign.textContent = words.length > 26 ? words.slice(0, 25) + '…' : words;
  $('msg').value = words; $(({game: 'k1', robot: 'k3'})[pick(words)] ?? 'k2').checked = true; if (!wide) canvas.scrollIntoView({behavior: calm ? 'auto' : 'smooth', block: 'start'}); wake();
  if (calm) finish();
}
function finish() { mine.run = false; mine.hop = 1; working = 0; burst(lotX, 4, lotZ, C, 46, 8); done(); }
function done() {
  open('There it is.', `“${words}”`, 'That one is made of blocks. Give me the word and I’ll make the one people can use.', null, '', [['Start my project', '#hire'], ['Try another', () => { close(); $('idea').select(); $('idea').focus(); }]]);
}
$('idea-form').addEventListener('submit', e => { e.preventDefault(); const i = $('idea'); build(i.value || i.placeholder); });
document.querySelectorAll('.try button').forEach(b => b.onclick = () => { $('idea').value = b.textContent; build(b.textContent); });

// ---------- pointer ----------
const ray = new T.Raycaster(), m2 = new T.Vector2();
const under = e => { const q = canvas.getBoundingClientRect(); m2.set((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2); ray.setFromCamera(m2, cam); const h = ray.intersectObjects([...places.map(p => p.g), ...(mine ? [mine.g] : [])], true)[0]; if (!h) return null; let o = h.object; while (o) { if (mine?.g === o) return lotPlace; const p = places.find(p => p.g === o); if (p) return p; o = o.parent; } };
canvas.addEventListener('click', e => { const p = under(e); if (p) visit(p); else if (!card.hidden) close(); });
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') canvas.classList.toggle('hit', !!under(e)); });

// ---------- size, camera, loop ----------
let wide = true, base = {x: 0, y: 0, half: 12, a: 1}; const eye = {x: 0, y: 0, z: 1}, goal = {x: 0, y: 0, z: 1};
function size() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; wide = matchMedia('(min-width:901px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); cam.position.set(40, 34, 40); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  const a = w / h, half = Math.max((wide ? 35.5 : 26.5) / a / 2, wide ? 11.7 : 10.4); base = {half, a, x: wide ? -half * a * .2 : 0, y: wide ? 1.2 : 1}; look(target?.p ?? null, target?.y); Object.assign(eye, goal); frameCam(); wake();
}
let target = null;
function look(p, y = 0) { // glide to one building, or back out to the whole city
  target = p && {p, y}; section.classList.toggle('near', !!p); if (!p) { goal.x = base.x; goal.y = base.y; goal.z = 1; wake(); return; }
  goal.z = wide ? 1.9 : 2; const v = V(p.x, y, p.z).applyMatrix4(cam.matrixWorldInverse); goal.x = v.x - (wide ? .06 : 0) * base.half * base.a / goal.z; goal.y = v.y; if (calm) Object.assign(eye, goal); wake();
}
function frameCam() { const h = base.half / eye.z; Object.assign(cam, {left: -h * base.a + eye.x, right: h * base.a + eye.x, top: h + eye.y, bottom: -h + eye.y}); cam.updateProjectionMatrix(); const w = canvas.clientWidth, H = canvas.clientHeight, v = V(0, 0, 0);
  if (wide) for (const p of places) { p.id === 'lot' ? v.set(p.x + 2.2, -.9, p.z + 2.2) : v.set(p.x, p.h + .3, p.z); v.project(cam); p.sign.style.transform = `translate(${(v.x + 1) / 2 * w}px,${Math.max(108, (1 - v.y) / 2 * H)}px)`; } else for (const p of places) p.sign.style.transform = ''; }
let last = 0, visible = true, running = false, clock = 0; const order = ['office', 'film', 'bar', 'news', 'table', 'orator', 'council', 'houselist', 'empires', 'valtara', 'post', 'lot'];
places.forEach(p => { p.start = .3 + order.indexOf(p.id) * .24; raise(p, calm ? 1 : 0); });
function glowAt(p, dt) { p.power += ((p.built >= 1 ? 1 : 0) - p.power) * (calm ? 1 : Math.min(1, dt * 5)); p.g.userData.glow.forEach(([m, k]) => m.emissiveIntensity = k * p.power * (1 - .35 * day)); p.hop = Math.max(0, p.hop - dt * 1.7); const s = Math.sin(p.hop * Math.PI * 3) * p.hop * .14; p.g.scale.set(1 - s * .5, 1 + s, 1 - s * .5); }
function frame(t) {
  running = false; const dt = Math.min((t - last) / 1000, .05); last = t; clock += dt; let up = 0;
  for (const p of places) {
    if (p.built < 1 && clock > p.start) { raise(p, Math.min(1, p.built + dt / 1.25)); if (p.built === 1) p.hop = .5; } up += p.built; glowAt(p, dt);
    const u = p.g.userData; if (u.steam) u.steam.forEach((m, i) => { const q = (clock * .35 + i / 3) % 1; m.visible = !calm && p.built === 1; m.position.y = 2.2 + q * 1.5; m.position.x = Math.sin(q * 5 + i) * .15; m.scale.setScalar(.5 + q); m.material.opacity = .55 * (1 - q); });
    if (!calm && u.spin) u.spin.rotation.y += dt * .8; if (!calm && u.arm) u.arm.rotation.y = -.35 + Math.sin(clock * (working ? 2.4 : .35)) * (working ? .5 : .3);
  }
  const dawn = up / places.length; if (Math.abs(dawn - day) > .001) setDay(calm ? dawn : day + (dawn - day) * Math.min(1, dt * 2.2)); if (wide) $('sun').style.top = `${100 - dawn * 88}%`; else $('sun').style.opacity = dawn;
  if (mine) { if (mine.run) { if (Math.hypot(eye.x - goal.x, eye.y - goal.y) < 1.4) raise(mine, Math.min(1, mine.built + dt / 3.1)); if (rnd() < dt * 7) burst(lotX + (rnd() - .5) * 2.4, .4 + mine.built * 3, lotZ + (rnd() - .5) * 2.4, C, 3, 3); if (mine.built === 1) finish(); } glowAt(mine, dt); }
  walk(calm ? 1 : dt); const k = 1 - Math.exp(-dt * 3.6); for (const q of ['x', 'y', 'z']) eye[q] += (goal[q] - eye[q]) * (calm ? 1 : k); frameCam();
  for (let i = bits.length; i--;) { const b = bits[i]; b.t -= dt; b.v.y -= 14 * dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.x += dt * 7; if (b.t < 0) { scene.remove(b.m); b.m.material.dispose(); bits.splice(i, 1); } }
  renderer.render(scene, cam); if (visible && !calm) wake();
}
function wake() { if (!running) { running = true; requestAnimationFrame(t => { if (t - last > 200) last = t - 16; frame(t); }); } }
// Three stills for "How it works", drawn with the same bricks.
function stills() {
  const hide = scene.children.filter(o => o.visible && !o.isLight); hide.forEach(o => o.visible = false); const stage = here = new T.Group(); stage.userData.glow = []; scene.add(stage);
  box(4.6, .4, 4.6, '#8a5f45', 0, -.55, 0); box(4.6, .16, 4.6, '#78916b', 0, -.15, 0); const site = here = new T.Group(); site.userData.glow = []; stage.add(site); C = '#e8648c'; ideas.game(); const p = {g: site};
  const eye2 = new T.OrthographicCamera(-4, 4, 5.1, -1.9, 1, 200); eye2.position.set(40, 34, 40); eye2.lookAt(0, 0, 0); const keep = day; setDay(.8); renderer.setPixelRatio(1); renderer.setSize(720, 630, false); const robots = crew.slice(0, 5).map((w, i) => { const c = w.g.clone(); c.visible = true; c.position.set(Math.cos(i * 1.1 - .5) * 2, .02, Math.sin(i * 1.1 - .5) * 2); c.rotation.y = Math.PI / 4; stage.add(c); return c; });
  [0, .55, 1].forEach((t, i) => { raise(p, t); site.userData.glow.forEach(([m, k]) => m.emissiveIntensity = t === 1 ? k * .7 : 0); robots.forEach((r, j) => r.visible = i === 0 ? j < 1 : i === 1 || j > 2); renderer.render(scene, eye2); $('s' + (i + 1)).src = canvas.toDataURL('image/png'); });
  scene.remove(stage); hide.forEach(o => o.visible = true); setDay(keep);
}
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(canvas);
setDay(0); walk(1); new ResizeObserver(size).observe(canvas); size();
// The box suggests ideas until someone types.
const samples = ['A booking app for my barbershop', 'A game about pirates', 'A website for my food truck', 'An app that walks my dog', 'A robot that answers my email']; let n = 0;
if (!calm) setInterval(() => { const i = $('idea'); if (document.activeElement !== i && !i.value) i.placeholder = samples[++n % samples.length]; }, 3200);
window.city = {build, visit: id => visit(places.find(p => p.id === id)), get built() { return places.every(p => p.built === 1); }, get mine() { return mine; }};
