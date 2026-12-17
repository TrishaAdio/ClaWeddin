// Captures README screenshots from the built site → docs/screenshots/*.jpg
// npm run build && node scripts/qa/screenshots.mjs
import { chromium } from 'playwright';
import { preview } from 'vite';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

await mkdir('docs/screenshots', { recursive: true });
const server = await preview({ preview: { port: 4190 }, logLevel: 'silent' });
const base = server.resolvedUrls.local[0];
const b = await chromium.launch();
const save = async (buf, name, width) => sharp(buf).resize({ width }).jpeg({ quality: 80, mozjpeg: true }).toFile(`docs/screenshots/${name}.jpg`);
const scrollTo = (p, y) => p.evaluate(async (y) => {
  const from = scrollY;
  for (let i = 1; i <= 10; i++) { window.scrollTo(0, from + ((y - from) * i) / 10); await new Promise((r) => requestAnimationFrame(r)); }
}, y);

// phone
let ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
let p = await ctx.newPage();
await p.goto(`${base}?guest=${encodeURIComponent('মৌসুমী')}`, { waitUntil: 'networkidle' });
await p.waitForTimeout(2200);
await save(await p.screenshot(), 'phone-gate', 390);
await p.click('[data-gate-open]', { force: true });
await p.waitForTimeout(3200);
await save(await p.screenshot(), 'phone-hero', 390);
for (const [id, name, extra] of [['invitation', 'phone-card', 0.55], ['countdown', 'phone-countdown', 0], ['events', 'phone-events', 0.1], ['venue', 'phone-venue', 0.1]]) {
  const y = await p.evaluate((id) => document.getElementById(id).getBoundingClientRect().top + scrollY, id);
  await scrollTo(p, y + extra * 844);
  await p.waitForTimeout(1600);
  await save(await p.screenshot(), name, 390);
}
await ctx.close();

// desktop
ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
p = await ctx.newPage();
await p.goto(`${base}?nogate`, { waitUntil: 'networkidle' });
await p.waitForTimeout(2500);
await save(await p.screenshot(), 'desktop-hero', 1200);
const card = await p.evaluate(() => document.querySelector('[data-card3d]').getBoundingClientRect().top + scrollY);
await scrollTo(p, card - 150 + 0.25 * 900);
await p.waitForTimeout(1000);
await save(await p.screenshot(), 'desktop-card-opening', 1200);
await scrollTo(p, card - 150 + 1.05 * 900);
await p.waitForTimeout(1000);
await save(await p.screenshot(), 'desktop-card-open', 1200);
const couple = await p.evaluate(() => document.querySelector('[data-couple-stage]').getBoundingClientRect().top + scrollY);
await scrollTo(p, couple - 120 + 0.95 * 900);
await p.waitForTimeout(1000);
await save(await p.screenshot(), 'desktop-couple', 1200);
const gal = await p.evaluate(() => document.querySelector('[data-gallery]').getBoundingClientRect().top + scrollY);
await scrollTo(p, gal + 0.9 * 900);
await p.waitForTimeout(1200);
await save(await p.screenshot(), 'desktop-gallery', 1200);
await ctx.close();

// royal night theme
ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => localStorage.setItem('wedding:theme', 'night'));
p = await ctx.newPage();
await p.goto(`${base}?nogate&lang=en`, { waitUntil: 'networkidle' });
await p.waitForTimeout(2500);
await save(await p.screenshot(), 'desktop-night-en', 1200);
await ctx.close();

await b.close();
await server.close();
console.log('✓ docs/screenshots');
