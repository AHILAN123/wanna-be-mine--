import { el, wobblyCircle, doodle } from './ui.js';
import { flowerSVG } from './amaltas.js';

const TZ = 'Asia/Kolkata';
const pad = (n) => String(n).padStart(2, '0');

function split(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

const fmtDate = (d) =>
  new Intl.DateTimeFormat('en-IN', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' }).format(d);

function badge(unit, label, seed, big = false) {
  const b = el('div', `badge${big ? ' badge-big' : ''}`);
  b.innerHTML = `
    <svg class="badge-ring" viewBox="0 0 100 100" aria-hidden="true">
      <path d="${wobblyCircle(seed)}" class="badge-fill"/>
      <path d="${wobblyCircle(seed + 40, { jitter: 4.5 })}" class="badge-line"/>
      <path d="${wobblyCircle(seed + 90, { jitter: 5 })}" class="badge-line badge-line-2" transform="rotate(8 50 50)"/>
    </svg>
    <span class="badge-num" data-unit="${unit}">0</span>
    <span class="badge-label hand">${label}</span>`;
  return b;
}

export function initCounters(content) {
  const T = content.together;
  const start = new Date(T.start);
  const board = document.getElementById('counter');
  const since = document.getElementById('since-line');
  const cd = document.getElementById('countdown');
  if (!board || isNaN(start)) return;

  since.textContent = `since ${fmtDate(start)}`;

  board.append(
    badge('d', 'days', 3, true),
    el('span', 'badge-sep hand', '·'),
    badge('h', 'hours', 17),
    badge('m', 'minutes', 29),
    badge('s', 'seconds', 41)
  );
  board.querySelectorAll('.badge-sep').forEach((s) => s.setAttribute('aria-hidden', 'true'));
  const nums = Object.fromEntries([...board.querySelectorAll('.badge-num')].map((n) => [n.dataset.unit, n]));
  const label = el('p', 'sr-only');
  board.prepend(label);

  // countdown "ticket"
  const C = T.countdown || {};
  const target = new Date(C.date);
  let cdNums = null;
  if (cd && !isNaN(target)) {
    cd.innerHTML = `
      <div class="ticket">
        <div class="ticket-stamp">${flowerSVG({ size: 54, cls: 'stamp-flower' })}<span class="hand">${fmtDate(target).replace(/ \d{4}$/, '')}</span></div>
        <div class="ticket-body">
          <p class="ticket-label hand"></p>
          <p class="ticket-time"><span data-u="d">0</span><small class="hand">d</small> <span data-u="h">00</span><small class="hand">h</small> <span data-u="m">00</span><small class="hand">m</small> <span data-u="s">00</span><small class="hand">s</small></p>
          <p class="ticket-date serif-i">${new Intl.DateTimeFormat('en-IN', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(target)} IST</p>
        </div>
      </div>`;
    cd.querySelector('.ticket-label').textContent = C.label || '';
    cd.querySelector('.ticket-stamp').append(doodle('sparkle', 'ticket-spark'));
    cdNums = Object.fromEntries([...cd.querySelectorAll('[data-u]')].map((n) => [n.dataset.u, n]));
  }

  const render = () => {
    const now = Date.now();
    const t = split(now - start.getTime());
    nums.d.textContent = t.d.toLocaleString('en-IN');
    nums.h.textContent = pad(t.h);
    nums.m.textContent = pad(t.m);
    nums.s.textContent = pad(t.s);
    label.textContent = `Together for ${t.d} days, ${t.h} hours, ${t.m} minutes`;
    if (cdNums) {
      const left = target.getTime() - now;
      if (left <= 0) {
        cd.classList.add('is-done');
        cd.querySelector('.ticket-label').textContent = C.doneLabel || '♡';
      } else {
        const c = split(left);
        cdNums.d.textContent = c.d;
        cdNums.h.textContent = pad(c.h);
        cdNums.m.textContent = pad(c.m);
        cdNums.s.textContent = pad(c.s);
      }
    }
  };
  render();
  // align ticks to the wall-clock second
  setTimeout(() => { render(); setInterval(render, 1000); }, 1000 - (Date.now() % 1000));
}
