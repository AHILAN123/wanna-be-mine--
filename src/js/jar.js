import { gsap } from 'gsap';
import { el, reducedMotion, washi } from './ui.js';
import { rng } from './amaltas.js';

const NOTE_FILLS = ['#FFE27A', '#FFD650', '#F9C93E', '#FFEDA6', '#F2B93A', '#FFE9A0'];
const JAR_PATH =
  'M98 66 L98 84 C98 98 44 106 42 146 L40 330 C40 354 62 364 92 364 L208 364 C238 364 260 354 260 330 L258 146 C256 106 202 98 202 84 L202 66 Z';

function jarSVG(count, label) {
  const r = rng(21);
  let notes = '';
  // stack folded notes from the bottom up, jittered like they were dropped in
  const cols = 7;
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const x = 60 + col * 29 + (row % 2) * 12 + (r() - 0.5) * 10;
    const y = 342 - row * 19 + (r() - 0.5) * 8;
    const rot = (r() - 0.5) * 80;
    const fill = NOTE_FILLS[Math.floor(r() * NOTE_FILLS.length)];
    // a folded slip of paper: two panels with a crease, one slightly lifted
    notes += `<g class="jar-note" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})">
      <path d="M-16 -8 L15 -9 L16 8 L-15 9 Z" fill="${fill}" stroke="#B27A10" stroke-width="0.8"/>
      <path d="M0 -8.6 L0.6 8.6" stroke="#B27A10" stroke-width="0.7" opacity="0.6"/>
      <path d="M0 -8.6 L15 -9 L16 8 L0.6 8.6 Z" fill="#fff" opacity="0.22"/>
      <path d="M-11 -2 h8 M-11 2 h6" stroke="#B27A10" stroke-width="0.6" opacity="0.35"/>
    </g>`;
  }
  return `
  <svg class="jar-svg" viewBox="0 0 300 400" role="img" aria-label="A glass jar full of folded golden notes">
    <defs>
      <clipPath id="jar-clip"><path d="${JAR_PATH}" transform="translate(150 215) scale(0.965) translate(-150 -215)"/></clipPath>
      <linearGradient id="jar-glass" x1="0" x2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.42"/>
        <stop offset="0.18" stop-color="#fff" stop-opacity="0.12"/>
        <stop offset="0.7" stop-color="#fff" stop-opacity="0.05"/>
        <stop offset="1" stop-color="#fff" stop-opacity="0.3"/>
      </linearGradient>
      <linearGradient id="jar-cork" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#D9A86A"/><stop offset="1" stop-color="#A9743C"/>
      </linearGradient>
    </defs>
    <ellipse cx="150" cy="372" rx="118" ry="13" fill="rgba(110,60,0,.22)"/>
    <!-- glass back -->
    <path d="${JAR_PATH}" fill="rgba(255,250,225,.35)"/>
    <g clip-path="url(#jar-clip)" class="jar-notes">${notes}</g>
    <!-- glass front -->
    <path d="${JAR_PATH}" fill="url(#jar-glass)" stroke="#6E4A22" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M100 68 C 99 90 46 102 45 150" fill="none" stroke="#6E4A22" stroke-width="1" opacity=".5"/>
    <path d="M60 160 C 56 210 56 270 60 320" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>
    <path d="M74 150 C 72 170 72 186 73 196" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>
    <path d="M240 190 C 243 230 243 280 240 318" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>
    <!-- cork -->
    <path d="M92 40 C 92 30 208 30 208 40 L210 70 C 210 78 90 78 90 70 Z" fill="url(#jar-cork)" stroke="#6E4A22" stroke-width="2.2"/>
    <ellipse cx="150" cy="38" rx="58" ry="7" fill="#E7BE83" stroke="#6E4A22" stroke-width="1.6"/>
    <g fill="#8A5A2B" opacity=".45"><circle cx="118" cy="52" r="1.4"/><circle cx="140" cy="60" r="1.1"/><circle cx="168" cy="50" r="1.3"/><circle cx="188" cy="62" r="1"/><circle cx="104" cy="64" r="1"/><circle cx="160" cy="66" r="1.2"/></g>
    <!-- twine + bow -->
    <path d="M96 82 C 130 90 170 90 204 82" fill="none" stroke="#8A6A3A" stroke-width="3"/>
    <path d="M96 86 C 130 94 170 94 204 86" fill="none" stroke="#A88452" stroke-width="2"/>
    <path d="M196 86 C 214 70 228 80 214 90 C 206 96 198 90 196 86 Z M196 86 C 206 102 196 112 190 100 C 186 92 192 88 196 86 Z" fill="none" stroke="#8A6A3A" stroke-width="2.4"/>
    <path d="M196 88 C 204 108 214 120 222 128" fill="none" stroke="#8A6A3A" stroke-width="2"/>
    <!-- hanging tag -->
    <g class="jar-tag" transform="translate(222 128) rotate(14)">
      <path d="M0 0 L 10 10 L 10 52 L -60 52 L -60 10 L -50 0 Z" transform="translate(25 0)" fill="#FFF6DA" stroke="#6E4A22" stroke-width="1.6"/>
      <circle cx="0" cy="8" r="3" fill="none" stroke="#6E4A22" stroke-width="1.4"/>
      <text x="0" y="28" text-anchor="middle" font-family="Caveat, cursive" font-size="13" fill="#3A2210">${label.split(' ').slice(0, 2).join(' ')}</text>
      <text x="0" y="44" text-anchor="middle" font-family="Caveat, cursive" font-size="13" fill="#3A2210">${label.split(' ').slice(2).join(' ')}</text>
    </g>
  </svg>`;
}

const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

export function initJar(content) {
  const R = content.reasons;
  const items = (R.items || []).filter(Boolean);
  const btn = document.getElementById('jar-btn');
  const slot = document.getElementById('reason-slot');
  const countEl = document.getElementById('jar-count');
  if (!btn || !items.length) return;

  const visibleNotes = Math.min(46, Math.max(items.length * 3, 36));
  btn.innerHTML = jarSVG(visibleNotes, R.jarLabel || 'reasons I love you');
  btn.setAttribute('aria-label', `${R.tapHint || 'tap the jar'}: pull out a reason`);
  const noteEls = [...btn.querySelectorAll('.jar-note')].reverse(); // top-most first

  let bag = shuffle(items.map((_, i) => i));
  let shown = 0;
  let busy = false;

  const setCount = () => {
    countEl.textContent = shown === 0 ? `${items.length} little notes inside` : `${shown} of ${items.length}`;
  };
  setCount();

  const notesToHide = (n) => Math.round((n / items.length) * visibleNotes);

  // "reason #3 ---> text" → "text" (the card shows its own number)
  const clean = (t) => String(t).replace(/^\s*reason\s*#?\s*\d+\s*[-–—=>:.)\s]*/i, '').trim() || String(t);

  function showCard(text, number) {
    const reduce = reducedMotion();
    const card = el('div', 'reason-card');
    card.innerHTML = `
      <div class="rc-half rc-bottom"><div class="rc-face"><div class="rc-inner"></div></div></div>
      <div class="rc-half rc-top">
        <div class="rc-face"><div class="rc-inner"></div></div>
        <div class="rc-back"></div>
      </div>`;
    card.querySelectorAll('.rc-inner').forEach((n) => {
      const num = el('span', 'rc-num hand', `no. ${number}`);
      n.append(num, el('p', 'rc-text hand', clean(text)));
    });
    card.append(washi('leaf', 'top:-12px;left:50%;transform:translateX(-50%) rotate(-3deg);width:84px;height:24px;z-index:6'));
    slot.replaceChildren(card);
    // grow the card to fit long reasons (both halves must share one height for the fold)
    const p = card.querySelector('.rc-text');
    const need = Math.ceil(p.getBoundingClientRect().height + 78);
    card.style.setProperty('--h', `${Math.max(210, need)}px`);
    const reveal = () => {
      const r = card.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 12 || r.top < 0) card.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    };

    if (reduce) { reveal(); return Promise.resolve(); }
    setTimeout(reveal, 250);
    const top = card.querySelector('.rc-top');
    const tl = gsap.timeline();
    tl.fromTo(card, { y: 120, scale: 0.25, rotate: gsap.utils.random(-30, 30), opacity: 0 }, { y: 0, scale: 1, rotate: gsap.utils.random(-3, 3), opacity: 1, duration: 0.75, ease: 'back.out(1.4)' })
      .fromTo(top, { rotateX: -180 }, { rotateX: 0, duration: 0.8, ease: 'power3.out' }, '-=0.15');
    return tl.then();
  }

  btn.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    const reduce = reducedMotion();

    if (!reduce) gsap.fromTo(btn, { rotate: 0 }, { rotate: 4, yoyo: true, repeat: 3, duration: 0.08, ease: 'sine.inOut', clearProps: 'rotate' });

    if (bag.length === 0) {
      // every reason has been read: refill the jar and start a new round
      bag = shuffle(items.map((_, i) => i));
      shown = 0;
      noteEls.forEach((n) => n.classList.remove('is-gone'));
      if (!reduce) gsap.fromTo(noteEls, { y: -40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.02, duration: 0.4, ease: 'bounce.out', clearProps: 'all' });
      slot.replaceChildren();
      setCount();
      busy = false;
      return;
    }

    const idx = bag.shift();
    shown++;
    noteEls.slice(0, notesToHide(shown)).forEach((n) => n.classList.add('is-gone'));
    await showCard(items[idx], idx + 1);
    setCount();
    if (bag.length === 0) {
      countEl.textContent = R.allReadText || 'all read ♡';
    }
    busy = false;
  });
}
