/**
 * Live countdown. Drift-free: every frame recomputes from the target timestamp and
 * Date.now() (no accumulated intervals); the DOM is touched only when the displayed
 * second changes, and only the digits that changed roll (WAAPI transform).
 * rAF stops in hidden tabs; on return we resync instantly without rolling.
 * Also drives the floating pill and the "Next up / Happening now" event badges.
 */
import data from 'virtual:wedding';
import { $, $$ } from '../utils/dom.js';
import { pad2 } from '../utils/bn.js';
import { loop } from '../core/loop.js';
import { store } from '../core/store.js';
import { tr, num, ui } from '../core/i18n.js';

const EASE = 'cubic-bezier(.22,1,.36,1)';

function rollDigit(d, ch, animate) {
  const cur = d.firstChild;
  const next = d.lastChild;
  if (d._anims) { d._anims.forEach((a) => a.cancel()); d._anims = null; }
  if (!animate || !cur.textContent || !cur.animate) { cur.textContent = ch; return; }
  next.textContent = ch;
  const opts = { duration: 560, easing: EASE, fill: 'forwards' };
  const a = cur.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }], opts);
  const b = next.animate([{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }], opts);
  d._anims = [a, b];
  b.onfinish = () => { cur.textContent = ch; a.cancel(); b.cancel(); d._anims = null; };
}

function renderUnit(unit, value, animate) {
  const chars = [...num(value)];
  while (unit.digits.length < chars.length) {
    const d = document.createElement('span');
    d.className = 'cd__digit';
    d.innerHTML = '<span class="cd__cur"></span><span class="cd__next"></span>';
    unit.el.append(d);
    unit.digits.push(d);
  }
  while (unit.digits.length > chars.length) unit.digits.pop().remove();
  chars.forEach((ch, i) => { if (unit.digits[i].firstChild.textContent !== ch) rollDigit(unit.digits[i], ch, animate); });
}

function initBadges() {
  const items = $$('[data-event]');
  const update = () => {
    const now = Date.now();
    let nextFound = false;
    for (const li of items) {
      const start = Date.parse(li.dataset.start);
      const end = Date.parse(li.dataset.end);
      let status = '';
      if (now >= end) status = 'done';
      else if (now >= start) status = 'live';
      else if (!nextFound) { status = 'next'; nextFound = true; }
      if (status === 'live') nextFound = true;
      if (status) li.dataset.status = status; else delete li.dataset.status;
    }
  };
  update();
  setInterval(update, 60000);
}

export function initCountdown() {
  initBadges();
  const section = $('[data-countdown]');
  if (!section) return;
  const target = Date.parse(data.countdown.target);
  const main = data.events.find((e) => e.main) || data.events[0];
  const end = Date.parse(main.end);
  const every = (data.countdown.announceEverySeconds || 60) * 1000;
  const units = ['days', 'hours', 'minutes', 'seconds'].map((u) => ({ el: $(`[data-unit="${u}"] [data-digits]`, section), digits: [] }));
  const live = $('[data-cd-live]', section);
  const pill = $('[data-cd-pill]');
  const pillText = $('[data-cd-pill-text]');

  let lastSecond = -1;
  let lastAnnounce = 0;
  let resync = true;
  let state = '';
  const seen = { section: false, hero: true, footer: false };
  const canAnimate = () => store.get('motion') !== 'reduce' && !resync;

  const setState = (s) => {
    if (s === state) return;
    state = s;
    section.dataset.state = s;
    if (s !== 'before') live.textContent = tr(s === 'during' ? ui.countdown.during : ui.countdown.after);
    updatePill();
  };

  function tick() {
    const now = Date.now();
    setState(now >= end ? 'after' : now >= target ? 'during' : 'before');
    const left = Math.max(0, Math.floor((target - now) / 1000));
    if (left === lastSecond) return;
    lastSecond = left;
    const d = Math.floor(left / 86400);
    const h = Math.floor((left % 86400) / 3600);
    const m = Math.floor((left % 3600) / 60);
    const s = left % 60;
    if (seen.section) {
      const animate = canAnimate();
      renderUnit(units[0], pad2(d), animate);
      renderUnit(units[1], pad2(h), animate);
      renderUnit(units[2], pad2(m), animate);
      renderUnit(units[3], pad2(s), animate);
      if (now - lastAnnounce >= every && state === 'before') {
        lastAnnounce = now;
        live.textContent = `${tr(ui.countdown.srPrefix)}: ${num(d)} ${tr(ui.countdown.days)}, ${num(h)} ${tr(ui.countdown.hours)}, ${num(m)} ${tr(ui.countdown.minutes)}`;
      }
    }
    if (pill.classList.contains('is-visible')) {
      pillText.textContent = `${num(d)} ${tr(ui.countdown.days)} · ${num(pad2(h))}:${num(pad2(m))}:${num(pad2(s))}`;
    }
    resync = false;
  }

  // Only subscribe to the loop while the clock or the pill is on screen.
  let off = null;
  const wake = () => {
    const need = seen.section || pill.classList.contains('is-visible');
    if (need && !off) { off = loop.add(tick); }
    else if (!need && off) { off(); off = null; }
  };
  function updatePill() {
    const show = state === 'before' && !seen.hero && !seen.section && !seen.footer && store.get('gateOpen');
    pill.classList.toggle('is-visible', !!show);
    if (show) { lastSecond = -1; }
    wake();
  }

  if ('IntersectionObserver' in window) {
    const watch = (el, key) => el && new IntersectionObserver(([e]) => {
      seen[key] = e.isIntersecting;
      if (key === 'section' && e.isIntersecting) { resync = true; lastSecond = -1; }
      updatePill();
    }).observe(el);
    watch(section, 'section');
    watch($('[data-hero]'), 'hero');
    watch($('[data-footer]'), 'footer');
  } else {
    seen.section = true;
  }
  store.on('gateOpen', updatePill);
  store.on('lang', () => { resync = true; lastSecond = -1; units.forEach((u) => u.digits.forEach((d) => { d.firstChild.textContent = ''; })); tick(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { resync = true; lastSecond = -1; } });
  tick();
  wake();
}
