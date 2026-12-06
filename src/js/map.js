// Loaded lazily (dynamic import) when the map section approaches the viewport.
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { el, photoSlot, washi } from './ui.js';

const fmt = (d) => {
  const dt = new Date(d + (d.length <= 10 ? 'T12:00:00+05:30' : ''));
  return isNaN(dt)
    ? d
    : new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' }).format(dt);
};

const PIN_HTML = `
<svg class="pin-svg" viewBox="0 0 48 64" aria-hidden="true">
  <path class="pin-stem" d="M24 60 C 23 50 25 42 24 34"/>
  <ellipse cx="24" cy="61" rx="7" ry="2.2" fill="rgba(70,40,0,.28)"/>
  <use href="#am-fl" x="2" y="2" width="44" height="44"/>
</svg>`;

/** Points along a gently bowed curve between two lat/lngs, for a hand-drawn path. */
function arc(a, b, bow, n = 24) {
  const [x1, y1] = [a.lng, a.lat];
  const [x2, y2] = [b.lng, b.lat];
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const cx = mx - dy * bow, cy = my + dx * bow;
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2;
    const y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t * t * y2;
    out.push([y, x]);
  }
  return out;
}

function popupCard(p, i) {
  const card = el('article', 'scrap-card');
  const ph = photoSlot(p.photo, p.title, { cls: 'scrap-photo' });
  ph.append(washi(i % 2 ? 'leaf' : 'gold', 'top:-9px;left:50%;transform:translateX(-50%) rotate(-4deg);width:70px;height:22px'));
  card.append(ph);
  card.append(el('h3', 'scrap-title script', p.title));
  if (p.date) card.append(el('p', 'scrap-date hand', fmt(p.date)));
  if (p.memory) card.append(el('p', 'scrap-memory', p.memory));
  return card;
}

export function createMap(content, { onReady } = {}) {
  const P = content.places;
  const places = (P.items || [])
    .filter((p) => Number.isFinite(+p.lat) && Number.isFinite(+p.lng))
    .map((p, i) => ({ ...p, lat: +p.lat, lng: +p.lng, _i: i }));
  const ordered = [...places].sort((a, b) => String(a.date).localeCompare(String(b.date)));

  const map = L.map('map', {
    zoomControl: false,
    scrollWheelZoom: false, // don't hijack page scrolling
    attributionControl: true,
    zoomSnap: 0.5,
  });
  L.control.zoom({ position: 'bottomright' }).addTo(map);

  // OpenStreetMap tiles (CARTO now requires an API key); warmed to gold with CSS filters
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map);

  // enable wheel zoom only after the map is clicked/focused
  map.once('focus', () => map.scrollWheelZoom.enable());
  map.on('click', () => map.scrollWheelZoom.enable());

  const icon = L.divIcon({
    className: 'amaltas-pin',
    html: PIN_HTML,
    iconSize: [48, 64],
    iconAnchor: [24, 61],
    popupAnchor: [0, -50],
  });

  const markers = new Map();
  places.forEach((p) => {
    const m = L.marker([p.lat, p.lng], { icon, title: p.title, riseOnHover: true, keyboard: true })
      .addTo(map)
      .bindPopup(() => popupCard(p, p._i), { className: 'scrap-popup', maxWidth: 260, minWidth: 220, autoPanPadding: [30, 40] });
    markers.set(p.id ?? String(p._i), m);
  });

  // the dotted, hand-drawn route in date order
  for (let i = 0; i < ordered.length - 1; i++) {
    const pts = arc(ordered[i], ordered[i + 1], i % 2 ? 0.18 : -0.18);
    L.polyline(pts, { color: '#FFF7D6', weight: 6, opacity: 0.7, lineCap: 'round', interactive: false }).addTo(map);
    L.polyline(pts, { color: '#5E3B1C', weight: 2.6, dashArray: '1 9', lineCap: 'round', interactive: false, className: 'route' }).addTo(map);
  }

  if (places.length > 1) {
    map.fitBounds(L.latLngBounds(places.map((p) => [p.lat, p.lng])), { padding: [60, 60] });
  } else if (places.length === 1) {
    map.setView([places[0].lat, places[0].lng], 13);
  } else {
    map.setView(P.center || [22.5, 79], P.zoom || 5);
  }

  // ── pin mode: ?pinmode=1 → click the map to grab coordinates
  if (new URLSearchParams(location.search).get('pinmode') === '1') enablePinMode(map);

  const api = {
    flyTo(id) {
      const m = markers.get(id);
      if (!m) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const target = m.getLatLng();
      if (reduce) {
        map.setView(target, 15);
        m.openPopup();
      } else {
        map.closePopup();
        map.flyTo(target, 15, { duration: 1.6 });
        map.once('moveend', () => m.openPopup());
      }
    },
    invalidate: () => map.invalidateSize(),
  };
  onReady?.(api);
  return api;
}

function enablePinMode(map) {
  document.body.classList.add('pinmode');
  const banner = el('div', 'pinmode-banner hand');
  banner.innerHTML = '<strong>pin mode</strong> · click anywhere on the map to copy its coordinates';
  document.getElementById('map-paper').append(banner);

  const list = el('ol', 'pinmode-list');
  document.getElementById('map-paper').after(list);

  let temp = null;
  map.on('click', (e) => {
    const lat = +e.latlng.lat.toFixed(6);
    const lng = +e.latlng.lng.toFixed(6);
    const json = `"lat": ${lat},\n"lng": ${lng},`;
    const box = el('div', 'pinmode-pop');
    box.append(el('p', 'hand', 'this spot:'));
    box.append(el('code', '', json));
    const btn = el('button', 'pinmode-copy hand', 'copy');
    btn.type = 'button';
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(json);
        btn.textContent = 'copied ♡';
      } catch {
        btn.textContent = 'select & copy above';
      }
    });
    box.append(btn);
    if (temp) temp.remove();
    temp = L.circleMarker(e.latlng, { radius: 8, color: '#5E3B1C', weight: 2, fillColor: '#FFD21F', fillOpacity: 1 })
      .addTo(map)
      .bindPopup(box, { className: 'scrap-popup' })
      .openPopup();
    const li = el('li', '', `${lat}, ${lng}`);
    list.prepend(li);
  });
}
