// Gallery: "Little Snapshots" (photo wall) above, "Moving Moments" (4 videos) below.
// Built — and media requested — only when the Gallery page first opens.
import { gsap } from 'gsap';
import { el, photoSlot, washi, reducedMotion, doodle, asset } from './ui.js';

const TAPES = ['gold', 'leaf', 'cream', 'honey'];
const TILTS = [-2.4, 1.8, -1.2, 2.6, -2, 1.2];

let built = false;

function sectionHead(kicker, title, intro) {
  const h = el('div', 'g-section-head');
  h.append(el('p', 'kicker hand', kicker || ''));
  const t = el('h2', 'g-sub script', title || '');
  t.append(doodle('underline', 'underline'));
  h.append(t);
  if (intro) h.append(el('p', 'intro serif-i', intro));
  return h;
}

export function buildGallery(content) {
  if (built) return;
  built = true;
  const G = content.gallery || {};
  const host = document.getElementById('gallery-wall');
  const lb = lightbox();

  /* ── photos ── */
  const photos = el('section', 'g-section g-photos');
  photos.setAttribute('aria-label', G.photosTitle || 'Photos');
  photos.append(sectionHead(G.photosKicker, G.photosTitle));
  const wall = el('div', 'g-wall');
  (G.photos || G.items || []).forEach((it, i) => {
    const fig = el('figure', 'g-item');
    fig.style.setProperty('--tilt', `${TILTS[i % TILTS.length]}deg`);
    const btn = el('button', 'g-polaroid');
    btn.type = 'button';
    btn.setAttribute('aria-label', `Open photo: ${it.caption || `photo ${i + 1}`}`);
    const slot = photoSlot(it.photo, it.caption || '', { cls: 'g-photo' });
    slot.style.aspectRatio = '4 / 5'; // until the real photo tells us its shape
    const img = slot.querySelector('img');
    img?.addEventListener('load', () => { slot.style.aspectRatio = `${img.naturalWidth} / ${img.naturalHeight}`; }, { once: true });
    btn.append(slot, washi(TAPES[i % TAPES.length]), el('figcaption', 'g-caption hand', it.caption || ''));
    btn.addEventListener('click', () => lb.open(it));
    fig.append(btn);
    wall.append(fig);
  });
  photos.append(wall);

  /* ── videos ── */
  const videos = el('section', 'g-section g-videos');
  videos.setAttribute('aria-label', G.videosTitle || 'Videos');
  videos.append(sectionHead(G.videosKicker, G.videosTitle, G.videosIntro));
  const reel = el('div', 'g-reel');
  const players = [];
  (G.videos || []).forEach((v, i) => {
    const card = el('figure', 'g-film');
    card.style.setProperty('--tilt', `${[1.6, -1.8, 2.2, -1.2][i % 4]}deg`);
    const frame = el('div', 'g-film-frame');
    const screen = el('div', 'g-film-screen');
    screen.style.aspectRatio = '9 / 16';
    screen.innerHTML = `<div class="ph" aria-hidden="true"><span class="ph-play">▶</span><span class="ph-text">video coming soon ♡</span></div>`;
    if (v.src) {
      const vid = document.createElement('video');
      vid.className = 'g-video';
      vid.controls = true;
      vid.playsInline = true;
      vid.preload = 'metadata';
      if (v.poster) vid.poster = asset(v.poster);
      vid.setAttribute('aria-label', v.caption || `video ${i + 1}`);
      vid.addEventListener('loadedmetadata', () => {
        if (vid.videoWidth) screen.style.aspectRatio = `${vid.videoWidth} / ${vid.videoHeight}`;
        screen.classList.add('is-loaded');
      }, { once: true });
      // no file yet → drop this frame (and the whole section if none exist)
      vid.addEventListener('error', () => {
        card.remove();
        if (!reel.children.length) videos.hidden = true;
      }, { once: true });
      // only one video plays at a time
      vid.addEventListener('play', () => players.forEach((p) => p !== vid && p.pause()));
      vid.src = asset(v.src);
      players.push(vid);
      screen.append(vid);
    }
    frame.append(screen);
    card.append(washi(TAPES[(i + 1) % TAPES.length]), frame, el('figcaption', 'g-caption hand', v.caption || ''));
    reel.append(card);
  });
  videos.append(reel);

  host.append(photos, videos);

  if (!reducedMotion()) {
    gsap.from(wall.children, { opacity: 0, y: 40, rotate: () => gsap.utils.random(-8, 8), duration: 0.7, stagger: 0.07, ease: 'power3.out', delay: 0.15 });
    host.querySelectorAll('.g-sub .underline path').forEach((p) => {
      const len = p.getTotalLength?.() || 300;
      gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', delay: 0.4 });
    });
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
