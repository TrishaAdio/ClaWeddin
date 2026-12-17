import lighthouse from 'lighthouse';
import { preview } from 'vite';
import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';
// npm run build && node scripts/qa/lighthouse.mjs [mobile|desktop] ["?nogate"]
// Lighthouse's default mobile preset: Moto G Power-class device, slow 4G, 4× CPU slowdown.
const [mode = 'mobile', query = ''] = process.argv.slice(2);
const server = await preview({ preview: { port: 4180 }, logLevel: 'silent' });
const url = server.resolvedUrls.local[0] + query;
const browser = await chromium.launch({ args: ['--remote-debugging-port=9333'] });
const chrome = { kill: () => browser.close() };
const flags = { port: 9333, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] };
const config = mode === 'desktop'
  ? (await import('lighthouse/core/config/desktop-config.js')).default
  : undefined;
const runs = [];
for (let i = 0; i < 3; i++) {
  const r = await lighthouse(url, flags, config);
  const a = r.lhr.audits;
  runs.push({
    perf: Math.round(r.lhr.categories.performance.score * 100),
    a11y: Math.round(r.lhr.categories.accessibility.score * 100),
    bp: Math.round(r.lhr.categories['best-practices'].score * 100),
    seo: Math.round(r.lhr.categories.seo.score * 100),
    FCP: a['first-contentful-paint'].displayValue,
    LCP: a['largest-contentful-paint'].displayValue,
    TBT: a['total-blocking-time'].displayValue,
    CLS: a['cumulative-layout-shift'].displayValue,
    SI: a['speed-index'].displayValue,
  });
  if (i === 0) {
    await mkdir('qa-report', { recursive: true });
    await writeFile(`qa-report/lighthouse-${mode}.json`, JSON.stringify(r.lhr));
    const failing = Object.values(r.lhr.audits).filter((x) => x.score !== null && x.score < 0.9 && x.scoreDisplayMode !== 'informative' && x.scoreDisplayMode !== 'notApplicable').map((x) => `${x.id} (${x.score}) ${x.displayValue || ''}`);
    console.log('below 0.9:', failing.join('\n  '));
    const lcpEl = a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet;
    console.log('LCP element:', lcpEl);
    const tw = a['resource-summary']?.details?.items?.map((x) => `${x.label}:${Math.round(x.transferSize / 1024)}KB`).join(' ');
    console.log('transfer:', tw);
  }
}
console.table(runs);
await chrome.kill();
await server.close();
