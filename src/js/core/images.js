/** Blur-up: images fade in over their LQIP once decoded. Already-cached images are marked
 *  in the same task, before `.img-fade` is applied, so nothing flashes. */
import { $$, html } from '../utils/dom.js';

export function initImages() {
  for (const img of $$('.lqip img')) {
    if (img.complete && img.naturalWidth) { img.classList.add('is-loaded'); continue; }
    const done = () => img.classList.add('is-loaded');
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  }
  html.classList.add('img-fade');
}
