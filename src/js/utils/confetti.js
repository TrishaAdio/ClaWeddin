/** Marigold-petal burst for RSVP success (lazy chunk). Capped: 60 petals on HIGH, 28 on
 *  MEDIUM, removed after ~3 s. Not loaded at all on LOW or with reduced motion. */
import { loop } from '../core/loop.js';

const COLORS = ['#F2B632', '#E5862A', '#B3122C', '#FFF1B8', '#C9A24B'];

export function burst(anchor, tier) {
  const count = tier === 'high' ? 60 : 28;
  const dpr = Math.min(window.devicePixelRatio || 1, tier === 'high' ? 2 : 1.5);
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  const r = anchor.getBoundingClientRect();
  const ox = r.left + r.width / 2;
  const oy = r.top + Math.min(r.height / 2, 120);
  const parts = Array.from({ length: count }, (_, i) => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.95;
    const v = 6 + Math.random() * 8;
    return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, s: 0.6 + Math.random() * 0.7, c: COLORS[i % COLORS.length], w: Math.random() * 6.28 };
  });
  let t0 = 0;
  const off = loop.add((now, dt) => {
    t0 ||= now;
    const k = Math.min(dt, 34) / 16.7;
    const life = now - t0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of parts) {
      p.vy += 0.24 * k;
      p.vx *= 0.986;
      p.vy *= 0.986;
      p.w += 0.09 * k;
      p.x += p.vx * k + Math.sin(p.w) * 0.7;
      p.y += p.vy * k;
      p.rot += p.vr * k;
      const c = Math.cos(p.rot) * p.s * dpr;
      const s = Math.sin(p.rot) * p.s * dpr;
      ctx.setTransform(c, s, -s, c, p.x * dpr, p.y * dpr);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    canvas.style.opacity = life > 2300 ? String(Math.max(0, 1 - (life - 2300) / 800)) : '1';
    if (life > 3100) { off(); canvas.remove(); }
  });
}
