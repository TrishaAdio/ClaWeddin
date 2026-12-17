import { t, esc, icon, attrs } from './helpers.js';
import { religionLine, foil } from './top.js';

const linesDual = (lines) =>
  ['bn', 'en'].map((l) => `<span lang="${l}">${lines[l].map((x) => `<span class="paper__line">${esc(x)}</span>`).join('')}</span>`).join('');

const corners = () =>
  ['tl', 'tr', 'bl', 'br'].map((p) => `<svg class="paper__corner paper__corner--${p}" aria-hidden="true" focusable="false"><use href="#o-kalka"/></svg>`).join('');

function cover(ctx) {
  const { c, mainEvent } = ctx;
  return `<div class="paper paper--cover">${corners()}
${religionLine(c, 'paper__religion')}
<p class="paper__title">${foil(t(c.ui.gate.title), 'foil--dark')}</p>
<svg class="paper__shola" aria-hidden="true" focusable="false"><use href="#o-shola"/></svg>
<p class="paper__names">${t(c.couple.groom.firstName)} <span class="paper__and">${t(c.ui.hero.and)}</span> ${t(c.couple.bride.firstName)}</p>
<p class="paper__date">${t(mainEvent.dateText)}</p>
<p class="paper__date paper__date--bn">${t(mainEvent.bengaliDate)}</p>
</div>`;
}

function invitationText(ctx) {
  const { c } = ctx;
  return `<div class="paper paper--inside paper--letter">
<p class="paper__salutation">${t(c.invitation.salutation)}</p>
<p class="paper__body">${linesDual(c.invitation.lines)}</p>
<svg class="paper__seal" aria-hidden="true" focusable="false"><use href="#o-shola"/></svg>
</div>`;
}

function details(ctx) {
  const { c } = ctx;
  return `<p class="paper__label">${t(c.invitation.hostsLabel)}</p>
<ul class="paper__hosts" role="list">${c.invitation.hosts.map((h) => `<li>${t(h)}</li>`).join('')}</ul>
<p class="paper__label">${t(c.ui.card.eventsLabel)}</p>
<ul class="paper__events" role="list">${c.events.map((ev) => `<li><strong>${t(ev.title)}</strong>
<span>${t(ev.dateText)} · ${t(ev.timeText)}</span><span>${t(ev.venueText)}</span></li>`).join('')}</ul>
<p class="paper__rsvp">${t(c.invitation.rsvpLine)}</p>`;
}

/** Flat, printable card used for the pre-rendered JPEG/PDF and the on-device fallback. */
export function flatCardMarkup(ctx) {
  const { c } = ctx;
  return `<div class="flatcard">
<div class="flatcard__cover">${cover(ctx)}</div>
<div class="flatcard__inside paper paper--inside">
<p class="paper__salutation">${t(c.invitation.salutation)}</p>
<p class="paper__body">${linesDual(c.invitation.lines)}</p>
<div class="flatcard__details">${details(ctx)}</div>
<p class="flatcard__url">${esc(ctx.abs('/').replace(/^https?:\/\//, '').replace(/\/$/, ''))}</p>
</div></div>`;
}

export function renderCard(ctx) {
  const { c, card } = ctx;
  const ui = c.ui.card;
  const shareText = (l) => c.invitation.shareMessage[l].replace('{url}', ctx.abs('/'));
  const download = card.fresh
    ? `<a class="btn btn--primary" href="${ctx.u(card.image)}" download="${ctx.slug}-invitation.jpg" data-card-download>${icon('download')}${t(ui.download)}</a>`
    : `<button class="btn btn--primary" type="button" data-card-generate>${icon('download')}${t(ui.download)}</button>`;
  return `<section class="section section--card" id="invitation" aria-labelledby="card-title" data-card-section>
<div class="section__head">
<p class="eyebrow" data-reveal="fade">${t(ui.eyebrow)}</p>
<h2 class="section__title" id="card-title"><span class="mask" data-reveal="mask"><span class="mask__in">${t(ui.heading)}</span></span></h2>
</div>
<div class="card3d" data-card3d>
<div class="card3d__spread" data-card-spread>
<div class="card3d__cover" data-card-cover>
<div class="card3d__face card3d__face--front">${cover(ctx)}</div>
<div class="card3d__face card3d__face--back">${invitationText(ctx)}</div>
</div>
<article class="card3d__page card3d__page--details paper paper--inside" data-card-details data-reveal="up">${details(ctx)}</article>
</div>
</div>
<p class="card-hint" aria-hidden="true">${icon('arrow-down')}${t(ui.scrollHint)}</p>
<div class="card-actions" data-reveal="up">
${download}
${card.pdfFresh ? `<a class="btn btn--ghost" href="${ctx.u(card.pdf)}" download="${ctx.slug}-invitation.pdf">${icon('file')}${t(ui.pdf)}</a>` : ''}
<a class="btn btn--ghost" href="https://wa.me/?text=${encodeURIComponent(shareText('bn'))}" target="_blank" rel="noopener" data-card-share-wa>${icon('whatsapp')}${t(ui.share)}</a>
<button class="btn btn--ghost" type="button" data-card-share-native hidden>${icon('share')}${t(ui.shareNative)}</button>
</div>
<template id="card-flat-tpl">${flatCardMarkup(ctx)}</template>
<div class="card-dialog" data-card-dialog hidden role="dialog" aria-modal="true"${attrs({ 'aria-label': ui.download })}>
<div class="card-dialog__inner"><p class="card-dialog__hint">${t(ui.saveHint)}</p><img alt="" data-card-dialog-img>
<button class="btn btn--gold" type="button" data-card-dialog-close>${icon('close')}${t(ui.close)}</button></div>
</div>
</section>`;
}
