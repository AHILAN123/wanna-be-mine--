import { gsap } from 'gsap';
import { el, reducedMotion, deckle, photoSlot, washi } from './ui.js';

const SEAL = `
<svg class="seal-svg" viewBox="0 0 60 60" aria-hidden="true">
  <defs>
    <radialGradient id="seal-wax" cx="38%" cy="32%" r="75%">
      <stop offset="0" stop-color="#E9A33B"/><stop offset="0.55" stop-color="#C0700F"/><stop offset="1" stop-color="#8C4A06"/>
    </radialGradient>
  </defs>
  <path d="M30 3 C 37 2 41 6 47 7 C 54 9 57 15 56 22 C 58 28 58 34 55 40 C 54 48 48 54 41 55 C 35 58 26 58 20 55 C 12 54 6 48 5 41 C 2 35 2 26 5 20 C 6 12 13 6 20 5 C 23 3 27 3 30 3 Z" fill="url(#seal-wax)"/>
  <circle cx="30" cy="30" r="19" fill="none" stroke="#7A3F05" stroke-width="1.4" opacity=".55"/>
  <g transform="translate(30 30) scale(0.62)" fill="#A9600C" stroke="#F3C063" stroke-width="0.9" stroke-opacity=".7">
    <path d="M0 0 C -6.5 -3.5 -9.5 -12 -5.5 -16.5 C -2.5 -19.5 2.8 -19.4 5.6 -16.4 C 9.4 -12 6.4 -3.6 0 0 Z"/>
    <path d="M0 0 C -6.5 -3.5 -9.5 -12 -5.5 -16.5 C -2.5 -19.5 2.8 -19.4 5.6 -16.4 C 9.4 -12 6.4 -3.6 0 0 Z" transform="rotate(72)"/>
    <path d="M0 0 C -6.5 -3.5 -9.5 -12 -5.5 -16.5 C -2.5 -19.5 2.8 -19.4 5.6 -16.4 C 9.4 -12 6.4 -3.6 0 0 Z" transform="rotate(144)"/>
    <path d="M0 0 C -6.5 -3.5 -9.5 -12 -5.5 -16.5 C -2.5 -19.5 2.8 -19.4 5.6 -16.4 C 9.4 -12 6.4 -3.6 0 0 Z" transform="rotate(216)"/>
    <path d="M0 0 C -6.5 -3.5 -9.5 -12 -5.5 -16.5 C -2.5 -19.5 2.8 -19.4 5.6 -16.4 C 9.4 -12 6.4 -3.6 0 0 Z" transform="rotate(288)"/>
    <circle r="3" fill="#8C4A06"/>
  </g>
  <path d="M16 14 C 20 10 26 9 30 9" stroke="#FFE2A6" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>
</svg>`;

const TINTS = ['#FBEFD0', '#F7E3B3', '#FFF3D6', '#F3DDA6'];

function envelope(L, i) {
  const b = el('button', 'envelope');
  b.type = 'button';
  b.style.setProperty('--tint', TINTS[i % TINTS.length]);
  b.style.setProperty('--tilt', `${[-3, 2.4, -1.6, 3.2][i % 4]}deg`);
  b.setAttribute('aria-haspopup', 'dialog');
  b.setAttribute('aria-label', `Letter: ${L.label}`);
  b.innerHTML = `
    <span class="env-back"></span>
    <span class="env-letter"><span class="env-letter-lines"></span></span>
    <span class="env-pocket"></span>
    <span class="env-flap"><span class="env-flap-in"></span></span>
    <span class="env-seal">${SEAL}</span>
    <span class="env-label hand"></span>`;
  b.querySelector('.env-label').textContent = L.label;
  return b;
}

export function initLetters(content) {
  const items = content.letters?.items || [];
  const wrap = document.getElementById('envelopes');
  const modal = document.getElementById('letter-modal');
  const paper = document.getElementById('letter-paper');
  if (!wrap || !modal) return;

  deckle(paper, { amp: 4, steps: 60, seed: 77 });

  const fill = (L) => {
    modal.querySelector('#letter-label').textContent = L.label;
    modal.querySelector('#letter-title').textContent = L.title || '';
    const body = modal.querySelector('#letter-body');
    body.replaceChildren();
    if (L.photo) {
      const ph = photoSlot(L.photo, '', { cls: 'letter-photo' });
      ph.append(washi('gold', 'top:-10px;left:12px;transform:rotate(-12deg);width:70px;height:22px'));
      body.append(ph);
    }
    String(L.body || '')
      .split(/\n{2,}/)
      .forEach((para) => {
        const p = el('p');
        para.split('\n').forEach((line, k) => {
          if (k) p.append(el('br'));
          p.append(document.createTextNode(line));
        });
        body.append(p);
      });
    modal.querySelector('#letter-signoff').textContent = L.signoff ? `${L.signoff},` : '';
  };

  let current = null;

  const open = (btn, L) => {
    const reduce = reducedMotion();
    current = btn;
    fill(L);
    const show = () => {
      modal.showModal();
      paper.scrollTop = 0;
      if (!reduce) {
        gsap.fromTo(paper, { y: 80, scaleY: 0.35, rotate: -4, opacity: 0, transformOrigin: '50% 100%' }, { y: 0, scaleY: 1, rotate: -0.6, opacity: 1, duration: 0.75, ease: 'power3.out' });
      }
    };
    if (reduce) {
      btn.classList.add('is-open', 'was-opened');
      show();
      return;
    }
    const seal = btn.querySelector('.env-seal');
    const flap = btn.querySelector('.env-flap');
    const letter = btn.querySelector('.env-letter');
    gsap.timeline({ onComplete: show })
      .to(seal, { scale: 1.25, rotate: 25, duration: 0.18, ease: 'power2.out' })
      .to(seal, { scale: 0, opacity: 0, rotate: 60, duration: 0.25, ease: 'power2.in' })
      .to(flap, { rotateX: 180, duration: 0.55, ease: 'power2.inOut', onUpdate() {
        if (this.progress() > 0.5) btn.classList.add('is-open');
      } }, '-=0.05')
      .to(letter, { yPercent: -48, duration: 0.5, ease: 'power2.out' }, '-=0.1');
  };

  const reset = (btn) => {
    if (!btn) return;
    btn.classList.add('was-opened');
    const reduce = reducedMotion();
    const seal = btn.querySelector('.env-seal');
    const flap = btn.querySelector('.env-flap');
    const letter = btn.querySelector('.env-letter');
    if (reduce) {
      btn.classList.remove('is-open');
      gsap.set([seal, flap, letter], { clearProps: 'all' });
      return;
    }
    gsap.timeline({ onComplete: () => gsap.set([seal, flap, letter], { clearProps: 'all' }) })
      .to(letter, { yPercent: 0, duration: 0.4, ease: 'power2.in' })
      .to(flap, { rotateX: 0, duration: 0.5, ease: 'power2.inOut', onUpdate() {
        if (this.progress() > 0.5) btn.classList.remove('is-open');
      } })
      .to(seal, { scale: 1, opacity: 1, rotate: 0, duration: 0.35, ease: 'back.out(2)' });
  };

  items.forEach((L, i) => {
    const btn = envelope(L, i);
    btn.addEventListener('click', () => open(btn, L));
    wrap.append(btn);
  });

  const close = () => modal.close();
  document.getElementById('letter-close').addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close(); // click on the backdrop
  });
  modal.addEventListener('close', () => {
    reset(current);
    current?.focus({ preventScroll: true });
    current = null;
  });
}
