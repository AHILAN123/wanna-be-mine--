// Gift box on every visit: tap → BOOM (sound, flash, confetti, fireworks) + birthday banner, then the site appears.
// The gift box markup + its CSS live in index.html, so it is on screen before any script loads.
import { gsap } from 'gsap';
import { reducedMotion } from './ui.js';
import { playBoom, boomVisuals, showBanner } from './celebrate.js';
import { garlandSVG } from './amaltas.js';

/** ?shot skips the box (design screenshots). */
export function needsIntro() {
  return !new URLSearchParams(location.search).has('shot');
}

/** Removes the gift box straight away (used with ?shot). */
export function skipIntro() {
  document.getElementById('intro')?.remove();
  document.body.classList.remove('intro-active');
}

/**
 * Wires up the gift box that is already on screen. Resolves once it has been opened
 * and faded away; `ready` must resolve before the box disappears (the site is built meanwhile).
 */
export function runIntro(content, ready = Promise.resolve(), { onOpen } = {}) {
  const host = document.getElementById('intro');
  const btn = host.querySelector('.gift-btn');
  document.body.classList.add('intro-active');

  // the garland is decoration: add it a moment later so it never delays the box
  requestAnimationFrame(() => setTimeout(() => {
    const gw = Math.round(window.innerWidth);
    const g = host.querySelector('.intro-garland');
    if (g && !g.firstChild) {
      g.innerHTML = garlandSVG(gw, { seed: 31, height: gw < 768 ? 200 : 290 });
      if (!reducedMotion()) gsap.from(g, { opacity: 0, y: -20, duration: 0.6, ease: 'power2.out' });
    }
  }, 0));

  return new Promise((resolve) => {
    const finish = async () => {
      await ready;
      host.remove();
      document.body.classList.remove('intro-active');
      resolve();
    };
    btn.addEventListener('click', () => {
      btn.disabled = true;
      onOpen?.(); // e.g. start the song — must happen inside this tap for phones to allow sound
      // must start inside the tap so phones allow sound; timed to land with the lid popping
      playBoom(reducedMotion() ? 0 : 0.14);
      if (reducedMotion()) {
        showBanner(content);
        finish();
        return;
      }
      const r = btn.getBoundingClientRect();
      gsap.timeline({ onComplete: finish })
        .to(btn, { rotate: 4, duration: 0.05, yoyo: true, repeat: 1, ease: 'sine.inOut' })
        .to(host.querySelector('.gift-lid'), { y: -190, x: 30, rotate: -24, opacity: 0, duration: 0.5, ease: 'power2.out', transformOrigin: '50% 50%' })
        .add(() => {
          boomVisuals(r.left + r.width / 2, r.top + r.height * 0.45);
          showBanner(content);
        }, '<0.02')
        .to(host.querySelector('.intro-glow'), { scale: 3.2, opacity: 1, duration: 0.45, ease: 'power2.out' }, '<')
        .to(host.querySelectorAll('.intro-line, .intro-cta, .gift-tag'), { opacity: 0, duration: 0.2 }, '<')
        .to(host, { opacity: 0, duration: 0.35, ease: 'power1.in' }, '-=0.2');
    }, { once: true });
  });
}
