import test from 'node:test'; import A from 'node:assert/strict'; import fs from 'node:fs';
import { fits, isOpen, isPage, tidy, tokenFor } from '../src/lib/surprise-door.mjs';
const all = fs.readdirSync('public/surprise-me', { recursive: true }).map(String).filter(f => fs.statSync('public/surprise-me/' + f).isFile());
test('typing on a phone is forgiven', () => { A.equal(tidy('  Old Fashioned. '), 'oldfashioned'); A.equal(tidy('CAFÉ'), 'cafe'); });
test('nothing, and a wrong password, stay out', () => { for (const t of [undefined, '', 'x', tokenFor(''), tokenFor('surprise me'), tokenFor('password')]) A.equal(fits(t), false); });
test('the pages the App Store links to stay open, and nothing with a recipe does', () => {
  for (const f of ['privacy.html', 'app.css', 'door.html', 'door.webp', 'f/instrument.woff2', 'icon/192.png', 'icon/share.jpg']) A.ok(all.includes(f) && isOpen('/surprise-me/' + f), f);
  for (const f of all.filter(f => (f.endsWith('.js') && f !== 'sw.js') || f === 'index.html' || f.startsWith('a/'))) A.equal(isOpen('/surprise-me/' + f), false, f);
  for (const p of ['/surprise-me', '/surprise-me/', '/surprise-me/index.html']) A.ok(isPage(p)); A.equal(isPage('/surprise-me/app.js'), false);
});
test('the password is not written anywhere people can read', () => { const s = ['src/lib/surprise-door.mjs', 'src/proxy.ts', 'src/app/api/surprise-me/route.ts', 'public/surprise-me/door.html'].map(f => fs.readFileSync(f, 'utf8')).join('\n'); for (const w of new Set(s.match(/[A-Za-z]{8,12}/g).map(tidy))) A.equal(fits(tokenFor(w)), false, 'the password is in the code'); });
