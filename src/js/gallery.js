// Gallery: a scrapbook wall of polaroids. Built (and images requested) only when the page first opens.
import { gsap } from 'gsap';
import { el, photoSlot, washi, reducedMotion } from './ui.js';

const SHAPES = ['4 / 5', '1 / 1', '5 / 4', '4 / 5', '3 / 4', '1 / 1', '5 / 4', '4 / 5'];
const TAPES = ['gold', 'leaf', 'cream', 'honey'];

let built = false;

export function buildGallery(content) {
  if (built) return;
  built = true;
  const G = content.gallery || {};
  const wall = document.getElementById('gallery-wall');
  const lb = lightbox();

  (G.items || []).forEach((it, i) => {
    const fig = el('figure', 'g-item');
    fig.style.setProperty('--tilt', `${[-2.4, 1.8, -1.2, 2.6, -2, 1.2][i % 6]}deg`);
    const btn = el('button', 'g-polaroid');
    btn.type = 'button';
    btn.setAttribute('aria-label', `Open photo: ${it.caption || `photo ${i + 1}`}`);
    const slot = photoSlot(it.photo, it.caption || '', { cls: 'g-photo' });
    slot.style.aspectRatio = SHAPES[i % SHAPES.length];
    btn.append(slot, washi(TAPES[i % TAPES.length]));
    const cap = el('figcaption', 'g-caption hand', it.caption || '');
    btn.append(cap);
    btn.addEventListener('click', () => lb.open(it));
    fig.append(btn);
    wall.append(fig);
  });

  if (!reducedMotion()) {
    gsap.from(wall.children, { opacity: 0, y: 40, rotate: () => gsap.utils.random(-8, 8), duration: 0.7, stagger: 0.06, ease: 'power3.out', delay: 0.15 });
  }
}

function lightbox() {
  const d = el('dialog', 'g-lightbox');
  d.setAttribute('aria-label', 'Photo');
  d.innerHTML = `<div class="g-lb-card"><button class="g-lb-close hand" type="button" aria-label="Close photo">close ✕</button><div class="g-lb-photo"></div><p class="g-lb-cap hand"></p></div>`;
  document.body.append(d);
  d.querySelector('.g-lb-close').addEventListener('click', () => d.close());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  return {
    open(it) {
      const host = d.querySelector('.g-lb-photo');
      host.replaceChildren(photoSlot(it.photo, it.caption || '', { cls: 'g-lb-slot' }));
      const img = host.querySelector('img');
      if (img) img.loading = 'eager';
      d.querySelector('.g-lb-cap').textContent = it.caption || '';
      d.showModal();
      if (!reducedMotion()) gsap.fromTo(d.querySelector('.g-lb-card'), { scale: 0.8, rotate: -4, opacity: 0 }, { scale: 1, rotate: -1, opacity: 1, duration: 0.45, ease: 'back.out(1.6)' });
    },
  };
}
