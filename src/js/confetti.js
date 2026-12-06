// One-shot confetti + petal burst on a temporary full-screen canvas.
const COLORS = ['#FFD21F', '#F2B93A', '#FFF3B0', '#E3A50B', '#FFE27A', '#7DB343', '#E9893A', '#FFFFFF'];

export function burst(x, y, { count = 110, spread = 1, petals = false, angle = -Math.PI / 2, power = 1 } = {}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  const n = window.innerWidth < 640 ? Math.round(count * 0.7) : count;
  const parts = Array.from({ length: n }, () => {
    const a = angle + (Math.random() - 0.5) * Math.PI * 1.25 * spread;
    const v = (380 + Math.random() * 520) * power;
    const kind = petals || Math.random() < 0.3 ? 'petal' : Math.random() < 0.5 ? 'rect' : 'dot';
    return {
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      size: 5 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 12,
      flip: Math.random() * Math.PI,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      kind,
      pc: Math.random() < 0.5 ? '#FFD21F' : '#FFE45C',
    };
  });

  let last = performance.now();
  const start = last;
  const tick = (now) => {
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    const age = (now - start) / 1000;
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = Math.max(0, Math.min(1, 3.2 - age));
    for (const p of parts) {
      p.vy += 900 * dt; // gravity
      p.vx *= 1 - 1.6 * dt; // air drag
      p.vy *= 1 - 1.1 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.flip += 6 * dt;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.abs(Math.cos(p.flip)) * 0.8 + 0.2);
      ctx.fillStyle = p.c;
      if (p.kind === 'rect') ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      else if (p.kind === 'dot') { ctx.beginPath(); ctx.arc(0, 0, p.size / 3, 0, Math.PI * 2); ctx.fill(); }
      else {
        const s = p.size;
        ctx.fillStyle = p.pc;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.9);
        ctx.bezierCurveTo(-s * 0.85, s * 0.5, -s * 0.9, -s * 0.7, 0, -s);
        ctx.bezierCurveTo(s * 0.9, -s * 0.7, s * 0.85, s * 0.5, 0, s * 0.9);
        ctx.fill();
      }
      ctx.restore();
    }
    if (age < 3.2) requestAnimationFrame(tick);
    else canvas.remove();
  };
  requestAnimationFrame(tick);
}
