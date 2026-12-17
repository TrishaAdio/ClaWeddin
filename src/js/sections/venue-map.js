/** Creates the Google Maps iframe for a facade container (lazy chunk). */
import data from 'virtual:wedding';
import { store } from '../core/store.js';
import { tr, ui } from '../core/i18n.js';

export function mapUrl(lat, lng, lang) {
  const hl = lang === 'en' ? 'en' : 'bn';
  if (data.mapsKey) {
    return `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(data.mapsKey)}&q=${lat},${lng}&zoom=16&language=${hl}`;
  }
  return `https://maps.google.com/maps?q=${lat},${lng}&z=16&hl=${hl}&output=embed`;
}

export function mountMap(container) {
  if (!container || container.dataset.mapLoaded) return;
  container.dataset.mapLoaded = '1';
  const { lat, lng, nameBn, nameEn } = container.dataset;
  const lang = store.get('lang');
  const frame = document.createElement('iframe');
  frame.src = mapUrl(lat, lng, lang);
  frame.title = tr(ui.venue.mapTitle, { name: lang === 'en' ? nameEn : nameBn });
  frame.loading = 'lazy';
  frame.referrerPolicy = 'no-referrer-when-downgrade';
  frame.allowFullscreen = true;
  frame.addEventListener('load', () => container.classList.add('is-loaded'), { once: true });
  container.append(frame);
}
