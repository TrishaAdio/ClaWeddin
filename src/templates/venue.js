import { t, esc, icon, telHref, directionsUrl, placeUrl, attrs } from './helpers.js';

/** Stylised, map-like facade (inline SVG, ~1 KB). The real Google map loads on demand. */
const mapFacade = () => `<svg class="map-facade__art" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<rect width="600" height="400" class="m-bg"/>
<path class="m-park" d="M40 300c30-40 90-50 120-20s10 80-40 90-110-30-80-70z"/>
<path class="m-water" d="M360 250c40-30 120-40 170-10s40 90-20 110-150 10-170-30 0-50 20-70z"/>
<path class="m-park" d="M430 40c40-10 90 10 100 40s-30 50-70 45-70-75-30-85z"/>
<g class="m-road"><path d="M-10 210 610 170"/><path d="M290 -10 330 410"/><path d="M-10 60 C150 90 220 130 300 190"/></g>
<g class="m-street"><path d="M-10 130 610 100"/><path d="M-10 300 610 270"/><path d="M120 -10 150 410"/><path d="M470 -10 500 410"/><path d="M200 240 C260 280 300 330 320 410"/></g>
<path class="m-metro" d="M-10 360 C 160 330 240 250 310 190 S 480 60 610 40"/>
<g class="m-pin" transform="translate(310 180)"><circle class="m-pulse" r="18"/><circle class="m-pulse m-pulse--2" r="18"/>
<path d="M0 0C-14-16-20-26-20-36a20 20 0 0 1 40 0c0 10-6 20-20 36z" class="m-pin__body"/><circle cy="-36" r="7" class="m-pin__dot"/></g>
</svg>`;

export function renderVenue(ctx) {
  const { c } = ctx;
  const ui = c.ui.venue;
  // group events by venue, in date order
  const groups = [];
  for (const ev of c.events) {
    let g = groups.find((x) => x.venue.id === ev.venueId);
    if (!g) groups.push((g = { venue: ctx.venuesById[ev.venueId], events: [] }));
    g.events.push(ev);
  }
  const mainId = ctx.mainEvent.venueId;
  const label = (g) => ({ bn: g.events.map((e) => e.title.bn).join(' / '), en: g.events.map((e) => e.title.en).join(' / ') });
  const fact = (key, val) => (val ? `<div class="venue__fact"><dt>${t(ui[key])}</dt><dd>${t(val)}</dd></div>` : '');

  const tabs = groups.map((g) => {
    const sel = g.venue.id === mainId;
    return `<button class="tabs__tab" type="button" role="tab" id="vt-${g.venue.id}" aria-controls="vp-${g.venue.id}" aria-selected="${sel}" tabindex="${sel ? 0 : -1}">${t(label(g))}</button>`;
  }).join('');

  const panels = groups.map((g) => {
    const v = g.venue;
    const sel = v.id === mainId;
    const when = g.events.map((e) => `<span>${t(e.title)} · ${t(e.dateText)} · ${t(e.timeText)}</span>`).join('');
    const copyText = { bn: `${v.name.bn}, ${v.address.bn}`, en: `${v.name.en}, ${v.address.en}` };
    return `<div class="venue-panel" role="tabpanel" id="vp-${v.id}" aria-labelledby="vt-${v.id}" tabindex="0" data-venue-panel${sel ? '' : ' hidden'}>
<div class="venue__map" data-map data-lat="${v.lat}" data-lng="${v.lng}" data-name-bn="${esc(v.name.bn)}" data-name-en="${esc(v.name.en)}">
<div class="map-facade">${mapFacade()}<button class="btn btn--gold map-facade__btn" type="button" data-map-load>${icon('map')}${t(ui.showMap)}</button></div>
</div>
<div class="venue__info">
<p class="venue__when">${when}</p>
<h3 class="venue__name">${t(v.name)}</h3>
<p class="venue__address">${icon('pin')}${t(v.address)}</p>
<dl class="venue__facts">${fact('landmark', v.landmark)}${fact('parking', v.parking)}${fact('transport', v.transport)}</dl>
<div class="venue__actions">
<a class="btn btn--gold" href="${esc(placeUrl(v))}" target="_blank" rel="noopener">${icon('map')}${t(ui.openMaps)}</a>
<a class="btn btn--ghost-light" href="${directionsUrl(v)}" target="_blank" rel="noopener">${icon('route')}${t(ui.directions)}</a>
<button class="btn btn--ghost-light" type="button" data-copy="${esc(copyText.bn)}" data-copy-en="${esc(copyText.en)}">${icon('copy')}${t(ui.copy)}</button>
${v.phone ? `<a class="btn btn--ghost-light" href="${telHref(v.phone)}">${icon('phone')}${t(ui.call)}</a>` : ''}
</div>
</div>
</div>`;
  }).join('');

  return `<section class="section section--dark section--venue" id="venue" aria-labelledby="venue-title" data-venue>
<div class="fringe fringe--top" aria-hidden="true"></div>
<div class="ambient ambient--venue" aria-hidden="true">${Array.from({ length: 3 }, (_, i) => `<span class="smoke" style="--i:${i}"></span>`).join('')}</div>
<div class="section__inner">
<div class="section__head">
<p class="eyebrow" data-reveal="fade">${t(ui.eyebrow)}</p>
<h2 class="section__title" id="venue-title"><span class="mask" data-reveal="mask"><span class="mask__in">${t(ui.heading)}</span></span></h2>
</div>
${groups.length > 1 ? `<div class="tabs" role="tablist"${attrs({ 'aria-label': ui.tabsLabel })} data-tabs>${tabs}</div>` : ''}
<div class="venue-panels" data-reveal="up">${panels}</div>
</div>
<div class="fringe fringe--bottom" aria-hidden="true"></div>
</section>`;
}
