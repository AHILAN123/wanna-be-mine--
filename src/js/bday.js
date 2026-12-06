// Home page birthday hero: arched photo, written-in name, foil "Happy Birthday", HUGE "20".
import { gsap } from 'gsap';
import { photoSlot, doodle, reducedMotion, el } from './ui.js';
import { archGarlandSVG, cornerLeavesSVG } from './amaltas.js';
import { burst } from './confetti.js';

const SPARKLE = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 C 21 14 26 19 38 20 C 26 21 21 26 20 38 C 19 26 14 21 2 20 C 14 19 19 14 20 2 Z"/></svg>';

export function initBirthday(content) {
  const B = content.birthday || {};
  const H = content.hero || {};
  const frame = document.getElementById('bday-frame');
  const wrap = document.getElementById('bday-photo-wrap');

  /* 1 · photo in an arched, gold-lined frame */
  const slot = photoSlot(H.heroPhoto, H.heroPhotoAlt || '', { cls: 'bday-photo', eager: true });
  const img = slot.querySelector('img');
  if (img && H.heroPhotoPosition) img.style.objectPosition = H.heroPhotoPosition;
  frame.append(slot);
  wrap.insertAdjacentHTML('beforeend', cornerLeavesSVG({ seed: 12 }) + cornerLeavesSVG({ seed: 19, flip: true }));
  const drawArch = () => {
    wrap.querySelector('.arch-garland')?.remove();
    const { width, height } = frame.getBoundingClientRect();
    if (!width) return;
    frame.insertAdjacentHTML('afterend', archGarlandSVG(width, height, { seed: 23 }));
  };

  /* 2 · her name: hand-lettered SVG that writes itself in */
  const nameHost = document.getElementById('bday-name');
  const name = content.names?.her || '';
  nameHost.setAttribute('aria-label', name);
  nameHost.innerHTML = `<svg class="name-svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="name-shimmer" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox">
          <stop offset="0" stop-color="#3A2210"/>
          <stop offset="0.42" stop-color="#4A2A10"/>
          <stop offset="0.5" stop-color="#B9861F"/>
          <stop offset="0.58" stop-color="#4A2A10"/>
          <stop offset="1" stop-color="#3A2210"/>
          ${reducedMotion() ? '' : '<animateTransform attributeName="gradientTransform" type="translate" values="-1 0; 1 0; 1 0" keyTimes="0; 0.6; 1" dur="5.5s" repeatCount="indefinite"/>'}
        </linearGradient>
      </defs>
      <text class="name-text" x="0" y="0">${name.replace(/[<&>]/g, '')}</text>
    </svg>`;
  const svg = nameHost.querySelector('svg');
  const text = svg.querySelector('text');
  const fitName = () => {
    try {
      const b = text.getBBox();
      if (!b.width) return;
      const pad = 14;
      svg.setAttribute('viewBox', `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`);
    } catch { /* not rendered yet */ }
  };

  /* 3 · "Happy Birthday": foil letters that pop in one by one */
  const heading = document.getElementById('bday-heading');
  heading.setAttribute('aria-label', B.heading || 'Happy Birthday');
  [...(B.heading || 'Happy Birthday')].forEach((ch) => {
    const s = el('span', ch === ' ' ? 'hb-space' : 'hb-letter', ch === ' ' ? ' ' : ch);
    s.setAttribute('aria-hidden', 'true');
    heading.append(s);
  });
  [['-6%', '8%', 18], ['101%', '-6%', 22], ['96%', '74%', 14], ['-3%', '78%', 12]].forEach(([l, t, sz], i) => {
    const sp = el('span', 'hb-spark');
    sp.style.cssText = `left:${l};top:${t};width:${sz}px;height:${sz}px;animation-delay:${i * 0.45}s`;
    sp.innerHTML = SPARKLE;
    heading.append(sp);
  });

  /* 4 · HAPPY 20: balloon-foil numerals */
  const age = document.getElementById('bday-age');
  const n = String(B.age ?? 20);
  age.setAttribute('aria-label', `${B.happyWord || 'HAPPY'} ${n}`);
  age.innerHTML = `<span class="age-happy" aria-hidden="true"></span><span class="age-num" aria-hidden="true"></span>`;
  age.querySelector('.age-happy').textContent = B.happyWord || 'HAPPY';
  [...n].forEach((d, i) => {
    const digit = el('span', 'digit');
    digit.dataset.d = d;
    digit.style.setProperty('--i', i);
    digit.innerHTML = `<span class="digit-face"></span><svg class="digit-string" viewBox="0 0 20 60" aria-hidden="true"><path d="M10 0 C 4 12 16 20 10 32 C 5 42 14 50 9 60"/></svg>`;
    digit.querySelector('.digit-face').textContent = d;
    age.querySelector('.age-num').append(digit);
  });

  /* scroll hint */
  const hint = document.getElementById('bday-scroll');
  hint.removeAttribute('href');
  hint.setAttribute('role', 'button');
  hint.tabIndex = 0;
  hint.append(el('span', '', B.scrollHint || 'scroll'), doodle('arrowDown'));
  const toCounters = () => document.getElementById('together')?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
  hint.addEventListener('click', toCounters);
  hint.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toCounters(); } });

  const layout = () => {
    fitName();
    drawArch();
  };
  layout();
  document.fonts?.ready.then(layout);
  let rw = window.innerWidth;
  window.addEventListener('resize', () => {
    if (Math.abs(window.innerWidth - rw) < 30) return;
    rw = window.innerWidth;
    requestAnimationFrame(layout);
  }, { passive: true });

  const hero = document.getElementById('bday-hero');
  let played = false;

  const showAll = () => {
    played = true;
    hero.classList.add('is-shown', 'is-landed');
  };

  /** photo → name → Happy Birthday → HAPPY 20 + confetti → scroll hint (~3.5s) */
  const play = () => {
    if (played) return;
    played = true;
    layout();
    if (reducedMotion()) {
      showAll();
      return;
    }
    hero.classList.add('is-shown');
    const letters = heading.querySelectorAll('.hb-letter');
    const digits = age.querySelectorAll('.digit');
    const textLen = 1400;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from(wrap, { opacity: 0, y: 40, scale: 0.86, duration: 0.8, ease: 'back.out(1.4)' })
      .from(wrap.querySelectorAll('.arch-garland, .corner-leaves'), { opacity: 0, y: -16, duration: 0.6, stagger: 0.08 }, 0.35)
      .fromTo(text, { strokeDasharray: textLen, strokeDashoffset: textLen, fillOpacity: 0 }, { strokeDashoffset: 0, duration: 1.15, ease: 'power1.inOut' }, 0.6)
      .to(text, { fillOpacity: 1, duration: 0.45, ease: 'power1.out' }, 1.35)
      .from(letters, { opacity: 0, y: 26, scale: 0.3, rotate: () => gsap.utils.random(-25, 25), duration: 0.42, stagger: 0.045, ease: 'back.out(2.4)' }, 1.55)
      .from(heading.querySelectorAll('.hb-spark'), { opacity: 0, scale: 0, duration: 0.4, stagger: 0.08 }, 2.1)
      .from(age.querySelector('.age-happy'), { opacity: 0, x: -30, duration: 0.45 }, 2.35)
      .from(digits, { opacity: 0, y: -140, scale: 0.4, duration: 0.7, stagger: 0.12, ease: 'bounce.out' }, 2.45)
      .add(() => {
        const r = age.querySelector('.age-num').getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height * 0.4, { count: 150 });
        hero.classList.add('is-landed');
      }, 2.95)
      .from(hint, { opacity: 0, y: -8, duration: 0.5 }, 3.4)
      .add(() => gsap.set([text], { clearProps: 'strokeDasharray,strokeDashoffset' }));
  };

  return { play, showAll, layout };
}
