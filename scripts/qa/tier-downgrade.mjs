import { chromium } from 'playwright';
import { preview } from 'vite';
const server = await preview({ preview: { port: 4182 }, logLevel: 'silent' });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
const p = await ctx.newPage();
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));
await p.goto(server.resolvedUrls.local[0] + '?tier=high', { waitUntil: 'networkidle' });
await p.click('[data-gate-open]', { force: true });
await p.waitForTimeout(4000);
const before = await p.evaluate(() => ({ tier: window.__wedding.tier().tier, canvas: !!document.querySelector('.hero__petals canvas'), lenis: document.documentElement.classList.contains('lenis') }));
const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 30 });
const timeline = [];
for (let i = 0; i < 14; i++) {
  await p.mouse.wheel(0, 260);
  await p.waitForTimeout(700);
  timeline.push(await p.evaluate(() => document.documentElement.dataset.tier));
}
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
await p.waitForTimeout(500);
const after = await p.evaluate(() => ({ info: window.__wedding.tier(), canvas: !!document.querySelector('.hero__petals canvas'), cssPetals: document.querySelectorAll('.css-petal').length, lenis: document.documentElement.classList.contains('lenis'), cursor: !!document.querySelector('.cursor') }));
console.log('before', JSON.stringify(before));
console.log('tier over time', timeline.join(' → '));
console.log('after', JSON.stringify(after));
console.log(errors.length ? errors : 'no errors');
await b.close();
await server.close();
