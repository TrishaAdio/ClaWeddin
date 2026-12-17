import { t, attrs, picture, fill } from './helpers.js';

export function renderGallery(ctx) {
  const { c } = ctx;
  const ui = c.ui.gallery;
  const items = c.gallery.map((g, i) => {
    const label = fill({ bn: `${ui.open.bn}: {a}`, en: `${ui.open.en}: {a}` }, { a: g.alt });
    const m = ctx.media[g.src];
    const orient = m ? (m.width > m.height * 1.1 ? 'land' : m.height > m.width * 1.1 ? 'port' : 'square') : 'port';
    return `<li class="gallery__item gallery__item--${orient}" data-reveal="curtain" style="--delay:${(i % 4) * 90}ms">
<button class="gallery__btn" type="button" data-gallery-index="${i}"${attrs({ 'aria-label': label })}>
${picture(ctx.media, g.src, { alt: g.alt, sizes: '(min-width: 1100px) 36vw, (min-width: 700px) 33vw, 50vw', cls: 'gallery__pic' })}
<span class="curtain" aria-hidden="true"></span>
</button>
</li>`;
  }).join('');
  return `<section class="section section--gallery" id="gallery" aria-labelledby="gallery-title" data-gallery>
<div class="section__head">
<p class="eyebrow" data-reveal="fade">${t(ui.eyebrow)}</p>
<h2 class="section__title" id="gallery-title"><span class="mask" data-reveal="mask"><span class="mask__in">${t(ui.heading)}</span></span></h2>
</div>
<div class="gallery" data-gallery-viewport>
<ul class="gallery__track" role="list" data-gallery-track>${items}</ul>
</div>
</section>`;
}
