/**
 * Build-time template helpers. Everything here runs in Node inside the Vite plugin,
 * never in the browser.
 *
 * i18n strategy: visible text is rendered in BOTH languages as sibling
 * <span lang="bn"> / <span lang="en">. CSS hides the inactive one based on <html lang>,
 * so switching language needs no re-render and each span carries the right `lang`
 * for fonts, hyphenation and screen-reader pronunciation.
 * Attributes (alt, aria-label, placeholder…) can't be dual-rendered, so they get the
 * Bengali value plus `data-i18n-attrs='{"alt":["bn","en"]}'` which JS swaps.
 */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export const bnDigits = (s) => String(s).replace(/\d/g, (d) => BN_DIGITS[d]);

/** Dual-language text. Accepts {bn,en} or a plain string. */
export function t(o, { tag = 'span', cls = '' } = {}) {
  if (o == null) return '';
  if (typeof o === 'string') return esc(o);
  const c = cls ? ` class="${cls}"` : '';
  if (o.bn === o.en) return `<${tag}${c}>${esc(o.bn)}</${tag}>`;
  return `<${tag}${c} lang="bn">${esc(o.bn)}</${tag}><${tag}${c} lang="en">${esc(o.en)}</${tag}>`;
}

/** Replace {placeholders} in both languages. */
export function fill(o, vars) {
  const rep = (s) => s.replace(/\{(\w+)\}/g, (_, k) => (typeof vars[k] === 'object' ? '' : vars[k] ?? ''));
  const repLang = (s, lang) => s.replace(/\{(\w+)\}/g, (_, k) => (typeof vars[k] === 'object' ? vars[k][lang] : vars[k] ?? ''));
  if (typeof o === 'string') return rep(o);
  return { bn: repLang(o.bn, 'bn'), en: repLang(o.en, 'en') };
}

/** Translatable attributes: attrs({ 'aria-label': {bn,en}, alt: {bn,en} }) */
export function attrs(map) {
  let out = '';
  const data = {};
  for (const [name, val] of Object.entries(map)) {
    if (val == null) continue;
    if (typeof val === 'string') { out += ` ${name}="${esc(val)}"`; continue; }
    out += ` ${name}="${esc(val.bn)}"`;
    if (val.bn !== val.en) data[name] = [val.bn, val.en];
  }
  if (Object.keys(data).length) out += ` data-i18n-attrs="${esc(JSON.stringify(data))}"`;
  return out;
}

export const icon = (name, cls = 'icon') =>
  `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

/** "Dhak" rhythm stagger: beats land in pairs (dha-dhin … dha-dhin). Returns ms. */
export const dhakDelay = (i, base = 0) => base + Math.floor(i / 2) * 220 + (i % 2) * 70;

export const telHref = (phone) => `tel:${phone.replace(/[^\d+]/g, '')}`;
/** +919000000002 → "+৯১ ৯০০০০ ০০০০২" / "+91 90000 00002" */
export function formatPhone(phone) {
  const d = phone.replace(/[^\d]/g, '');
  const en = d.length === 12 && d.startsWith('91') ? `+91 ${d.slice(2, 7)} ${d.slice(7)}` : phone;
  return { bn: bnDigits(en), en };
}
export const waHref = (phone, text = '') =>
  `https://wa.me/${phone.replace(/[^\d]/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const directionsUrl = (v) => `https://www.google.com/maps/dir/?api=1&destination=${v.lat},${v.lng}`;
export const placeUrl = (v) => v.placeUrl || `https://www.google.com/maps/search/?api=1&query=${v.lat},${v.lng}`;

/** UTC basic format for calendars: 20270207T140000Z */
export const icsDate = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

export function googleCalendarUrl(ev, venue, site) {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${ev.title.bn} · ${site.coupleShort}`,
    dates: `${icsDate(ev.start)}/${icsDate(ev.end)}`,
    details: `${ev.title.en} — ${site.url}`,
    location: `${venue.name.bn}, ${venue.address.bn}`,
    ctz: site.timezone,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

/**
 * Responsive <picture> with AVIF → WebP → JPEG, explicit size (zero CLS) and a blurred
 * LQIP painted as the background until the real image fades in.
 */
export function picture(media, src, { alt, sizes, cls = '', eager = false, priority = false } = {}) {
  const m = media[src];
  const altAttrs = attrs({ alt: alt || '' });
  if (!m) {
    return `<picture class="pic ${cls}"><img src="${esc(src)}"${altAttrs} loading="${eager ? 'eager' : 'lazy'}" decoding="async"></picture>`;
  }
  const style = `--ratio:${m.width}/${m.height};--lqip:url(${m.lqip});background-color:${m.color}`;
  return `<picture class="pic lqip ${cls}" style="${style}">
<source type="image/avif" srcset="${m.srcset.avif}" sizes="${sizes}">
<source type="image/webp" srcset="${m.srcset.webp}" sizes="${sizes}">
<img src="${m.fallback}" srcset="${m.srcset.jpeg}" sizes="${sizes}" width="${m.width}" height="${m.height}"${altAttrs} loading="${eager ? 'eager' : 'lazy'}" decoding="async"${priority ? ' fetchpriority="high"' : ''}>
</picture>`;
}

/** Crown-shaped (mukut) frame outline drawn over a masked photo. */
export const MUKUT_PATH =
  'M0 125 L0 52.5 C0 37.5 12 30 20 25 C24 15 34 12.5 38 10 C44 7.5 48 2.5 50 0 C52 2.5 56 7.5 62 10 C66 12.5 76 15 80 25 C88 30 100 37.5 100 52.5 L100 125Z';
export const mukutFrame = () =>
  `<svg class="mukut-frame" viewBox="-2 -2 104 129" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${MUKUT_PATH}" vector-effect="non-scaling-stroke"/><path d="${MUKUT_PATH}" transform="translate(50 64) scale(.94 .955) translate(-50 -64)" vector-effect="non-scaling-stroke"/></svg>`;
