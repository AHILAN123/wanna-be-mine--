// A light canvas of amaltas petals drifting down: ~15 on desktop, ~8 on phones.
const COLORS = [
  ['#FFF1A0', '#FFD21F'],
  ['#FFF6B8', '#F7C51A'],
  ['#FFE98A', '#E8AE10'],
];

export function startPetals(canvas) {
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1;
  let petals = [];
  let raf = 0;
  let last = performance.now();

  const count = () => (window.innerWidth < 640 ? 8 : 15);

  const make = (initial) => {
    const size = 7 + Math.random() * 7;
    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : -20 - Math.random() * h * 0.3,
      size,
      vy: 18 + Math.random() * 22, // px / s
      drift: 10 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      freq: 0.4 + Math.random() * 0.5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 1.2,
      flip: Math.random() * Math.PI * 2,
      vflip: 1 + Math.random() * 1.6,
      c: COLORS[(Math.random() * COLORS.length) | 0],
    };
  };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = count();
    while (petals.length < n) petals.push(make(true));
    petals.length = n;
  };

  const drawPetal = (p) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    // tumbling: squash one axis to fake a 3D flip
    ctx.scale(1, 0.35 + Math.abs(Math.cos(p.flip)) * 0.65);
    const s = p.size;
    const g = ctx.createRadialGradient(0, s * 0.6, 0, 0, 0, s * 1.2);
    g.addColorStop(0, p.c[0]);
    g.addColorStop(1, p.c[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.9);
    ctx.bezierCurveTo(-s * 0.85, s * 0.5, -s * 0.9, -s * 0.7, 0, -s);
    ctx.bezierCurveTo(s * 0.9, -s * 0.7, s * 0.85, s * 0.5, 0, s * 0.9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(196,134,10,0.45)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.8);
    ctx.quadraticCurveTo(s * 0.08, 0, 0, -s * 0.85);
    ctx.stroke();
    ctx.restore();
  };

  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, w, h);
    for (const p of petals) {
      p.phase += p.freq * dt;
      p.y += p.vy * dt;
      p.x += Math.sin(p.phase) * p.drift * dt + 6 * dt; // a whisper of breeze to the right
      p.rot += p.vr * dt;
      p.flip += p.vflip * dt;
      if (p.y > h + 24 || p.x > w + 30) Object.assign(p, make(false));
      drawPetal(p);
    }
    raf = requestAnimationFrame(tick);
  };

  const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
}
