import { t, icon, picture, mukutFrame, dhakDelay } from './helpers.js';

function person(ctx, who) {
  const p = ctx.c.couple[who];
  return `<article class="person person--${who}" data-person="${who}">
<div class="person__portrait mukut" data-reveal="curtain">
${picture(ctx.media, p.photo.src, { alt: p.photo.alt, sizes: '(min-width: 900px) 30vw, 78vw', cls: 'person__pic' })}
${mukutFrame()}<span class="curtain" aria-hidden="true"></span>
</div>
<div class="person__text">
<p class="person__label" data-reveal="fade" style="--delay:120ms">${t(p.label)}</p>
<h3 class="person__name"><span class="mask" data-reveal="mask" style="--delay:160ms"><span class="mask__in">${t(p.name)}</span></span></h3>
<p class="person__profession" data-reveal="up" style="--delay:240ms">${t(p.profession)}</p>
<p class="person__parents" data-reveal="up" style="--delay:310ms">${t(p.parents)}</p>
<p class="person__address" data-reveal="up" style="--delay:380ms">${icon('pin')}${t(p.address)}</p>
<blockquote class="person__bio" data-reveal="up" style="--delay:450ms"><p>${t(p.bio)}</p></blockquote>
</div>
</article>`;
}

export function renderCouple(ctx) {
  const ui = ctx.c.ui.couple;
  return `<section class="section section--couple" id="couple" aria-labelledby="couple-title" data-couple>
<div class="section__head">
<p class="eyebrow" data-reveal="fade">${t(ui.eyebrow)}</p>
<h2 class="section__title" id="couple-title"><span class="mask" data-reveal="mask"><span class="mask__in">${t(ui.heading)}</span></span></h2>
<p class="section__lede" data-reveal="up">${t(ui.lede)}</p>
</div>
<div class="couple" data-couple-stage>
${person(ctx, 'groom')}
<div class="couple__knot" aria-hidden="true" data-couple-knot><svg><use href="#o-shankha-pola"/></svg></div>
${person(ctx, 'bride')}
</div>
</section>`;
}

export function renderStory(ctx) {
  const { c } = ctx;
  const ui = c.ui.story;
  return `<section class="section section--story" id="story" aria-labelledby="story-title">
<div class="lalpaar" aria-hidden="true"></div>
<div class="section__head">
<p class="eyebrow" data-reveal="fade">${t(ui.eyebrow)}</p>
<h2 class="section__title" id="story-title"><span class="mask" data-reveal="mask"><span class="mask__in">${t(ui.heading)}</span></span></h2>
</div>
<div class="story" data-story>
<span class="story__line" aria-hidden="true"><span class="story__fill" data-story-fill></span></span>
<ol class="story__list">
${c.story.map((s, i) => `<li class="story__item" data-reveal="up" style="--delay:${dhakDelay(i % 2)}ms">
<span class="story__node" aria-hidden="true"><svg><use href="#o-shola"/></svg></span>
<p class="story__date">${t(s.date)}</p>
<p class="story__text">${t(s.text)}</p>
</li>`).join('')}
</ol>
</div>
</section>`;
}
