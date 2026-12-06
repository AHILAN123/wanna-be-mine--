import { wobblyCircle } from './ui.js';
import { logoSprigSVG } from './amaltas.js';

// little hand-drawn icons for the mobile tab bar (24×24, stroked)
const ICONS = {
  home: '<path d="M4 11.5 L12 4.5 L20 11.5"/><path d="M6.2 10 V19.6 H17.8 V10"/><path d="M12 17.4 C 9.4 15.6 9 14 10 13.2 C 10.9 12.5 11.7 13 12 13.7 C 12.3 13 13.1 12.5 14 13.2 C 15 14 14.6 15.6 12 17.4 Z" class="fillme"/>',
  places: '<path d="M12 21 C 7.5 15.6 5.2 12.4 5.2 9.4 C 5.2 5.6 8.3 3 12 3 C 15.7 3 18.8 5.6 18.8 9.4 C 18.8 12.4 16.5 15.6 12 21 Z"/><circle cx="12" cy="9.4" r="2.6" class="fillme"/>',
  gallery: '<path d="M4.4 3.6 L19.4 4.4 L18.8 20.6 L3.8 19.8 Z"/><path d="M6.6 6 L17 6.5 L16.7 15.2 L6.3 14.7 Z"/><path d="M7.4 13.8 L10.4 10.6 L12.6 12.8 L14 11.4 L16.2 13.8"/>',
  reasons: '<path d="M8 3.5 H16"/><path d="M9 3.5 V5.8 C 6.4 6.8 5.4 8.6 5.4 10.6 V18.4 C 5.4 19.6 6.3 20.5 7.5 20.5 H16.5 C 17.7 20.5 18.6 19.6 18.6 18.4 V10.6 C 18.6 8.6 17.6 6.8 15 5.8 V3.5"/><path d="M12 16.6 C 9.8 15.1 9.4 13.7 10.3 13 C 11 12.4 11.7 12.8 12 13.4 C 12.3 12.8 13 12.4 13.7 13 C 14.6 13.7 14.2 15.1 12 16.6 Z" class="fillme"/>',
  letters: '<path d="M3.4 6.4 H20.6 V18.6 H3.4 Z"/><path d="M3.6 6.8 L12 13 L20.4 6.8"/><circle cx="12" cy="12.4" r="1.6" class="fillme"/>',
  gift: '<path d="M4.6 11 H19.4 V20.2 H4.6 Z"/><path d="M3.6 7.6 H20.4 V11 H3.6 Z"/><path d="M12 7.6 V20.2"/><path d="M12 7.4 C 9.6 3.2 6.2 4.6 8.4 7.4 M12 7.4 C 14.4 3.2 17.8 4.6 15.6 7.4"/>',
};

export function buildNav(content) {
  const B = content.birthday || {};
  const items = content.nav?.length ? content.nav : [
    { route: 'home', label: 'Home', short: 'Home' }, { route: 'places', label: 'Our Places', short: 'Places' },
    { route: 'gallery', label: 'Gallery', short: 'Gallery' }, { route: 'reasons', label: 'Reasons', short: 'Reasons' },
    { route: 'letters', label: 'Letters', short: 'Letters' }, { route: 'gift', label: 'Your Gift', short: 'Gift' },
  ];

  document.querySelector('.logo-sprig').innerHTML = logoSprigSVG();
  document.getElementById('logo-text').textContent = `${B.nickname || content.names?.her || ''}${B.logoSuffix || "'s Birthday ♡"}`;

  const tabs = document.getElementById('tabs');
  const bar = document.getElementById('tabbar');
  items.forEach((it, i) => {
    // desktop tab with a hand-drawn ring for the active state
    const a = document.createElement('a');
    a.className = 'tab hand';
    a.href = `#/${it.route}`;
    a.dataset.route = it.route;
    a.innerHTML = `<span class="tab-label"></span>
      <svg class="tab-ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="${wobblyCircle(200 + i * 7, { points: 10, jitter: 7 })}" pathLength="100"/>
      </svg>`;
    a.querySelector('.tab-label').textContent = it.label;
    tabs.append(a);

    // mobile tab: icon + short label
    const m = document.createElement('a');
    m.className = 'tb-item';
    m.href = `#/${it.route}`;
    m.dataset.route = it.route;
    m.innerHTML = `<span class="tb-icon">
        <svg class="tb-blob" viewBox="0 0 100 100" aria-hidden="true"><path d="${wobblyCircle(300 + i * 5, { points: 9, jitter: 9 })}"/></svg>
        <svg class="tb-glyph" viewBox="0 0 24 24" aria-hidden="true">${ICONS[it.route] || ICONS.home}</svg>
      </span><span class="tb-label hand"></span>`;
    m.querySelector('.tb-label').textContent = it.short || it.label;
    m.setAttribute('aria-label', it.label);
    bar.append(m);
  });

  return {
    setActive(route) {
      document.querySelectorAll('.tab, .tb-item').forEach((n) => {
        const on = n.dataset.route === route;
        n.classList.toggle('is-active', on);
        if (on) n.setAttribute('aria-current', 'page');
        else n.removeAttribute('aria-current');
      });
    },
  };
}
