/**
 * QUALITY TIER SYSTEM
 * ───────────────────
 * 1. boot.js (inline, before paint) makes a synchronous guess from device signals and
 *    writes data-tier="high|medium|low" on <html>.
 * 2. probeFps(): a 1-second rAF sample while the gate animates confirms it
 *    (< 45 fps → one tier down, < 25 fps → straight to LOW).
 * 3. monitorFps(): keeps sampling on the shared loop; average < 45 fps over a 2 s window
 *    downgrades one tier live. It never upgrades, so the page can't flicker between tiers.
 * 4. A low battery that isn't charging (Battery API, Chrome/Android) also steps down once.
 *
 * Downgrades are broadcast through the store; motion.js reacts in order:
 *   HIGH→MEDIUM: canvas particles → CSS petals, Lenis off, tilt off, no backdrop-filter
 *   MEDIUM→LOW : petals off, parallax killed, ambient/shimmer off (CSS), cursor/magnet off
 * Existing pinned scenes stay, so the scroll position never jumps.
 */
import { store } from './store.js';
import { loop } from './loop.js';
import { html } from '../utils/dom.js';

const ORDER = ['low', 'medium', 'high'];
const reasons = (window.__boot && window.__boot.reasons) || [];

export function initTier() {
  store.set('tier', html.dataset.tier || 'high');
  store.set('motion', html.dataset.motion || 'full');
  store.on('tier', (tier) => { html.dataset.tier = tier; });
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', (e) => {
    html.dataset.motion = e.matches ? 'reduce' : 'full';
    store.set('motion', html.dataset.motion);
  });
  if (navigator.getBattery && store.get('tier') !== 'low') {
    navigator.getBattery().then((b) => {
      if (!b.charging && b.level <= 0.2) downgrade('battery-low');
    }).catch(() => {});
  }
}

export function downgrade(reason, steps = 1) {
  const cur = ORDER.indexOf(store.get('tier'));
  if (cur <= 0) return;
  const next = ORDER[Math.max(0, cur - steps)];
  reasons.push(reason);
  store.set('tier', next);
  if (import.meta.env.DEV) console.info(`[tier] → ${next} (${reasons.join(', ')})`);
}

/** Average FPS over `ms`, sampled on the shared loop. */
export function probeFps(ms = 1000) {
  return new Promise((resolve) => {
    let frames = 0;
    let t0 = 0;
    const off = loop.add((now) => {
      if (!t0) { t0 = now; return; }
      frames++;
      if (now - t0 >= ms) {
        off();
        resolve((frames * 1000) / (now - t0));
      }
    });
  });
}

export function monitorFps() {
  let frames = 0;
  let t0 = 0;
  const reset = () => { t0 = 0; frames = 0; };
  document.addEventListener('visibilitychange', reset);
  const off = loop.add((now, dt) => {
    if (document.hidden || dt > 1000) { reset(); return; } // tab switch, not jank
    if (!t0) { t0 = now; return; }
    frames++;
    const elapsed = now - t0;
    if (elapsed < 2000) return;
    const fps = (frames * 1000) / elapsed;
    reset();
    if (fps < 45) {
      downgrade(`fps-${Math.round(fps)}`);
      if (store.get('tier') === 'low') off();
    }
  });
}

export const tierInfo = () => ({ tier: store.get('tier'), reasons: reasons.slice(), fps: store.get('fps') });
