import { t, attrs, icon, waHref } from './helpers.js';

export function renderRsvp(ctx) {
  const { c } = ctx;
  const ui = c.ui.rsvp;
  const r = c.rsvp;
  const netlify = r.provider === 'netlify';
  const submitLabel = r.provider === 'whatsapp' ? ui.submitWhatsapp : ui.submit;
  const err = (name) => `<p class="field__error" id="rsvp-${name}-err" data-error-for="${name}"></p>`;
  return `<section class="section section--rsvp" id="rsvp" aria-labelledby="rsvp-title" data-rsvp>
<div class="lalpaar" aria-hidden="true"></div>
<div class="section__head">
<p class="eyebrow" data-reveal="fade">${t(ui.eyebrow)}</p>
<h2 class="section__title" id="rsvp-title"><span class="mask" data-reveal="mask"><span class="mask__in">${t(ui.heading)}</span></span></h2>
${r.deadline ? `<p class="section__lede">${t(r.deadline)}</p>` : ''}
</div>
<div class="rsvp" data-reveal="up">
<svg class="rsvp__corner rsvp__corner--l" aria-hidden="true" focusable="false"><use href="#o-shola"/></svg>
<svg class="rsvp__corner rsvp__corner--r" aria-hidden="true" focusable="false"><use href="#o-shola"/></svg>
<form class="rsvp__form" name="rsvp" method="post" novalidate data-rsvp-form${netlify ? ' data-netlify="true" netlify-honeypot="company"' : ''}>
${netlify ? '<input type="hidden" name="form-name" value="rsvp">' : ''}
<p class="hp" aria-hidden="true"><label>Company<input name="company" tabindex="-1" autocomplete="off"></label></p>
<div class="field">
<label class="field__label" for="rsvp-name">${t(ui.name)}</label>
<input class="field__input" id="rsvp-name" name="name" type="text" autocomplete="name" maxlength="80" required aria-describedby="rsvp-name-err"${attrs({ placeholder: ui.namePlaceholder })}>
${err('name')}
</div>
<fieldset class="field field--choice" aria-describedby="rsvp-attending-err">
<legend class="field__label">${t(ui.attending)}</legend>
<div class="choices">
<label class="choice"><input type="radio" name="attending" value="yes" required><span class="choice__box">${icon('check')}${t(ui.yes)}</span></label>
<label class="choice"><input type="radio" name="attending" value="no"><span class="choice__box">${t(ui.no)}</span></label>
</div>
${err('attending')}
</fieldset>
<div class="field" data-guests-field>
<label class="field__label" for="rsvp-guests">${t(ui.guests)}</label>
<div class="stepper">
<button class="stepper__btn" type="button" data-step="-1"${attrs({ 'aria-label': ui.fewer })}>−</button>
<input class="field__input stepper__input" id="rsvp-guests" name="guests" type="number" inputmode="numeric" min="1" max="${r.maxGuests}" value="1" aria-describedby="rsvp-guests-err">
<button class="stepper__btn" type="button" data-step="1"${attrs({ 'aria-label': ui.more })}>+</button>
</div>
${err('guests')}
</div>
<div class="field">
<label class="field__label" for="rsvp-message">${t(ui.message)}</label>
<textarea class="field__input" id="rsvp-message" name="message" rows="3" maxlength="500" aria-describedby="rsvp-message-err"${attrs({ placeholder: ui.messagePlaceholder })}></textarea>
${err('message')}
</div>
<div class="rsvp__actions">
<button class="btn btn--primary" type="submit" data-rsvp-submit>${icon(r.provider === 'whatsapp' ? 'whatsapp' : 'check')}<span class="rsvp__submit-label">${t(submitLabel)}</span><span class="rsvp__sending">${t(ui.sending)}</span></button>
${r.provider === 'whatsapp' ? '' : `<span class="rsvp__or">${t(ui.or)}</span>
<a class="btn btn--ghost" href="${waHref(r.whatsapp, ui.waIntro.bn)}" target="_blank" rel="noopener" data-rsvp-wa>${icon('whatsapp')}${t(ui.whatsapp)}</a>`}
</div>
<p class="rsvp__status" role="status" aria-live="polite" data-rsvp-status></p>
</form>
<div class="rsvp__success" data-rsvp-success hidden tabindex="-1">
<svg class="rsvp__success-icon" aria-hidden="true" focusable="false"><use href="#o-shankha-pola"/></svg>
<p class="rsvp__success-text" data-rsvp-success-text></p>
</div>
</div>
</section>`;
}

export function renderFooter(ctx) {
  const { c } = ctx;
  const ui = c.ui.footer;
  const people = c.contacts.map((p) => `<li><a class="contact" href="tel:${p.phone}">${icon('phone')}<span class="contact__side">${t(p.side)}</span><span class="contact__name">${t(p.name)}</span><span class="contact__num">${t(ctx.phone(p.phone))}</span></a></li>`).join('');
  const wa = `<li><a class="contact" href="${waHref(c.rsvp.whatsapp)}" target="_blank" rel="noopener">${icon('whatsapp')}<span class="contact__side">WhatsApp</span><span class="contact__name">${t(c.ui.rsvp.whatsapp)}</span><span class="contact__num">${t(ctx.phone(c.rsvp.whatsapp))}</span></a></li>`;
  return `<footer class="footer section--dark" id="footer" data-footer>
<div class="fringe fringe--top" aria-hidden="true"></div>
<div class="section__inner footer__inner">
<svg class="footer__shola" aria-hidden="true" focusable="false"><use href="#o-shola"/></svg>
<p class="footer__closing" data-reveal="up">${t(c.closingLine)}</p>
<p class="footer__families" data-reveal="fade">${t(c.families)}</p>
<div class="footer__contacts">
<h2 class="footer__heading">${t(ui.contacts)}</h2>
<ul class="contacts" role="list">${people}${wa}</ul>
</div>
<a class="btn btn--gold footer__top" href="#top">${icon('arrow-up')}${t(ui.backToTop)}</a>
<p class="footer__credit">${t(c.site.credit)} <span class="footer__heart" aria-hidden="true">♥</span><span class="sr-only">love</span></p>
</div>
</footer>`;
}

export function renderFloating(ctx) {
  const { c } = ctx;
  return `<a class="cd-pill" href="#countdown" data-cd-pill${attrs({ 'aria-label': c.ui.pillLabel })}>
<svg class="cd-pill__diya" aria-hidden="true" focusable="false"><use href="#o-diya"/></svg><span class="cd-pill__text" data-cd-pill-text aria-hidden="true"></span></a>
<div class="toast" role="status" aria-live="polite" data-toast></div>
<audio data-music preload="none" loop src="${ctx.u(c.music.src)}"></audio>`;
}
