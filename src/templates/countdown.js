import { t, icon, googleCalendarUrl } from './helpers.js';

export function calMenu(ctx, ev, { all = false, cls = 'btn--gold' } = {}) {
  const { c } = ctx;
  const ui = c.ui.countdown;
  const venue = ctx.venuesById[ev.venueId];
  return `<details class="cal-menu" data-cal-menu>
<summary class="btn ${cls}">${icon('calendar')}${t(ui.addToCalendar)}</summary>
<div class="cal-menu__list">
<a href="${googleCalendarUrl(ev, venue, ctx.calSite)}" target="_blank" rel="noopener">${t(ui.google)}</a>
<a href="${ctx.u(`/calendar/${ev.id}.ics`)}" type="text/calendar">${t(ui.ics)}</a>
${all ? `<a href="${ctx.u('/calendar/all-events.ics')}" type="text/calendar">${t(ui.allEvents)}</a>` : ''}
</div>
</details>`;
}

export function renderCountdown(ctx) {
  const { c, mainEvent } = ctx;
  const ui = c.ui.countdown;
  const units = ['days', 'hours', 'minutes', 'seconds'];
  const smoke = Array.from({ length: 5 }, (_, i) => `<span class="smoke" style="--i:${i}"></span>`).join('');
  return `<section class="section section--dark section--countdown" id="countdown" aria-labelledby="cd-title" data-countdown data-state="before">
<div class="fringe fringe--top" aria-hidden="true"></div>
<div class="ambient" aria-hidden="true">${smoke}
<span class="ambient__diya ambient__diya--l"><span class="glow"></span><svg><use href="#o-diya"/></svg></span>
<span class="ambient__diya ambient__diya--r"><span class="glow"></span><svg><use href="#o-diya"/></svg></span>
</div>
<div class="section__inner">
<div class="section__head">
<p class="eyebrow" data-reveal="fade">${t(ui.eyebrow)}</p>
<h2 class="section__title" id="cd-title"><span class="mask" data-reveal="mask"><span class="mask__in">${t(ui.heading)}</span></span></h2>
</div>
<div class="cd" data-cd-clock aria-hidden="true" data-reveal="up">
${units.map((u) => `<div class="cd__unit" data-unit="${u}"><span class="cd__digits" data-digits></span><span class="cd__label">${t(ui[u])}</span></div>`).join('<span class="cd__sep">:</span>')}
</div>
<div class="cd__status cd__status--during"><p class="cd__status-title">${t(ui.during)}</p><p>${t(ui.duringSub)}</p></div>
<div class="cd__status cd__status--after"><p class="cd__status-title">${t(ui.after)}</p></div>
<p class="sr-only" aria-live="polite" aria-atomic="true" data-cd-live></p>
<p class="cd__meta" data-reveal="fade">${icon('calendar')}${t(mainEvent.dateText)} · ${t(mainEvent.timeText)}${mainEvent.lagnaText ? `<span class="cd__lagna">${t(mainEvent.lagnaText)}</span>` : ''}</p>
<div class="cd__actions" data-reveal="fade">${calMenu(ctx, mainEvent, { all: true })}</div>
</div>
<div class="fringe fringe--bottom" aria-hidden="true"></div>
</section>`;
}
