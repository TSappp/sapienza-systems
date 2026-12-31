import test from 'node:test'; import A from 'node:assert/strict'; import fs from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { surprise } from './load.mjs';
import { fits, isOpen, isPage, tidy, tokenFor } from '../src/lib/surprise-door.mjs';
const all = fs.readdirSync('public/surprise-me', { recursive: true }).map(String).filter(f => fs.statSync('public/surprise-me/' + f).isFile());
test('typing on a phone is forgiven', () => { A.equal(tidy('  Old Fashioned. '), 'oldfashioned'); A.equal(tidy('CAFÉ'), 'cafe'); });
test('nothing, and a wrong password, stay out', () => { for (const t of [undefined, '', 'x', tokenFor(''), tokenFor('surprise me'), tokenFor('password')]) A.equal(fits(t), false); });
test('the pages the App Store links to stay open, and nothing with a recipe does', () => {
  for (const f of ['privacy.html', 'app.css', 'door.html', 'door.webp', 'f/instrument.woff2', 'icon/192.png', 'icon/share.jpg', 'a/glass-coupe.webp']) A.ok(all.includes(f) && isOpen('/surprise-me/' + f), f);
  for (const f of all.filter(f => (f.endsWith('.js') && f !== 'sw.js') || f === 'index.html')) A.equal(isOpen('/surprise-me/' + f), false, f);
  for (const p of ['/surprise-me', '/surprise-me/', '/surprise-me/index.html']) A.ok(isPage(p)); A.equal(isPage('/surprise-me/app.js'), false);
});
test('the password is not written anywhere people can read', () => { const s = ['src/lib/surprise-door.mjs', 'src/proxy.ts', 'src/app/api/surprise-me/route.ts', 'public/surprise-me/door.html'].map(f => fs.readFileSync(f, 'utf8')).join('\n'); for (const w of new Set(s.match(/[A-Za-z]{8,12}/g).map(tidy))) A.equal(fits(tokenFor(w)), false, 'the password is in the code'); });
test('every drink can be shared, and a house drink never shows an amount', () => {
  const cards = JSON.parse(gunzipSync(Buffer.from(JSON.parse(fs.readFileSync('src/app/api/surprise-me/drink/drinks.json', 'utf8')).gz, 'base64'))), { OWN, site } = surprise(), names = new Map(Object.values(cards).map(c => [c[0], c[2]]));
  for (const c of site) A.ok(names.has(c.d.name), c.d.name);
  for (const o of OWN) A.doesNotMatch((names.get(o.d.name) || '').replace(/<svg.*?<\/svg>/gs, '').replace(/<[^>]+>/g, ' '), /\d\s*(oz|dash|drop|barspoon)|[¼½¾⅓⅔]/i, o.d.name);
  for (const [n, , h] of Object.values(cards)) A.doesNotMatch(h, /<script|<button|\son\w+=|claude\.ai/i, n);
});
