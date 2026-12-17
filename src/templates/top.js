import { t, attrs, icon } from './helpers.js';

const RELIGION_ICON = { hindu: 'o-lotus', muslim: 'o-crescent', other: 'o-diya' };

export const religionLine = (c, cls) =>
  `<p class="${cls}"><svg class="${cls}-icon" aria-hidden="true" focusable="false"><use href="#${RELIGION_ICON[c.religion.preset] || 'o-lotus'}"/></svg>${t(c.religion.header)}</p>`;

/** Foil heading with a transform-only shimmer (see ornaments.css → .foil). */
export const foil = (text, cls = '') =>
  `<span class="foil ${cls}"><span class="foil__base">${text}</span><span class="foil__shine" aria-hidden="true"><span class="foil__shine-in">${text}</span></span></span>`;

/** Rice-paste alpona drawn with stroke-dashoffset while the page warms up. */
function alponaSvg() {
  let g = 0;
  const out = [];
  const ring = (r, w) => `<path class="draw" pathLength="1" style="--i:${g}" stroke-width="${w}" d="M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}"/>`;
  const petal = (r, len, wd) =>
    `M0 ${-r}C${wd} ${-r - len * 0.3} ${wd * 0.6} ${-r - len * 0.82} 0 ${-r - len}C${-wd * 0.6} ${-r - len * 0.82} ${-wd} ${-r - len * 0.3} 0 ${-r}Z`;
  out.push(ring(186, 1.8)); g++;
  out.push(ring(177, 0.9)); g++;
  for (let k = 0; k < 24; k++) out.push(`<path class="draw" pathLength="1" style="--i:${g}" transform="rotate(${k * 15})" d="${petal(144, 28, 9)}"/>`);
  g++;
  out.push(ring(138, 1.3)); g++;
  for (let k = 0; k < 24; k++) out.push(`<circle class="dot" style="--i:${g}" r="2.6" cx="0" cy="-126" transform="rotate(${k * 15 + 7.5})"/>`);
  g++;
  out.push(ring(114, 1.1)); g++;
  for (let k = 0; k < 12; k++) out.push(`<path class="draw" pathLength="1" style="--i:${g}" transform="rotate(${k * 30 + 15})" d="${petal(62, 48, 22)}"/>`);
  g++;
  out.push(ring(58, 1.2));
  return `<svg class="alpona" viewBox="-200 -200 400 400" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-linecap="round">${out.join('')}</g></svg>`;
}

/** Chalchitra: the semicircular painted arch behind a Durga pratima, here behind the names. */
function chalchitraSvg() {
  const cx = 500, cy = 520;
  const arc = (r, cls = '') => `<path class="cc-arc ${cls}" pathLength="1" d="M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}"/>`;
  const at = (angle, r, inner) => `<g transform="translate(${cx} ${cy}) rotate(${angle}) translate(0 ${-r})">${inner}</g>`;
  const parts = [arc(476, 'cc-arc--bold'), arc(468), arc(414), arc(404, 'cc-arc--bold'), arc(176), arc(166, 'cc-arc--bold')];
  // The crest (|angle| small) is left open: the religion line and "শুভ বিবাহ" sit there.
  for (let i = 0; i < 17; i++) {
    const a = -84 + (168 / 16) * i;
    if (Math.abs(a) < 12) continue;
    parts.push(at(a, 441, `<use class="cc-kalka" style="--i:${i}" href="#o-kalka" x="-15" y="-20" width="30" height="40"/>`));
  }
  for (let i = 0; i < 35; i++) {
    const a = -87 + (174 / 34) * i;
    if (Math.abs(a) > 14) parts.push(at(a, 409, '<circle r="2.2" class="cc-dot"/>'));
  }
  for (let i = 0; i < 25; i++) {
    const a = -84 + (168 / 24) * i;
    if (Math.abs(a) > 15) parts.push(at(a, 398, '<path class="cc-petal" d="M0 0C9 10 7 26 0 34C-7 26-9 10 0 0Z"/>'));
  }
  for (let i = 0; i < 24; i++) {
    const a = -86 + (172 / 23) * i;
    parts.push(`<path class="cc-ray" transform="rotate(${a} ${cx} ${cy})" d="M${cx} ${cy - 186}V${cy - 352}"/>`);
  }
  parts.push(`<path class="cc-arc cc-arc--base" pathLength="1" d="M14 ${cy}H986"/>`);
  return `<svg class="chalchitra" viewBox="0 0 1000 540" aria-hidden="true" focusable="false">${parts.join('')}</svg>`;
}

const SHOLA_SPOTS = [
  { x: 7, y: 15, s: 74, r: 8 }, { x: 90, y: 11, s: 58, r: -12 }, { x: 3, y: 66, s: 52, r: 20 },
  { x: 93, y: 62, s: 86, r: -6 }, { x: 18, y: 88, s: 40, r: 30 }, { x: 78, y: 90, s: 46, r: -24 },
];
const sholaLayer = () =>
  SHOLA_SPOTS.map((p, i) => `<span class="shola-spot" style="--x:${p.x}%;--y:${p.y}%;--s:${p.s}px;--r:${p.r}deg;--i:${i}">
<svg class="shola-spot__leaf" aria-hidden="true" focusable="false"><use href="#o-leaf"/></svg>
<svg class="shola-spot__flower" aria-hidden="true" focusable="false"><use href="#o-shola"/></svg></span>`).join('');

export function renderGate(ctx) {
  const { c } = ctx;
  return `<div class="gate" id="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title" aria-describedby="gate-hint" data-gate>
<div class="gate__door gate__door--left" aria-hidden="true"><span class="gate__panel"></span><svg class="gate__knocker"><use href="#o-shola"/></svg></div>
<div class="gate__door gate__door--right" aria-hidden="true"><span class="gate__panel"></span><svg class="gate__knocker"><use href="#o-shola"/></svg></div>
<div class="gate__fringe fringe fringe--hang" aria-hidden="true"></div>
<div class="gate__content">
${religionLine(c, 'gate__religion')}
<div class="gate__alpona">${alponaSvg()}<p class="gate__mono" aria-hidden="true">${t(c.couple.monogram)}</p></div>
<p class="gate__title" id="gate-title">${foil(t(c.ui.gate.title), 'foil--dark')}</p>
<p class="gate__names">${t({ bn: `${c.couple.groom.firstName.bn} ও ${c.couple.bride.firstName.bn}`, en: `${c.couple.groom.firstName.en} & ${c.couple.bride.firstName.en}` })}</p>
<p class="gate__subtitle">${t(c.ui.gate.subtitle)}</p>
<p class="guest-greeting guest-greeting--gate" data-guest-greeting></p>
<button class="btn btn--gold gate__open" type="button" data-gate-open>${t(c.ui.gate.open)}</button>
<p class="gate__hint" id="gate-hint">${t(c.ui.gate.hint)}</p>
<label class="switch gate__music" data-gate-music-wrap><input type="checkbox" data-gate-music><span class="switch__track" aria-hidden="true"></span><span class="switch__label">${icon('music')}${t(c.ui.gate.withMusic)}</span></label>
</div>
</div>`;
}

export function renderTopbar(ctx) {
  const { c } = ctx;
  return `<a class="skip-link" href="#main">${t(c.ui.skip)}</a>
<header class="topbar" data-topbar>
<a class="topbar__mono" href="#top"${attrs({ 'aria-label': ctx.coupleShort })}>${t(c.couple.monogram)}</a>
<div class="topbar__actions">
<div class="lang-toggle" role="group"${attrs({ 'aria-label': c.ui.langLabel })}>
<button type="button" class="lang-toggle__btn" data-lang-set="bn" aria-pressed="true" lang="bn" data-keep>${c.ui.lang.bn}</button>
<button type="button" class="lang-toggle__btn" data-lang-set="en" aria-pressed="false" lang="en" data-keep>${c.ui.lang.en}</button>
</div>
<button type="button" class="icon-btn" data-theme-toggle aria-pressed="false"${attrs({ 'aria-label': c.ui.themeNight })}>${icon('moon', 'icon icon--moon')}${icon('sun', 'icon icon--sun')}</button>
<button type="button" class="icon-btn music-btn" data-music-toggle aria-pressed="false"${attrs({ 'aria-label': c.ui.musicPlay })}>${icon('music-off', 'icon icon--off')}<span class="music-btn__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>
</div>
</header>`;
}

export function renderHero(ctx) {
  const { c, mainEvent } = ctx;
  const g = c.couple.groom.firstName, b = c.couple.bride.firstName;
  const line = (inner, cls = '', i = 0) => `<span class="line ${cls}"><span class="line__in" style="--i:${i}">${inner}</span></span>`;
  return `<section class="hero" id="top" aria-labelledby="hero-title" data-hero>
<div class="hero__bg" aria-hidden="true">
<div class="hero__layer hero__layer--glow" data-depth="0.08"></div>
<div class="hero__layer hero__layer--shola" data-depth="0.4">${sholaLayer()}</div>
<div class="hero__petals" data-petals></div>
</div>
<div class="hero__content">
<div class="hero__arch" data-depth="0.12" aria-hidden="true">${chalchitraSvg()}</div>
${religionLine(c, 'hero__religion')}
<p class="hero__eyebrow">${line(foil(t(c.ui.hero.eyebrow), 'foil--light'), '', 0)}</p>
<h1 class="hero__names" id="hero-title">${line(t(g), 'line--name', 1)}${line(t(c.ui.hero.and), 'line--and', 2)}${line(t(b), 'line--name', 3)}</h1>
<div class="hero__date">
<p class="hero__date-main">${t({ bn: `${mainEvent.dateText.bn} · ${mainEvent.bengaliDate.bn}`, en: `${mainEvent.bengaliDate.en} · Bengali calendar` })}</p>
<p class="hero__date-latin" lang="en" data-keep>${mainEvent.dateText.en}</p>
</div>
<p class="guest-greeting guest-greeting--hero" data-guest-greeting></p>
</div>
<a class="hero__scroll" href="#invitation"><span class="hero__scroll-mouse" aria-hidden="true"></span>${t(c.ui.hero.scroll)}</a>
<div class="fringe fringe--bottom" aria-hidden="true"></div>
</section>`;
}
