/**
 * Small always-on UI: top bar state, theme + music toggles, guest greeting, toasts,
 * copy-to-clipboard, calendar menus, smooth anchors, button ripples + haptics.
 */
import data from 'virtual:wedding';
import { $, $$, html, vibrate, storage } from '../utils/dom.js';
import { cleanName } from '../utils/bn.js';
import { store } from '../core/store.js';
import { loop } from '../core/loop.js';
import { tr, ui } from '../core/i18n.js';

let toastTimer = 0;
export function toast(message) {
  const el = $('[data-toast]');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2800);
}

export function initGuest() {
  const name = cleanName(new URLSearchParams(location.search).get(data.guest.param));
  if (!name) return;
  const render = () => {
    for (const el of $$('[data-guest-greeting]')) el.textContent = tr(data.guest.greeting, { name });
  };
  render();
  store.on('lang', render);
}

export function initMusic() {
  const audio = $('[data-music]');
  const btn = $('[data-music-toggle]');
  if (!audio || !btn) return { play() {} };
  const label = () => btn.setAttribute('aria-label', tr(audio.paused ? ui.musicPlay : ui.musicPause));
  const set = (on) => { btn.setAttribute('aria-pressed', String(on)); label(); };
  let fadeOff = null;
  const target = Math.min(1, Math.max(0, data.music.volume ?? 0.5));

  const play = () => {
    audio.volume = 0;
    const p = audio.play();
    set(true);
    let t0 = 0;
    fadeOff?.();
    fadeOff = loop.add((now) => {
      t0 ||= now;
      const k = Math.min(1, Math.max(0, (now - t0) / 1600));
      audio.volume = target * k;
      if (k >= 1) { fadeOff(); fadeOff = null; }
    });
    if (p && p.catch) p.catch(() => { set(false); toast(tr(ui.musicError)); });
  };
  const pause = () => { audio.pause(); set(false); };

  btn.addEventListener('click', () => (audio.paused ? play() : pause()));
  audio.addEventListener('error', () => { set(false); });
  let resume = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !audio.paused) { resume = true; audio.pause(); }
    else if (!document.hidden && resume) { resume = false; audio.play().catch(() => set(false)); }
  });
  store.on('lang', label);
  return { play };
}

function initTheme() {
  const btn = $('[data-theme-toggle]');
  if (!btn) return;
  const meta = $('meta[name="theme-color"]');
  const sync = () => {
    const night = html.dataset.theme === 'night';
    btn.setAttribute('aria-pressed', String(night));
    btn.setAttribute('aria-label', tr(night ? ui.themeDay : ui.themeNight));
    if (meta) meta.content = night ? '#1A050B' : getComputedStyle(html).getPropertyValue('--maroon').trim() || '#5A0F1E';
  };
  btn.addEventListener('click', () => {
    html.dataset.theme = html.dataset.theme === 'night' ? 'light' : 'night';
    storage.set('wedding:theme', html.dataset.theme);
    sync();
  });
  store.on('lang', sync);
  sync();
}

function initTopbar() {
  const bar = $('[data-topbar]');
  if (!bar || !('IntersectionObserver' in window)) return;
  const sentinel = document.createElement('div');
  sentinel.setAttribute('aria-hidden', 'true');
  sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:90px;pointer-events:none';
  document.body.prepend(sentinel);
  new IntersectionObserver(([e]) => bar.classList.toggle('is-scrolled', !e.isIntersecting)).observe(sentinel);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;top:0';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* unsupported */ }
    ta.remove();
    return ok;
  }
}

export function scrollToTarget(target) {
  const lenis = store.get('lenis');
  const offset = -($('[data-topbar]')?.offsetHeight || 0);
  if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
  else target.scrollIntoView({ behavior: store.get('motion') === 'reduce' ? 'auto' : 'smooth', block: 'start' });
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

export function initUI() {
  initTopbar();
  initTheme();

  document.addEventListener('click', async (e) => {
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      const text = store.get('lang') === 'en' ? copyBtn.dataset.copyEn || copyBtn.dataset.copy : copyBtn.dataset.copy;
      if (await copyText(text)) { toast(tr(ui.venue.copied)); vibrate(); }
      return;
    }
    const link = e.target.closest('a[href^="#"]');
    if (link && link.getAttribute('href').length > 1) {
      const target = document.getElementById(link.getAttribute('href').slice(1));
      if (target) { e.preventDefault(); scrollToTarget(target); history.replaceState(null, '', link.hash); }
    }
    // close calendar menus when clicking elsewhere
    for (const d of $$('[data-cal-menu][open]')) if (!d.contains(e.target)) d.open = false;
  });

  document.addEventListener('toggle', (e) => {
    const d = e.target;
    if (d.matches?.('[data-cal-menu]') && d.open) for (const o of $$('[data-cal-menu][open]')) if (o !== d) o.open = false;
  }, true);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const d of $$('[data-cal-menu][open]')) { d.open = false; d.querySelector('summary').focus(); }
  });

  // Ripple + haptic press feedback
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn');
    if (!b || store.get('motion') === 'reduce') return;
    if (e.pointerType === 'touch') vibrate(8);
    if (store.get('tier') === 'low') return;
    const r = b.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2;
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    b.append(dot);
    dot.addEventListener('animationend', () => dot.remove(), { once: true });
  }, { passive: true });
}
