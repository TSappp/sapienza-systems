import {projects} from './projects.js';
// Put the App Store address here once the app is there. The badge, the prices and the labels all follow it.
const STORE = '';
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

// The app's real screens. Tap the phone to go on, or pick one from the list.
const steps = [...$('steps').children], shot = $('screen').firstElementChild;
const show = b => { for (const s of steps) s.setAttribute('aria-pressed', s === b); shot.src = `img/app/${b.dataset.s}.webp`; shot.alt = b.textContent; };
for (const b of steps) b.onclick = () => show(b);
$('screen').onclick = () => show(steps[(steps.findIndex(s => s.getAttribute('aria-pressed') === 'true') + 1) % steps.length]);
$('screen').addEventListener('pointerenter', () => { for (const b of steps) new Image().src = `img/app/${b.dataset.s}.webp`; }, {once: true});
if (STORE) {
  for (const e of document.querySelectorAll('[data-live]')) e.textContent = e.dataset.live;
  const p = $('store').querySelector('.wait'); p.textContent = 'Free to download, with five free picks. $4.99 once opens everything.';
  const a = document.createElement('a'); a.href = STORE; a.className = 'badge'; a.textContent = 'Get it on the App Store'; $('store').querySelector('.go').prepend(a);
}
// The game clip plays without sound while it is on screen, and stops when asked.
const clip = $('clip'), toggle = $('clip-play'); let stopped = calm;
const label = () => { toggle.textContent = clip.paused ? 'Play the clip' : 'Pause the clip'; toggle.setAttribute('aria-pressed', !clip.paused); };
clip.onplay = clip.onpause = label;
toggle.onclick = () => { stopped = !clip.paused; clip.paused ? clip.play() : clip.pause(); };
new IntersectionObserver(([e]) => { if (!e.isIntersecting) clip.pause(); else if (!stopped) clip.play().catch(() => {}); }, {threshold: .35}).observe(clip);

// The first screen takes an order. Every drink is a real page from the app, and its color fills the screen.
const drinks = [['Paloma', 'paloma', '#ffa48d'], ['Mojito', 'mojito', '#a2e2be'], ['Cosmopolitan', 'cosmopolitan', '#fd8798'], ['Whiskey Sour', 'whiskey-sour', '#fcc84f'], ['Espresso Martini', 'espresso-martini', '#f1b883'], ['Aperol Spritz', 'aperol-spritz', '#fdb05e']];
const order = $('order'), fight = order.querySelector('.fight'), match = order.querySelector('.match'), pour = $('pour'); let glass = 0;
const load = (v) => { if (!v.poster) v.poster = v.dataset.still; if (!calm && !v.getAttribute('src')) v.src = v.dataset.src; };
const run = (v, on) => on && !calm ? v.play().catch(() => {}) : v.pause();
const play = () => { run(fight, order.dataset.scene === 'game'); run(match, order.dataset.scene === 'team'); };
const serve = async n => {
  glass = n; const [name, file, color] = drinks[n], next = new Image(); next.src = `img/drink/${file}.webp`; await next.decode().catch(() => {});
  if (glass !== n || order.dataset.scene !== 'drink') return;
  pour.src = next.src; order.style.setProperty('--bg', color); $('drink-name').textContent = name;
  pour.classList.remove('pour'); void pour.offsetWidth; pour.classList.add('pour');
};
const choose = s => {
  order.dataset.scene = s; order.style.removeProperty('--bg');
  for (const b of $('menu').children) b.setAttribute('aria-pressed', b.dataset.s === s);
  for (const e of order.querySelectorAll('[data-for]')) e.hidden = e.dataset.for !== s;
  if (s === 'team') { load(match); if (match.readyState) match.currentTime = 0; }
  if (s === 'game' && !fight.src) fight.src = fight.dataset.src;
  if (s === 'drink') serve(glass); if (s === 'yours') $('wish').focus({preventScroll: true});
  play();
};
for (const b of $('menu').children) b.onclick = () => choose(b.dataset.s);
$('another').onclick = () => serve((glass + 1) % drinks.length);
new IntersectionObserver(([e]) => e.isIntersecting ? play() : (fight.pause(), match.pause())).observe(order);
{ // the same tournament, behind the words about the table
  const v = document.querySelector('.table .match');
  new IntersectionObserver(([e]) => { if (e.isIntersecting) load(v); run(v, e.isIntersecting); }, { rootMargin: '200px 0px' }).observe(v);
}
// What a visitor types shows on the blank phone, then gets built in the city and carried to the message form.
const wish = $('wish'), echo = () => { $('wish-screen').textContent = wish.value || wish.placeholder; }; wish.oninput = echo; echo();
$('yours').onsubmit = async e => {
  e.preventDefault(); const text = wish.value.trim() || wish.placeholder; $('idea').value = text; if (!$('msg').value) $('msg').value = `I’d like: ${text}\n\n`;
  $('city').scrollIntoView({behavior: calm ? 'auto' : 'smooth'});
  try { await import('./city.js'); $('idea-form').requestSubmit(); } catch { location.hash = 'hire'; }
};
