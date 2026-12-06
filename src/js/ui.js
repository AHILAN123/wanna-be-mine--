import { rng } from './amaltas.js';

const BASE = import.meta.env.BASE_URL;
export const asset = (p) => (!p ? '' : /^(https?:)?\/\//.test(p) ? p : BASE + p.replace(/^\/+/, ''));

export const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Bind plain text from content into [data-text="path.to.value"] nodes. */
export function bindText(root, content) {
  root.querySelectorAll('[data-text]').forEach((n) => {
    const v = n.dataset.text.split('.').reduce((o, k) => (o ? o[k] : undefined), content);
    if (v != null) n.textContent = v;
  });
}

/* ---------- photos with hand-drawn placeholders ---------- */

let frameSeed = 11;
function sketchyRect(w, h, r) {
  const j = () => (r() - 0.5) * 3;
  const p = (x, y) => `${(x + j()).toFixed(1)} ${(y + j()).toFixed(1)}`;
  return `M${p(6, 6)} L${p(w / 2, 5)} L${p(w - 6, 7)} L${p(w - 5, h / 2)} L${p(w - 7, h - 6)} L${p(w / 2, h - 5)} L${p(6, h - 7)} L${p(5, h / 2)} Z`;
}

/** A photo slot: shows a hand-drawn "photo coming soon ♡" frame until (unless) the image loads. */
export function photoSlot(src, alt = '', { label = 'photo coming soon ♡', cls = '', eager = false } = {}) {
  const wrap = el('div', `photo-slot ${cls}`);
  const r = rng(frameSeed++);
  wrap.innerHTML = `
    <div class="ph" aria-hidden="true">
      <svg viewBox="0 0 200 200" preserveAspectRatio="none">
        <path d="${sketchyRect(200, 200, r)}" class="ph-l1"/>
        <path d="${sketchyRect(200, 200, r)}" class="ph-l2"/>
        <path d="M70 120 l20 -26 l16 18 l10 -12 l20 20" class="ph-l3"/>
        <circle cx="128" cy="82" r="7" class="ph-l3"/>
      </svg>
      <span class="ph-text">${label}</span>
    </div>`;
  if (src) {
    const img = new Image();
    img.loading = eager ? 'eager' : 'lazy';
    img.decoding = 'async';
    if (eager) img.fetchPriority = 'high';
    img.alt = alt;
    img.className = 'ph-img';
    img.addEventListener('load', () => wrap.classList.add('is-loaded'), { once: true });
    img.addEventListener('error', () => img.remove(), { once: true });
    img.src = asset(src);
    wrap.append(img);
  }
  return wrap;
}

/* ---------- washi tape ---------- */
export function washi(variant = 'gold', style = '') {
  const t = el('span', `washi washi-${variant}`);
  t.setAttribute('aria-hidden', 'true');
  if (style) t.style.cssText = style;
  return t;
}

/* ---------- deckled (torn-paper) edges via clip-path ---------- */
export function deckle(node, { amp = 3, steps = 46, seed = 5, torn = null } = {}) {
  const r = rng(seed);
  const pts = [];
  const a = () => (r() * amp).toFixed(1);
  const big = (edge) => (torn === edge ? amp * 3.2 : amp);
  for (let i = 0; i <= steps; i++) pts.push(`${((i / steps) * 100).toFixed(2)}% ${(r() * big('top')).toFixed(1)}px`);
  for (let i = 1; i <= steps / 2; i++) pts.push(`calc(100% - ${a()}px) ${((i / (steps / 2)) * 100).toFixed(2)}%`);
  for (let i = steps; i >= 0; i--) pts.push(`${((i / steps) * 100).toFixed(2)}% calc(100% - ${(r() * big('bottom')).toFixed(1)}px)`);
  for (let i = steps / 2 - 1; i > 0; i--) pts.push(`${a()}px ${((i / (steps / 2)) * 100).toFixed(2)}%`);
  node.style.clipPath = `polygon(${pts.join(',')})`;
}

/* ---------- watercolour wash (static SVG with turbulence) ---------- */
let washId = 0;
export function wash({ color = '#FFF6D6', opacity = 0.75, seed = 2, cls = '' } = {}) {
  const id = `wc${washId++}`;
  const r = rng(seed);
  const blob = () => {
    const n = 9;
    let d = '';
    for (let i = 0; i <= n; i++) {
      const ang = (i / n) * Math.PI * 2;
      const rad = 38 + r() * 9;
      const x = 50 + Math.cos(ang) * rad * 1.15;
      const y = 50 + Math.sin(ang) * rad * 0.9;
      d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    return d + 'Z';
  };
  const n = el('div', `wash ${cls}`);
  n.setAttribute('aria-hidden', 'true');
  n.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">
    <defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="${seed}"/>
      <feDisplacementMap in="SourceGraphic" scale="12"/>
      <feGaussianBlur stdDeviation="0.9"/>
    </filter></defs>
    <g filter="url(#${id})" opacity="${opacity}">
      <path d="${blob()}" fill="${color}" opacity="0.55"/>
      <path d="${blob()}" fill="${color}" opacity="0.5" transform="translate(5 4) scale(0.9)"/>
      <path d="${blob()}" fill="none" stroke="#E9B43A" stroke-width="0.8" opacity="0.35"/>
    </g>
  </svg>`;
  return n;
}

/* ---------- doodles (hand-drawn strokes) ---------- */
export const DOODLES = {
  heart: `<svg viewBox="0 0 40 36" class="doodle"><path d="M20 32 C 6 22 1 14 4 8 C 7 2 15 2 20 10 C 24 2 33 1 36 8 C 39 15 32 23 20 32 Z" fill="#F7A43A" fill-opacity=".35"/><path d="M20 32 C 6 22 1 14 4 8 C 7 2 15 2 20 10 C 24 2 33 1 36 8 C 39 15 32 23 20.5 31.5"/></svg>`,
  star: `<svg viewBox="0 0 40 40" class="doodle"><path d="M20 4 L24 16 L37 16 L26.5 23.5 L30.5 36 L20 28.5 L9.5 36 L13.5 23.5 L3 16 L16 16 Z"/></svg>`,
  sparkle: `<svg viewBox="0 0 40 40" class="doodle"><path d="M20 3 C 21 15 25 19 37 20 C 25 21 21 25 20 37 C 19 25 15 21 3 20 C 15 19 19 15 20 3 Z"/></svg>`,
  arrowDown: `<svg viewBox="0 0 60 90" class="doodle"><path d="M30 4 C 14 22 46 40 28 60 C 24 66 26 74 29 84"/><path d="M19 74 L29 85 L38 72"/></svg>`,
  arrowCurl: `<svg viewBox="0 0 110 70" class="doodle"><path d="M4 12 C 30 4 58 10 66 30 C 72 46 52 52 50 40 C 48 28 74 26 88 44 C 92 50 95 56 97 62"/><path d="M86 58 L97 63 L101 51"/></svg>`,
  swirl: `<svg viewBox="0 0 120 30" class="doodle"><path d="M3 18 C 20 6 34 6 42 16 C 48 24 38 28 36 20 C 34 12 50 8 62 14 C 76 22 92 22 117 10"/></svg>`,
  underline: `<svg viewBox="0 0 300 24" preserveAspectRatio="none" class="doodle underline"><path d="M4 14 C 60 6 140 6 200 10 C 240 12 270 9 296 6"/><path d="M30 19 C 90 13 170 14 260 15"/></svg>`,
};

export function doodle(name, cls = '') {
  const s = el('span', `doodle-wrap ${cls}`);
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = DOODLES[name];
  return s;
}

/* ---------- wobbly hand-drawn badge outline ---------- */
export function wobblyCircle(seed = 1, { points = 14, jitter = 3.4 } = {}) {
  const r = rng(seed);
  const pts = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const rad = 44 + (r() - 0.5) * jitter;
    pts.push([50 + Math.cos(a) * rad, 50 + Math.sin(a) * rad]);
  }
  // Catmull-Rom → cubic Bézier, closed
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < points; i++) {
    const p0 = pts[(i - 1 + points) % points], p1 = pts[i], p2 = pts[(i + 1) % points], p3 = pts[(i + 2) % points];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}
