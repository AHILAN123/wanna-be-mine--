// Gift box on every visit: tap → BOOM (sound, flash, confetti, fireworks) + birthday banner, then the site appears.
import { gsap } from 'gsap';
import { reducedMotion } from './ui.js';
import { playBoom, boomVisuals, showBanner } from './celebrate.js';
import { garlandSVG } from './amaltas.js';

const BOX = `
<svg class="gift-svg" viewBox="0 0 260 270" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="gift-ribbon" x1="0" x2="1">
      <stop offset="0" stop-color="#C4860A"/><stop offset="0.35" stop-color="#FFE27A"/><stop offset="0.6" stop-color="#F2B93A"/><stop offset="1" stop-color="#B8740A"/>
    </linearGradient>
    <linearGradient id="gift-paper" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFF8E0"/><stop offset="1" stop-color="#F6E2AE"/>
    </linearGradient>
    <clipPath id="gift-body-clip"><rect x="40" y="128" width="180" height="118" rx="5"/></clipPath>
  </defs>
  <ellipse cx="130" cy="252" rx="104" ry="11" fill="rgba(110,60,0,.22)"/>
  <g class="gift-body">
    <rect x="40" y="128" width="180" height="118" rx="5" fill="url(#gift-paper)" stroke="#6E4A22" stroke-width="2.4"/>
    <g clip-path="url(#gift-body-clip)" opacity=".55">
      <use href="#am-fl" x="44" y="140" width="34" height="34"/>
      <use href="#am-fl" x="166" y="150" width="30" height="30"/>
      <use href="#am-fl" x="70" y="196" width="28" height="28"/>
      <use href="#am-fl" x="160" y="204" width="34" height="34"/>
      <use href="#am-bud" x="100" y="226" width="10" height="10"/>
      <use href="#am-bud" x="190" y="186" width="10" height="10"/>
    </g>
    <rect x="117" y="128" width="26" height="118" fill="url(#gift-ribbon)" stroke="#8C5A0B" stroke-width="1.2"/>
    <path d="M40 140 H220" stroke="#6E4A22" stroke-width="1" opacity=".25"/>
  </g>
  <g class="gift-lid">
    <rect x="28" y="96" width="204" height="36" rx="5" fill="url(#gift-paper)" stroke="#6E4A22" stroke-width="2.4"/>
    <rect x="117" y="96" width="26" height="36" fill="url(#gift-ribbon)" stroke="#8C5A0B" stroke-width="1.2"/>
    <path d="M130 98 C 96 54 62 70 80 92 C 90 104 116 102 130 98 Z" fill="url(#gift-ribbon)" stroke="#8C5A0B" stroke-width="1.6"/>
    <path d="M130 98 C 164 54 198 70 180 92 C 170 104 144 102 130 98 Z" fill="url(#gift-ribbon)" stroke="#8C5A0B" stroke-width="1.6"/>
    <path d="M96 80 C 104 86 116 92 128 96 M164 80 C 156 86 144 92 132 96" stroke="#8C5A0B" stroke-width="1" fill="none" opacity=".6"/>
    <ellipse cx="130" cy="98" rx="11" ry="9" fill="#F2B93A" stroke="#8C5A0B" stroke-width="1.6"/>
    <use href="#am-fl" x="114" y="80" width="32" height="32"/>
  </g>
</svg>`;

/** The gift box greets her every time the link is opened (phone or laptop). ?shot skips it for screenshots. */
export function needsIntro() {
  return !new URLSearchParams(location.search).has('shot');
}

/** Shows the gift box; resolves once it has been opened and faded away. */
export function runIntro(content) {
  const I = content.intro || {};
  const B = content.birthday || {};
  const host = document.getElementById('intro');
  document.body.classList.add('intro-active');
  host.hidden = false;
  const gw = Math.round(window.innerWidth);
  host.innerHTML = `
    <div class="intro-garland" aria-hidden="true">${garlandSVG(gw, { seed: 31, height: gw < 768 ? 200 : 290 })}</div>
    <div class="intro-glow" aria-hidden="true"></div>
    <button class="gift-btn" type="button">
      ${BOX}
      <span class="gift-tag hand"></span>
    </button>
    <p class="intro-line script"></p>
    <p class="intro-cta hand"></p>`;
  host.querySelector('.gift-tag').textContent = `${I.tag || 'for you'}, ${B.nickname || content.names?.her || ''}`;
  host.querySelector('.intro-line').textContent = I.line || '';
  host.querySelector('.intro-cta').textContent = I.cta || 'tap to open ♡';
  const btn = host.querySelector('.gift-btn');
  btn.setAttribute('aria-label', `${I.cta || 'Open your gift'}`);

  if (!reducedMotion()) {
    gsap.from(btn, { y: 40, scale: 0.8, opacity: 0, duration: 0.9, ease: 'back.out(1.6)' });
    gsap.from(host.querySelectorAll('.intro-line, .intro-cta'), { opacity: 0, y: 12, duration: 0.8, stagger: 0.2, delay: 0.4 });
  }

  return new Promise((resolve) => {
    const finish = () => {
      host.hidden = true;
      host.innerHTML = '';
      document.body.classList.remove('intro-active');
      resolve();
    };
    btn.addEventListener('click', () => {
      btn.disabled = true;
      // must start inside the tap so phones allow sound; timed to land with the lid popping
      playBoom(reducedMotion() ? 0 : 0.42);
      if (reducedMotion()) {
        showBanner(content);
        finish();
        return;
      }
      const r = btn.getBoundingClientRect();
      const tl = gsap.timeline({ onComplete: finish });
      tl.to(btn, { rotate: 4, duration: 0.07, yoyo: true, repeat: 5, ease: 'sine.inOut' })
        .to(host.querySelector('.gift-lid'), { y: -190, x: 30, rotate: -24, opacity: 0, duration: 0.75, ease: 'power2.out', transformOrigin: '50% 50%' })
        .add(() => {
          boomVisuals(r.left + r.width / 2, r.top + r.height * 0.45);
          showBanner(content);
        }, '<0.05')
        .to(host.querySelector('.intro-glow'), { scale: 3.2, opacity: 1, duration: 0.7, ease: 'power2.out' }, '<')
        .to(host.querySelectorAll('.intro-line, .intro-cta, .gift-tag'), { opacity: 0, duration: 0.3 }, '<')
        .to(host, { opacity: 0, duration: 0.55, ease: 'power1.in' }, '-=0.15');
    }, { once: true });
  });
}

