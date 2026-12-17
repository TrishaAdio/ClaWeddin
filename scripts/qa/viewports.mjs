import { chromium } from 'playwright';
import { preview } from 'vite';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
// Every target viewport + low tier + EN + night + reduced motion: console errors,
// horizontal overflow, un-revealed content; full-page shots in qa-report/.
await mkdir('qa-report', { recursive: true });
const server = await preview({ preview: { port: 4176 }, logLevel: 'silent' });
const base = server.resolvedUrls.local[0];
const b = await chromium.launch();
const cases = [
  ['360x640', 360, 640, '', {}],
  ['390x844-low', 390, 844, '?tier=low', {}],
  ['412x915-en', 412, 915, '?lang=en', {}],
  ['768x1024', 768, 1024, '', {}],
  ['1024x768', 1024, 768, '', {}],
  ['1440x900-night', 1440, 900, '?nogate', { night: true }],
  ['1920x1080', 1920, 1080, '?nogate', {}],
  ['390-reduced', 390, 844, '', { reduced: true }],
];
for (const [name, w, h, q, opt] of cases) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800, reducedMotion: opt.reduced ? 'reduce' : 'no-preference' });
  if (opt.night) await ctx.addInitScript(() => localStorage.setItem('wedding:theme', 'night'));
  const p = await ctx.newPage();
  const logs = [];
  p.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') logs.push(`console: ${m.text()}`); });
  const t0 = Date.now();
  await p.goto(base + q, { waitUntil: 'networkidle' });
  await p.waitForTimeout(1200);
  const gate = await p.$('[data-gate-open]');
  if (gate && await gate.isVisible()) await gate.click({ force: true });
  await p.waitForTimeout(1800);
  // walk the page to trigger reveals and lazy content
  await p.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(innerHeight * 0.6)) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  await p.waitForTimeout(800);
  const info = await p.evaluate(() => {
    // decorative layers are clipped by overflow:clip on purpose; report anything else
    const wide = [...document.querySelectorAll('body *')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.right > document.documentElement.clientWidth + 1 && !(el instanceof SVGElement) && !el.closest('.hero__bg, .hero__arch, .gallery, .ambient, .fringe, .sprite, .lightbox, .cursor, .story__line, .foil') && getComputedStyle(el).position !== 'fixed';
    }).slice(0, 5).map((el) => `${el.tagName}.${String(el.className).slice(0, 30)} r=${Math.round(el.getBoundingClientRect().right)}`);
    return {
      tier: document.documentElement.dataset.tier, motion: document.documentElement.dataset.motion, lang: document.documentElement.lang, theme: document.documentElement.dataset.theme,
      scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth, height: document.documentElement.scrollHeight,
      unrevealed: [...document.querySelectorAll('[data-reveal]:not(.is-in)')].length, wide,
    };
  });
  console.log(name, JSON.stringify(info), `${Date.now() - t0}ms`, logs.length ? `\n  ${logs.join('\n  ')}` : '');
  if (!/1920|1440/.test(name)) {
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(300);
    const shot = await p.screenshot({ fullPage: true });
    await sharp(shot).resize({ width: Math.round(w / 2) }).jpeg({ quality: 70 }).toFile(`qa-report/page-${name}.jpg`);
  }
  await ctx.close();
}
await b.close();
await server.close();
