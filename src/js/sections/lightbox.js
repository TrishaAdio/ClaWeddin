/**
 * Lightbox (lazy chunk): keyboard (Esc, ←/→, Tab trap), swipe left/right to navigate,
 * swipe down to close, neighbours preloaded, focus returned to the thumbnail.
 * Reuses each thumbnail's <picture>, so AVIF/WebP selection still applies at full size.
 */
import { $, html } from '../utils/dom.js';
import { store } from '../core/store.js';
import { tr, num, ui } from '../core/i18n.js';

const EASE = 'cubic-bezier(.22,1,.36,1)';
const ico = (id) => `<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;

export function createLightbox(buttons) {
  const total = buttons.length;
  const root = document.createElement('div');
  root.className = 'lightbox';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.innerHTML = `<div class="lightbox__bar"><span class="lightbox__count" aria-live="polite"></span>
<button class="icon-btn" type="button" data-lb="close">${ico('close')}</button></div>
<div class="lightbox__stage"><button class="icon-btn lightbox__nav lightbox__nav--prev" type="button" data-lb="prev">${ico('chevron-left')}</button>
<figure class="lightbox__figure"></figure>
<button class="icon-btn lightbox__nav lightbox__nav--next" type="button" data-lb="next">${ico('chevron-right')}</button></div>
<p class="lightbox__caption"></p>`;
  const fig = $('.lightbox__figure', root);
  const stage = $('.lightbox__stage', root);
  const count = $('.lightbox__count', root);
  const caption = $('.lightbox__caption', root);
  const btn = { close: $('[data-lb="close"]', root), prev: $('[data-lb="prev"]', root), next: $('[data-lb="next"]', root) };
  const cache = new Map();
  const reduce = () => store.get('motion') === 'reduce';
  let index = 0;
  let opener = null;
  let isOpen = false;

  const labels = () => {
    root.setAttribute('aria-label', tr(ui.gallery.dialog));
    btn.close.setAttribute('aria-label', tr(ui.gallery.close));
    btn.prev.setAttribute('aria-label', tr(ui.gallery.prev));
    btn.next.setAttribute('aria-label', tr(ui.gallery.next));
  };

  function pictureFor(i) {
    const pic = buttons[i].querySelector('picture').cloneNode(true);
    pic.removeAttribute('style');
    pic.className = '';
    pic.querySelectorAll('source, img').forEach((n) => n.setAttribute('sizes', '100vw'));
    const img = pic.querySelector('img');
    img.loading = 'eager';
    img.classList.add('is-loaded');
    return pic;
  }

  function render(i, dir = 0) {
    index = (i + total) % total;
    const pic = cache.get(index) || pictureFor(index);
    cache.delete(index);
    fig.replaceChildren(pic);
    caption.textContent = pic.querySelector('img').alt;
    count.textContent = `${num(index + 1)} / ${num(total)}`;
    if (dir && !reduce()) {
      fig.animate([{ transform: `translate3d(${dir * 16}%,0,0)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: EASE });
    }
    for (const j of [index + 1, index - 1]) {
      const k = (j + total) % total;
      if (!cache.has(k)) cache.set(k, pictureFor(k)); // detached <img> still downloads → instant next/prev
    }
  }
  const go = (d) => render(index + d, d);

  function lock(on) {
    html.style.overflow = on ? 'hidden' : '';
    const lenis = store.get('lenis');
    if (lenis) (on ? lenis.stop() : lenis.start());
    for (const el of [$('main'), $('.footer'), $('[data-topbar]'), $('[data-cd-pill]')]) if (el) el.inert = on;
  }

  function open(i, from) {
    opener = from;
    isOpen = true;
    labels();
    render(i);
    document.body.append(root);
    lock(true);
    requestAnimationFrame(() => root.classList.add('is-open'));
    if (!reduce()) fig.animate([{ transform: 'scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: EASE });
    document.addEventListener('keydown', onKey);
    btn.close.focus();
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    document.removeEventListener('keydown', onKey);
    root.classList.remove('is-open');
    lock(false);
    setTimeout(() => root.remove(), reduce() ? 0 : 360);
    opener?.focus({ preventScroll: true });
  }

  btn.close.addEventListener('click', close);
  btn.prev.addEventListener('click', () => go(-1));
  btn.next.addEventListener('click', () => go(1));
  // On document (not the dialog): a swipe can leave focus on <body>.
  function onKey(e) {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'Tab') {
      const order = [btn.close, btn.prev, btn.next];
      const at = order.indexOf(document.activeElement);
      e.preventDefault();
      order[at < 0 ? 0 : (at + (e.shiftKey ? -1 : 1) + order.length) % order.length].focus();
    }
  }

  // Swipe: horizontal = next/prev, downward = close. Transform-only while dragging.
  let sx = 0, sy = 0, dx = 0, dy = 0, dragging = false, moved = false;
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    dragging = true; moved = false; sx = e.clientX; sy = e.clientY; dx = dy = 0;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dx = e.clientX - sx; dy = e.clientY - sy;
    if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
    fig.style.transform = Math.abs(dy) > Math.abs(dx) && dy > 0
      ? `translate3d(0,${dy}px,0) scale(${1 - Math.min(dy, 300) / 1500})`
      : `translate3d(${dx}px,0,0)`;
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    const from = fig.style.transform;
    fig.style.transform = '';
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (dy > 90 && dy > Math.abs(dx)) close();
    else if (from && !reduce()) fig.animate([{ transform: from }, { transform: 'none' }], { duration: 260, easing: EASE });
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('click', (e) => { if (!moved && (e.target === stage || e.target === fig)) close(); });

  return { open, close };
}
