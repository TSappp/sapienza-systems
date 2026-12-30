// Draws a drink: the rendered glass over a liquid that fills to the right height for what was poured.
(function () {
const A = window.ART, E = window.BT, NS = 'http://www.w3.org/2000/svg', C = Math.cos(9 * Math.PI / 180), T = Math.sin(9 * Math.PI / 180), CX = 6.75, OZ = 29.57;
const FILE = { Rocks: 'rocks', Collins: 'collins', Coupe: 'coupe', Martini: 'martini', Wine: 'wine', Flute: 'flute', 'Nick & Nora': 'nick', Mug: 'mug' };
const Y = z => 10.25 - (z - 9.65) * C, f2 = n => +n.toFixed(3);
const slug = n => E.strip(String(n).replace(/[’'`]/g, '-')).normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const ALIAS = { 'blood-orange-syrup': 'blood-orange-cordial', tequila: 'blanco-tequila', 'silver-tequila': 'blanco-tequila', rum: 'white-rum', whiskey: 'bourbon', scotch: 'monkey-shoulder', cointreau: 'triple-sec', campari: 'campari', 'dry-gin': 'gin', absolut: 'vodka', 'orange-liqueur': 'triple-sec', kahlua: 'coffee-liqueur', 'club-soda': 'soda-water', tonic: 'soda-water', 'tonic-water': 'soda-water', 'ginger-ale': 'ginger-beer', champagne: 'prosecco', grenadine: 'cranberry-syrup', angostura: 'angostura-bitters', cream: 'almond-milk', milk: 'almond-milk', 'coconut-cream': 'almond-milk', 'egg-white': 'almond-milk', 'aquafaba': 'almond-milk', thyme: 'rosemary', sage: 'basil', sugar: 'salt' };
const artOf = b => { const n0 = slug(b.name), k = (A.hid && A.hid[n0]) || n0; // hid: the public version numbers the bottles of locked recipes
  if (A.b[k]) return k; if (ALIAS[k]) return ALIAS[k]; const n = Object.keys(A.b).filter(x => x.startsWith(b.shelf + '-') && /-\d$/.test(x)); return n[hash(n0) % n.length] || 'gin'; };

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const css = (c, a) => `rgba(${c.map(Math.round).join()},${f2(a)})`;
const TINT = [[/grenadine/i, [196, 28, 52], .85, 5], [/pepsi|\bcola\b/i, [62, 30, 18], .88, 3], [/ristretto|coffee|espresso|cold brew/i, [66, 32, 16], .92, 5], [/heavy cream|half (and|&) half/i, [250, 234, 208], .96, 4]]; // bottles with no picture of their own
// What each bottle really looks like in the glass, for the ones with no picture of their own. First match wins. The number is how much it colors a drink: 0 is clear.
const HUES = [
  [/beet/i, '#8e1238', 2], [/tomato water|tomatillo/i, '#e6e2b4', .6], [/tomato|clamato/i, '#cf3a1e', 3], [/hot sauce|chipotle/i, '#b8301a', 1], [/worcestershire|balsamic/i, '#4a2412', .8],
  [/blue cura/i, '#1478e0', 9], [/parfait|violet|lavender/i, '#8f6fd0', 6], [/melon|midori|honeydew|kiwi/i, '#74cc34', 3], [/cr[eè]me de menthe/i, '#3fc48a', 5], [/yellow chartreuse|strega|galliano/i, '#ecd45a', .9], [/g[ée]n[ée]py|centerbe/i, '#d3dd8a', .8], [/green tea|cucumber|celery|shishito|herb cordial|cilantro/i, '#cfe0a0', .6],
  [/suze|aperitivo bianco|saffron/i, '#ecd23c', 1], [/limoncello/i, '#f3e14e', 1.1], [/advocaat/i, '#f0c840', 1.5], [/egg yolk|whole egg/i, '#f3d58a', 1.6],
  [/cardamaro|cynar|averna|ramazzotti|amaro|picon|fernet|byrrh/i, '#6a2c14', 1.5], [/becherovka|dr[aä]mbuie|drambuie|benedictine|swedish punsch|honey ?(?!dew)/i, '#dba03a', .8],
  [/campari|aperitif|aperitivo|cocchi rosa/i, '#e2452c', 4], [/sloe|cassis|cherry|heering|groseille|black strap raspberry/i, '#b01440', 16], [/raspberry|strawberr|hibiscus|pomegranate|grenadine|berry soda|red chili/i, '#dc3050', 9], [/rhubarb|yuzu chamomile|pink|grapefruit/i, '#f39c88', 1.2], [/plum|pimm|dubonnet|ruby port|red wine|mulled/i, '#8a1a30', 4], [/tawny|px|pedro|oloroso|punt e mes/i, '#5e2614', 1.7], [/amontillado/i, '#c48436', 1],
  [/passion|mango|apricot|peach|mandarin|carrot|orange slices|orange liqueur|grand marnier|bergamot/i, '#f0a03c', 1.1], [/pineapple/i, '#f1d566', 1], [/apple (juice|cordial)|cider|kombucha|pear (juice|liqueur)|apple cider/i, '#e4b24c', .8], [/apple schnapps/i, '#b8dc5a', .8], [/grape juice/i, '#5a2148', 1.5],
  [/stout/i, '#2a140c', 14], [/lager|wheat beer/i, '#eab63c', 1], [/champagne|sparkling wine|ginger ale/i, '#efd98e', .5],
  [/chocolate|cacao chile|sarsaparilla|coffee balsamic/i, '#4a2614', 3], [/black tea|iced tea|hot tea|earl grey|lapsang|popcorn tea/i, '#a85a20', 1], [/jasmine/i, '#e6c878', .6],
  [/walnut|hazelnut|salted caramel|ancho|cinnamon|clove|fig|cumin|curry|bay leaf/i, '#b46a2c', .8], [/ginger/i, '#ecd08a', .6],
  [/irish cream|condensed|horchata/i, '#dcbf98', 1.6], [/egg white|cream|milk|yogurt|butter|coconut (cream|oil)|whipped|cauliflower/i, '#f5eddd', 1.4], [/lemonade|lemon (syrup|wheels|wedges)|lychee|coconut water|tepache/i, '#f4eab4', .7],
  [/aged rum|jamaican|spiced rum|overproof|agricole vieux|brandy|calvados|applejack|scotch|whisk|rye/i, '#c87d2c', 1], [/reposado/i, '#e8c070', .7], [/bison/i, '#e4e6a8', .3],
  [/fino|manzanilla|sherry|white wine|white port|sake|bianco|blanc|cocchi americano|elderflower|falernum/i, '#f0e4a0', .35], [/bitters/i, '#7a3210', 3]];
const CLEAR = [[240, 244, 242], .18, .12];
function look(l) { // colour, opacity and strength of one pour
  const tint = TINT.find(x => x[0].test(l.name)); if (tint) return tint.slice(1);
  if (!A.b[slug(l.name)] && !ALIAS[slug(l.name)] || /^(rum|cream|milk|coconut-cream|egg-white|grenadine|champagne|ginger-ale)$/.test(slug(l.name))) { const pear = /pear brandy|kirsch|cr[eè]me de cacao/i.test(l.name), h = !pear && HUES.find(x => x[0].test(l.name)); return h ? [rgb(h[1]), l.shelf === 'juices' || /cream|milk|egg|pur[ée]e/i.test(l.name) ? .92 : h[2] < .5 ? .3 : l.shelf === 'bubbles' ? .6 : .78, h[2]] : CLEAR; }
  const c = rgb(A.b[artOf(l)][2]), lum = (.3 * c[0] + .59 * c[1] + .11 * c[2]) / 255;
  if (l.shelf === 'spirits' && lum > .88) return [[232, 240, 238], .16, .1];
  if (l.shelf === 'bubbles') return [lum > .93 ? [240, 246, 244] : c, lum > .93 ? .2 : .55, .3];
  if (l.shelf === 'bitters') return [c, .8, lum > .85 ? .2 : 9];
  if (l.shelf === 'juices' || /pur[ée]e|milk|cream|foam|orgeat|matcha|egg/i.test(l.name)) return [c, .9, 1.1];
  return [c, lum > .86 ? .3 : .74, lum > .86 ? .3 : 1];
}
// Averaging greys a color, and light through a glass does not, so the mix gets some of its color back.
const vivid = c => { const m = (c[0] + c[1] + c[2]) / 3; return c.map(n => Math.max(0, Math.min(255, m + (n - m) * 1.45))); };
// Crème de violette and Campari have pictures of their own, but color a drink far more than their share.
const DYE = [[/violette/i, 14], [/chambord|raspberry liqueur/i, 14], [/campari|aperol/i, 4], [/sweet vermouth/i, 1.6], [/green chartreuse|absinthe/i, 1.6]];
const mixOf = ls => { let w = 0, a = 0, v = 0; const c = [0, 0, 0]; for (const l of ls) { const [q, o, k0] = look(l), k = (DYE.find(x => x[0].test(l.name)) || [0, k0])[1], oz = Math.max(E.volOf(l), l.unit === 'dash' ? .03 : l.unit === 'barspoon' ? .5 : 0), x = oz * k; w += x; v += oz; a += o * oz; q.forEach((n, i) => c[i] += n * n * x); } if (ls.some(l => /empress/i.test(l.name)) && ls.some(l => /lemon|lime/i.test(l.name))) return [[222, 128, 178], .8]; /* butterfly pea turns pink with citrus */ if (ls.some(l => /cranberry juice/i.test(l.name)) && ls.some(l => /lemon|lime/i.test(l.name))) return [[228, 104, 122], .82]; return w ? [vivid(c.map(n => Math.sqrt(n / w))), a / v] : null; };
const cloudy = l => l.shelf === 'juices' || /pur[ée]e|milk|cream|foam|orgeat|matcha|egg|espresso/i.test(l.name);

const PROF = {};
function prof(name) {
  if (PROF[name]) return PROF[name];
  const p = A.g.g[name], z0 = p[0][1], z1 = p[p.length - 1][1], bottom = Math.max(...p.filter(q => q[1] <= z0 + .01).map(q => q[0]));
  const r = z => { if (z <= z0) return bottom; for (let i = 1; i < p.length; i++) if (z <= p[i][1]) { const a = p[i - 1], b = p[i]; return a[0] + (b[0] - a[0]) * (z - a[1]) / Math.max(1e-6, b[1] - a[1]); } return p[p.length - 1][0]; };
  const vol = [0], N = 160, h = (z1 - z0) / N; for (let i = 0; i < N; i++) vol.push(vol[i] + Math.PI * r(z0 + (i + .5) * h) ** 2 * h);
  return PROF[name] = { p, z0, z1, r, bottom, level: v => { let i = vol.findIndex(x => x >= v); return z0 + (i < 0 ? N : i ? i - (vol[i] - v) / (vol[i] - vol[i - 1]) : 0) * h; } };
}
const ICEROOM = { Cubes: .5, 'Big rock': .52, Crushed: .52, 'Cubes, topped with crushed': .52, Spear: .42 };

const el = (n, at, kids = []) => { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); kids.forEach(x => e.append(x)); return e; };
const pic = (k, cx, bottom, scale = 1, rot = 0, extra = {}) => { const s = A.p[k]; if (!s) return el('g', {}); const w = s[0] * scale, h = s[1] * scale; return el('image', { href: `a/p-${k}.webp`, x: f2(cx - w / 2), y: f2(bottom - h), width: f2(w), height: f2(h), ...(rot ? { transform: `rotate(${rot} ${f2(cx)} ${f2(bottom - h / 2)})` } : {}), ...extra }); };

const GARNISH = [[/peppercorn/, 'cranberries', 'perch'], [/skewered cherr/, 'cherry', 'sink'], [/pistachio|glitter/, 'nutmeg', 'float'], [/swizzle/, 'cinnamon-stick', 'stand'], [/green bean/, 'rosemary-sprig', 'stand'], [/pineapple/, 'dried-pineapple', 'rim'], [/skewer|berries$/, 'blackberry', 'perch'], [/star anise/, 'dried-flower', 'perch'], [/^pepper$/, 'jalapeno', 'float'], [/grilled lemon/, 'lemon-wheel', 'rim'], [/lime twist/, 'lime-wheel', 'rim'], [/dome|smoke/, 'smoke-dome', 'dome'], [/nutmeg|cinnamon dust|cocoa|cacao|chocolate/, 'nutmeg', 'float'], [/matcha/, 'matcha-dust', 'float'], [/coffee|espresso/, 'coffee-beans', 'float'], [/mint/, 'mint-sprig', 'stand'], [/rosemary/, 'rosemary-sprig', 'stand'], [/thyme|lavender/, 'thyme-sprig', 'stand'], [/sage/, 'sage-leaf', 'stand'], [/basil|leaf/, 'basil-leaf', 'stand'], [/cinnamon/, 'cinnamon-stick', 'stand'],
  [/blackberr/, 'blackberry', 'perch'], [/cranberr|raspberr/, 'cranberries', 'perch'], [/strawberr/, 'strawberry-slices', 'perch'], [/cherr/, 'cherry', 'sink'], [/lychee|olive|onion/, 'lychee', 'sink'], [/ginger/, 'candied-ginger', 'perch'], [/cucumber/, 'cucumber-slice', 'rim'], [/jalape|chil|pepper/, 'jalapeno', 'float'], [/banana/, 'dried-banana', 'rim'], [/pear|apple/, 'dried-pear-chip', 'stand'], [/pineapple|mango/, 'dried-pineapple', 'rim'], [/flower|orchid|viola|petal/, 'dried-flower', 'perch'],
  [/blood orange/, 'dried-blood-orange', 'rim'], [/(dried|dehydrated|dry).*lime/, 'dried-lime', 'rim'], [/(dried|dehydrated|dry).*lemon/, 'dried-lemon', 'rim'], [/(dried|dehydrated|dry).*(orange|grapefruit)/, 'dried-orange', 'rim'], [/(grapefruit).*(wedge|slice|wheel)/, 'grapefruit-wedge', 'rim'], [/grapefruit/, 'grapefruit-twist', 'twist'], [/^lemon$/, 'lemon-wheel', 'rim'], [/lemon.*(wheel|slice|wedge)/, 'lemon-wheel', 'rim'], [/lemon/, 'lemon-twist', 'twist'], [/orange.*(wheel|slice|wedge|half)/, 'orange-slice', 'rim'], [/orange/, 'orange-twist', 'twist'], [/lime.*wedge/, 'lime-wedge', 'rim'], [/lime/, 'lime-wheel', 'rim']];
const garnishArt = n => { const t = E.strip(n), g = GARNISH.find(x => x[0].test(t)); return g ? [g[1], g[2]] : ['', '']; };

let uid = 0;
class Glass { // b = { glass, ice, garnish: [], pours: [], mixed: how many pours were in when it was shaken or stirred }
  constructor(host) { this.id = 'g' + (++uid); this.host = host; this.lv = 0; this.svg = el('svg', { viewBox: '0 0 13.5 20.5', class: 'glass', 'aria-hidden': 'true' }); host.append(this.svg); }
  set(b, anim) {
    const key = JSON.stringify([b.glass, b.ice, b.garnish, b.pours, b.mixed]); if (key === this.key) return; this.key = key;
    const fresh = this.kind !== b.glass; this.kind = b.glass; this.b = b; cancelAnimationFrame(this.raf);
    if (!b.glass) { this.svg.replaceChildren(); this.lv = 0; return; }
    const P = prof(FILE[b.glass] || 'collins'), wet = b.pours.filter(l => E.volOf(l) > 0), room = 1 - (ICEROOM[b.ice] || 0), cap = P.z0 + (P.z1 - P.z0) * .9;
    let v = 0; wet.forEach((l, i) => { if (l.unit !== 'top') v += E.volOf(l) * OZ * (i < (b.mixed || 0) ? 1.2 : 1) / room; });
    const topped = wet.some(l => l.unit === 'top' && l.shelf !== 'bitters'); if (topped) v = Math.max(v * 1.05, v + 20);
    const goal = !wet.length ? P.z0 : Math.min(cap, Math.max(topped ? P.z0 + (P.z1 - P.z0) * .84 : 0, P.level(v))), from = fresh ? P.z0 : Math.max(P.z0, this.lv), t0 = performance.now(), D = anim && !window.CALM ? 620 : 0;
    const step = t => { const k = D ? Math.min(1, (t - t0) / D) : 1, e = 1 - (1 - k) ** 2; this.lv = from + (goal - from) * e; this.paint(P); if (k < 1) this.raf = requestAnimationFrame(step); };
    D ? this.raf = requestAnimationFrame(step) : step(0);
  }
  paint(P) {
    const b = this.b, z = this.lv, wet = b.pours.filter(l => E.volOf(l) > 0), file = FILE[b.glass] || 'collins', kids = [], mug = file === 'mug', n = Math.min(b.mixed || 0, wet.length), rimY = Y(P.z1), R = P.r(P.z1);
    const has = wet.length && z > P.z0 + .02, body = [];
    if (has) {
      const pts = [], S = 22; for (let i = 0; i <= S; i++) { const q = P.z0 + (z - P.z0) * i / S; pts.push([P.r(q), Y(q)]); }
      pts[0][0] = P.bottom; const L = pts.map(p => `${f2(CX - p[0])} ${f2(p[1])}`), Rt = pts.map(p => `${f2(CX + p[0])} ${f2(p[1])}`), rb = P.bottom;
      const path = `M${L.slice().reverse().join('L')}${rb > .05 ? `A${f2(rb)} ${f2(rb * T)} 0 0 0 ${Rt[0]}` : ''}L${Rt.join('L')}Z`;
      // colours by height: what was shaken together is one colour, what went in after sits on top until it is mixed
      const bands = []; if (n) { const m = wet.slice(0, n), c = mixOf(m), milky = m.some(cloudy); if (c) bands.push([m.reduce((s, l) => s + E.volOf(l), 0) * 1.2, milky ? c[0].map(x => x + (255 - x) * .1) : c[0], milky ? Math.max(.93, c[1]) : Math.max(.5, c[1])]); }
      for (const l of wet.slice(n)) { const k = look(l); bands.push([E.volOf(l), k[0], l.shelf === 'bitters' ? .35 : k[1]]); }
      // Soda poured over a drink runs down through it, so a tall one shades from one color to the other instead of sitting in two stripes.
      if (bands.length > 1 && wet.slice(n).every(l => l.shelf === 'bubbles')) { const over = wet.slice(n), off = bands.length - over.length; bands.forEach((x, i) => { x[3] = x[0] * (i < off ? 1 : /grapefruit/i.test(over[i - off].name) ? 9 : 2.2); }); const t = bands.reduce((s, x) => s + x[3], 0), avg = [0, 1, 2].map(i => Math.sqrt(bands.reduce((s, x) => s + x[1][i] ** 2 * x[3], 0) / t)); bands.forEach(x => { x[1] = x[1].map((v, i) => v + (avg[i] - v) * .8); }); }
      const sum = bands.reduce((s, x) => s + x[0], 0); let at = 0; const stops = []; for (const [w, c, a] of bands) { const mid = .12 * w / sum; stops.push([at / sum + mid, c, a], [(at + w) / sum - mid, c, a]); at += w; }
      const gid = this.id + 'g', y0 = Y(P.z0) + rb * T, y1 = Y(z); kids.push(el('defs', {}, [el('linearGradient', { id: gid, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: f2(y0), y2: f2(y1) }, stops.map(([o, c, a]) => el('stop', { offset: f2(o), 'stop-color': css(c, 1), 'stop-opacity': f2(a) }))),
        el('linearGradient', { id: this.id + 's', x1: 0, x2: 1, y1: 0, y2: 0 }, [[0, .34], [.16, 0], [.8, 0], [1, .28]].map(([o, a]) => el('stop', { offset: o, 'stop-color': '#180800', 'stop-opacity': a })))]));
      const top = bands[bands.length - 1], rt = P.r(z), milky = n && wet.slice(0, n).some(cloudy) && n === wet.length;
      const surf = el('ellipse', { cx: CX, cy: f2(y1), rx: f2(rt), ry: f2(rt * T), fill: css(top[1].map(x => x + (255 - x) * (milky ? .42 : .24)), Math.max(.4, top[2] * .92)) });
      body.push(el('path', { d: path, fill: `url(#${gid})` }), el('path', { d: path, fill: `url(#${this.id}s)` })); this.surf = surf;
      if (wet.some((l, i) => i >= n && l.shelf === 'bubbles') && !mug) for (let i = 0; i < 12; i++) { const h = hash(this.id + i), q = P.z0 + (z - P.z0) * ((h % 97) / 97), r = P.r(q) * .8; body.push(el('circle', { cx: f2(CX + r * (((h >> 7) % 200) / 100 - 1)), cy: f2(Y(q)), r: .09, class: 'fizz', fill: '#fff', opacity: .55, style: `animation-delay:${-(h % 20) / 10}s` })); }
      body.push(surf);
    }
    const ice = this.ice(P, b.ice, z), g = (b.garnish || []).map(garnishArt), glass = el('image', { href: `a/glass-${file}.webp`, x: 0, y: 0, width: 13.5, height: 20.5 });
    const spots = { dome: [], back: [], in: [], front: [] }; let rimN = 0, stN = 0;
    const lvY = Y(Math.max(z, P.z0 + (b.ice && b.ice !== 'None' ? (P.z1 - P.z0) * .72 : 0)));
    for (const [k, how] of g) {
      if (how === 'dome') spots.dome.push(pic(k, CX, Y(0) + 1, 15 / (A.p[k] || [9])[0] * .95));
      else if (how === 'float') spots.in.push(pic(k, CX, lvY + .7, Math.min(.8, R / 4.2)));
      else if (how === 'sink') spots.in.push(pic(k, CX - R * .35, lvY + 1.1, .8, -14));
      else if (how === 'stand') { const s = stN++ % 2 ? 1 : -1; spots.back.push(pic(k, CX + s * R * .5, rimY + (k === 'cinnamon-stick' ? 3.6 : 1.7), k === 'dried-pear-chip' ? .72 : .84, s * 16)); }
      else if (how === 'perch') spots.front.push(pic(k, CX - R * .5, rimY + .9, .72));
      else { const s = rimN++ % 2 ? -1 : 1; spots.front.push(how === 'twist' ? pic(k, CX + s * R * .74, rimY + 3.1, .82, s * 10) : pic(k, CX + s * R * .8, rimY + 1.9, .78, s * 8)); }
    }
    // Only what is really there: leaves for a herb, a slice for cucumber. Foam, spice, peel and fruit draw nothing here.
    const leafOf = l => l.shelf !== 'extras' && l.unit !== 'leaves' && l.unit !== 'slices' || /salt|sugar/i.test(l.name) ? '' : /cucumber/i.test(l.name) ? 'cucumber-slice' : /rosemary/i.test(l.name) ? 'rosemary-sprig' : /jala|serrano|chil[ei]/i.test(l.name) ? 'jalapeno' : l.unit === 'leaves' || /mint|basil|sage|shiso|cilantro|coriander leaf|thyme|tarragon|verbena|\bleaf|leaves/i.test(l.name) ? 'basil-leaf' : '';
    const herbs = b.pours.filter(l => ['leaves', 'slices', 'add'].includes(l.unit) && leafOf(l)).slice(0, 2).flatMap((l, i) => mug ? [] : [0, 1].map(j => pic(leafOf(l), CX + (j ? 1 : -1) * P.r(P.z0 + 1.6) * .42, Y(P.z0 + .5 + i), .38, j ? 40 : -50, { opacity: .9 })));
    const rim = b.pours.filter(l => l.unit === 'rim').map(l => { const c = rgb(A.b[artOf(l)][2]), half = /half/.test(l.note || ''), w = R + .12; return el('path', { d: `M${f2(CX - w)} ${f2(rimY)}A${f2(w)} ${f2(w * T)} 0 0 ${half ? '0' : '0'} ${f2(CX + (half ? 0 : w))} ${f2(rimY + (half ? w * T : 0))}${half ? '' : `A${f2(w)} ${f2(w * T)} 0 0 0 ${f2(CX - w)} ${f2(rimY)}`}`, fill: 'none', stroke: css(c, .95), 'stroke-width': .42, 'stroke-dasharray': '.13 .07', 'stroke-linecap': 'round' }); });
    if (mug) { const m = has ? [el('ellipse', { cx: CX, cy: f2(rimY + .12), rx: f2(R * .95), ry: f2(R * T * .9), fill: this.surf.getAttribute('fill') })] : []; kids.push(...spots.back, glass, ...m, ...ice, ...spots.in, ...spots.front, ...rim); }
    else kids.push(...ice.map(x => x.cloneNode()), ...(has && ice.length ? body.map(x => x.cloneNode(true)) : body), ...(has ? ice.map(x => { x.setAttribute('opacity', .5); return x; }) : []), ...herbs, ...spots.in, ...spots.back, glass, ...rim, ...spots.front);
    this.svg.replaceChildren(...kids, ...spots.dome);
  }
  ice(P, kind, z) {
    if (!kind || kind === 'None') return [];
    const R = P.r(P.z0 + 1.5), at = (k, x, zz, w, rot) => pic(k, CX + x, Y(zz), w / A.p[k][0], rot), file = FILE[this.b.glass] || 'collins';
    if (file === 'mug') return [at('ice-cube', -1.5, 8.6, 2.9, -8), at('ice-cube', 1.4, 8.5, 3, 12)];
    const crush = (z0, w) => at('ice-crushed', 0, z0, w);
    if (kind === 'Spear') return [at('ice-spear', 0, P.z0 - .1, Math.min(3.4, R * 1.2))];
    if (kind === 'Big rock') return [at('ice-rock', 0, P.z0 + .15, Math.min(6.4, R * 1.72))];
    const H = P.z1 - P.z0, cubes = [];
    if (kind !== 'Crushed') { const two = R > 3.4, w = two ? Math.min(3.9, R * 1.02) : Math.min(5, R * 1.62), step = w * .84; let i = 0; for (let q = P.z0 + .1; q + w * .8 < P.z0 + H * (kind === 'Cubes' ? .98 : .72); q += step, i++) { const r = P.r(q + w * .4); if (two) cubes.push(at('ice-cube', -Math.max(0, r - w * .52), q + (i % 2) * .3, w, i * 23 - 9), at('ice-cube', Math.max(0, r - w * .54), q + .35, w, 14 - i * 31)); else cubes.push(at('ice-cube', (i % 2 ? .3 : -.3) * (r > w * .55 ? 1 : 0), q, w, i * 37 - 12)); } }
    if (kind === 'Cubes') return cubes;
    const out = []; let q = kind === 'Crushed' ? P.z0 : P.z0 + H * .66; for (; q < P.z0 + H * .9; q += 1.35) out.push(crush(q, P.r(q + .5) * 1.96)); return [...cubes, ...out, crush(P.z0 + H * .93, P.r(P.z1) * 1.9)];
  }
}

// A drink as the recipe says it should look. Without a glass on the menu the picture uses the usual one for its kind.
const guessGlass = d => /martini|cosmo/i.test(d.name) ? 'Martini' : /mimos|royal|75/i.test(d.name) ? 'Flute' : /spritz|sangria/i.test(d.name) ? 'Wine' : d.lines.some(l => l.shelf === 'bubbles') ? 'Collins' : 'Rocks';
const asBuilt = d => { const last = l => l.unit === 'top' || (l.shelf === 'bubbles' && !/build/i.test(d.method || '')), pours = [...d.lines.filter(l => !last(l)), ...d.lines.filter(last)]; return { glass: d.glass || guessGlass(d), ice: d.ice || 'None', garnish: E.list(d.garnish), pours, mixed: pours.filter(l => E.volOf(l) > 0 && !last(l)).length }; };
const picture = d => { const s = document.createElement('span'); s.className = 'pic'; new Glass(s).set(asBuilt(d)); return s; };

const SHORT = /\s*(syrup|juice|liqueur|bitters|water|purée|puree|beer|na)$/i;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function bottle(b, eager) { // real relative sizes: 1em is 1 cm
  const k = artOf(b), a = A.b[k] || [8, 27, '#fff', ''], c = a[3] ? rgb(a[3]) : null; let label = '';
  if (c && b.name) {
    const t = b.name.replace(SHORT, '') || b.name, ws = t.split(' '), lines = t.length > 9 && ws.length > 1 ? [ws.slice(0, Math.ceil(ws.length / 2)).join(' '), ws.slice(Math.ceil(ws.length / 2)).join(' ')] : [t];
    const w = a[6] * 1.72, h = a[5] - a[4], fs = Math.min(2.1, w / (Math.max(...lines.map(x => x.length)) * .56), h / lines.length * .7), dark = .3 * c[0] + .59 * c[1] + .11 * c[2] < 135;
    label = `<i class="lab" style="bottom:${f2(a[4] + .2)}em;height:${f2(h)}em;color:${dark ? '#fbf3df' : '#2a211a'}"><b style="font-size:${f2(fs)}em">${lines.map(esc).join('<br>')}</b></i>`;
  }
  return `<span class="btl" style="width:${a[0]}em;height:${a[1]}em" aria-hidden="true"><img src="a/b-${k}.webp" alt="" draggable="false"${eager ? '' : ' loading="lazy"'} decoding="async">${label}</span>`;
}
const glassImg = n => `a/glass-${FILE[n] || 'collins'}.webp`;
const colour = l => css(look(l)[0], 1);
window.DRAW = { mixOf, Glass, bottle, picture, asBuilt, garnishArt, glassImg, artOf, colour, esc, FILE, slug };
})();
