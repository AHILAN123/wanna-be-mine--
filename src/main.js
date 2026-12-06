import './styles/main.css';
import content from './content.json';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { injectDefs, garlandSVG, cornerSprigSVG, flowerSVG } from './js/amaltas.js';
import { bindText, photoSlot, washi, deckle, wash, doodle, el, reducedMotion } from './js/ui.js';
import { startPetals } from './js/petals.js';
import { initCounters } from './js/counters.js';
import { initJar } from './js/jar.js';
import { initLetters } from './js/letters.js';

gsap.registerPlugin(ScrollTrigger);

/* ───────── text from content.json ───────── */
document.title = content.names?.her && content.names?.me
  ? `${content.names.her} & ${content.names.me} ♡`
  : content.meta?.title || document.title;
const metaDesc = document.createElement('meta');
metaDesc.name = 'description';
metaDesc.content = content.meta?.description || '';
document.head.append(metaDesc);
bindText(document, content);
injectDefs();

/* ───────── 1 · hero ───────── */
const garland = document.getElementById('garland');
const garlandLayer = garland.querySelector('.garland-layer');
let garlandW = 0;
function drawGarland() {
  const w = Math.round(window.innerWidth);
  if (Math.abs(w - garlandW) < 40) return; // ignore mobile URL-bar resizes
  garlandW = w;
  const h = w < 640 ? Math.round(Math.min(360, Math.max(290, w * 0.85))) : Math.round(Math.min(520, 380 + w * 0.06));
  document.documentElement.style.setProperty('--garland-h', `${h}px`);
  garlandLayer.innerHTML = garlandSVG(w, { seed: 14, height: h });
}
drawGarland();
window.addEventListener('resize', () => requestAnimationFrame(drawGarland), { passive: true });

// "&" sits on a little amaltas flower
document.querySelector('.amp').insertAdjacentHTML('afterbegin', flowerSVG({ cls: 'amp-flower', size: 80 }));
document.querySelector('.amp').setAttribute('aria-label', 'and');

const pol = document.getElementById('hero-polaroid');
pol.querySelector('.polaroid-photo').append(photoSlot(content.hero.photo, content.hero.photoAlt));
pol.append(washi('gold'), washi('leaf'));

const annotHero = document.querySelector('.annot-hero');
annotHero.prepend(doodle('arrowCurl'));
document.querySelector('.hero-underline').append(doodle('underline'));
document.querySelector('.scroll-hint').append(doodle('arrowDown'));

// little floating doodles around the title
[
  ['heart', 'top:56%;left:8%;transform:rotate(-14deg)'],
  ['sparkle', 'top:48%;right:9%;'],
  ['star', 'bottom:12%;left:14%;transform:rotate(12deg)'],
].forEach(([n, css]) => {
  const d = doodle(n, 'doodle-float');
  d.style.cssText = css;
  document.getElementById('hero').append(d);
});

/* ───────── shared chapter decoration ───────── */
document.querySelectorAll('.chapter-title').forEach((t) => {
  const u = doodle('underline', 'underline');
  t.append(u);
});

const decorate = (id, opts) => {
  const s = document.getElementById(id);
  if (!s) return;
  if (opts.wash) s.prepend(wash(opts.wash));
  (opts.sprigs || []).forEach(([css, o]) => {
    s.insertAdjacentHTML('afterbegin', cornerSprigSVG(o));
    s.firstElementChild.style.cssText = css;
  });
};
decorate('together', {
  wash: { color: '#FFF7D9', opacity: 0.8, seed: 4, cls: 'wash-together' },
  sprigs: [['top:1rem;left:-2.4rem;transform:rotate(-8deg)', { seed: 31, flowers: true }]],
});
decorate('places', {
  wash: { color: '#FFF4CC', opacity: 0.55, seed: 9, cls: 'wash-places' },
  sprigs: [['top:0.5rem;right:-2.6rem;transform:scaleX(-1) rotate(-6deg)', { seed: 47, flowers: true }]],
});
decorate('reasons', {
  wash: { color: '#FFF8DE', opacity: 0.75, seed: 13, cls: 'wash-reasons' },
  sprigs: [['bottom:2rem;left:-3rem;transform:rotate(180deg) scaleX(-1)', { seed: 59, flowers: false }]],
});
decorate('letters', {
  wash: { color: '#FFF5D2', opacity: 0.7, seed: 21, cls: 'wash-letters' },
  sprigs: [['top:0.5rem;right:-2.4rem;transform:scaleX(-1) rotate(-10deg)', { seed: 71, flowers: true }]],
});

document.querySelector('.annot-counter').prepend(doodle('heart'));
document.querySelector('.annot-jar').append(doodle('arrowCurl'));
document.querySelector('.made-with').prepend(doodle('heart'));

/* ───────── 2 · counters ───────── */
initCounters(content);

/* ───────── 3 · places: cards now, Leaflet only when near the viewport ───────── */
const mapPaper = document.getElementById('map-paper');
deckle(mapPaper, { amp: 3.5, steps: 70, seed: 8, torn: 'bottom' });
mapPaper.insertAdjacentHTML(
  'beforeend',
  `<div class="compass" aria-hidden="true"><svg viewBox="0 0 100 100" class="doodle">
    <circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="36" stroke-dasharray="2 5"/>
    <path d="M50 10 L57 50 L50 90 L43 50 Z" fill="rgba(227,165,11,.45)"/><path d="M10 50 L50 44 L90 50 L50 56 Z"/>
    <text x="50" y="7" text-anchor="middle" font-family="Caveat" font-size="14" stroke="none" fill="#5E3B1C">N</text>
  </svg></div>`
);
document.querySelector('.annot-map').append(doodle('arrowDown'));

let mapApi = null;
let mapLoading = null;
const loadMap = () => {
  if (mapLoading) return mapLoading;
  mapLoading = import('./js/map.js').then(({ createMap }) => {
    mapApi = createMap(content);
    mapPaper.classList.add('is-ready');
    return mapApi;
  });
  return mapLoading;
};
new IntersectionObserver(
  (entries, io) => {
    if (entries.some((e) => e.isIntersecting)) {
      loadMap();
      io.disconnect();
    }
  },
  { rootMargin: '600px 0px' }
).observe(mapPaper);

const cardsWrap = document.getElementById('place-cards');
const fmtDay = (d) => {
  const dt = new Date(String(d).length <= 10 ? `${d}T12:00:00+05:30` : d);
  return isNaN(dt) ? d : new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' }).format(dt);
};
(content.places.items || []).forEach((p, i) => {
  const c = el('button', 'place-card');
  c.type = 'button';
  c.setAttribute('role', 'listitem');
  c.setAttribute('aria-label', `${p.title}: show on map`);
  c.append(washi(['cream', 'honey', 'leaf'][i % 3]));
  c.append(photoSlot(p.photo, p.title));
  c.append(el('h3', '', p.title));
  if (p.date) c.append(el('p', 'pc-date', fmtDay(p.date)));
  const go = el('p', 'pc-go', 'find it on the map');
  go.prepend(doodle('heart'));
  go.firstChild.style.cssText = 'width:16px;height:14px';
  c.append(go);
  c.addEventListener('click', async () => {
    const api = await loadMap();
    mapPaper.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => api.flyTo(p.id ?? String(i)), 350);
  });
  cardsWrap.append(c);
});

/* ───────── 4 · jar ───────── */
initJar(content);

/* ───────── 5 · letters ───────── */
initLetters(content);

/* ───────── 6 · last page ───────── */
document.getElementById('drift-flower').innerHTML = flowerSVG({ size: 46 });
const noteWrap = document.getElementById('note-card-wrap');
deckle(document.getElementById('note-card'), { amp: 4, steps: 50, seed: 101 });
noteWrap.append(
  washi('gold', 'top:-12px;left:-18px;transform:rotate(-30deg)'),
  washi('leaf', 'bottom:-10px;right:-16px;transform:rotate(-28deg)')
);
noteWrap.style.position = 'relative';

/* ───────── petals ───────── */
startPetals(document.getElementById('petals'));

/* ───────── motion: reveals, underline drawing, garland parallax ───────── */
// ?shot skips entrance animations (used for design screenshots)
const SHOT = new URLSearchParams(location.search).has('shot');
const mm = gsap.matchMedia();
mm.add('(prefers-reduced-motion: no-preference)', () => {
  if (SHOT) return;
  // hero entrance
  gsap.from('.hero-title .name, .hero-title .amp', { y: 30, opacity: 0, duration: 1.2, stagger: 0.18, ease: 'power3.out', delay: 0.2 });
  gsap.from('.hero .kicker', { opacity: 0, y: 10, duration: 1, delay: 0.1 });
  gsap.from('.polaroid', { y: 60, rotate: 14, opacity: 0, duration: 1.3, ease: 'back.out(1.3)', delay: 0.5 });
  gsap.from('.garland-front', { y: -60, duration: 1.8, ease: 'power3.out' });
  gsap.from('.garland-back', { y: -30, opacity: 0, duration: 2, ease: 'power2.out' });

  // hand-drawn lines draw themselves
  const drawIn = (paths, trigger, delay = 0) => {
    paths.forEach((p) => {
      const len = p.getTotalLength?.() || 300;
      gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, {
        strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut', delay,
        scrollTrigger: trigger ? { trigger, start: 'top 80%' } : undefined,
      });
    });
  };
  drawIn([...document.querySelectorAll('.hero-underline path')], null, 1.1);
  document.querySelectorAll('.chapter-title').forEach((t) => drawIn([...t.querySelectorAll('.underline path')], t, 0.2));

  // chapters drift in like pages being laid down
  gsap.utils.toArray('.chapter-head, .counter-board, .countdown, .map-shell, .jar-stage, .envelope, .place-card, .note-card-wrap').forEach((n, i) => {
    gsap.from(n, {
      y: 50, opacity: 0, rotate: i % 2 ? 1.5 : -1.5, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: n, start: 'top 88%' },
    });
  });

  // slight parallax on the garland depths
  gsap.to('.garland-back', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.garland-front', { yPercent: -4, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.sprig', { y: -40, ease: 'none', scrollTrigger: { trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: 1 } });
});

// keep ScrollTrigger accurate once fonts have loaded
document.fonts?.ready.then(() => ScrollTrigger.refresh());
