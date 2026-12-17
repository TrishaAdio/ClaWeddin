// Service worker: second visit works offline (invitation + calendar file). Also checks the CSP.
import { chromium } from 'playwright';
import { preview } from 'vite';
const server = await preview({ preview: { port: 4185 }, logLevel: 'silent' });
const base = server.resolvedUrls.local[0];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
const p = await ctx.newPage();
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));
p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await p.goto(base, { waitUntil: 'networkidle' });
const csp = await p.evaluate(() => document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content || '');
console.log('CSP present:', !!csp, '| boot script ran:', await p.evaluate(() => document.documentElement.classList.contains('js')));
const styleProbe = () => p.evaluate(() => ({ sheets: document.styleSheets.length, rules: [...document.styleSheets].reduce((n, s) => { try { return n + s.cssRules.length; } catch { return n; } }, 0), fontFamily: getComputedStyle(document.querySelector('#hero-title')).fontFamily.slice(0, 20) }));
console.log('online styles:', JSON.stringify(await styleProbe()));
await p.waitForFunction(() => navigator.serviceWorker?.controller || navigator.serviceWorker?.ready.then(() => true), null, { timeout: 15000 });
await p.waitForTimeout(2500);
const cached = await p.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).length))).reduce((a, b) => a + b, 0));
console.log('cached entries:', cached);
await ctx.setOffline(true);
await p.reload({ waitUntil: 'load' });
await p.waitForTimeout(1200);
const offline = await p.evaluate(async () => ({
  title: document.title,
  h1: document.querySelector('#hero-title')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 30),
  styled: getComputedStyle(document.body).backgroundColor,
  ics: await fetch('calendar/biye.ics').then((r) => r.ok).catch(() => false),
}));
console.log('offline reload:', JSON.stringify(offline));
console.log('offline styles:', JSON.stringify(await styleProbe()));
console.log(errors.filter((e) => !/net::ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(e)).join('\n') || 'no errors');
await b.close();
await server.close();
