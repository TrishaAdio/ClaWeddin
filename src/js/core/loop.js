/**
 * ONE requestAnimationFrame loop for the whole site.
 * Before GSAP is loaded (and always on LOW tier) this owns a native rAF loop that only
 * runs while something is subscribed. Once GSAP loads, `adoptGsap()` hands every
 * subscriber over to gsap.ticker, so GSAP, Lenis, particles, the FPS monitor and the
 * countdown all share a single frame callback.
 *
 * Subscribers always receive performance.now() time (ms), whichever backend drives the
 * frame, so timestamps never jump when GSAP takes over. A subscriber that throws is
 * removed instead of breaking the frame for everyone else.
 */
const subs = new Set();
let rafId = 0;
let last = 0;
let usingGsap = false;

function run() {
  const now = performance.now();
  const dt = last ? Math.max(0, now - last) : 16.7;
  last = now;
  for (const fn of subs) {
    try {
      fn(now, dt);
    } catch (err) {
      subs.delete(fn);
      console.error('[loop] subscriber removed after error:', err);
    }
  }
}
function frame() {
  rafId = requestAnimationFrame(frame);
  run();
}
function start() {
  if (usingGsap || rafId || !subs.size) return;
  last = 0;
  rafId = requestAnimationFrame(frame);
}
function stop() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
}

export const loop = {
  /** @param {(now:number, dt:number) => void} fn  @returns {() => void} unsubscribe */
  add(fn) {
    subs.add(fn);
    start();
    return () => loop.remove(fn);
  },
  remove(fn) {
    subs.delete(fn);
    if (!subs.size) stop();
  },
  adoptGsap(gsap) {
    if (usingGsap) return;
    stop();
    usingGsap = true;
    gsap.ticker.add(() => { if (subs.size) run(); });
  },
};
