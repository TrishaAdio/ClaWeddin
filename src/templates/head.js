import { esc } from './helpers.js';

/** Fonts preloaded on every visit (the two critical Bengali faces). */
export const PRELOAD_FONTS = ['/fonts/tiro-bangla-bengali-400.woff2', '/fonts/hind-siliguri-bengali-400.woff2'];

export function renderHead(ctx) {
  const { c, abs, bootScript, csp } = ctx;
  const title = c.site.title.bn;
  const desc = c.site.description.bn;
  const og = abs(c.site.ogImage);
  const palette = Object.entries(c.theme.palette).map(([k, v]) => `--${k}:${v}`).join(';');

  const jsonLd = c.events.map((ev) => {
    const v = ctx.venuesById[ev.venueId];
    return {
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: `${ev.title.bn} · ${ctx.coupleShort.bn}`,
      alternateName: `${ev.title.en} · ${ctx.coupleShort.en}`,
      startDate: ev.start,
      endDate: ev.end,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      inLanguage: 'bn',
      image: [og],
      description: `${ev.note.bn} ${ev.note.en}`,
      location: {
        '@type': 'Place',
        name: v.name.en,
        address: v.address.en,
        geo: { '@type': 'GeoCoordinates', latitude: v.lat, longitude: v.lng },
      },
      organizer: { '@type': 'Organization', name: c.families.en, url: c.site.url },
    };
  });

  return `
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${c.site.noindex ? '<meta name="robots" content="noindex, nofollow">' : ''}
${csp ? `<meta http-equiv="Content-Security-Policy" content="${esc(csp)}">` : ''}
<meta name="theme-color" content="${c.theme.palette.maroon}">
<meta name="color-scheme" content="light dark">
<link rel="canonical" href="${esc(abs('/'))}">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(abs('/'))}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ctx.coupleShort.bn)} · ${esc(c.ui.gate.title.bn)}">
<meta property="og:locale" content="bn_IN">
<meta property="og:locale:alternate" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(og)}">
<link rel="icon" href="${ctx.u('/icons/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${ctx.u('/icons/apple-touch-icon.png')}">
${c.site.pwa ? `<link rel="manifest" href="${ctx.u('/manifest.webmanifest')}">` : ''}
${PRELOAD_FONTS.map((f) => `<link rel="preload" href="${ctx.u(f)}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<script>${bootScript}</script>
<style id="theme-palette">:root{${palette}}</style>
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`;
}
