// Scripted scroll through the whole page with CPU/network throttling; measures rAF FPS.
import { chromium } from 'playwright';
import { preview } from 'vite';
const [w = '390', h = '844', cpu = '4'] = process.argv.slice(2);
const server = await preview({ preview: { port: 4181 }, logLevel: 'silent' });
const base = server.resolvedUrls.local[0];
const b = await chromium.launch({ args: ['--enable-gpu-rasterization', '--ignore-gpu-blocklist'] });
const results = [];
const modes = process.argv[5] ? process.argv[5].split(',') : ['', '?tier=medium', '?tier=low'];
for (const q of modes) {
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, isMobile: +w < 800, hasTouch: +w < 800 });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 562.5, downloadThroughput: (1.44 * 1024 * 1024) / 8, uploadThroughput: (675 * 1024) / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: +cpu });
  const t0 = Date.now();
  await p.goto(base + q, { waitUntil: 'load', timeout: 120000 });
  const loadMs = Date.now() - t0;
  await p.waitForTimeout(1500);
  const gate = await p.$('[data-gate-open]');
  if (gate && await gate.isVisible()) await gate.click({ force: true });
  await p.waitForTimeout(3500);
  const r = await p.evaluate(async () => {
    const longTasks = [];
    try { new PerformanceObserver((l) => l.getEntries().forEach((e) => longTasks.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: false }); } catch {}
    const total = document.documentElement.scrollHeight - innerHeight;
    const speed = 1.4; // px per ms ≈ a brisk thumb scroll
    const frames = [];
    let last = performance.now();
    const start = last;
    await new Promise((resolve) => {
      const step = (now) => {
        frames.push(now - last);
        last = now;
        const y = Math.min(total, (now - start) * speed);
        window.scrollTo(0, y);
        if (y >= total) resolve(); else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    const ms = performance.now() - start;
    const sorted = frames.slice(1).sort((a, b) => a - b);
    return {
      fps: Math.round((frames.length * 1000) / ms),
      p95: Math.round(sorted[Math.floor(sorted.length * 0.95)]),
      over33: `${((sorted.filter((f) => f > 33.4).length / sorted.length) * 100).toFixed(1)}%`,
      longTasks: longTasks.length, worstLongTask: Math.max(0, ...longTasks),
      tier: window.__wedding.tier(),
    };
  });
  results.push({ mode: q || 'auto', cpu: `${cpu}x`, load: `${(loadMs / 1000).toFixed(1)}s`, ...r, tier: `${r.tier.tier} (${r.tier.reasons.join(',') || 'boot'}, probe ${r.tier.fps}fps)` });
  await ctx.close();
}
console.table(results);
await b.close();
await server.close();
