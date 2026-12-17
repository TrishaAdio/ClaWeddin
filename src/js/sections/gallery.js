/** Gallery: thumbnails are plain buttons; the lightbox chunk loads on first tap
 *  (prefetched during idle time once the gallery is close). */
import { $, $$, idle, onVisible } from '../utils/dom.js';

let lightbox;
const load = () => import('./lightbox.js');

export function initGallery() {
  const track = $('[data-gallery-track]');
  if (!track) return;
  onVisible(track, () => idle(load), { rootMargin: '600px 0px' });
  track.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-gallery-index]');
    if (!btn) return;
    lightbox ||= (await load()).createLightbox($$('[data-gallery-index]', track));
    lightbox.open(Number(btn.dataset.galleryIndex), btn);
  });
}
