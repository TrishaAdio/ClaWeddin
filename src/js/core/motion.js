/**
 * ANIMATION ARCHITECTURE (MEDIUM + HIGH only; never downloaded on LOW / reduced motion)
 * ────────────────────────────────────────────────────────────────────────────────
 *  • One frame loop: core/loop.js hands every subscriber to gsap.ticker; Lenis is driven
 *    from the same ticker and feeds ScrollTrigger.update.
 *  • One-shot reveals stay in CSS (core/reveal.js). GSAP is used only where scroll
 *    position must drive the animation: pins, scrubs and parallax.
 *  • Only transform/opacity are animated. will-change is set while a pin is active and
 *    removed afterwards.
 *
 *  Scene map                         HIGH                      MEDIUM
 *  hero parallax                     3 depth layers + content  chalchitra layer only
 *  invitation card (desktop)         pinned book-open scrub    pinned book-open scrub
 *  invitation card (phone)           flip scrub (no pin)       one-shot flip (card.js)
 *  couple (desktop)                  pinned meet-in-centre     pinned meet-in-centre
 *  story line                        scrubbed scaleY           scrubbed scaleY
 *  gallery (desktop)                 pinned horizontal track   masonry (no pin)
 *  particles                         canvas (≤40 / ≤80)        ≤15 CSS petals
 *  smooth scroll                     Lenis (fine pointer)      native
 *  cursor follower, magnetic buttons fine pointer              fine pointer
 *  card tilt                         fine pointer              —
 *  → at most 2 pinned scrub scenes on MEDIUM, 3 on HIGH desktop, none on phones.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, mq, html, onVisible } from '../utils/dom.js';
import { store } from './store.js';
import { loop } from './loop.js';
import { wantsBook } from '../sections/card.js';

gsap.registerPlugin(ScrollTrigger);

const debounce = (fn, ms) => { let t = 0; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; };

async function setupLenis() {
  const { default: Lenis } = await import('lenis');
  const lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  const raf = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  store.set('lenis', lenis);
  return () => {
    gsap.ticker.remove(raf);
    lenis.destroy();
    store.set('lenis', null);
  };
}

function heroParallax(tier, triggers) {
  const hero = $('[data-hero]');
  if (!hero) return;
  const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
  for (const el of $$('[data-depth]', hero)) {
    if (tier !== 'high' && !el.classList.contains('hero__arch')) continue;
    triggers.push(gsap.to(el, { yPercent: parseFloat(el.dataset.depth) * 60, ease: 'none', scrollTrigger: { ...st } }).scrollTrigger);
  }
  if (tier === 'high') {
    triggers.push(gsap.to('.hero__content', { yPercent: -12, opacity: 0.3, ease: 'none', scrollTrigger: { ...st } }).scrollTrigger);
  }
}

function setupCard(tier) {
  const card = $('[data-card3d]');
  if (!card) return;
  const cover = $('[data-card-cover]', card);
  const spread = $('[data-card-spread]', card);
  if (wantsBook()) {
    card.dataset.cardMode = 'book';
    card.dataset.cardScrub = '';
    const half = () => -cover.offsetWidth / 2;
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: card, start: 'center center', end: '+=110%', pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
        onToggle: (self) => gsap.set([cover, spread], { willChange: self.isActive ? 'transform' : 'auto' }),
      },
    });
    tl.fromTo(spread, { x: half }, { x: 0, duration: 1 }, 0)
      .fromTo(cover, { rotateY: 0 }, { rotateY: -180, duration: 1 }, 0)
      .fromTo(spread, { scale: 1 }, { scale: 1.035, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0);
  } else if (card.dataset.cardMode === 'flip' && tier === 'high') {
    card.dataset.cardScrub = '';
    // finishes by the time the card's top reaches the upper third, so it is never read edge-on
    gsap.fromTo(cover, { rotateY: 0 }, { rotateY: 180, ease: 'power1.inOut', scrollTrigger: { trigger: card, start: 'top 92%', end: 'top 30%', scrub: 0.5 } });
  }
}

function setupCouple() {
  const stage = $('[data-couple-stage]');
  if (!stage) return;
  const [g, b] = [$('.person--groom', stage), $('.person--bride', stage)];
  const imgs = $$('.person__pic img', stage);
  const tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    scrollTrigger: {
      trigger: stage, start: 'center center', end: '+=85%', pin: true, scrub: 0.6, anticipatePin: 1,
      onToggle: (self) => gsap.set([g, b], { willChange: self.isActive ? 'transform,opacity' : 'auto' }),
    },
  });
  tl.fromTo(g, { xPercent: -24, opacity: 0.25 }, { xPercent: 0, opacity: 1, duration: 1 }, 0)
    .fromTo(b, { xPercent: 24, opacity: 0.25 }, { xPercent: 0, opacity: 1, duration: 1 }, 0)
    .fromTo('[data-couple-knot]', { scale: 0.3, rotate: -120, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.7)' }, 0.45);
  if (imgs.length === 2) {
    tl.fromTo(imgs[0], { xPercent: -7, scale: 1.16 }, { xPercent: 0, scale: 1.06, duration: 1, ease: 'none' }, 0)
      .fromTo(imgs[1], { xPercent: 7, scale: 1.16 }, { xPercent: 0, scale: 1.06, duration: 1, ease: 'none' }, 0);
  }
}

function setupStory() {
  const fill = $('[data-story-fill]');
  if (!fill) return;
  gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-story]', start: 'top 72%', end: 'bottom 62%', scrub: 0.4 } });
}

function setupGallery() {
  const section = $('[data-gallery]');
  const track = $('[data-gallery-track]');
  if (!section || !track) return;
  section.dataset.galleryMode = 'h';
  onVisible(section, () => $$('img', track).forEach((img) => { img.loading = 'eager'; }), { rootMargin: '100% 0px' });
  const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
  gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
  });
}

function setupTilt() {
  const offs = [];
  for (const el of $$('[data-tilt]')) {
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 8);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
    };
    const leave = () => { rx(0); ry(0); };
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);
    offs.push(() => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      gsap.set(el, { clearProps: 'transform' });
    });
  }
  return () => offs.forEach((f) => f());
}

function setupMagnet() {
  const offs = [];
  for (const b of $$('.btn:not(.gate__open)')) {
    const qx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' });
    const qy = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
    const move = (e) => {
      const r = b.getBoundingClientRect();
      qx((e.clientX - r.left - r.width / 2) * 0.18);
      qy((e.clientY - r.top - r.height / 2) * 0.3);
    };
    const leave = () => { qx(0); qy(0); };
    b.addEventListener('pointermove', move, { passive: true });
    b.addEventListener('pointerleave', leave);
    offs.push(() => {
      b.removeEventListener('pointermove', move);
      b.removeEventListener('pointerleave', leave);
      gsap.set(b, { clearProps: 'transform' });
    });
  }
  return () => offs.forEach((f) => f());
}

function setupCursor() {
  const el = document.createElement('div');
  el.className = 'cursor is-hidden';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<span class="cursor__pos"><span class="cursor__ring"></span></span><span class="cursor__pos"><span class="cursor__dot"></span></span>';
  document.body.append(el);
  const [ringPos, dotPos] = el.children;
  const rx = gsap.quickTo(ringPos, 'x', { duration: 0.45, ease: 'power3.out' });
  const ry = gsap.quickTo(ringPos, 'y', { duration: 0.45, ease: 'power3.out' });
  const dx = gsap.quickTo(dotPos, 'x', { duration: 0.08, ease: 'none' });
  const dy = gsap.quickTo(dotPos, 'y', { duration: 0.08, ease: 'none' });
  const move = (e) => { rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY); el.classList.remove('is-hidden'); };
  const over = (e) => el.classList.toggle('is-hover', !!e.target.closest('a, button, summary, label, input, textarea'));
  const leave = (e) => { if (!e.relatedTarget) el.classList.add('is-hidden'); };
  window.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerover', over, { passive: true });
  document.addEventListener('pointerout', leave, { passive: true });
  return () => {
    window.removeEventListener('pointermove', move);
    document.removeEventListener('pointerover', over);
    document.removeEventListener('pointerout', leave);
    el.remove();
  };
}

function cssPetals(n) {
  const host = $('[data-petals]');
  if (!host) return null;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = 'css-petal';
    s.style.cssText = `--x:${(Math.random() * 100).toFixed(1)}%;--w:${(8 + Math.random() * 8).toFixed(1)}px;--d:${(9 + Math.random() * 9).toFixed(1)}s;--delay:${(-Math.random() * 18).toFixed(1)}s;--drift:${((Math.random() - 0.5) * 120).toFixed(0)}px;--spin:${((Math.random() - 0.5) * 720).toFixed(0)}deg`;
    frag.append(s);
  }
  host.append(frag);
  return () => host.querySelectorAll('.css-petal').forEach((p) => p.remove());
}

export async function initMotion() {
  loop.adoptGsap(gsap);
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.defaults({ ease: 'power4.out' }); // ≈ cubic-bezier(.22,1,.36,1): the dhak "fast attack, soft landing"
  const tier = store.get('tier');
  const fine = mq('(pointer: fine)');
  const desktop = wantsBook();
  const parallax = [];
  const off = { lenis: null, particles: null, petals: null, tilt: null, cursor: null, magnet: null };

  if (tier === 'high' && fine) off.lenis = await setupLenis();
  heroParallax(tier, parallax);
  setupCard(tier);
  if (desktop) setupCouple();
  setupStory();
  if (desktop && tier === 'high') setupGallery();
  if (fine) {
    if (tier === 'high') off.tilt = setupTilt();
    off.cursor = setupCursor();
    off.magnet = setupMagnet();
  }
  if (tier === 'high') {
    import('../sections/particles.js').then((m) => { if (store.get('tier') === 'high') off.particles = m.initParticles(); });
  } else {
    off.petals = cssPetals(15);
  }

  // Live downgrade (see core/tier.js): drop the expensive layers in order, keep pins.
  store.on('tier', (t) => {
    if (t !== 'high') {
      off.particles?.destroy(); off.particles = null;
      off.lenis?.(); off.lenis = null;
      off.tilt?.(); off.tilt = null;
      if (t === 'medium' && !off.petals) off.petals = cssPetals(15);
    }
    if (t === 'low') {
      off.petals?.(); off.petals = null;
      parallax.forEach((st) => st.kill());
      gsap.set(['[data-depth]', '.hero__content'], { clearProps: 'transform,opacity' });
      off.cursor?.(); off.cursor = null;
      off.magnet?.(); off.magnet = null;
    }
  });

  // Keep trigger positions right while fonts load, content-visibility sections render,
  // the language changes or the phone rotates.
  const refresh = debounce(() => ScrollTrigger.refresh(), 300);
  if ('ResizeObserver' in window) new ResizeObserver(refresh).observe($('main'));
  store.on('lang', refresh);
  document.fonts?.ready.then(refresh);
  window.addEventListener('orientationchange', refresh);
  html.classList.add('motion-ready');
}
