// The BOOM when the gift box opens: a synthesized boom, a gold flash + shockwave,
// confetti cannons and fireworks, then a "HAPPY BIRTHDAY <NAME> ♡" bunting banner.
import { gsap } from 'gsap';
import { burst } from './confetti.js';
import { reducedMotion } from './ui.js';

/* ───── sound: made in the browser, no audio file to download ───── */
// Must be called directly inside the tap handler (phones only allow audio after a tap).
export function playBoom(delay = 0) {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  let ctx;
  try { ctx = new AC(); } catch { return; }
  const now = ctx.currentTime + 0.02 + delay;
  const master = ctx.createGain();
  master.gain.value = 0.85;
  master.connect(ctx.destination);

  // deep thump
  const o = ctx.createOscillator();
  const og = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(150, now);
  o.frequency.exponentialRampToValueAtTime(36, now + 0.55);
  og.gain.setValueAtTime(0.0001, now);
  og.gain.exponentialRampToValueAtTime(1, now + 0.012);
  og.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
  o.connect(og).connect(master);
  o.start(now);
  o.stop(now + 1.05);

  // noise blast, filtered down like a firework report
  const noise = (dur, decay) => {
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    return src;
  };
  const blast = noise(1.3, 3);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(4200, now);
  lp.frequency.exponentialRampToValueAtTime(180, now + 0.9);
  const bg = ctx.createGain();
  bg.gain.value = 0.7;
  blast.connect(lp).connect(bg).connect(master);
  blast.start(now);

  // crackles
  for (let i = 0; i < 14; i++) {
    const t = now + 0.35 + Math.random() * 1.3;
    const c = noise(0.05, 6);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2500 + Math.random() * 3000;
    const cg = ctx.createGain();
    cg.gain.value = 0.18 + Math.random() * 0.2;
    c.connect(hp).connect(cg).connect(master);
    c.start(t);
  }

  // a little sparkly chime (C6 E6 G6 C7)
  [1046.5, 1318.5, 1568, 2093].forEach((f, i) => {
    const t = now + 0.45 + i * 0.09;
    const s = ctx.createOscillator();
    const sg = ctx.createGain();
    s.type = 'triangle';
    s.frequency.value = f;
    sg.gain.setValueAtTime(0.0001, t);
    sg.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    s.connect(sg).connect(master);
    s.start(t);
    s.stop(t + 1);
  });

  setTimeout(() => ctx.close().catch(() => {}), 3500);
}

/* ───── visuals ───── */
export function boomVisuals(cx = window.innerWidth / 2, cy = window.innerHeight * 0.45) {
  if (reducedMotion()) return;
  const w = window.innerWidth, h = window.innerHeight;

  const flash = document.createElement('div');
  flash.className = 'boom-flash';
  const ring = document.createElement('div');
  ring.className = 'boom-ring';
  ring.style.left = `${cx}px`;
  ring.style.top = `${cy}px`;
  document.body.append(flash, ring);
  gsap.timeline({ onComplete: () => { flash.remove(); ring.remove(); } })
    .fromTo(flash, { opacity: 0 }, { opacity: 0.9, duration: 0.08, ease: 'power1.out' })
    .to(flash, { opacity: 0, duration: 0.6, ease: 'power2.out' })
    .fromTo(ring, { scale: 0.1, opacity: 1 }, { scale: 9, opacity: 0, duration: 0.9, ease: 'power2.out' }, 0);

  // shake the whole page a touch
  gsap.fromTo(document.body, { x: 0 }, { x: 6, duration: 0.05, repeat: 5, yoyo: true, ease: 'sine.inOut', clearProps: 'transform' });

  // center blast + two cannons from the bottom corners
  burst(cx, cy, { count: 140, spread: 1.6, power: 1.1 });
  burst(0, h, { count: 90, angle: -Math.PI / 3.2, spread: 0.25, power: 1.5 });
  burst(w, h, { count: 90, angle: -Math.PI + Math.PI / 3.2, spread: 0.25, power: 1.5 });

  // fireworks popping overhead
  [[0.25, 0.22, 450], [0.75, 0.18, 750], [0.5, 0.12, 1050], [0.15, 0.3, 1350], [0.85, 0.28, 1600]].forEach(([fx, fy, t]) => {
    setTimeout(() => burst(w * fx, h * fy, { count: 70, spread: 1.6, power: 0.55 }), t);
  });
}

/* ───── bunting banner ───── */
const PENNANT_COLORS = ['gold', 'cream', 'leaf', 'honey'];

export function showBanner(content) {
  const name = (content.birthday?.nickname || content.names?.her || '').toUpperCase();
  const heading = (content.birthday?.heading || 'Happy Birthday').toUpperCase();
  const vw = window.innerWidth;
  // phones: one word per string so the letters are big enough to read
  const rows = vw < 520 ? [...heading.split(/\s+/), `${name} ♡`] : vw < 768 ? [heading, `${name} ♡`] : [`${heading} ${name} ♡`];
  const longest = Math.max(...rows.map((r) => r.length));

  const banner = document.createElement('div');
  banner.className = 'bday-banner';
  banner.setAttribute('role', 'img');
  banner.setAttribute('aria-label', `${content.birthday?.heading || 'Happy Birthday'} ${content.birthday?.nickname || ''}`);
  let k = 0;
  rows.forEach((text, r) => {
    const row = document.createElement('div');
    row.className = 'bunting';
    if (vw < 768) row.style.setProperty('--pw', `${Math.min(46, Math.floor((vw - 24) / (longest + 1)))}px`);
    row.style.setProperty('--row', r);
    const chars = [...text];
    const n = chars.length;
    row.innerHTML = `<svg class="bunting-string" viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2 Q 50 14 100 2"/></svg>`;
    chars.forEach((ch, i) => {
      const t = n > 1 ? i / (n - 1) : 0.5;
      const p = document.createElement('span');
      p.className = ch === ' ' ? 'pennant is-gap' : `pennant p-${PENNANT_COLORS[k++ % PENNANT_COLORS.length]}`;
      p.style.setProperty('--sag', (4 * t * (1 - t)).toFixed(3));
      p.style.setProperty('--tilt', `${((0.5 - t) * -14).toFixed(1)}deg`);
      if (ch !== ' ') p.innerHTML = `<b>${ch === '♡' ? '♡' : ch.replace(/[<&>]/g, '')}</b>`;
      row.append(p);
    });
    banner.append(row);
  });
  document.body.append(banner);

  const pennants = banner.querySelectorAll('.pennant:not(.is-gap)');
  if (reducedMotion()) {
    setTimeout(() => gsap.to(banner, { opacity: 0, duration: 0.4, onComplete: () => banner.remove() }), 3500);
    return;
  }
  gsap.timeline({ onComplete: () => banner.remove() })
    .from(banner.querySelectorAll('.bunting-string'), { scaleX: 0, transformOrigin: '50% 0', duration: 0.5, ease: 'power2.out' })
    .from(pennants, { rotateX: -100, opacity: 0, transformPerspective: 400, transformOrigin: '50% 0%', duration: 0.6, stagger: 0.045, ease: 'back.out(2.2)' }, 0.2)
    .to(banner, { y: -8, duration: 0.6, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 1.1)
    .to(banner, { y: -180, opacity: 0, duration: 0.7, ease: 'power2.in' }, 5.2);
}
