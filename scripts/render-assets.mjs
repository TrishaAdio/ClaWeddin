/**
 * Renders share/download assets from the BUILT site with a headless browser, so the
 * Bengali text is shaped by the same fonts and CSS guests see.
 *
 *   npm run og     → public/media/og-image.jpg          (1200×630 link preview)
 *   npm run card   → public/media/invitation-card.jpg + .pdf (+ .json freshness stamp)
 *   npm run assets → both
 *
 * Needs a one-time `npx playwright install chromium`. Run `npm run build` first; the
 * script rebuilds afterwards so the page links to the fresh files.
 */
import { chromium } from 'playwright';
import { build, preview } from 'vite';
import sharp from 'sharp';
import crypto from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const what = process.argv[2] || 'all';
const config = (await import(pathToFileURL(`${ROOT}src/data/wedding.config.js`).href)).default;
const page = await import(pathToFileURL(`${ROOT}src/templates/page.js`).href);
const ctx = page.buildContext(config);
const out = (p) => `${ROOT}public${p}`;

await build({ root: ROOT, logLevel: 'warn' });
const server = await preview({ root: ROOT, preview: { port: 4321 }, logLevel: 'silent' });
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch();

async function open(width, height, query) {
  const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await p.goto(`${base}${query}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  return p;
}

if (what === 'og' || what === 'all') {
  const p = await open(1200, 630, '?nogate&tier=low&lang=bn');
  await p.addStyleTag({ content: `
    .topbar, .hero__scroll, .cd-pill, .toast { display: none !important; }
    .hero { min-height: 630px; padding: 40px 40px 56px; }
    .hero__names { grid-auto-flow: column; align-items: baseline; gap: .28em; font-size: 104px; }
    .line--and { font-size: .42em; }
    .hero__arch { width: 900px; bottom: -6%; }
    .hero__content { gap: 10px; }` });
  await p.waitForTimeout(3000); // let the hero intro transitions finish
  const png = await p.screenshot({ type: 'png' });
  await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toFile(out(config.site.ogImage));
  console.log('✓ OG image →', `public${config.site.ogImage}`);
  await p.close();
}

if (what === 'card' || what === 'all') {
  const p = await open(1200, 900, '?nogate&tier=low&lang=bn');
  await p.evaluate(() => {
    const tpl = document.getElementById('card-flat-tpl');
    const holder = document.createElement('div');
    holder.id = 'render-root';
    holder.append(tpl.content.cloneNode(true));
    // keep the SVG sprite (ornament symbols), drop everything else
    for (const el of [...document.body.children]) if (!el.classList.contains('sprite')) el.remove();
    document.body.append(holder);
    document.body.style.margin = '0';
    document.documentElement.style.background = '#2A0A12';
  });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  const card = await p.$('.flatcard');
  const box = await card.boundingBox();
  const png = await card.screenshot({ type: 'png' });
  await sharp(png).jpeg({ quality: 88, mozjpeg: true }).toFile(out(config.invitation.image));
  await p.emulateMedia({ media: 'screen' });
  await p.pdf({ path: out(config.invitation.pdf), width: '1200px', height: `${Math.ceil(box.height)}px`, printBackground: true, pageRanges: '1' });
  const hash = crypto.createHash('sha256').update(page.flatCardMarkup(ctx)).digest('hex').slice(0, 16);
  await writeFile(out('/media/invitation-card.json'), JSON.stringify({ hash, generated: new Date().toISOString() }, null, 2));
  console.log('✓ Card →', `public${config.invitation.image}`, `public${config.invitation.pdf}`);
  await p.close();
}

await browser.close();
await server.close();
await build({ root: ROOT, logLevel: 'warn' }); // relink to the fresh assets
console.log('✓ rebuilt dist/');
