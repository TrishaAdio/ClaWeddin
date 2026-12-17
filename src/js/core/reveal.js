/**
 * One-shot reveals: IntersectionObserver adds `.is-in`; CSS (motion.css) runs the
 * opacity/transform transition on the compositor. Same code on every tier.
 * Also pauses looping CSS animations in sections that are off-screen.
 */
import { $$ } from '../utils/dom.js';
import { store } from './store.js';

export function initReveals() {
  const items = $$('[data-reveal]');
  if (!('IntersectionObserver' in window) || store.get('motion') === 'reduce') {
    items.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    items.forEach((el) => io.observe(el));
  }

  if (!('IntersectionObserver' in window)) return;
  const loopers = $$('.gate, .hero, .section--countdown, .section--events, .section--venue');
  const pause = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('is-offscreen', !e.isIntersecting);
  }, { rootMargin: '120px 0px' });
  loopers.forEach((el) => pause.observe(el));
}
