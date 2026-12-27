// Checks that every open recipe in the Bartender Trainer reads cleanly and lands in the right kind of list.
// Run: node scripts/check-trainer-lists.cjs
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '../public/bartender-trainer/');
const w = {}; w.window = w; w.globalThis = w; vm.createContext(w);
for (const f of ['engine.js', 'seasons.js', 'menus.js', 'books.js']) vm.runInContext(fs.readFileSync(dir + f, 'utf8'), w);
const E = w.BT, bad = [], count = {}, say = (d, why) => bad.push(`${d.name}: ${why}`);
for (const m of Object.values({ ...w.MENUS, ...w.BOOKS })) {
  const r = E.parseMenu(m.text); for (const p of r.problems) bad.push(`${p.text}: ${p.why}`);
  for (const d of r.drinks) {
    const spirits = E.spiritsOf(d), seasons = E.seasonsOf(d), all = d.lines.map(l => l.name).join(' | ').toLowerCase();
    if (!spirits.length) say(d, 'has no spirit list'); if (!seasons.length || seasons.length > 3) say(d, 'should be in one to three seasons');
    if (!d.season) {
      if (/hot water|mulled/.test(all) && (!seasons.includes('winter') || seasons.includes('summer'))) say(d, 'is hot, so it belongs in winter and not in summer');
      if (/heavy cream|half & half|eggnog/.test(all) && seasons.includes('summer') && !/soda/.test(all)) say(d, 'is creamy, so it should not be in summer');
      if (/pineapple|passion fruit|mango/.test(all) && seasons.includes('winter')) say(d, 'is tropical, so it should not be in winter');
    }
    for (const k of [...spirits, ...seasons]) (count[k] = count[k] || new Set()).add(d.id);
  }
}
for (const [k] of [...E.SEASONS, ...E.SPIRITS]) console.log(k.padEnd(8), (count[k] || new Set()).size);
if (bad.length) { console.error('\n' + bad.join('\n')); process.exit(1); } console.log('\nAll good.');
