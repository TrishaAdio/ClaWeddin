/**
 * Intro gate: double doors that open on tap, swipe, Enter/Space or Escape.
 * The opening tap is also the user gesture that may start the music (opt-in switch).
 * While shown, the page behind is `inert`; afterwards focus moves to <main>.
 */
import { $, html, vibrate, idle } from '../utils/dom.js';
import { store } from '../core/store.js';

export function initGate({ onOpen, playMusic }) {
  const gate = $('[data-gate]');
  const behind = [$('main'), $('.footer'), $('.skip-link'), $('[data-cd-pill]')].filter(Boolean);

  const finish = () => {
    html.classList.add('is-open', 'gate-done');
    html.classList.remove('gate-opening');
    behind.forEach((el) => { el.inert = false; });
    store.set('gateOpen', true);
  };

  if (!gate || html.dataset.gate !== 'on') {
    finish();
    onOpen();
    return;
  }

  behind.forEach((el) => { el.inert = true; });
  const musicWrap = $('[data-gate-music-wrap]', gate);
  const music = $('[data-gate-music]', gate);
  if (store.get('tier') === 'low' || (window.__boot && window.__boot.save)) musicWrap.hidden = true;
  const button = $('[data-gate-open]', gate);
  // Focus forces a layout; do it when the main thread is idle, not during first paint.
  idle(() => { if (!opened && document.activeElement === document.body) button.focus({ preventScroll: true }); }, 800);

  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    if (music && music.checked && !musicWrap.hidden) playMusic(); // inside the gesture
    vibrate(12);
    html.classList.add('gate-opening', 'is-open');
    try { sessionStorage.setItem('wedding:gate', 'open'); } catch { /* ignore */ }
    onOpen();
    const reduce = store.get('motion') === 'reduce';
    setTimeout(() => {
      finish();
      $('main').focus({ preventScroll: true });
    }, reduce ? 60 : 1450);
  };

  gate.addEventListener('click', (e) => {
    if (e.target.closest('[data-gate-music-wrap]')) return;
    open();
  });
  let sx = 0;
  let sy = 0;
  gate.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; }, { passive: true });
  gate.addEventListener('pointerup', (e) => {
    if (e.target.closest('[data-gate-music-wrap]')) return;
    if (Math.hypot(e.clientX - sx, e.clientY - sy) > 40) open();
  }, { passive: true });
  document.addEventListener('keydown', (e) => {
    if (!opened && e.key === 'Escape') open();
  });
}
