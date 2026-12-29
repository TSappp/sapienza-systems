// Reads a photo of a menu on the phone itself; the picture is sent nowhere. Loaded only when somebody takes one.
// The clean-up step comes from the Bartender Trainer's menu reader.
(function () {
const LIB = '/bartender-trainer/lib/ocr/';
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
async function flat(blob) { // evens out shadows, and turns light-on-dark menus around
  const b = await createImageBitmap(blob), k = Math.min(2.2, Math.max(1, 2400 / Math.max(b.width, b.height))), c = canvas(b.width * k, b.height * k), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, c.width, c.height); const im = x.getImageData(0, 0, c.width, c.height), p = im.data, W = c.width, H = c.height, g = new Uint8Array(W * H); let sum = 0;
  for (let i = 0; i < g.length; i++) sum += g[i] = (p[i * 4] * 3 + p[i * 4 + 1] * 6 + p[i * 4 + 2]) / 10; if (sum / g.length < 105) for (let i = 0; i < g.length; i++) g[i] = 255 - g[i];
  // The paper around each stroke (a shadow, or a highlighted heading) is found by letting light areas swallow anything thin.
  const w2 = W >> 1, h2 = H >> 1, R = Math.round(Math.max(w2, h2) * .0042), half = new Uint8Array(w2 * h2); for (let y = 0; y < h2; y++) for (let q = 0; q < w2; q++) half[y * w2 + q] = g[y * 2 * W + q * 2];
  const slide = (src, n, m, dn, dm, best) => { const out = new Uint8Array(src.length), k = 2 * R + 1, line = new Uint8Array(n + 2 * R), l = new Uint8Array(line.length), r = new Uint8Array(line.length); for (let a = 0; a < m; a++) { for (let b = 0; b < line.length; b++) line[b] = src[a * dm + Math.min(n - 1, Math.max(0, b - R)) * dn]; for (let b = 0; b < line.length; b++) l[b] = b % k ? best(l[b - 1], line[b]) : line[b]; for (let b = line.length - 1; b >= 0; b--) r[b] = b === line.length - 1 || b % k === k - 1 ? line[b] : best(r[b + 1], line[b]); for (let b = 0; b < n; b++) out[a * dm + b * dn] = best(r[b], l[b + 2 * R]); } return out; };
  const hi = (a, b) => a > b ? a : b, lo = (a, b) => a < b ? a : b; let bg = half; for (const f of [hi, lo]) { bg = slide(bg, w2, h2, 1, w2, f); bg = slide(bg, h2, w2, w2, 1, f); }
  for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const o = (y * W + q) * 4; p[o] = p[o + 1] = p[o + 2] = Math.min(255, g[y * W + q] / Math.max(30, bg[Math.min(h2 - 1, y >> 1) * w2 + Math.min(w2 - 1, q >> 1)]) * 262); }
  // Underlines and table borders confuse the letter reader, so long straight strokes are painted out.
  const dark = i => p[i * 4] < 190, wipe = new Uint8Array(W * H), seen = new Uint8Array(W * H), todo = new Int32Array(W * H), S = Math.max(W, H);
  for (let i = 0; i < seen.length; i++) if (!seen[i] && dark(i)) { let n = 0, k = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; todo[n++] = i; seen[i] = 1; while (k < n) { const v = todo[k++], q = v % W, y = (v - q) / W; if (q < x0) x0 = q; if (q > x1) x1 = q; if (y < y0) y0 = y; if (y > y1) y1 = y; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = q + dx, b = y + dy, u = b * W + a; if (a >= 0 && a < W && b >= 0 && b < H && !seen[u] && dark(u)) { seen[u] = 1; todo[n++] = u; } } }
    const w = x1 - x0 + 1, h = y1 - y0 + 1; if (h > S * .05 || w > S * .1 || w > S * .03 && n < w * S * .003 && h < w * .15) for (k = 0; k < n; k++) for (let d = -1; d <= 1; d++) { const u = todo[k] + d * W; if (u >= 0 && u < wipe.length) { wipe[u] = 1; wipe[Math.max(0, u - 1)] = 1; wipe[Math.min(wipe.length - 1, u + 1)] = 1; } } }
  for (let i = 0; i < wipe.length; i++) if (wipe[i]) p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = 255;
  x.putImageData(im, 0, 0); return c;
}
const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('The photo reader didn’t load. Check your signal, or type a few names.')); document.head.append(s); });
let eye = null, tell = () => {};
async function read(file, say) {
  let b; try { b = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Error('This phone can’t open that photo. Try a screenshot of it.'); }
  // A screenshot of a whole web page is far taller than it is wide. Read in one go its words are too small, so it is read a screenful at a time.
  const W = b.width, tall = b.height > W * 2.4, high = tall ? W * 1.5 : b.height, lap = W * .125, cuts = []; for (let y = 0; y < b.height; y += high) cuts.push([y, Math.min(b.height, y + high)]); if (cuts.length > 24) cuts.length = 24;
  const part = async ([y0, y1]) => { const a = tall ? Math.max(0, y0 - lap) : 0, z = tall ? Math.min(b.height, y1 + lap) : b.height, k = tall ? Math.min(3, Math.max(1, 1300 / W)) : Math.min(1, 3000 / Math.max(W, b.height)), c = canvas(W * k, (z - a) * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, a, W, z - a, 0, 0, c.width, c.height); return { a, k, pic: await new Promise(ok => c.toBlob(ok, 'image/jpeg', .92)) }; };
  if (!window.Tesseract) await script(LIB + 'tesseract.min.js'); const at = new URL(LIB, document.baseURI).href;
  if (!eye) eye = await Tesseract.createWorker('eng', 1, { workerPath: at + 'worker.min.js', corePath: at + 'tesseract-core-simd-lstm.wasm.js', langPath: at.replace(/\/$/, ''), workerBlobURL: false, logger: m => m.status === 'recognizing text' && tell(m.progress), errorHandler: () => {} }).catch(() => { throw new Error('The photo reader didn’t load. Check your signal, or type a few names.'); });
  let at0 = 0; tell = f => say(`Reading the menu: ${Math.round((at0 + f) / cuts.length * 100)}%`); await eye.setParameters({ tessedit_pageseg_mode: '3' });
  const out = [], boxes = [], say1 = l => l.words.filter(w => w.confidence > 35).map(w => w.text).join(' ').trim();
  for (const cut of cuts) {
    const { a, k, pic } = await part(cut), f = await flat(pic), s = f.width / (W * k), { data } = await eye.recognize(f, { rotateAuto: !tall }, { blocks: true, text: true });
    for (const q of (data.blocks || []).flatMap(x => x.paragraphs)) { for (const l of q.lines) { const t = say1(l), o = l.bbox; if (!t) continue; if (!tall) { out.push({ t, h: o.y1 - o.y0 }); continue; }
      const y = a + o.y0 / s / k, h = (o.y1 - o.y0) / s / k; if (y + h / 2 >= cut[0] && y + h / 2 < cut[1]) boxes.push({ t, x: o.x0 / s / k, y, w: (o.x1 - o.x0) / s / k, h }); } out.push({ t: '' }); }
    at0++;
  }
  return tall ? window.ORDER.laid(boxes) : out;
}
window.SCAN = { read };
})();
