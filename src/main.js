import './styles/main.css';
import content from './content.json';
import { gsap } from 'gsap';
import { injectDefs, garlandSVG, cornerSprigSVG, flowerSVG } from './js/amaltas.js';
import { bindText, photoSlot, washi, deckle, wash, doodle, el, reducedMotion } from './js/ui.js';
import { startPetals } from './js/petals.js';
import { initCounters } from './js/counters.js';
import { initJar } from './js/jar.js';
import { initLetters } from './js/letters.js';
import { buildNav } from './js/nav.js';
import { createRouter } from './js/router.js';
import { initBirthday } from './js/bday.js';
import { needsIntro, runIntro, skipIntro } from './js/intro.js';
import { initSong } from './js/music.js';

const SHOT = new URLSearchParams(location.search).has('shot'); // ?shot: no entrance animations (design screenshots)

/* ───────── 0 · the gift box is already on screen (plain HTML) — wire it up first ───────── */
let markBooted;
const booted = new Promise((r) => (markBooted = r));
let song = null;
let giftOpenedEarly = false;
const introDone = needsIntro()
  ? runIntro(content, booted, { onOpen: () => (song ? song.startFromGift() : (giftOpenedEarly = true)) })
  : (skipIntro(), Promise.resolve());
// build the rest in small steps, letting the browser breathe (and answer taps) in between
const breathe = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r, 0)));

let nav, bday, router, first, enterPage;
let siteReady = false;

async function boot() {
  /* ───────── text from content.json ───────── */
  const B = content.birthday || {};
  document.title = `${B.nickname || content.names?.her || ''}${B.logoSuffix || "'s Birthday ♡"}`;
  const metaDesc = document.createElement('meta');
  metaDesc.name = 'description';
  metaDesc.content = content.meta?.description || '';
  document.head.append(metaDesc);
  bindText(document, content);
  injectDefs();

  await breathe();
  /* ───────── shell: header, tabs, shared garland ───────── */
  nav = buildNav(content);

  const garlandLayer = document.querySelector('#garland .garland-layer');
  let garlandW = 0;
  function drawGarland() {
    const w = Math.round(window.innerWidth);
    if (Math.abs(w - garlandW) < 40) return; // ignore mobile URL-bar resizes
    garlandW = w;
    const h = w < 768 ? Math.round(Math.min(230, Math.max(190, w * 0.52))) : Math.round(Math.min(330, 250 + w * 0.04));
    document.documentElement.style.setProperty('--garland-h', `${h}px`);
    garlandLayer.innerHTML = garlandSVG(w, { seed: 14, height: h });
  }
  drawGarland();
  await breathe();
  window.addEventListener('resize', () => requestAnimationFrame(drawGarland), { passive: true });

  /* ───────── shared chapter decoration ───────── */
  document.querySelectorAll('.chapter-title').forEach((t) => t.append(doodle('underline', 'underline')));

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
  document.querySelector('.annot-counter').prepend(doodle('heart'));

  await breathe();
  /* ───────── Home: birthday hero + counters ───────── */
  bday = initBirthday(content);
  if (!SHOT) {
    song = initSong(content);
    if (song) {
      if (giftOpenedEarly) song.startFromGift();
      // load the YouTube player while she is still looking at the gift box
      setTimeout(() => song.preload(), 300);
    }
  }
  initCounters(content);

  /* ───────── Our Places: cards now, Leaflet only when the page opens ───────── */
  const mapPaper = document.getElementById('map-paper');
  let mapLoading = null;
  const loadMap = () => {
    if (mapLoading) return mapLoading;
    mapLoading = import('./js/map.js').then(({ createMap }) => {
      const api = createMap(content);
      mapPaper.classList.add('is-ready');
      return api;
    });
    return mapLoading;
  };

  // cards, torn edge & compass are built the first time the page opens
  function setupPlaces() {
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

    const cardsWrap = document.getElementById('place-cards');
    const fmtDay = (d) => {
      const dt = new Date(String(d).length <= 10 ? `${d}T12:00:00+05:30` : d);
      return isNaN(dt) ? d : new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' }).format(dt);
    };
    // cards always in date order (same order as the dotted route on the map)
    const byDate = (content.places.items || []).map((p, i) => ({ p, i })).sort((a, b) => String(a.p.date).localeCompare(String(b.p.date)));
    byDate.forEach(({ p, i }) => {
      const c = el('button', 'place-card');
      c.type = 'button';
      c.setAttribute('role', 'listitem');
      c.setAttribute('aria-label', `${p.title}: show on map`);
      c.append(washi(['cream', 'honey', 'leaf'][i % 3]));
      c.append(photoSlot(p.photo, p.title));
      c.append(el('h3', '', p.title));
      if (p.date) c.append(el('p', 'pc-date', fmtDay(p.date)));
      const pinned = Number.isFinite(+p.lat) && Number.isFinite(+p.lng) && p.lat !== '' && p.lng !== '';
      const go = el('p', 'pc-go', pinned ? 'find it on the map' : 'pin coming soon');
      go.prepend(doodle('heart'));
      go.firstChild.style.cssText = 'width:16px;height:14px';
      c.append(go);
      if (pinned) {
        c.addEventListener('click', async () => {
          const api = await loadMap();
          mapPaper.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' });
          setTimeout(() => api.flyTo(p.id ?? String(i)), 350);
        });
      } else {
        c.setAttribute('aria-label', `${p.title}`);
        c.classList.add('is-unpinned');
      }
      cardsWrap.append(c);
    });
  }

  /* ───────── Reasons, Letters, Your Gift: built on first visit ───────── */
  function setupGift() {
    document.getElementById('drift-flower').innerHTML = flowerSVG({ size: 46 });
    const noteWrap = document.getElementById('note-card-wrap');
    deckle(document.getElementById('note-card'), { amp: 4, steps: 50, seed: 101 });
    noteWrap.append(
      washi('gold', 'top:-12px;left:-18px;transform:rotate(-30deg)'),
      washi('leaf', 'bottom:-10px;right:-16px;transform:rotate(-28deg)')
    );
    noteWrap.insertAdjacentHTML(
      'beforeend',
      `<svg class="gift-bow" viewBox="0 0 120 70" aria-hidden="true">
        <path d="M60 30 C 34 2 8 12 22 30 C 30 40 50 36 60 30 Z M60 30 C 86 2 112 12 98 30 C 90 40 70 36 60 30 Z" fill="#F2B93A" stroke="#8C5A0B" stroke-width="1.6"/>
        <path d="M56 34 C 48 48 40 58 30 66 M64 34 C 72 48 80 58 90 66" stroke="#E3A50B" stroke-width="7" stroke-linecap="round" fill="none"/>
        <ellipse cx="60" cy="31" rx="9" ry="8" fill="#FFD650" stroke="#8C5A0B" stroke-width="1.6"/>
      </svg>`
    );
  }
  const once = (fn) => { let done = false; return () => { if (!done) { done = true; fn(); } }; };
  // each page's watercolour wash + contents are made the first time it opens
  const setup = {
    places: once(() => {
      decorate('places', { wash: { color: '#FFF4CC', opacity: 0.55, seed: 9, cls: 'wash-places' } });
      setupPlaces();
    }),
    gallery: once(() => decorate('gallery', { wash: { color: '#FFF6D4', opacity: 0.6, seed: 17, cls: 'wash-gallery' } })),
    reasons: once(() => {
      decorate('reasons', {
        wash: { color: '#FFF8DE', opacity: 0.75, seed: 13, cls: 'wash-reasons' },
        sprigs: [['bottom:2rem;left:-3rem;transform:rotate(180deg) scaleX(-1)', { seed: 59, flowers: false }]],
      });
      document.querySelector('.annot-jar').append(doodle('arrowCurl'));
      initJar(content);
    }),
    letters: once(() => {
      decorate('letters', { wash: { color: '#FFF5D2', opacity: 0.7, seed: 21, cls: 'wash-letters' } });
      initLetters(content);
    }),
    gift: once(() => {
      decorate('gift', { wash: { color: '#FFF7DA', opacity: 0.7, seed: 29, cls: 'wash-gift' } });
      document.querySelector('.made-with').prepend(doodle('heart'));
      setupGift();
    }),
  };

  /* ───────── petals (shared across pages) ───────── */
  startPetals(document.getElementById('petals'));

  /* ───────── page enter animation ───────── */
  const drawUnderline = (page) => {
    page.querySelectorAll('.chapter-title .underline path').forEach((p) => {
      const len = p.getTotalLength?.() || 300;
      gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', delay: 0.25 });
    });
  };
  enterPage = (route) => {
    const page = document.querySelector(`[data-page="${route}"]`);
    if (reducedMotion() || SHOT || !page) return;
    if (route !== 'home') {
      gsap.from(page.querySelectorAll('.chapter-head > *'), { opacity: 0, y: 18, duration: 0.6, stagger: 0.07, ease: 'power3.out', delay: 0.12 });
    }
    drawUnderline(page);
  };

  await breathe();
  /* ───────── router ───────── */
  const DEFAULT_ROUTES = ['home', 'places', 'gallery', 'reasons', 'letters', 'gift'];
  const routes = (content.nav?.length ? content.nav.map((n) => n.route) : DEFAULT_ROUTES).filter((r) => document.querySelector(`[data-page="${r}"]`));
  router = createRouter({
    routes,
    fallback: 'home',
    onLeave: (_from, to) => { nav.setActive(to); song?.setRoute(to); }, // ring moves the moment a tab is tapped
    onEnter: (route) => {
      setup[route]?.();
      nav.setActive(route);
      if (siteReady) enterPage(route);
      if (route === 'places') loadMap();
      if (route === 'gallery') import('./js/gallery.js').then(({ buildGallery }) => buildGallery(content));
    },
    onShown: (route) => {
      if (route === 'places') loadMap().then((api) => requestAnimationFrame(() => api.invalidate()));
      if (route === 'home' && siteReady) bday.play();
    },
  });

  // every load / reload starts on Home (tabs, Back and Forward still work after that).
  // ?shot keeps the requested page so design screenshots can target any page.
  first = router.start({ instant: true, startAt: SHOT ? null : 'home' });
  nav.setActive(first);
  markBooted();
}
boot();

const reveal = () => {
  siteReady = true;
  document.body.classList.add('site-ready');
  if (SHOT) bday.showAll();
  else if (first === 'home') bday.play();
  else enterPage(first);
};

Promise.all([introDone, booted]).then(() => {
  reveal();
  // once Home is up, quietly fetch the code for Places & Gallery so those tabs open instantly
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
  setTimeout(() => idle(() => {
    import('./js/map.js');
    import('./js/gallery.js');
  }), 2500);
});

/* ───────── garland parallax (tiny scroll handler instead of a scroll plugin) ───────── */
if (!SHOT && !reducedMotion()) {
  const back = () => document.querySelector('.garland-back');
  const front = () => document.querySelector('.garland-front');
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = Math.min(window.scrollY, 600);
    const b = back(), f = front();
    if (b) b.style.transform = `translate3d(0, ${(-y * 0.1).toFixed(1)}px, 0)`;
    if (f) f.style.transform = `translate3d(0, ${(-y * 0.04).toFixed(1)}px, 0)`;
  };
  window.addEventListener('scroll', () => {
    if (!ticking && window.scrollY < 700) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
}
