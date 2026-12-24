// Reads a bar's recipe sheet without any outside service: rows of text in, drinks out.
// Sheets differ in order, columns, spelling and shorthand, so every row is first labelled
// (pour, glass, ice, method, garnish, other) and only then are the drink names chosen.
(function (root) {
const E = root.BT || require('./engine.js');
const NUM = String.raw`(?:\d+[\s-]+\d+\s?\/\s?\d+|\d+\s?\/\s?\d+|\d*\s*[½¼¾⅓⅔]|\d*\.\d+|\d+)`;
const UNIT = String.raw`(?:fl\.?\s*oz|oz|ounces?|ml|cl|dash(?:es)?|drops?|leaf|leaves|slices?|bar\s?spoons?|bsp|tsp|teaspoons?|tbsp|tablespoons?|parts?|sprigs?|pinch(?:es)?|cubes?|wedges?|squeezes?)`;
const AMT = new RegExp(`^(?:about\\s+)?(${NUM})\\s*(?:(?:-|–|to)\\s*(${NUM})\\s*)?(${UNIT})(?![a-z])\\.?\\s*(?:oz\\.?\\s+)?(?:of\\s+)?(.+)$`, 'i');
const TAIL = new RegExp(`^([A-Za-z].*?)[\\s.:–—-]+(${NUM})\\s*(?:(?:-|–|to)\\s*(${NUM})\\s*)?(${UNIT})\\.?$`, 'i');
const BARE = new RegExp(`^(${NUM})\\s+([A-Za-z].+)$`), HAS = new RegExp(`(?:^|[^\\w.])${NUM}\\s*${UNIT}(?![a-z])`, 'gi');
const clean = s => String(s).replace(/[\u2018\u2019\u201b\u0060\u00b4]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\u00a0|\t/g, ' ').replace(/\bw\/\s*/gi, 'with ').replace(/\s+/g, ' ').trim();
const small = /^(a|an|and|at|de|in|la|le|of|on|or|the|to|with|y)$/i;
const title = s => s.split(' ').map((w, i) => i && small.test(w) ? w.toLowerCase() : w.replace(/^(["(]*)([a-zà-ÿ])/, (_, a, b) => a + b.toUpperCase())).join(' ');
const calm = s => /[A-Z]{3}/.test(s) && s === s.toUpperCase() ? title(s.toLowerCase()) : s; // SHOUTED names
// Common words that sheets misspell. Only a one-letter slip in a long word is corrected.
const KNOWN = 'angostura peychaud prosecco vermouth campari aperol bourbon whiskey tequila mezcal cointreau chartreuse amaretto curacao maraschino elderflower grapefruit pineapple cranberry cinnamon rosemary grenadine absinthe champagne montenegro luxardo demerara falernum espresso'.split(' ');
const near = (a, b) => { if (a === b || Math.abs(a.length - b.length) > 1) return false; let i = 0, j = a.length, k = b.length; while (i < j && i < k && a[i] === b[i]) i++; while (j > i && k > i && a[j - 1] === b[k - 1]) j--, k--; return Math.max(j - i, k - i) <= 1 || (j - i === 2 && k - i === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]); };
const spell = s => s.replace(/[A-Za-z]{7,}/g, w => { const l = w.toLowerCase(), k = !KNOWN.includes(l) && !/^whisky$/.test(l) && (l === 'prosseco' ? 'prosecco' : KNOWN.find(x => x !== 'curacao' && near(l, x))); return k ? (w[0] === w[0].toUpperCase() ? k[0].toUpperCase() + k.slice(1) : k) : w; });
const JUICE = /^(fresh |freshly squeezed )?(lemon|lime|orange|pineapple|grapefruit|cranberry)$/i;
function bottle(s, unit) { // the name on the bottle, without the notes around it
  let n = clean(s).replace(/\([^)]*\)?/g, ' ').replace(/\s*[,;]\s*(muddled|shaken|chilled|fresh|strained|to taste)\b.*$/i, '').replace(/\s+(?:to\s+)?float$/i, '').replace(/\s+(?:to top|on top)$/i, '').replace(/^(?:of|fresh|freshly squeezed)\s+/i, '').replace(/[.,;:*~-]+$/, '').replace(/^[*~"-]+/, '').replace(/\s+/g, ' ').trim();
  n = spell(calm(n)); if (JUICE.test(n)) n = n + ' Juice'; n = n.replace(/\bsimple$/i, m => n.length > m.length ? 'Syrup' : 'Simple Syrup').replace(/\bjuice$/i, 'Juice').replace(/\bsimple syrup$/i, 'Simple Syrup');
  if (unit === 'dash' || unit === 'drop') { if (/^(angostura|peychauds?|peychaud's)$/i.test(n)) n += ' Bitters'; if (/^bitters$/i.test(n)) n = 'Aromatic Bitters'; }
  return title(n);
}
const num = x => x == null ? NaN : E.readNumber(x.replace(/\s*\/\s*/, '/')), r2 = n => String(+n.toFixed(2));
function pourOf(raw) { // one pour, written the way the game reads it
  let t = raw.replace(/^\(|\)$/g, '').trim(), m = t.match(AMT), a, b, u, n;
  if (m) [, a, b, u, n] = m; else if ((m = t.match(TAIL)) && !/^(shake|stir|add|muddle)/i.test(t)) { n = m[1]; a = m[2]; b = m[3]; u = m[4]; }
  else if ((m = t.match(/^(?:an? )?(dash|splash|barspoon|pinch|squeeze|bsp)\s+(?:of\s+)?(.+)$/i))) { a = '1'; u = m[1]; n = m[2]; if (/splash/i.test(u)) return 'splash ' + bottle(n); }
  else if ((m = t.match(BARE)) && !/^\d+[:%]/.test(t) && m[2].split(' ').length <= 5 && !/^(minutes?|min|seconds?|sec|bottles?|bags?|cups?|quarts?|qt|gal|liters?|l|g|grams?|lbs?|days?|hours?|year|years|th|st|nd|rd|x|cocktails?|drinks?|%)\b/i.test(m[2])) { a = m[1]; n = m[2]; if (/^\d+$/.test(a) && /^(large |small |whole )?(egg|sugar cube|orange|lemon|lime|star anise|juniper|cherr|berries|strawberr|raspberr|blackberr)/i.test(n)) return 'add ' + bottle(n.replace(/^(large|small|whole) /i, '')); if (/(leaf|leaves)$/i.test(n)) { u = 'leaves'; n = n.replace(/\s*(leaf|leaves)$/i, ''); } else if (num(a) > 4 || (/^\d+$/.test(a) && !/juice|syrup|gin|vodka|rum|tequila|whisk|bourbon|liqueur/i.test(n))) return null; else u = 'oz'; }
  else return null;
  if (!/[A-Za-z]{2}/.test(n) || /^(oz|ml|cl|dash|dashes)\.?$/i.test(n)) return null; const k = u.toLowerCase().replace(/\s/g, ''), v = num(a), w = num(b); if (!(v > 0)) return null;
  if (/^(sprig|pinch|cube|wedge|squeeze)/.test(k)) return 'add ' + bottle(/^cube/.test(k) ? n + ' Cube' : n);
  const U = /^(fl|oz|ounce|part)/.test(k) ? 'oz' : k === 'ml' || k === 'cl' ? k : /^dash/.test(k) ? 'dash' : /^drop/.test(k) ? 'drop' : /^lea/.test(k) ? 'leaves' : /^slice/.test(k) ? 'slices' : /^(tb|table)/.test(k) ? 'tb' : 'barspoon';
  const name = bottle(n, U); if (!name) return null; if (U === 'tb') return `${r2(v / 2)} oz ${name}`; const toOz = x => U === 'ml' ? Math.round(x / 30 * 4) / 4 : U === 'cl' ? Math.round(x / 3 * 4) / 4 : x, uu = U === 'ml' || U === 'cl' ? 'oz' : U;
  return toOz(v) ? `${r2(toOz(v))}${w > v ? '-' + r2(toOz(w)) : ''} ${uu} ${name}` : null;
}
const G = [[/nick\s*(&|and|n|\+)?\s*nora/, 'Nick & Nora'], [/coupes?|coup|coupette/, 'Coupe'], [/martini|cocktail/, 'Martini'], [/collins|high\s?ball/, 'Collins'], [/flute|champagne/, 'Flute'], [/wine|goblet|snifter|spritz/, 'Wine'], [/mug/, 'Mug'], [/(double )?rocks|(double )?old[- ]fashioned|lowball|low ball|tumbler|d\.?o\.?f/, 'Rocks']];
const GN = String.raw`(?:nick\s*(?:&|and|n|\+)?\s*nora|coupes?|coup|coupette|martini|cocktail|collins|high\s?ball|flute|champagne|wine|goblet|snifter|spritz|mug|(?:double )?rocks|(?:double )?old[- ]fashioned|low\s?ball|tumbler|dof)`;
const G1 = new RegExp(`^(?:(?:in|into|an?|the|chilled|large|small|short|tall|double|stemmed|stemless|stacking|glass|copper|tiki|served|glass:)\\s+)*(${GN})(?:\\s+glass(?:es)?)?(?=$|[.,;]|\\s+(?:with|,|over|up|no|big|large|cubed?|crushed|-|/))`, 'i'), G2 = new RegExp(`(${GN})\\s+glass`, 'i'), G3 = new RegExp(`\\b(?:in|into|to)\\s+(?:an?\\s+|the\\s+)?(?:(?:chilled|large|small|short|tall|stemmed|stacking|copper|iced?|ice-filled|salted|rimmed|salt-rimmed|sugar-rimmed)\\s+)*(${GN})\\b`, 'i');
const glassOf = t => { t = t.replace(/\bcouple glass/i, 'coupe glass'); const m = t.match(G1) || t.match(G2) || t.match(G3) || t.split(/\s*[,.;]\s*/).slice(1).map(x => x.match(G1)).find(Boolean); if (!m) return ''; const s = m[1].toLowerCase(); return (G.find(g => g[0].test(s)) || [])[1] || ''; };
function iceOf(t) {
  if (/\b(no ice|without ice|straight up|served up|neat)\b|(^|,\s*)up$|\bup\b\s*$/i.test(t) && !/top up/i.test(t)) return 'None'; if (/cube.*crush/i.test(t)) return 'Cubes, topped with crushed'; if (/\bspear\b/i.test(t) && !/garnish|olive|cucumber|pineapple/i.test(t) || /collins ice/i.test(t)) return 'Spear';
  if (/crush(ed)?\b.*\bice|\bcrushed$|[,;.]\s*crushed\s*[,;.]|pebble|nugget ice/i.test(t)) return 'Crushed'; if (/\b(big|large|king|one|single|giant)\s+(format\s+)?(ice\s+)?(rock|cube|block)\b(?!s)|\blarge ice\b(?! cubes)|\b2x2\b|\bsphere\b/i.test(t)) return 'Big rock';
  if (/[,;.]\s*(over |on )?cube[sd]\s*($|[,;.])|^cube[sd]\s*[,;.]|(glass|rocks|collins|highball|coupe|mug|tumbler)\s*[,;]\s*(over )?ice\s*($|[,;.])|\bcubed (ice|rocks|glass)\b|\bice cubes\b|^(over |on )?(the )?(cubes?|cubed|ice|rocks ice|regular ice)$|\b(over|on|fresh) (fresh |cubed |new |regular )?ice\b|on the rocks|with ice$/i.test(t) && !/(shake|stir|add|tin)[^.]*with ice$/i.test(t)) return 'Cubes'; return '';
}
function methodOf(t) {
  const sh = /\b(shake|shaken|shakes|dry shake|whip)\b/i.test(t), st = /\b(stir|stirred)\b/i.test(t), mu = /\bmuddled?\b/i.test(t), dbl = /\b(double|dbl|fine)[- ]?strain/i.test(t);
  if (mu && !st) return 'Muddle, shake and double strain'; if (sh) return dbl ? 'Shake and double strain' : 'Shake and strain'; if (/\b(build|built|made) (in|over)\b|^(build|built)\b/i.test(t)) return 'Build in the glass'; if (st) return 'Stir and strain'; if (dbl && t.split(' ').length < 5) return 'Shake and double strain'; return '';
}
const NOUN = /\b(twists?|peels?|wheels?|wedges?|sprigs?|cherry|cherries|chips?|leaf|leaves|slices?|sticks?|zest|nutmeg|olives?|onions?|crown|flowers?|orchid|beans?|swath|ribbon|coin|crescent|half[- ]moon|dust|berries|cranberries|raspberries|blackberry|blackberries|strawberry|strawberries|bouquet|mint|thyme|rosemary|sage|basil|ginger|umbrella|flag)$/i, LEAD = /^(dried|dehydrated|grilled|candied|skewered|clipped|grated|burnt|charred|flamed|torched|expressed|luxardo|brandied|smoked)\b/i;
const bits = s => s.split(/\s*(?:,|;|\+|&|\band\b|\s\/\s)\s*/i).map(x => x.trim()).filter(Boolean);
const garnishy = t => t.split(' ').length <= 9 && !/\d/.test(t) && bits(t).every(b => NOUN.test(b) || LEAD.test(b) || /\brim(med)?$/i.test(b));
const deco = s => title(calm(clean(s)).replace(/\([^)]*\)?/g, ' ').replace(/^(?:with|an?|of|the|fresh|clipped|skewered|grated|large|small|:|-|–)\s+/i, '').replace(/^(?:an?|fresh|clipped|skewered|grated)\s+/i, '').replace(/[.*:]+$/, '').replace(/\bdehydrated\b/i, 'Dried').replace(/\bdry\b/i, 'Dried').replace(/^(lemon|orange|lime|grapefruit) (peel|zest|swath)( coin)?$/i, '$1 Twist').replace(/^(luxardo|brandied|maraschino|amarena) (cherry|cherries)$/i, 'Cherry').replace(/^(dried (?:lemon|lime|orange|blood orange|pineapple|banana)) (chip|wheel|slice)$/i, '$1').replace(/\s+/g, ' ').trim());
const SKIP = /^(ingredients?|recipes?|glass(ware)?|ice|method|garnish(es)?|name|cocktails?|drinks?|specs?|price|build|notes?|directions?|instructions?|description|category|spirit)$/i;
const VERB = /^(serve|served|line|add|combine|heat|steep|fill|pour|place|mix|remove|strain|dip|smoke|smoked with|light|express|press|discard|chill|use|make|made|keep|store|note|dry shake|repeat|swirl|coat|spray|mist|let|allow|cook|bring|toast|float|layer|whip|blend|freeze|then|do not|please)\b/i;

function label(raw) { // -> everything one row says
  let t = clean(raw).replace(/^[^\p{L}\p{N}("'$.]+/u, '').replace(/^(?:\.\s+|[b-z¢©«]\s+(?=[\d½¼¾⅓⅔.]))/i, '').replace(/^\d{1,2}[.)]\s+(?=[A-Za-z])/, '').replace(/^\*+|\*+$/g, '').trim(); const o = { t, pours: [], garnish: [], glass: '', ice: '', method: '', left: '' };
  if (!t || /^[\W_\d]*$/.test(t)) return { ...o, kind: 'blank' }; if (SKIP.test(t.replace(/:$/, ''))) return { ...o, kind: 'blank' };
const field = t.match(/^(glass(?:ware)?|ice|method|ingredients?|build|directions?|instructions?|preparation|technique)\s*[:–-]\s*(.+)$/i); if (field) t = field[2]; const all = t;
  const rimmed = s => { const m = s.match(/^(?:line |coat )?(?:the )?(half )?(?:rim|rimmed)\s*(?:glass\s*)?(?:with|:)?\s+(.+?)(?:\s+and\s+toast)?$/i) || s.match(/^(half )?(.+?)\s+(?:rim|rimmed)$/i); if (!m || /^(the|a|glass)$/i.test(m[2])) return false; o.pours.push('rim ' + bottle(m[2].replace(/^half /i, '')) + (m[1] || /half/i.test(m[0]) ? ', half rim' : '')); return true; };
  const g = t.match(/^(.*?)[\s,;.&]*(?:\band\s+)?\bgarnish(?:ed|es)?\b\s*(?:with\b|:|–|-|w\b)?\s*(.*)$/i);
  if (g) { for (const b of bits(g[2].replace(/\s*\.\s*$/, ''))) if (!rimmed(b)) { const d = deco(b); if (d) o.garnish.push(d); } t = g[1].replace(/[,;.&\s]+$/, ''); }
  if (t) {
    const flat = t.replace(/\([^)]*\)?/g, ' ').replace(/\s+/g, ' ').trim(), many = (flat.match(HAS) || []).length;
    if (many >= 2 && !/^\d+\s*(ml|oz)?\s*$/.test(flat)) { // several pours on one row, maybe after the name
      const first = flat.search(new RegExp(`(?:^|[^\\w.])${NUM}\\s*${UNIT}(?![a-z])`, 'i')), head = first > 0 ? flat.slice(0, first + 1).replace(/[\s:,;(–—|-]+$/, '').trim() : '';
      let ps = flat.slice(head ? flat.indexOf(head) + head.length : 0).replace(/^[\s:,;(–—|-]+/, '').split(new RegExp(`\\s*[;|+~•·]\\s*|\\s*,\\s*(?:and\\s+)?|\\s+(?:and|&|/|-|–)\\s+(?=${NUM}\\s*${UNIT})|\\s+(?=${NUM}\\s*${UNIT}(?![a-z]))|\\.\\s+(?=[A-Z])`, 'i')).filter(Boolean);
      const other = []; for (const p of ps) { const q = pourOf(p.trim()); if (q) o.pours.push(q); else other.push(p.trim()); }
      for (const p of other) { const q = label(p); if (q.pours.length) o.pours.push(...q.pours); o.glass ||= q.glass; o.ice ||= q.ice; o.method ||= q.method; if (q.kind === 'garnish') o.garnish.push(...q.garnish); else if (q.kind === 'text' && p.length > 2) o.left += (o.left ? ', ' : '') + p; }
      if (head && !/^(with|about|add|shake|stir)$/i.test(head)) o.head = head; return { ...o, kind: 'pour' };
    }
    if (/^[\d.\/½¼¾⅓⅔ -]+\s*(oz|ml|cl)\.?$/i.test(t)) return { ...o, kind: 'blank' };
    const p = pourOf(t.replace(/\s*\((?!.*\)\s*$).*$/, '').replace(/\(.*\)/g, ' ').replace(/\s+/g, ' ').trim()); if (p) { o.pours.push(p); return { ...o, kind: 'pour' }; }
    let m = flat.match(/^(?:.*?[,&]\s*|.*\band\s+)?(?:top(?:ped)?(?:\s+(?:up|off))?|float(?:ed)?|finish(?:ed)?|splash)\s+(?:with\s+|of\s+|an?\s+)*(?!strain|and\b)([^,.]+?)(?:\s*(?:,|\.|\bserved?\b|\bin an?\b|\binto\b).*)?$/i) || flat.match(/^(.+?)\s*[:–-]?\s+(?:to\s+)?(?:top|float|splash)$/i);
    if (m && !/^(shake|stir|strain|build|combine|muddle|dbl|double|and|&)\b/i.test(m[1])) { o.pours.push((/splash/i.test(t) ? 'splash ' : 'top ') + bottle(m[1])); o.top = true; }
    else if ((m = t.match(/^(?:rinse|wash|mist|spritz)(?:d|ed)?\s+(?:glass\s+)?(?:with\s+|of\s+)?(.+)$/i) || t.match(/^(.+?)[\s-]+(?:rinsed?|mist)(?:\s+(?:glass|.*glass))?$/i)) && m[1].split(' ').length < 5) o.pours.push('rinse ' + bottle(m[1]));
    else if (t.split(' ').length < 9 && /\brim/i.test(t)) { const rest = []; for (const b of t.split(/\s*,\s*/)) if (!rimmed(b)) rest.push(b); if (rest.length && o.pours.length && garnishy(rest.join(', '))) o.garnish.push(...bits(rest.join(',')).map(deco)); }
    o.method = methodOf(flat); o.glass = glassOf(flat); o.ice = iceOf(flat);
    if (o.method && t.split(' ').length > 45) o.method = o.glass = o.ice = '';
    if (field && /^ice/i.test(field[1]) && !o.ice) o.ice = /^(none|no|n\/?a|-)\b/i.test(t) ? 'None' : /cube|ice|reg/i.test(t) ? 'Cubes' : '';
    if (field && !/^ing/i.test(field[1]) && !o.pours.length) { if (!o.method && !o.glass && !o.ice) o.left = field[0]; return { ...o, kind: 'serve' }; }
    if (!o.pours.length && !o.method && !o.glass && !o.ice && !o.garnish.length) { const q = all.split(/\s*,\s*/); if (garnishy(t)) return { ...o, kind: 'garnish', maybe: true, garnish: bits(t).map(deco) }; return { ...o, kind: 'text' }; }
    // “Apple Martini” or “Old Fashioned” alone may be a name, not a glass
    if (o.glass && !o.method && !o.ice && !o.pours.length && !/glass/i.test(t) && /^(martini|old[- ]fashioned|cocktail|spritz|champagne cocktail|highball|collins)$/i.test(t)) o.either = true;
  }
  return { ...o, kind: o.pours.length ? 'pour' : o.garnish.length && !o.method && !o.glass && !o.ice ? 'garnish' : 'serve' };
}
const nameOf = t => { let n = clean(t).replace(/^\*+|\*+$/g, '').replace(/\s*\$?\s?\d{1,2}(?:\.\d\d)?\s*$/, m => /\$|\s\d/.test(m) ? '' : m).replace(/^\d{1,2}[.)]\s+/, ''); n = n.split(/\s+[–—-]\s+|\s*[|]\s*|\s*:\s+(?=\S)/)[0].replace(/\((?!\s*(?:na|n\/a|zero|non)).*$/i, '').replace(/[\s:.…–—*-]+$/, '').trim(); if ((n.match(/"/g) || []).length % 2) n = n.replace(/"/g, ''); n = calm(n); return n === n.toLowerCase() ? title(n) : n; };
const HEADER = /\b(menus?|(cocktails?|drinks?|recipes?|specs?|specials?)( list| recipes?| specs?| menu)?)\W*(\d{4})?\W*$|^(cocktails|drinks|zero[- ]?proof|mocktails)\b|zero[- ]?proof\W*$/i;
const wordy = t => { const n = t.split(' ').length; return n > 7 || (n > 4 && /[.!]$/.test(t)) || /^[a-z]/.test(t) && n > 3; };
const commas = t => { if (VERB.test(clean(t)) || /^equal/i.test(clean(t))) return null; const p = clean(t).replace(/\s*\$?\s?\d{1,2}(\.\d\d)?$/, '').replace(/\.$/, '').split(/\s*(?:,|\||•|·|;|\s\/\s|\s\+\s)\s*/).map(x => x.replace(/^(and|&)\s+/i, '')).filter(Boolean); return p.length >= 3 && p.every(x => x.split(' ').length <= 5 && !/[.:!?\d]/.test(x)) ? p : null; };

// rows: [{ t, x, gap, big }]  x = indent, gap = space above, big = bold or larger than the rest
function read(input) {
  let rows = typeof input === 'string' ? input.split(/\r?\n/).reduce((a, r) => { if (!r.trim()) a.push({ t: '' }); else a.push({ t: r.trim(), x: r.match(/^\s*/)[0].replace(/\t/g, '    ').length }); return a; }, []) : input;
  const joined = []; for (const r of rows) { const p = joined[joined.length - 1]; if (p && p.open > 0 && r.t) { p.t += ' ' + r.t; p.open--; if (/\)/.test(r.t)) p.open = 0; continue; } if (p && r.t && p.t.length > 25 && !r.gap && !r.big && /^[a-z][^\d]*$/.test(r.t) && !/[.:]$/.test(p.t) && r.t.split(' ').length < 9 && !/^(garnish|top|float|rinse|shake|stir|build|muddle|served?|dash|splash)\b/.test(r.t)) { p.t += ' ' + r.t; continue; } joined.push({ ...r, open: (r.t.match(/\(/g) || []).length > (r.t.match(/\)/g) || []).length ? 5 : 0 }); }
  rows = []; let gap = true; for (const r of joined) { const l = label(r.t); if (l.kind === 'blank') { gap = true; continue; } rows.push({ ...r, ...l, gap: gap || !!r.gap }); gap = false; }
  const drinks = []; let d = null; const open = (n, note) => { const z = /\b(zero[- ]proof|non[- ]alcoholic|n\/?a|mocktail)\b/i.test(n); const nm = nameOf(n).replace(/\s*\((?:na|n\/a|zero[- ]proof|non[- ]alcoholic)\)/i, ''); d = { name: nm, zero: z || zone, pours: [], garnish: [], glass: '', ice: '', method: '', notes: [], list: null }; drinks.push(d); };
  let zone = false, head = ''; const heads = new Set(), names = []; const put = l => { d.pours.push(...l.pours); d.garnish.push(...l.garnish); d.glass ||= l.glass; d.ice ||= l.ice; if (l.method && (!d.method || /double|Muddle/.test(l.method) && !/double/.test(d.method))) d.method = l.method; if (l.left) d.notes.push(l.left); };
  const solid = l => l && (l.kind === 'pour' || l.kind === 'serve' && !l.either);
  for (let i = 0; i < rows.length; i++) {
    const l = rows[i], nx = rows[i + 1], full = d && d.pours.length > 0;
    if (l.head) { open(l.head); put(l); continue; }
    if (l.either && (!full || d.glass || l.gap)&& !(d && !full && !d.glass && !l.gap)) l.kind = 'text';
    // “Mint Leaf” reads like a garnish, but it starts a drink: the last one is complete and pours follow
    if (l.kind === 'garnish' && l.maybe && (!d || full && solid(nx) && (d.garnish.length || nx.kind === 'pour' && d.pours.length > 1 && (d.glass || d.method) || l.big && l.gap))) l.kind = 'text';
    if (l.kind === 'pour' && !d) continue; if (l.kind !== 'text') { if (d) put(l); continue; }
    const run = [l]; while (rows[i + run.length] && rows[i + run.length].kind === 'text' && !rows[i + run.length].head) run.push(rows[i + run.length]); const after = rows[i + run.length];
    for (const r of run) if (run.length > 1 && r.gap && r !== run[run.length - 1] && !/zero|non[- ]?alc|mocktail|spirit/i.test(r.t) && !heads.has(E.strip(r.t)) && (HEADER.test(r.t) || r.t === r.t.toUpperCase() || r.big)) { heads.add(E.strip(r.t)); zone = false; if (!head && !drinks.length && HEADER.test(r.t)) head = nameOf(r.t); }
    if (run.some(r => /zero[- ]?proof|non[- ]?alcoholic|mocktail|spirit[- ]free/i.test(r.t) && r.t.split(' ').length < 5)) zone = true;
    i += run.length - 1; const lists = run.map(r => commas(r.t)); // a guest menu: a name, then “gin, lemon, honey”
    if (lists.some(Boolean)) { run.forEach((r, k) => { if (lists[k]) { if (d && !d.pours.length && !d.list) d.list = lists[k]; } else if (!wordy(r.t) && !HEADER.test(r.t) && !(run[k + 1] && !lists[k + 1] && !wordy(run[k + 1].t) && run[k + 2] && lists[k + 2])) open(r.t); }); if (!(after && after.kind === 'pour' && d && d.list)) continue; d.list = null; continue; }
    let at = -1; if (after || run.length) for (let k = run.length - 1; k >= 0; k--) if (!wordy(nameOf(run[k].t)) && !/[a-z][.!]$/.test(run[k].t.split(' ').length > 3 ? run[k].t : '') && !VERB.test(run[k].t) && !(HEADER.test(run[k].t) && run.length > 1) && /[A-Za-z]{2}/.test(run[k].t)) { at = k; break; }
    const bigs = run.map((r, k) => r.big && !HEADER.test(r.t) && !wordy(nameOf(r.t)) ? k : -1).filter(k => k >= 0); if (bigs.length && !run[at]?.big) at = bigs[bigs.length - 1];
    // a short line under the name, before the pours, describes the drink: the name is the one set apart
    if (at > 0 && run[at - 1].gap && !run[at].gap && !run[at].big && (!full || run[at - 1].x <= run[at].x) && !HEADER.test(run[at - 1].t) && !VERB.test(run[at - 1].t) && !wordy(run[at - 1].t)) at--;
    if (!after) { names.push(...run.filter(r => !wordy(r.t) && !HEADER.test(r.t)).map(r => nameOf(r.t))); if (run.length > 1) continue; at = -1; } // nothing follows, so no recipe
    // words in the middle of a drink: no new name unless it is set apart or a new recipe starts
    if (at === 0 && run.length === 1 && full && after && !l.gap && !l.big && after.kind !== 'pour' && !(d.glass || d.method) ) { d.notes.push(l.t); continue; }
    run.forEach((r, k) => { if (k < at || at < 0) { if (d && d.pours.length && k === 0 && !r.gap && !d.garnish.length && !VERB.test(r.t) && r.t.split(' ').length < 5 && !/:$/.test(r.t)) d.garnish.push(...bits(r.t).map(deco)); else if (d && d.pours.length && !r.gap && !r.big && !/menu|cocktail|list|proof|bar\b/i.test(r.t)) d.notes.push(r.t); } });
    if (at >= 0) open(run[at].t);
  }
  const out = [], unsure = [], seen = new Set();
  const spec = drinks.filter(x => x.pours.length).length, batches = [];
  for (const x of drinks) {
    if (!x.pours.length && x.list && spec > 2) continue;
    const oz = x.pours.map(p => +(p.match(/^([\d.]+)(?:-[\d.]+)? oz/) || [])[1] || 0); if (Math.max(0, ...oz) >= 8) { batches.push(x.name); continue; } // a prep batch, not a drink
    if (!x.pours.length && x.list) { x.pours = x.list.map(n => 'add ' + bottle(n)); unsure.push({ drink: x.name, what: 'The list gives no amounts, so you will only be asked what goes in.', keep: true }); }
    if (!x.pours.length || !x.name) continue; let n = x.name, k = 2; while (seen.has(E.strip(n))) n = `${x.name} ${k++}`; seen.add(E.strip(n)); const pours = [], made = x.pours.filter(p => /^\d/.test(p)).map(p => ' ' + E.strip(p) + ' '); for (const p of x.pours) if (!(/^(top|splash) /.test(p) && made.some(m => m.includes(' ' + E.strip(p.replace(/^\w+ /, '')) + ' '))) && !pours.some(q => q.replace(/^[\d.-]+ /, '') === p.replace(/^[\d.-]+ /, ''))) pours.push(p);
    const g = [...new Set(x.garnish.filter(Boolean))]; if (x.notes.length) unsure.push({ drink: n, what: 'Not used: ' + [...new Set(x.notes)].map(s => `“${s.length > 90 ? s.slice(0, 88) + '…' : s}”`).join(', ') + '.', keep: true });
    out.push([`# ${n}${x.zero ? ' (zero proof)' : ''}`, x.glass && 'Glass: ' + x.glass, x.ice && 'Ice: ' + x.ice, x.method && 'Method: ' + x.method, ...pours, g.length && 'Garnish: ' + g.join(', ')].filter(Boolean).join('\n'));
  }
  return { text: out.join('\n\n'), unsure, count: out.length, name: head, batches, skipped: names.filter(n => n.length > 2 && !seen.has(E.strip(n))) };
}

// A spec sheet drawn as a table with headings: each table row is one drink.
const HEAD = [['name', /^(name|cocktails?|drinks?|drink name|cocktail name|recipe)$/i], ['glass', /^glass(ware)?$/i], ['ice', /^ice$/i], ['method', /^(method|technique|build|prep(aration)?|directions?|instructions?)$/i], ['pours', /^(in ?g? ?redients?|ingredients?|specs?|recipe|contents?|measurements?)$/i], ['garnish', /^garnish(es)?$/i]];
function table(segs, H, words, st) {
  const word = t => t.replace(/[^A-Za-z ]/g, '').trim(), byLine = new Map(); for (const w of words) { const s = { t: word(w.s), x: w.x, y: w.y, x2: w.x + w.w }; if (s.t.length < 2) continue; const k = [...byLine.keys()].find(y => Math.abs(y - s.y) < H * .5) ?? s.y; byLine.set(k, [...(byLine.get(k) || []), s]); }
  for (const [k, l] of byLine) byLine.set(k, l.sort((a, b) => a.x - b.x).reduce((o, s) => { const p = o[o.length - 1]; if (p && s.x - p.x2 < H * .9) { p.t += ' ' + s.t; p.x2 = s.x2; } else o.push({ ...s }); return o; }, [])); const ys = [...byLine.keys()].sort((a, b) => a - b);
  const top = ys.find(y => { const w = byLine.get(y).map(s => s.t); return w.some(t => HEAD[4][1].test(t)) && w.some(t => HEAD[0][1].test(t)) && w.filter(t => HEAD.some(h => h[1].test(t))).length >= 3; }); if (top == null && !st.cols) return null;
  const cols = top == null ? st.cols : byLine.get(top).sort((a, b) => a.x - b.x).filter((s, i, a) => !i || !(HEAD[0][1].test(s.t) && HEAD[0][1].test(a[i - 1].t))).map((s, i) => ({ x: s.x, k: i === 0 ? 'name' : (HEAD.slice(1).find(h => h[1].test(s.t)) || ['other'])[0] })), rows = top == null ? [] : segs.filter(s => s.y < top - H * .5).map(s => ({ t: s.t, x: s.x, gap: true })), recs = [], colOf = s => { let c = 0; cols.forEach((q, i) => { if (s.x >= q.x - H * .4) c = i; }); return c; };
  st.cols = cols; const wl = []; for (const w of words.filter(w => top == null || w.y > top + H * .4).sort((a, b) => a.y - b.y)) { const l = wl.find(l => Math.abs(l.y - w.y) < H * .5); l ? l.ws.push(w) : wl.push({ y: w.y, ws: [w] }); }
  const lines = wl.map(({ y, ws }) => { const c = cols.map(() => ''); for (const s of ws.sort((a, b) => a.x - b.x)) { const i = colOf(s); if (/[\w½¼¾]/.test(s.s)) c[i] += (c[i] ? ' ' : '') + s.s.trim(); } return { y, c }; }), most = Math.max(0, ...lines.map(l => l.c.filter(Boolean).length));
  for (const l of lines) { const n = l.c.filter(Boolean).length; if (!recs.length || l.c[0] && n >= Math.max(3, most - 1)) { recs.push(cols.map(() => [])); if (!(l.c[0] && n >= Math.max(3, most - 1))) recs[0].tail = true; } if (recs.length) l.c.forEach((t, i) => t && recs[recs.length - 1][i].push(t)); }
  if (recs.length < 1) return null; for (const r of recs) { if (!r.tail) rows.push({ t: '' }, { t: r[0].join(' '), x: 0, big: true }); cols.forEach((c, i) => { if (!i || !r[i].length || c.k === 'other') return; if (c.k === 'pours') { const ps = []; for (const t of r[i]) { const o = label(t); if (ps.length && !(o.kind === 'pour' && !/^(top|splash|add|rinse|float)$/i.test(t)) || ps.length && /^(top|top with|splash|float|[\d.\/½¼¾ -]+\s*(oz|ml|dash(es)?|leaves)?\.?)$/i.test(ps[ps.length - 1])) ps[ps.length - 1] += ' ' + t; else ps.push(t); } rows.push(...ps.map(t => ({ t, x: 10 }))); } else rows.push({ t: { glass: 'Glass: ', ice: 'Ice: ', method: 'Method: ', garnish: 'Garnish: ' }[c.k] + r[i].join(' '), x: 10 }); }); }
  rows.push({ t: '' }); return rows;
}

// Words with positions (from a PDF page or a photo) -> rows in reading order, one column at a time.
function layout(words, st = {}) { // [{ s, x, y, w, h, bold }] with y growing downwards
  words = words.filter(w => w.s.trim()); if (!words.length) return []; const med = a => a.slice().sort((p, q) => p - q)[a.length >> 1], H = med(words.map(w => w.h)) || 10;
  const lines = []; for (const w of words.slice().sort((a, b) => a.y - b.y || a.x - b.x)) { let l = null; for (let i = lines.length - 1; i >= 0 && i > lines.length - 8; i--) if (Math.abs(lines[i].y - w.y) < Math.max(lines[i].h, w.h) * .45) { l = lines[i]; break; } if (l) l.ws.push(w); else lines.push({ y: w.y, h: w.h, ws: [w] }); }
  const segs = []; for (const l of lines) { l.ws.sort((a, b) => a.x - b.x); let s = null; for (const w of l.ws) { const sp = s ? w.x - s.x2 : 0; if (s && sp < Math.max(w.h, s.h) * 1.6) { s.t += (sp > w.h * .12 && !/\s$/.test(s.t) && !/^\s/.test(w.s) ? ' ' : '') + w.s; s.x2 = Math.max(s.x2, w.x + w.w); s.bold = s.bold && w.bold; s.h = Math.max(s.h, w.h); } else segs.push(s = { t: w.s, x: w.x, x2: w.x + w.w, y: l.y, h: w.h, bold: w.bold }); } }
  const grid = table(segs, H, words, st); if (grid) return grid;
  const cut = (g, deep) => { // find an empty vertical strip with text on both sides at the same heights
    if (deep > 3 || g.length < 6) return [g]; const lo = Math.min(...g.map(s => s.x)), hi = Math.max(...g.map(s => s.x2)), W = hi - lo; let best = null;
    for (const x of new Set(g.map(s => s.x - 1))) { if (x < lo + W * .12) continue; const L = g.filter(s => s.x2 <= x), R = g.filter(s => s.x > x), M = g.length - L.length - R.length; if (L.length < 3 || R.length < 3 || M > Math.max(1, g.length * .06)) continue;
      const both = Math.min(Math.max(...L.map(s => s.y)), Math.max(...R.map(s => s.y))) - Math.max(Math.min(...L.map(s => s.y)), Math.min(...R.map(s => s.y))); if (both < H * 3) continue; const room = Math.min(...R.map(s => s.x)) - Math.max(...L.map(s => s.x2)); if (room < H * .8) continue;
      // “Gin ....... 2 oz” is one row, not two columns
      const amt = a => a.filter(s => new RegExp(`^${NUM}\\s*${UNIT}?\\.?$`, 'i').test(s.t.trim())).length / a.length; if (amt(L) > .6 || amt(R) > .6) continue; const score = room - M * H * 3; if (!best || score > best.score) best = { score, x, L, R }; }
    if (!best) return [g]; const mid = g.filter(s => !best.L.includes(s) && !best.R.includes(s)), top = Math.min(...best.L.map(s => s.y), ...best.R.map(s => s.y)), up = mid.filter(s => s.y <= top + H); return [...(up.length ? [up] : []), ...cut(best.L, deep + 1), ...cut(best.R, deep + 1), ...(mid.length > up.length ? [mid.filter(s => !up.includes(s))] : [])];
  };
  const rows = []; for (const col of cut(segs, 0)) { const edge = Math.max(...col.map(s => s.x2)), wide = edge - Math.min(...col.map(s => s.x)); const byY = []; for (const s of col.sort((a, b) => a.y - b.y || a.x - b.x)) { const p = byY[byY.length - 1]; if (p && Math.abs(p.y - s.y) < 1) { p.t += '  ' + s.t; p.bold = p.bold && s.bold; } else byY.push({ ...s }); }
    for (let i = 1; i < byY.length; i++) { const p = byY[i - 1], s = byY[i], next = s.t.trim().split(' ')[0].length * s.h * .5; if (p.t.length > 34 && p.x2 + next > edge - wide * .02 && s.y - (p.y2 || p.y) < H * 1.6 && Math.abs(s.x - p.x) < H * 1.5 && !(s.bold && !p.bold) && Math.abs(s.h - p.h) < H * .2) { p.t = p.t.trim() + ' ' + s.t.trim(); p.y2 = s.y; p.x2 = s.x2; byY.splice(i--, 1); } } // a sentence that ran onto the next line
    const steps = byY.slice(1).map((s, i) => s.y - (byY[i].y2 || byY[i].y)).filter(v => v > 0), step = steps.length ? med(steps) : H * 1.3, tall = med(byY.map(s => s.h)), nb = byY.filter(s => s.bold).length; byY.forEach((s, i) => rows.push({ t: s.t.replace(/\s+/g, ' ').trim(), x: s.x, gap: !i || s.y - (byY[i - 1].y2 || byY[i - 1].y) > step * 1.45, big: s.h > tall * 1.12 || (s.bold && nb < byY.length * .5) })); rows.push({ t: '' }); }
  return rows;
}
const api = { read, layout, label, pourOf }; if (typeof module !== 'undefined') module.exports = api; else root.SHEET = api;
})(typeof window !== 'undefined' ? window : globalThis);
