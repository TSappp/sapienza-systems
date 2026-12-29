// Package the approved player from philosopher-council/dist/showcase.
// Preserve recordings byte-for-byte. Replace only portrait URLs in the bundled CSS.
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
import sharp from "sharp";
const src = process.argv[2],
  out = "public/council";
if (!src) throw Error("Pass the built showcase directory.");
const load = (file) => readFile(join(src, file));
const hash = (data) => createHash("sha256").update(data).digest("hex").slice(0, 12);
const publish = (file, data) => writeFile(join(out, file), data);
let html = (await load("index.html")).toString();
const cssFile = html.match(/council-[a-f0-9]{12}\.css/)[0];
const jsFile = html.match(/council-[a-f0-9]{12}\.js/)[0];
let css = (await load(cssFile)).toString();
const js = await load(jsFile);
const tracks = [...new Set(js.toString().match(/[a-z-]+-[\da-f]{12}\.json/g))];
if (tracks.length !== 10) throw Error("Check the screening list before publishing.");
for (const file of tracks) {
  const track = await load(file);
  if (!file.includes(hash(track))) throw Error("Unexpected audio content");
  await publish(file, track);
}
const portraits = [...new Set(css.match(/[\w-]+-[a-f\d]{12}\.png/g))];
for (const file of portraits) {
  const portrait = await sharp(await load(file))
    .webp({ quality: 93, effort: 6 })
    .toBuffer();
  const target = file.replace(/[a-f\d]{12}\.png$/, hash(portrait) + ".webp");
  await publish(target, portrait);
  css = css.replaceAll(file, target);
}
const style = "council-" + hash(css) + ".css";
for (const f of new Set(css.match(/[\w-]+\.woff2/g))) await publish(f, await load(f));
await publish("balcony.webp", await load("balcony.webp"));
await publish(style, css);
await publish(jsFile, js);
html = html.replace(cssFile, style);
await publish("index.html", html);
console.log(style, jsFile, tracks.length, "recordings,", portraits.length, "portraits");
