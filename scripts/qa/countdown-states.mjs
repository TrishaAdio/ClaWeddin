import { chromium } from 'playwright';
import { preview } from 'vite';
const server = await preview({ preview: { port: 4184 }, logLevel: 'silent' });
const b = await chromium.launch();
for (const [label, when] of [['before', '2027-02-07T19:29:50+05:30'], ['during', '2027-02-07T20:00:00+05:30'], ['after', '2027-02-08T10:00:00+05:30'], ['all-done', '2027-02-09T10:00:00+05:30']]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date(when) });
  await p.goto(server.resolvedUrls.local[0] + '?nogate', { waitUntil: 'load' });
  await p.evaluate(() => document.getElementById('countdown').scrollIntoView());
  await p.clock.runFor(2500);
  const r = await p.evaluate(() => ({
    state: document.querySelector('[data-countdown]').dataset.state,
    visible: [...document.querySelectorAll('.cd__status')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.innerText.replace(/\s+/g, ' ').trim()),
    secs: [...document.querySelectorAll('[data-unit="seconds"] .cd__cur')].map((d) => d.textContent).join(''),
    live: document.querySelector('[data-cd-live]').textContent,
    badges: [...document.querySelectorAll('[data-event]')].map((e) => `${e.dataset.event}:${e.dataset.status || '-'}`).join(' '),
  }));
  console.log(label.padEnd(8), JSON.stringify(r));
  await ctx.close();
}
await b.close();
await server.close();
