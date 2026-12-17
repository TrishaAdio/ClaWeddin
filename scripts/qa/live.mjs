// Smoke test of the deployed site: node scripts/qa/live.mjs [url]
import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';
const url = process.argv[2] || 'https://trishaadio.github.io/ClaWeddin/';
await mkdir('qa-report', { recursive: true });
const b = await chromium.launch();
for (const [name, viewport, mobile] of [['phone', { width: 390, height: 844 }, true], ['desktop', { width: 1440, height: 900 }, false]]) {
  const ctx = await b.newContext({ viewport, isMobile: mobile, hasTouch: mobile });
  const p = await ctx.newPage();
  const errors = [];
  const failed = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('response', (r) => { if (r.status() >= 400 && r.url().includes('github.io')) failed.push(`${r.status()} ${r.url()}`); });
  await p.goto(`${url}?guest=${encodeURIComponent('মৌসুমী')}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  await p.click('[data-gate-open]', { force: true });
  await p.waitForTimeout(3000);
  await writeFile(`qa-report/live-${name}.png`, await p.screenshot());
  await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } });
  await p.waitForTimeout(1500);
  const info = await p.evaluate(() => ({
    title: document.title,
    greeting: document.querySelector('.guest-greeting--hero')?.textContent,
    cssLoaded: getComputedStyle(document.body).backgroundColor,
    fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family).filter((v, i, a) => a.indexOf(v) === i),
    images: [...document.querySelectorAll('.pic img')].filter((i) => i.complete && i.naturalWidth).length + '/' + document.querySelectorAll('.pic img').length,
    tier: window.__wedding?.tier().tier,
    cardMode: document.querySelector('[data-card3d]')?.dataset.cardMode,
    unrevealed: document.querySelectorAll('[data-reveal]:not(.is-in)').length,
    sw: !!navigator.serviceWorker?.controller || 'registering',
  }));
  console.log(name, JSON.stringify(info));
  console.log('  errors:', errors.length ? errors : 'none', '| failed requests:', failed.length ? failed : 'none');
  await ctx.close();
}
await b.close();
