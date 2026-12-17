/**
 * Entry. Everything here is small and needed on every tier; heavier pieces are split:
 *   core/motion.js (GSAP + ScrollTrigger [+ Lenis]) · sections/particles.js · lightbox ·
 *   venue-map · rsvp · confetti · html-to-image — each loaded only when and where needed.
 */
import '../styles/main.css';
import data from 'virtual:wedding';
import { $, idle, onVisible, wait } from './utils/dom.js'; // idle: service worker registration
import { store } from './core/store.js';
import { initTier, probeFps, monitorFps, downgrade, tierInfo } from './core/tier.js';
import { initI18n } from './core/i18n.js';
import { initReveals } from './core/reveal.js';
import { initImages } from './core/images.js';
import { initGate } from './sections/gate.js';
import { initUI, initMusic, initGuest } from './sections/ui.js';
import { initCountdown } from './sections/countdown.js';
import { initCard } from './sections/card.js';
import { initVenue } from './sections/venue.js';
import { initGallery } from './sections/gallery.js';

window.__app = true;
initTier();
initI18n();
initImages();
initGuest();
const music = initMusic();
initUI();
initReveals();
initCountdown();
initCard();
initVenue();
initGallery();

const rsvp = () => import('./sections/rsvp.js').then((m) => m.initRsvp());
onVisible($('[data-rsvp]'), rsvp, { rootMargin: '400px 0px' });
$('[data-rsvp-form]')?.addEventListener('focusin', rsvp, { once: true });

// Confirm the tier with a 1-second FPS probe after load (it runs while the gate is shown).
const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => addEventListener('load', r, { once: true }));
const probe = loaded.then(() => wait(150)).then(() => probeFps(1000)).then((fps) => {
  store.set('fps', Math.round(fps));
  if (fps < 25) downgrade(`probe-${Math.round(fps)}fps`, 2);
  else if (fps < 45) downgrade(`probe-${Math.round(fps)}fps`);
});

// GSAP is fetched on the opening tap (the doors take 1.35 s, which covers the download),
// so first load ships only the small core bundle.
const motionAllowed = () => store.get('tier') !== 'low' && store.get('motion') !== 'reduce';

let started = false;
async function startExperience() {
  if (started) return;
  started = true;
  await Promise.race([probe, wait(1300)]);
  if (motionAllowed()) {
    try { (await import('./core/motion.js')).initMotion(); } catch (e) { console.warn('[motion]', e); }
  }
  if (store.get('tier') !== 'low') monitorFps();
}
initGate({ onOpen: startExperience, playMusic: music.play });

if (data.pwa && import.meta.env.PROD && 'serviceWorker' in navigator) {
  const base = import.meta.env.BASE_URL; // "/" or e.g. "/ClaWeddin/" on GitHub Pages
  loaded.then(() => idle(() => navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {})));
}

// Debug helper: open the console and run __wedding.tier()
window.__wedding = { tier: tierInfo };
