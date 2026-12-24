import {projects} from './projects.js';
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// The spending race: ten calls at once, with and without setting money aside.
const PRICE = .3, MOST = .4, LIMIT = 2, wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
let round = 0;
async function race(safe) {
  const mine = ++round; let spent = 0, held = 0, sent = 0;
  $('bars').replaceChildren(); $('naive').setAttribute('aria-pressed', !safe); $('safe').setAttribute('aria-pressed', safe);
  await Promise.all(Array.from({length: 10}, async (_, i) => {
    if (safe ? spent + held + MOST > LIMIT + 1e-9 : spent >= LIMIT) return;
    held += safe ? MOST : 0; sent++;
    const b = document.createElement('b'); b.className = safe ? 'held' : 'sent'; b.style.setProperty('--w', safe ? MOST : PRICE); $('bars').append(b);
    await wait(700 + i * 90); if (mine !== round) return;
    held -= safe ? MOST : 0; spent += PRICE; b.className = 'paid'; b.style.setProperty('--w', PRICE);
  }));
  if (mine !== round) return;
  $('spent').textContent = safe ? `${sent} calls sent, ${10 - sent} refused. $${spent.toFixed(2)} spent, under the limit.` : `All ${sent} calls sent. $${spent.toFixed(2)} spent on a $2 limit.`;
}
$('naive').onclick = () => race(false); $('safe').onclick = () => race(true);

for (const p of projects.filter(p => !['valtara', 'table', 'empires', 'council', 'houselist', 'bar', 'film'].includes(p.id))) {
  const li = document.createElement('li'); li.style.setProperty('--c', p.color);
  const add = (tag, text) => { const e = document.createElement(tag); e.textContent = text; li.append(e); return e; };
  add('b', p.name); add('em', p.status); add('span', p.text);
  for (const [label, href] of p.links) add('a', label).href = href;
  $('rest').append(li);
}
$('form').addEventListener('submit', e => { e.preventDefault(); const kind = document.querySelector('[name=kind]:checked').value;
  location.href = `mailto:TSapienza03@gmail.com?subject=${encodeURIComponent('About ' + kind)}&body=${encodeURIComponent($('msg').value)}`; $('sent').textContent = 'Your email app should open with this filled in. If it doesn’t, use the email button.'; });
$('print').onclick = () => window.print();
addEventListener('keydown', e => { if (e.key === 'Escape' && location.hash === '#resume') location.hash = 'top'; });
$('idea-form').addEventListener('submit', e => e.preventDefault());
// The city is heavy, so it loads only when someone gets near it.
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); import('./city.js'); } }, {rootMargin: '900px'}).observe($('city'));

// One replay viewer serves both views, so it moves to whichever one is open.
const seat = () => { const deep = !!$('deep').querySelector(':target'), to = $(deep ? 'fight-deep' : 'fight-front'), fig = document.querySelector('.watch'); if (fig.parentNode !== to) { to.append(fig); dispatchEvent(new Event('resize')); } };
addEventListener('hashchange', seat); seat();
