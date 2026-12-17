/**
 * Hero petals + gold dust on a 2D canvas — HIGH tier only.
 * Budget: ≤40 particles on phones, ≤80 on desktop, DPR capped at 2, pre-rendered sprites,
 * one drawImage per particle per frame on the shared loop. Pauses off-screen.
 */
import { $ } from '../utils/dom.js';
import { loop } from '../core/loop.js';

function sprite(w, h, dpr, paint) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * dpr);
  c.height = Math.ceil(h * dpr);
  const g = c.getContext('2d');
  g.scale(dpr, dpr);
  paint(g, w, h);
  return c;
}
const petal = (a, b) => (g, w, h) => {
  const grad = g.createRadialGradient(w * 0.35, h * 0.3, 1, w / 2, h / 2, h * 0.6);
  grad.addColorStop(0, a);
  grad.addColorStop(1, b);
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(w / 2, 0);
  g.bezierCurveTo(w * 1.05, h * 0.25, w * 0.9, h * 0.8, w / 2, h);
  g.bezierCurveTo(w * 0.1, h * 0.8, -w * 0.05, h * 0.25, w / 2, 0);
  g.fill();
  g.strokeStyle = 'rgba(122,40,10,.25)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.moveTo(w / 2, h * 0.12);
  g.lineTo(w / 2, h * 0.88);
  g.stroke();
};

export function initParticles() {
  const host = $('[data-petals]');
  if (!host) return null;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  host.append(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const phone = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
  const count = phone ? 36 : 72;
  const sprites = [
    sprite(13, 20, dpr, petal('#FFD978', '#E5862A')),
    sprite(12, 18, dpr, petal('#F7B84A', '#C9521B')),
    sprite(11, 17, dpr, petal('#E04A5F', '#8E0E24')),
    sprite(12, 12, dpr, (g) => {
      const r = g.createRadialGradient(6, 6, 0, 6, 6, 6);
      r.addColorStop(0, 'rgba(255,246,206,1)');
      r.addColorStop(0.35, 'rgba(232,199,102,.75)');
      r.addColorStop(1, 'rgba(201,162,75,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 12, 12);
    }),
  ];
  let W = 0;
  let H = 0;
  const resize = () => {
    W = host.clientWidth;
    H = host.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  };
  resize();

  const spawn = (i, anywhere) => {
    const gold = i % 3 === 0;
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -24,
      vy: gold ? 8 + Math.random() * 12 : 20 + Math.random() * 26,
      vx: (Math.random() - 0.5) * 10,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 1.4,
      s: gold ? 0.5 + Math.random() * 0.9 : 0.6 + Math.random() * 0.6,
      sway: 10 + Math.random() * 26,
      ph: Math.random() * Math.PI * 2,
      a: gold ? 0.45 + Math.random() * 0.5 : 0.8,
      img: sprites[gold ? 3 : i % 3],
    };
  };
  const parts = Array.from({ length: count }, (_, i) => spawn(i, true));

  const tick = (now, dt) => {
    const t = Math.min(dt, 50) / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.ph += t * 1.3;
      p.y += p.vy * t;
      p.x += (p.vx + Math.sin(p.ph) * p.sway) * t;
      p.rot += p.vr * t;
      if (p.y > H + 30) parts[i] = spawn(i, false);
      const c = Math.cos(p.rot) * p.s;
      const s = Math.sin(p.rot) * p.s;
      ctx.globalAlpha = p.a;
      ctx.setTransform(c, s, -s, c, p.x * dpr, p.y * dpr);
      ctx.drawImage(p.img, -p.img.width / 2, -p.img.height / 2);
    }
  };

  let off = null;
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !off) off = loop.add(tick);
    else if (!e.isIntersecting && off) { off(); off = null; }
  });
  io.observe(host);
  let rt = 0;
  const onResize = () => { clearTimeout(rt); rt = setTimeout(resize, 200); };
  window.addEventListener('resize', onResize, { passive: true });

  return {
    destroy() {
      off?.();
      io.disconnect();
      window.removeEventListener('resize', onResize);
      canvas.remove();
    },
  };
}
