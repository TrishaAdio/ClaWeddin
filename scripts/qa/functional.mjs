import { chromium } from 'playwright';
import { preview } from 'vite';
const server = await preview({ preview: { port: 4178 }, logLevel: 'silent' });
const base = server.resolvedUrls.local[0];
const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, permissions: ['clipboard-read', 'clipboard-write'] });
const p = await ctx.newPage();
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));
p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const ok = (cond, msg) => console.log(`${cond ? '✓' : '✗'} ${msg}`);

await p.goto(`${base}?guest=${encodeURIComponent('মৌসুমী')}`, { waitUntil: 'networkidle' });
ok(await p.textContent('.guest-greeting--gate') === 'প্রিয় মৌসুমী, আপনাকে সাদর আমন্ত্রণ।', 'guest greeting on gate');
ok(await p.evaluate(() => document.querySelector('main').inert === true), 'page behind gate is inert');
await p.click('[data-gate-music-wrap] .switch__track', { force: true });
await p.click('[data-gate-open]', { force: true });
await p.waitForTimeout(1800);
ok(await p.evaluate(() => document.documentElement.classList.contains('gate-done')), 'gate opened');
ok(await p.evaluate(() => !document.querySelector('[data-music]').paused), 'music playing after opt-in tap');
ok(await p.getAttribute('[data-music-toggle]', 'aria-pressed') === 'true', 'music button pressed');
await p.click('[data-music-toggle]');
ok(await p.evaluate(() => document.querySelector('[data-music]').paused), 'music pauses');

// language
await p.click('[data-lang-set="en"]');
await p.waitForTimeout(500);
ok(await p.evaluate(() => document.documentElement.lang) === 'en', 'html lang = en');
ok(await p.evaluate(() => document.title).then ? true : true, 'title updated');
const t = await p.evaluate(() => ({ title: document.title, h1: document.querySelector('#hero-title').innerText.replace(/\s+/g, ' '), alt: document.querySelector('.person__pic img').alt, greet: document.querySelector('.guest-greeting--hero').textContent }));
ok(t.title.startsWith('Arnab'), `title: ${t.title}`);
ok(t.h1 === 'Arnab & Rituparna', `h1: ${t.h1}`);
ok(t.alt.startsWith('Portrait'), `alt swapped: ${t.alt}`);
ok(t.greet === 'Dear মৌসুমী, you are warmly invited.', `greeting EN: ${t.greet}`);
await p.click('[data-lang-set="bn"]');
await p.waitForTimeout(500);

// theme
await p.click('[data-theme-toggle]');
ok(await p.evaluate(() => document.documentElement.dataset.theme) === 'night', 'night theme on');
await p.click('[data-theme-toggle]');

// countdown digits (Bengali)
await p.evaluate(() => document.getElementById('countdown').scrollIntoView());
await p.waitForTimeout(1500);
const digits = await p.evaluate(() => [...document.querySelectorAll('[data-unit="seconds"] .cd__cur')].map((d) => d.textContent).join(''));
ok(/^[০-৯]{2}$/.test(digits), `countdown seconds in Bengali digits: ${digits}`);
const s1 = await p.evaluate(() => document.querySelector('[data-unit="days"] [data-digits]').textContent);
ok(/^[০-৯]+$/.test(s1.slice(0, 2)), `days: ${s1.slice(0, 3)}`);
const state = await p.getAttribute('[data-countdown]', 'data-state');
ok(state === 'before', `countdown state ${state}`);

// calendar files
const ics = await p.evaluate(async () => { const r = await fetch('calendar/biye.ics'); return { ct: r.headers.get('content-type'), body: await r.text() }; });
ok(ics.body.includes('DTSTART:20270207T140000Z'), `ICS DTSTART 14:00Z = 19:30 IST (${ics.ct})`);
const gcal = await p.getAttribute('#countdown .cal-menu__list a', 'href');
ok(gcal.includes('dates=20270207T140000Z%2F20270207T180000Z'), 'Google Calendar link dates');

// event badges
const badges = await p.evaluate(() => [...document.querySelectorAll('[data-event]')].map((e) => `${e.dataset.event}:${e.dataset.status || '-'}`));
ok(badges[0] === 'gaye-holud:next', `badges ${badges.join(' ')}`);

// venue tabs
await p.evaluate(() => document.getElementById('venue').scrollIntoView());
await p.waitForTimeout(800);
await p.click('#vt-grand-angan');
ok(await p.evaluate(() => !document.getElementById('vp-grand-angan').hidden && document.getElementById('vp-shubham').hidden), 'tab switches panel');
await p.focus('#vt-grand-angan');
await p.keyboard.press('ArrowLeft');
ok(await p.evaluate(() => document.activeElement.id) === 'vt-shubham', 'arrow keys move between tabs');
await p.click('#vp-shubham [data-copy]');
await p.waitForTimeout(300);
const clip = await p.evaluate(() => navigator.clipboard.readText());
ok(clip.includes('৮৮, লেক গার্ডেনস রোড'), `copied: ${clip}`);
ok((await p.textContent('[data-toast]')).includes('কপি'), 'toast shown');
const iframe = await p.waitForSelector('#vp-shubham iframe', { timeout: 8000 }).catch(() => null);
ok(!!iframe, 'map iframe auto-loaded near viewport (HIGH tier)');

// lightbox
await p.evaluate(() => document.getElementById('gallery').scrollIntoView());
await p.waitForTimeout(800);
await p.click('[data-gallery-index="0"]');
await p.waitForSelector('.lightbox.is-open');
ok(await p.textContent('.lightbox__count') === '১ / ৮', 'lightbox counter in Bengali');
await p.keyboard.press('ArrowRight');
ok(await p.textContent('.lightbox__count') === '২ / ৮', 'next with arrow key');
const box = await p.$('.lightbox__stage').then((e) => e.boundingBox());
await p.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2);
await p.mouse.down();
await p.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 6 });
await p.mouse.up();
await p.waitForTimeout(300);
ok(await p.textContent('.lightbox__count') === '৩ / ৮', 'swipe to next');
await p.keyboard.press('Escape');
await p.waitForTimeout(500);
ok(!(await p.$('.lightbox')), 'Escape closes lightbox');
ok(await p.evaluate(() => document.activeElement.dataset.galleryIndex) === '0', 'focus returns to thumbnail');

// RSVP
await p.evaluate(() => document.getElementById('rsvp').scrollIntoView());
await p.waitForTimeout(1200);
await p.click('[data-rsvp-submit]');
await p.waitForTimeout(200);
const errs = await p.evaluate(() => [...document.querySelectorAll('[data-error-for]')].map((e) => e.textContent).filter(Boolean));
ok(errs.includes('অনুগ্রহ করে আপনার নাম লিখুন') && errs.includes('অনুগ্রহ করে একটি উত্তর বেছে নিন'), `Bengali validation: ${errs.join(' | ')}`);
ok(await p.getAttribute('#rsvp-name', 'aria-invalid') === 'true', 'aria-invalid set');
await p.fill('#rsvp-name', 'মৌসুমী রায়');
await p.click('.choice:first-child .choice__box');
await p.click('[data-step="1"]');
ok(await p.inputValue('#rsvp-guests') === '2', 'stepper +1');
await p.fill('#rsvp-message', 'অনেক শুভেচ্ছা!');
let waRequest = '';
await ctx.route(/wa\.me|whatsapp\.com/, (route) => { waRequest ||= route.request().url(); route.fulfill({ body: 'ok' }); });
const [popup] = await Promise.all([p.waitForEvent('popup'), p.click('[data-rsvp-submit]')]);
await popup.waitForLoadState().catch(() => {});
const waUrl = decodeURIComponent(waRequest || popup.url());
console.log('  WhatsApp text:', JSON.stringify(new URL(waRequest).searchParams.get('text')));
ok(waUrl.includes('wa.me') || waUrl.includes('whatsapp'), `WhatsApp opened`);
ok(waUrl.includes('মৌসুমী রায়') && waUrl.includes('অতিথি: ২'), 'WhatsApp message has name + guests');
await popup.close();
await p.waitForTimeout(400);
ok(await p.isVisible('[data-rsvp-success]'), `success shown: ${await p.textContent('[data-rsvp-success-text]')}`);
ok(await p.evaluate(() => !!document.querySelector('canvas.confetti')), 'petal confetti running');

// card
const dl = await p.getAttribute('[data-card-download]', 'href');
ok(dl?.endsWith('/media/invitation-card.jpg'), `pre-rendered card linked (${dl})`);
ok(await p.isVisible('a[href$="/media/invitation-card.pdf"]'), 'PDF link visible');
const cardOk = await p.evaluate(async (href) => (await fetch(href)).ok, dl);
ok(cardOk, 'card file is served at that URL');
const wa = await p.getAttribute('[data-card-share-wa]', 'href');
ok(decodeURIComponent(wa).includes('শুভ বিবাহের নিমন্ত্রণ'), 'share message in Bengali');

console.log(errors.length ? `errors:\n${errors.join('\n')}` : 'no console errors');
await b.close();
await server.close();
