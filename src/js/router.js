// Hash router (#/home, #/places …) with a petal-swipe page transition.
import { gsap } from 'gsap';
import { reducedMotion } from './ui.js';
import { rng } from './amaltas.js';

const parse = (routes) => {
  const m = location.hash.match(/^#\/([\w-]+)\/?$/);
  return m && routes.includes(m[1]) ? m[1] : null;
};

function buildSwipe() {
  const host = document.getElementById('petal-swipe');
  const r = rng(404);
  let petals = '';
  for (let i = 0; i < 22; i++) {
    const s = 22 + r() * 30;
    petals += `<svg style="left:${(r() * 92).toFixed(1)}%;top:${(r() * 94).toFixed(1)}%;width:${s.toFixed(0)}px;height:${s.toFixed(0)}px;transform:rotate(${(r() * 360).toFixed(0)}deg)" viewBox="-21 -21 42 42"><use href="#${r() < 0.3 ? 'am-fl-back' : 'am-fl'}" x="-20" y="-20" width="40" height="40"/></svg>`;
  }
  host.innerHTML = `<div class="swipe-band">${petals}</div>`;
  return host.firstElementChild;
}

export function createRouter({ routes, fallback = 'home', onLeave, onEnter, onShown }) {
  const pages = Object.fromEntries(routes.map((r) => [r, document.querySelector(`[data-page="${r}"]`)]));
  const band = buildSwipe();
  let current = null;
  let busy = false;
  let queued = null;

  const showOnly = (route) => {
    routes.forEach((r) => {
      pages[r].hidden = r !== route;
    });
  };

  async function go(route, { instant = false } = {}) {
    if (route === current) return;
    if (busy) {
      queued = route;
      return;
    }
    busy = true;
    const from = current ? pages[current] : null;
    const to = pages[route];
    onLeave?.(current, route);

    const swap = () => {
      showOnly(route);
      window.scrollTo(0, 0);
      onEnter?.(route);
    };

    if (instant || !from) {
      swap();
    } else if (reducedMotion()) {
      await gsap.to(from, { opacity: 0, duration: 0.15 });
      gsap.set(from, { clearProps: 'opacity' });
      swap();
      await gsap.fromTo(to, { opacity: 0 }, { opacity: 1, duration: 0.2, clearProps: 'opacity' });
    } else {
      // a band of drifting amaltas sweeps across while the page turns
      const tl = gsap.timeline();
      tl.set(band.parentElement, { autoAlpha: 1 })
        .fromTo(band, { xPercent: -105 }, { xPercent: 105, duration: 0.62, ease: 'power2.inOut' }, 0)
        .to(from, { opacity: 0, x: -24, rotateY: 6, transformPerspective: 1400, transformOrigin: '0% 50%', duration: 0.24, ease: 'power2.in' }, 0)
        .add(() => {
          gsap.set(from, { clearProps: 'all' });
          swap();
        }, 0.26)
        .fromTo(to, { opacity: 0, x: 26, rotateY: -6, transformPerspective: 1400, transformOrigin: '100% 50%' }, { opacity: 1, x: 0, rotateY: 0, duration: 0.36, ease: 'power3.out', clearProps: 'all' }, 0.28)
        .set(band.parentElement, { autoAlpha: 0 });
      await tl.then();
    }

    current = route;
    busy = false;
    onShown?.(route);
    if (queued && queued !== current) {
      const q = queued;
      queued = null;
      go(q);
    } else queued = null;
  }

  const sync = () => {
    const r = parse(routes);
    if (!r) {
      // unknown or empty hash → Home (replace, so Back doesn't loop)
      location.replace(`#/${fallback}`);
      return;
    }
    go(r);
  };

  return {
    /** startAt: a route every page load begins on (e.g. 'home'), whatever the address says. */
    start({ instant = true, startAt = null } = {}) {
      const asked = parse(routes);
      const r = startAt || asked || fallback;
      if (asked !== r) history.replaceState(null, '', `${location.pathname}${location.search}#/${r}`);
      window.addEventListener('hashchange', sync);
      go(r, { instant });
      return r;
    },
    get current() {
      return current;
    },
  };
}
