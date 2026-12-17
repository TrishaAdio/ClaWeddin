/**
 * Page composer. Called by plugins/wedding-plugin.js at build time (and on every dev request).
 * Turns wedding.config.js into the full static HTML, so link-preview crawlers, no-JS
 * visitors and the LCP all get real content without waiting for JavaScript.
 */
import { toBengaliDate } from '../js/utils/bengali-calendar.js';
import { formatPhone } from './helpers.js';
import { sprite } from './sprite.js';
import { renderHead } from './head.js';
import { renderGate, renderTopbar, renderHero } from './top.js';
import { renderCard, flatCardMarkup } from './card.js';
import { renderCountdown } from './countdown.js';
import { renderCouple, renderStory } from './couple.js';
import { renderEvents } from './events.js';
import { renderVenue } from './venue.js';
import { renderGallery } from './gallery.js';
import { renderRsvp, renderFooter, renderFloating } from './rsvp.js';

export { PRELOAD_FONTS } from './head.js';

/**
 * @param {object} config  wedding.config.js
 * @param {{ base?: string }} opts  URL prefix the site is served under ('/' or e.g. '/ClaWeddin/')
 */
export function buildContext(config, { base = '/' } = {}) {
  const events = config.events.map((ev) => {
    if (ev.bengaliDate) return ev;
    const d = toBengaliDate(ev.start, config.bengaliCalendar);
    return { ...ev, bengaliDate: { bn: d.bn, en: d.en } };
  });
  const c = { ...config, events };
  const venuesById = Object.fromEntries(c.venues.map((v) => [v.id, v]));
  for (const ev of events) {
    if (!venuesById[ev.venueId]) throw new Error(`Event "${ev.id}" uses unknown venueId "${ev.venueId}"`);
  }
  const mainEvent = events.find((e) => e.main) || events[0];
  const { groom, bride } = c.couple;
  const coupleShort = { bn: `${groom.firstName.bn} ও ${bride.firstName.bn}`, en: `${groom.firstName.en} & ${bride.firstName.en}` };
  // Absolute URLs resolve under site.url's path, so a project page such as
  // https://user.github.io/repo/ keeps its /repo/ prefix.
  const siteUrl = c.site.url.endsWith('/') ? c.site.url : `${c.site.url}/`;
  const abs = (p) => new URL(String(p).replace(/^\//, ''), siteUrl).href;
  // Site-relative public paths ("/media/x.jpg") → served paths ("/repo/media/x.jpg").
  const u = (p) => (typeof p === 'string' && p.startsWith('/') && !p.startsWith('//') ? base + p.slice(1) : p);
  return {
    c,
    base,
    u,
    venuesById,
    mainEvent,
    coupleShort,
    abs,
    slug: `${groom.firstName.en}-${bride.firstName.en}`.toLowerCase().replace(/[^a-z0-9-]/g, ''),
    phone: formatPhone,
    calSite: { url: abs('/'), coupleShort: coupleShort.bn, timezone: c.timezone.name },
    media: {},
    card: { fresh: false, pdfFresh: false, image: c.invitation.image, pdf: c.invitation.pdf },
  };
}

export { flatCardMarkup };

export const renderPageHead = (ctx) => renderHead(ctx);

export function renderPageBody(ctx) {
  return `${sprite()}
${renderTopbar(ctx)}
${renderGate(ctx)}
<main id="main" tabindex="-1">
${renderHero(ctx)}
${renderCard(ctx)}
${renderCountdown(ctx)}
${renderCouple(ctx)}
${renderStory(ctx)}
${renderEvents(ctx)}
${renderVenue(ctx)}
${renderGallery(ctx)}
${renderRsvp(ctx)}
</main>
${renderFooter(ctx)}
${renderFloating(ctx)}`;
}

/** The small slice of the config that the browser JS needs (exposed as `virtual:wedding`). */
export function runtimeData(ctx) {
  const { c } = ctx;
  return {
    defaultLang: c.site.defaultLang,
    url: ctx.abs('/'),
    title: c.site.title,
    coupleShort: ctx.coupleShort,
    ui: c.ui,
    countdown: c.countdown,
    events: c.events.map((e) => ({ id: e.id, start: e.start, end: e.end, main: !!e.main, title: e.title })),
    rsvp: {
      provider: c.rsvp.provider,
      endpoint: c.rsvp.endpoint,
      whatsapp: c.rsvp.whatsapp,
      supabaseAnonKey: c.rsvp.supabaseAnonKey,
      supabaseTable: c.rsvp.supabaseTable,
      maxGuests: c.rsvp.maxGuests,
    },
    music: { title: c.music.title, volume: c.music.volume },
    guest: c.guest,
    shareMessage: c.invitation.shareMessage,
    card: { fresh: ctx.card.fresh, slug: ctx.slug },
    mapsKey: c.mapsEmbedApiKey,
    themeMode: c.theme.mode,
    pwa: !!c.site.pwa,
  };
}

/** Friendly build warnings for leftover placeholders. */
export function configWarnings(ctx) {
  const w = [];
  const { c } = ctx;
  if (/example\.com/.test(c.site.url)) w.push('site.url is still a placeholder: WhatsApp/Facebook previews need the real URL.');
  if (c.rsvp.provider !== 'whatsapp' && c.rsvp.provider !== 'netlify' && !c.rsvp.endpoint) w.push(`rsvp.provider is "${c.rsvp.provider}" but rsvp.endpoint is empty.`);
  for (const v of c.venues) if (v.lat === 22.5 && v.lng === 88.36) w.push(`venue "${v.id}" still uses placeholder coordinates.`);
  return w;
}
