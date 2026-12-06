// Hand-built amaltas (Cassia fistula) illustration, drawn as layered inline SVG.
// Palette sampled from the reference photo: lemon-gold petals, deep gold shadows,
// olive-green stamens, glossy leaf green, grey-brown bark.

export const PALETTE = {
  petalLight: '#FFF4A3',
  petal: '#FFE02E',
  petalDeep: '#F2C10F',
  gold: '#E3A50B',
  goldDeep: '#C4860A',
  stamen: '#7C8A2B',
  anther: '#8A5A1A',
  bud: '#E8D24A',
  budGreen: '#B6BE3E',
  leaf: '#7DB343',
  leafDeep: '#3F7A2A',
  bark: '#8A6F52',
  barkDeep: '#5E4935',
};

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => Math.round(n * 10) / 10;

// One obovate, slightly cupped petal pointing "up" from the origin.
const PETAL =
  'M0 0 C -6.5 -3.5 -9.5 -12 -5.5 -16.5 C -2.5 -19.5 2.8 -19.4 5.6 -16.4 C 9.4 -12 6.4 -3.6 0 0 Z';
const PETAL_VEIN = 'M0 -1.5 C -0.6 -6 -0.4 -10.5 0.4 -15.2';

/** <defs> shared by every amaltas SVG on the page (gradients + flower/bud/leaf symbols). */
export function defsMarkup() {
  const P = PALETTE;
  const petals = (id, fill, stroke, veins = true, scaleJitter = [1, 0.94, 1.04, 0.9, 0.98]) =>
    [0, 1, 2, 3, 4]
      .map((i) => {
        const ang = i * 72 + (i % 2 ? 4 : -3);
        return `<g transform="rotate(${ang}) scale(${scaleJitter[i]})"><path d="${PETAL}" fill="${fill}" stroke="${stroke}" stroke-width="0.5"/>${
          veins ? `<path d="${PETAL_VEIN}" stroke="${P.gold}" stroke-width="0.45" fill="none" opacity="0.55"/>` : ''
        }</g>`;
      })
      .join('');

  const stamens = `
    <path d="M0 0 Q 7 5 5.5 13.5" stroke="${P.stamen}" stroke-width="0.9" fill="none" stroke-linecap="round"/>
    <path d="M0 0 Q 2 7 -1 14.5" stroke="${P.stamen}" stroke-width="0.9" fill="none" stroke-linecap="round"/>
    <path d="M0 0 Q -6 5 -6.5 12" stroke="${P.stamen}" stroke-width="0.9" fill="none" stroke-linecap="round"/>
    <ellipse cx="5.5" cy="14" rx="1.3" ry="0.9" fill="${P.anther}"/>
    <ellipse cx="-1" cy="15" rx="1.3" ry="0.9" fill="${P.anther}"/>
    <ellipse cx="-6.5" cy="12.5" rx="1.2" ry="0.9" fill="${P.anther}"/>
    <g stroke="${P.gold}" stroke-width="0.8" stroke-linecap="round">
      <path d="M0 0 l2.6 -3.4"/><path d="M0 0 l-2.8 -3"/><path d="M0 0 l0.4 -4"/><path d="M0 0 l3.6 -0.6"/><path d="M0 0 l-3.6 -0.4"/>
    </g>
    <circle r="2.1" fill="${P.goldDeep}"/>`;

  return `
  <defs>
    <radialGradient id="am-petal" cx="50%" cy="85%" r="85%">
      <stop offset="0" stop-color="${P.petalLight}"/>
      <stop offset="0.45" stop-color="${P.petal}"/>
      <stop offset="1" stop-color="${P.petalDeep}"/>
    </radialGradient>
    <radialGradient id="am-petal-back" cx="50%" cy="80%" r="90%">
      <stop offset="0" stop-color="#F6CF2A"/>
      <stop offset="1" stop-color="${P.gold}"/>
    </radialGradient>
    <radialGradient id="am-bud" cx="35%" cy="30%" r="75%">
      <stop offset="0" stop-color="#FFF6A8"/>
      <stop offset="0.5" stop-color="${P.bud}"/>
      <stop offset="1" stop-color="${P.budGreen}"/>
    </radialGradient>
    <linearGradient id="am-leaf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#A6CF5B"/>
      <stop offset="0.55" stop-color="${P.leaf}"/>
      <stop offset="1" stop-color="${P.leafDeep}"/>
    </linearGradient>
    <linearGradient id="am-bark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#A48A6B"/>
      <stop offset="1" stop-color="${P.barkDeep}"/>
    </linearGradient>

    <!-- open flower, front-facing -->
    <symbol id="am-fl" viewBox="-20 -20 40 40" overflow="visible">
      ${petals('f', 'url(#am-petal)', '#D9A20A')}
      ${stamens}
    </symbol>
    <!-- open flower, deeper gold (back layer) -->
    <symbol id="am-fl-back" viewBox="-20 -20 40 40" overflow="visible">
      ${petals('b', 'url(#am-petal-back)', '#B8800A', false)}
      <circle r="2.2" fill="${P.goldDeep}"/>
    </symbol>
    <!-- flower seen from the side: a cupped trio of petals -->
    <symbol id="am-fl-side" viewBox="-20 -20 40 40" overflow="visible">
      <path d="M0 2 C -11 0 -15 -9 -10 -14 C -6 -17 -2 -12 0 -6 Z" fill="url(#am-petal)" stroke="#D9A20A" stroke-width="0.5"/>
      <path d="M0 2 C 11 0 15 -9 10 -14 C 6 -17 2 -12 0 -6 Z" fill="url(#am-petal)" stroke="#D9A20A" stroke-width="0.5"/>
      <path d="M0 3 C -6 -2 -6 -13 0 -16 C 6 -13 6 -2 0 3 Z" fill="${P.petal}" stroke="#D9A20A" stroke-width="0.5"/>
      <path d="M0 3 Q 4 8 2.5 13" stroke="${P.stamen}" stroke-width="0.9" fill="none"/>
      <ellipse cx="2.5" cy="13.5" rx="1.2" ry="0.8" fill="${P.anther}"/>
    </symbol>
    <!-- buds -->
    <symbol id="am-bud" viewBox="-6 -6 12 12" overflow="visible">
      <ellipse rx="4" ry="4.6" fill="url(#am-bud)" stroke="#A9A23A" stroke-width="0.4"/>
      <path d="M-1.8 -3.2 Q -3 0 -1.4 3" stroke="#fff" stroke-width="0.8" opacity="0.55" fill="none"/>
    </symbol>
    <symbol id="am-bud-open" viewBox="-8 -8 16 16" overflow="visible">
      <path d="M0 5 C -6 3 -7 -4 -2.5 -6.5 C 0 -7.6 1 -4 0 5 Z" fill="${P.petal}" stroke="#D2A00C" stroke-width="0.4"/>
      <path d="M0 5 C 6 3 7 -4 2.5 -6.5 C 0 -7.6 -1 -4 0 5 Z" fill="${P.petalDeep}" stroke="#D2A00C" stroke-width="0.4"/>
    </symbol>
    <!-- a single leaflet (amaltas leaflets are ovate with a pointed tip) -->
    <symbol id="am-leaflet" viewBox="0 -10 44 20" overflow="visible">
      <path d="M0 0 C 8 -9 28 -10 44 0 C 28 10 8 9 0 0 Z" fill="url(#am-leaf)" stroke="${P.leafDeep}" stroke-width="0.6"/>
      <path d="M1 0 C 15 -1 30 -0.6 42 0" stroke="#D8EBA0" stroke-width="0.8" fill="none" opacity="0.75"/>
      <path d="M12 -0.4 l5 -4.5 M20 -0.4 l5 -4.6 M28 -0.3 l4.6 -4 M12 0.4 l5 4.4 M20 0.4 l5 4.5 M28 0.3 l4.6 4" stroke="#CFE596" stroke-width="0.45" opacity="0.5"/>
    </symbol>
  </defs>`;
}

/** A pinnate (paired-leaflet) leaf, drawn along a curving rachis. */
export function leafMarkup(x, y, angle, { pairs = 5, size = 1, r = Math.random } = {}) {
  const len = 34 * pairs * size;
  let out = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)})">`;
  out += `<path d="M0 0 Q ${f(len * 0.5)} ${f(len * 0.06)} ${f(len)} 0" stroke="${PALETTE.leafDeep}" stroke-width="${f(1.6 * size)}" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < pairs; i++) {
    const t = (i + 0.7) / pairs;
    const px = len * t;
    const py = len * 0.06 * 4 * t * (1 - t) * 0.5;
    const s = size * (0.75 + 0.35 * Math.sin(Math.PI * (0.25 + t * 0.6))) * (0.92 + r() * 0.16);
    const a1 = -48 + (r() - 0.5) * 14;
    const a2 = 48 + (r() - 0.5) * 14;
    out += `<use href="#am-leaflet" transform="translate(${f(px)} ${f(py)}) rotate(${f(a1)}) scale(${f(s)})" width="44" height="20" x="0" y="-10"/>`;
    out += `<use href="#am-leaflet" transform="translate(${f(px)} ${f(py)}) rotate(${f(a2)}) scale(${f(s)} ${f(-s)})" width="44" height="20" x="0" y="-10"/>`;
  }
  return out + '</g>';
}

/**
 * One hanging raceme: open flowers on longish pedicels near the top, thinning out,
 * then half-open flowers and round buds tapering to the tip. Returns inner SVG markup.
 */
function chainInner(x0, y0, length, { r, back = false, scale = 1 }) {
  const dx = (r() - 0.5) * length * 0.18;
  const cx = x0 + dx * 0.3 + (r() - 0.5) * 14;
  const x1 = x0 + dx;
  const y1 = y0 + length;
  const pt = (t) => ({
    x: (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1,
    y: (1 - t) ** 2 * y0 + 2 * (1 - t) * t * (y0 + length * 0.5) + t * t * y1,
  });
  let g = `<path d="M${f(x0)} ${f(y0)} Q ${f(cx)} ${f(y0 + length * 0.5)} ${f(x1)} ${f(y1)}" stroke="${back ? '#9A9441' : '#7E8A2E'}" stroke-width="${back ? 1 : 1.3}" fill="none" stroke-linecap="round"/>`;

  const flowers = [];
  const pedicels = [];
  const openEnd = 0.58 + r() * 0.12;
  let t = 0.03 + r() * 0.03;
  let i = 0;
  while (t < 0.985) {
    const p = pt(t);
    const side = i % 2 ? 1 : -1;
    if (t < openEnd) {
      // open flowers: long pedicels fanning out, biggest near the top
      const k = t / openEnd;
      const reach = (9 + r() * 11) * scale * (1 - k * 0.45);
      const fx = p.x + side * reach;
      const fy = p.y + (5 + r() * 6) * scale;
      const s = scale * (back ? 0.56 : 0.7) * (1.05 - k * 0.35) * (0.86 + r() * 0.26);
      pedicels.push(`<path d="M${f(p.x)} ${f(p.y)} Q ${f(p.x + side * reach * 0.55)} ${f(p.y)} ${f(fx)} ${f(fy)}" stroke="#8C9A3A" stroke-width="0.7" fill="none"/>`);
      const kind = back ? 'am-fl-back' : r() < 0.25 ? 'am-fl-side' : 'am-fl';
      flowers.push(`<use href="#${kind}" width="40" height="40" x="-20" y="-20" transform="translate(${f(fx)} ${f(fy)}) rotate(${f((r() - 0.5) * 80 + side * 12)}) scale(${f(s)})"/>`);
      t += (11 + r() * 6) / length * (back ? 1.15 : 1);
    } else {
      const tt = (t - openEnd) / (1 - openEnd);
      const reach = (5 + r() * 5) * scale * (1 - tt * 0.7);
      const fx = p.x + side * reach;
      const fy = p.y + 3 * scale;
      const s = scale * (1.15 - tt * 0.7) * (back ? 0.8 : 1);
      const kind = tt < 0.3 && !back ? 'am-bud-open' : 'am-bud';
      const w = kind === 'am-bud' ? 12 : 16;
      pedicels.push(`<path d="M${f(p.x)} ${f(p.y)} L ${f(fx)} ${f(fy)}" stroke="#8C9A3A" stroke-width="0.6"/>`);
      flowers.push(`<use href="#${kind}" width="${w}" height="${w}" x="${-w / 2}" y="${-w / 2}" transform="translate(${f(fx)} ${f(fy)}) rotate(${f((r() - 0.5) * 40)}) scale(${f(s)})"/>`);
      t += (7 + r() * 3) / length;
    }
    i++;
  }
  // lower flowers first so upper, larger ones overlap them
  g += pedicels.join('') + flowers.reverse().join('');
  return g;
}

/** A chain wrapped in its own little SVG so it can sway as a cheap, GPU-composited layer. */
function chainLayer(x0, y0, length, opts) {
  const pad = 34 * (opts.scale || 1);
  const w = Math.ceil(length * 0.2 + pad * 2 + 30);
  const h = Math.ceil(length + pad);
  const left = Math.round(x0 - w / 2);
  const top = Math.round(y0 - 4);
  const r = opts.r;
  const dur = f(5.5 + r() * 4.5);
  const amp = f((opts.back ? 1 : 1.7) + r() * 1.5);
  const delay = f(-r() * 9);
  return `<svg class="chain sway${opts.back ? ' chain-back' : ''}" viewBox="${left} ${top} ${w} ${h}" width="${w}" height="${h}"
    style="left:${left}px;top:${top}px;--sway-d:${dur}s;--sway-a:${amp}deg;animation-delay:${delay}s" aria-hidden="true" focusable="false">${chainInner(x0, y0, length, opts)}</svg>`;
}

/** Full-width hanging garland: back chains, a bark branch with leaves, front chains. Returns HTML. */
export function garlandSVG(width, { seed = 7, height } = {}) {
  const r = rng(seed);
  const mobile = width < 640;
  const H = height ?? (mobile ? 330 : 470);
  const maxLen = H - 50;
  const branchY = (x) => 14 + Math.sin((x / width) * Math.PI * 2.2 + 0.6) * 10 + (x / width) * 6;

  let branch = `M -20 ${f(branchY(-20) - 6)}`;
  for (let x = 0; x <= width + 40; x += 40) branch += ` Q ${f(x - 20)} ${f(branchY(x - 20) - 9 + r() * 3)} ${f(x)} ${f(branchY(x) - 6)}`;
  let lower = '';
  for (let x = width + 40; x >= -20; x -= 40) lower += ` Q ${f(x + 20)} ${f(branchY(x + 20) + 9 + r() * 3)} ${f(x)} ${f(branchY(x) + 6)}`;
  branch += ` L ${f(width + 40)} ${f(branchY(width + 40) + 6)}` + lower + ' Z';

  const backCount = Math.max(8, Math.round(width / (mobile ? 36 : 62)));
  const frontCount = Math.max(8, Math.round(width / (mobile ? 40 : 84)));
  const sc = mobile ? 0.88 : 1.14;

  let back = '';
  for (let i = 0; i < backCount; i++) {
    const x = ((i + 0.5 + (r() - 0.5) * 0.6) / backCount) * width;
    const edge = Math.abs(x / width - 0.5) * 2;
    const len = maxLen * (0.3 + edge * 0.3 + r() * 0.35);
    back += chainLayer(x, branchY(x) + 2, len, { r, back: true, scale: sc * 0.9 });
  }

  let leaves = '';
  const leafCount = Math.round(width / (mobile ? 80 : 84));
  for (let i = 0; i < leafCount; i++) {
    const x = ((i + r()) / leafCount) * width;
    leaves += leafMarkup(x, branchY(x), 20 + r() * 140, { pairs: 3 + Math.floor(r() * 3), size: (mobile ? 0.48 : 0.78) + r() * 0.22, r });
  }
  let twigs = '';
  for (let i = 0; i < width / 60; i++) {
    const x = r() * width;
    twigs += `<path d="M${f(x)} ${f(branchY(x) - 2)} q ${f(8 + r() * 8)} ${f(-3 + r() * 2)} ${f(18 + r() * 10)} ${f(-1 + r() * 3)}" stroke="#C8B396" stroke-width="0.8" fill="none" opacity="0.6"/>`;
  }

  let front = '';
  for (let i = 0; i < frontCount; i++) {
    const x = ((i + 0.5 + (r() - 0.5) * 0.7) / frontCount) * width;
    // a "valley": long chains at the sides, short in the middle, to frame the names
    const edge = Math.abs(x / width - 0.5) * 2;
    const len = maxLen * ((mobile ? 0.4 : 0.28) + edge * edge * 0.5 + r() * 0.22);
    front += chainLayer(x, branchY(x) + 3, Math.min(len, maxLen), { r, scale: sc });
  }

  return `
  <div class="garland-back">${back}</div>
  <svg class="garland-branch" viewBox="0 0 ${width} 220" width="${width}" height="220" aria-hidden="true" focusable="false">
    <path d="${branch}" fill="url(#am-bark)"/>${twigs}${leaves}
  </svg>
  <div class="garland-front">${front}</div>`;
}

/** A small framing sprig for section corners: a short branch with leaves + one chain. */
export function cornerSprigSVG({ seed = 3, flip = false, flowers = true, size = 220 } = {}) {
  const r = rng(seed);
  let leaves = '';
  leaves += leafMarkup(8, 14, 32, { pairs: 5, size: 0.95, r });
  leaves += leafMarkup(10, 10, 70, { pairs: 4, size: 0.8, r });
  leaves += leafMarkup(14, 16, 6, { pairs: 3, size: 0.7, r });
  const chain = flowers ? chainInner(70, 30, 150, { r, scale: 0.9 }) : '';
  return `<svg class="sprig${flip ? ' sprig-flip' : ''}" viewBox="0 0 ${size} ${size}" aria-hidden="true" focusable="false">
    <path d="M-10 4 Q 40 18 92 30" stroke="url(#am-bark)" stroke-width="7" stroke-linecap="round" fill="none"/>
    ${chain}${leaves}
  </svg>`;
}

/** A single flower as a standalone SVG (pins, seals, footer drift). */
export function flowerSVG({ cls = '', size = 40, variant = 'am-fl' } = {}) {
  return `<svg class="${cls}" viewBox="-21 -21 42 42" width="${size}" height="${size}" aria-hidden="true" focusable="false"><use href="#${variant}" x="-20" y="-20" width="40" height="40"/></svg>`;
}

/** Insert the shared gradients/symbols once per page. Must not be display:none (gradients break). */
export function injectDefs() {
  if (document.getElementById('am-sprite')) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = `<svg id="am-sprite" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">${defsMarkup()}</svg>`;
  document.body.prepend(wrap.firstElementChild);
}

/**
 * A garland draped along the top of an arch-shaped frame: flower clusters following the
 * curve, with short chains dripping over the photo edge. width/height = the frame box.
 */
export function archGarlandSVG(width, height, { seed = 5 } = {}) {
  const r = rng(seed);
  const pad = 40;
  const W = width + pad * 2;
  const H = Math.round(height * 0.62) + pad;
  const cx = W / 2;
  const rx = width / 2;
  const ry = Math.min(height * 0.36, rx * 0.95); // matches the CSS arch radius
  const cy = pad + ry;
  const onArc = (deg) => {
    const a = (deg * Math.PI) / 180;
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  };

  let back = '';
  let leaves = '';
  let front = '';
  // leaves tucked along the arch, pointing outward
  for (let d = 196; d <= 344; d += 22 + r() * 10) {
    const p = onArc(d);
    leaves += leafMarkup(p.x, p.y, d + (r() - 0.5) * 30, { pairs: 3, size: 0.42 + r() * 0.12, r });
  }
  // dripping chains
  const drips = [214, 238, 262, 278, 302, 326];
  drips.forEach((d, i) => {
    const p = onArc(d + (r() - 0.5) * 6);
    const len = (i === 2 || i === 3 ? 30 : 46) + r() * 46;
    front += `<g class="drip" style="--sway-d:${f(4.5 + r() * 3)}s;--sway-a:${f(2 + r() * 2)}deg;animation-delay:${f(-r() * 6)}s">${chainInner(p.x, p.y, len, { r, scale: 0.62 })}</g>`;
  });
  // dense flower festoon along the curve
  for (let d = 192; d <= 348; d += 5.5) {
    const p = onArc(d);
    const off = (r() - 0.5) * 12;
    const kind = r() < 0.18 ? 'am-fl-side' : 'am-fl';
    const s = 0.42 + r() * 0.2;
    const target = r() < 0.35 ? 'back' : 'front';
    const u = `<use href="#${target === 'back' ? 'am-fl-back' : kind}" width="40" height="40" x="-20" y="-20" transform="translate(${f(p.x + off * 0.4)} ${f(p.y + off)}) rotate(${f((r() - 0.5) * 90)}) scale(${f(s)})"/>`;
    if (target === 'back') back += u; else front += u;
  }
  // buds peeking out
  for (let d = 200; d <= 340; d += 16) {
    const p = onArc(d);
    front += `<use href="#am-bud" width="12" height="12" x="-6" y="-6" transform="translate(${f(p.x + (r() - 0.5) * 18)} ${f(p.y - 6 - r() * 8)}) scale(${f(0.7 + r() * 0.4)})"/>`;
  }
  return `<svg class="arch-garland" viewBox="0 0 ${f(W)} ${f(H)}" width="${f(W)}" height="${f(H)}" style="left:${-pad}px;top:${-pad}px" aria-hidden="true" focusable="false">
    <g opacity="0.85">${back}</g>${leaves}${front}
  </svg>`;
}

/** Leaves tucked into a frame corner. */
export function cornerLeavesSVG({ seed = 9, flip = false } = {}) {
  const r = rng(seed);
  return `<svg class="corner-leaves${flip ? ' is-flip' : ''}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    ${leafMarkup(18, 102, -62, { pairs: 4, size: 0.62, r })}
    ${leafMarkup(18, 102, -18, { pairs: 3, size: 0.55, r })}
    <use href="#am-fl" width="40" height="40" x="-20" y="-20" transform="translate(22 98) scale(0.55)"/>
    <use href="#am-bud" width="12" height="12" x="-6" y="-6" transform="translate(40 92) scale(0.8)"/>
  </svg>`;
}

/** Tiny sprig for the header logo. */
export function logoSprigSVG() {
  const r = rng(77);
  return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    ${leafMarkup(6, 14, 30, { pairs: 3, size: 0.42, r })}
    <path d="M4 10 Q 20 14 34 22" stroke="url(#am-bark)" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${chainInner(30, 20, 34, { r, scale: 0.55 })}
  </svg>`;
}
