export const html = document.documentElement;
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
export const mq = (query) => window.matchMedia(query).matches;
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export const idle = (fn, timeout = 1500) =>
  'requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout }) : setTimeout(fn, 200);

/** Run `fn` once when `el` comes near the viewport (falls back to "now" without IO). */
export function onVisible(el, fn, { rootMargin = '0px', threshold = 0 } = {}) {
  if (!el) return;
  if (!('IntersectionObserver' in window)) { fn(); return; }
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
  }, { rootMargin, threshold });
  io.observe(el);
}

/** Tiny haptic tick on supporting Android devices. Silently ignored elsewhere. */
export function vibrate(ms = 10) {
  try { if (navigator.vibrate) navigator.vibrate(ms); } catch { /* not allowed */ }
}

export const storage = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

/** In-app browsers (WhatsApp, Facebook, Instagram, Messenger…) and iOS often block downloads. */
export const inAppBrowser = () =>
  /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Messenger|Line\/|MicroMessenger|; wv\)/i.test(navigator.userAgent);
export const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
