import { t, icon, dhakDelay, directionsUrl } from './helpers.js';
import { calMenu } from './countdown.js';

const ICONS = { haldi: 'o-haldi', topor: 'o-topor', bhat: 'o-bhat' };

export function renderEvents(ctx) {
  const { c } = ctx;
  const ui = c.ui.events;
  const row = (ic, label, value, extra = '') =>
    `<div class="event__row"><dt>${icon(ic)}<span class="event__dt">${t(label)}</span></dt><dd>${t(value)}${extra}</dd></div>`;
  return `<section class="section section--events" id="events" aria-labelledby="events-title">
<div class="section__head">
<p class="eyebrow" data-reveal="fade">${t(ui.eyebrow)}</p>
<h2 class="section__title" id="events-title"><span class="mask" data-reveal="mask"><span class="mask__in">${t(ui.heading)}</span></span></h2>
</div>
<ul class="events" role="list">
${c.events.map((ev, i) => {
    const v = ctx.venuesById[ev.venueId];
    return `<li class="event${ev.main ? ' event--main' : ''}" data-event="${ev.id}" data-start="${ev.start}" data-end="${ev.end}" data-reveal="up" style="--delay:${dhakDelay(i)}ms">
<article class="event__card" data-tilt aria-labelledby="ev-${ev.id}">
<p class="event__badge" aria-live="off">
<span class="event__badge-next">${t(ui.nextUp)}</span><span class="event__badge-live">${t(ui.live)}</span><span class="event__badge-done">${t(ui.done)}</span>
</p>
<svg class="event__icon" aria-hidden="true" focusable="false"><use href="#${ICONS[ev.icon] || 'o-shola'}"/></svg>
<h3 class="event__title" id="ev-${ev.id}">${t(ev.title)}</h3>
<p class="event__subtitle">${t(ev.subtitle)}</p>
<dl class="event__meta">
${row('calendar', ui.date, ev.dateText, `<small>${t(ev.bengaliDate)}</small>`)}
${row('clock', ui.time, ev.timeText, ev.lagnaText ? `<small>${t(ev.lagnaText)}</small>` : '')}
${row('pin', ui.venue, ev.venueText)}
${row('dress', ui.dress, ev.dressCode)}
</dl>
<p class="event__note">${t(ev.note)}</p>
<div class="event__actions">
<a class="btn btn--sm btn--ghost" href="${directionsUrl(v)}" target="_blank" rel="noopener">${icon('route')}${t(ui.directions)}</a>
${calMenu(ctx, ev, { cls: 'btn--sm btn--ghost' })}
</div>
</article>
</li>`;
  }).join('')}
</ul>
</section>`;
}
