/**
 * Inline SVG sprite: every ornament and icon is a <symbol> drawn once and reused with
 * <use href="#…">. Colours come from CSS custom properties so the same symbol works on
 * light and dark sections.
 */
const petals = (n, extra = '') =>
  Array.from({ length: n }, (_, i) => `<use href="#p-petal" transform="rotate(${(360 / n) * i}) ${extra}"/>`).join('');
const petalsOffset = (n, scale) =>
  Array.from({ length: n }, (_, i) => `<use href="#p-petal" transform="rotate(${(360 / n) * i + 180 / n}) scale(${scale})"/>`).join('');

const ICONS = {
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  route: '<path d="M12 2.8 21.2 12 12 21.2 2.8 12z"/><path d="M9.5 14.5v-2.8c0-.8.7-1.5 1.5-1.5h4m-1.8-2 2 2-2 2"/>',
  phone: '<path d="M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
  whatsapp: '<path d="M4 20l1.2-3.9A8.5 8.5 0 1 1 8 19.1z"/><path fill="currentColor" stroke="none" d="M9.2 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.2-.1.3 0 .5a6 6 0 0 0 2.7 2.4c.2.1.4.1.5 0l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .9-.6 1.7-1.6 1.8-1 .1-2.4-.2-4.3-1.7-2-1.6-2.6-3.4-2.7-4.2 0-.6.2-1.2.4-1.6z"/>',
  download: '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14"/>',
  share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/>',
  music: '<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  'music-off': '<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path d="M3 3l18 18"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  'arrow-up': '<path d="M12 19V5m0 0-6 6m6-6 6 6"/>',
  'arrow-down': '<path d="M12 5v14m0 0-6-6m6 6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  'chevron-left': '<path d="M15 5l-7 7 7 7"/>',
  'chevron-right': '<path d="M9 5l7 7-7 7"/>',
  map: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  file: '<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"/><path d="M14 3.5v5h5"/>',
  dress: '<path d="M12 6.5a2 2 0 1 1 2-2M12 6.5v1.5L3.5 14a1.5 1.5 0 0 0 .9 2.7h15.2a1.5 1.5 0 0 0 .9-2.7L12 8"/>',
};

const icons = Object.entries(ICONS)
  .map(([id, body]) => `<symbol id="i-${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</symbol>`)
  .join('');

export const sprite = () => `<svg class="sprite" aria-hidden="true" focusable="false" width="0" height="0">
<defs>
<linearGradient id="g-foil" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#8A6A1F"/><stop offset=".3" stop-color="#E8C766"/><stop offset=".5" stop-color="#FFF1B8"/><stop offset=".7" stop-color="#C9A24B"/><stop offset="1" stop-color="#7A5A14"/></linearGradient>
<path id="p-petal" d="M0 0C7-10 7-26 0-36C-7-26-7-10 0 0Z"/>
</defs>
<symbol id="o-shola" viewBox="-50 -50 100 100">
<g style="fill:var(--petal,#FFFDF7);stroke:var(--petal-line,#C9A24B)" stroke-width=".9">${petals(12)}</g>
<g style="fill:var(--petal-2,#FFF3DA);stroke:var(--petal-line,#C9A24B)" stroke-width=".8">${petalsOffset(12, 0.62)}</g>
<circle r="9" fill="url(#g-foil)"/><circle r="3.5" style="fill:var(--alta,#B3122C)"/>
</symbol>
<symbol id="o-leaf" viewBox="0 0 40 90">
<path d="M20 88C6 66 4 34 20 2c16 32 14 64 0 86z" style="fill:var(--petal,#FFFDF7);stroke:var(--petal-line,#C9A24B)" stroke-width="1"/>
<path d="M20 84V8M20 30l-8-6M20 44l-9-6M20 58l-8-6M20 30l8-6M20 44l9-6M20 58l8-6" fill="none" style="stroke:var(--petal-line,#C9A24B)" stroke-width=".8"/>
</symbol>
<symbol id="o-kalka" viewBox="0 0 60 80">
<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
<path d="M30 77C12 77 4 63 6 47 8 29 22 15 40 9c8-3 16 0 15 7-1 6-9 7-11 2"/>
<path d="M55 16c3 14-1 36-9 48-5 8-10 13-16 13"/>
<path d="M30 69c-12 0-18-10-16-22 2-12 12-22 24-26"/>
<circle cx="30" cy="52" r="6.5"/><path d="M30 41.5v-4M30 62.5v4M19.5 52h-4M40.5 52h4"/>
</g></symbol>
<symbol id="o-lotus" viewBox="0 0 64 40" fill="currentColor">
<path d="M32 3c8 10 8 22 0 33-8-11-8-23 0-33z"/>
<path d="M32 36C21 33 13 24 11 12c11 2 19 10 21 24z" opacity=".8"/><path d="M32 36c11-3 19-12 21-24-11 2-19 10-21 24z" opacity=".8"/>
<path d="M32 36C18 37 6 31 1 21c13-1 25 5 31 15z" opacity=".6"/><path d="M32 36c14 1 26-5 31-15-13-1-25 5-31 15z" opacity=".6"/>
<path d="M8 38.5h48" stroke="currentColor" stroke-width="1.4" fill="none"/>
</symbol>
<symbol id="o-crescent" viewBox="0 0 64 40" fill="currentColor">
<path d="M36 4a16 16 0 1 0 0 32 13 13 0 1 1 0-32z"/><path d="m45 13 1.6 3.4 3.7.5-2.7 2.6.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5z"/>
</symbol>
<symbol id="o-diya" viewBox="0 0 64 64">
<g class="diya-flame"><path d="M32 6c6 9 8 15 0 24-8-9-6-15 0-24z" fill="#FFE7A3"/><path d="M32 13c3 5 4 8 0 13-4-5-3-8 0-13z" fill="#F2B632"/></g>
<path d="M6 34c6 14 46 14 52 0-10 4-42 4-52 0z" style="fill:var(--alta,#B3122C)"/>
<path d="M4 31c10 6 46 6 56 0l-2 4c-10 5-42 5-52 0z" fill="url(#g-foil)"/>
<path d="M22 47h20l-4 8H26z" style="fill:var(--maroon,#5A0F1E)"/>
</symbol>
<symbol id="o-shankha-pola" viewBox="0 0 120 80" fill="none">
<circle cx="46" cy="40" r="27" stroke="#FFF8EC" stroke-width="9"/>
<circle cx="46" cy="40" r="31.5" stroke="url(#g-foil)" stroke-width="1.4"/><circle cx="46" cy="40" r="22.5" stroke="url(#g-foil)" stroke-width="1.4"/>
<circle cx="74" cy="40" r="27" stroke="#B3122C" stroke-width="9"/>
<circle cx="74" cy="40" r="31.5" stroke="url(#g-foil)" stroke-width="1.4"/><circle cx="74" cy="40" r="22.5" stroke="url(#g-foil)" stroke-width="1.4"/>
<path d="M65.09 59.09A27 27 0 0 1 54.34 65.68" stroke="#FFF8EC" stroke-width="9"/>
<circle cx="60" cy="40" r="3" fill="url(#g-foil)"/>
</symbol>
<symbol id="o-topor" viewBox="0 0 64 64">
<path d="M32 4 47 52H17z" style="fill:var(--petal,#FFFDF7);stroke:var(--orn-line,#8A6A1F)" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M22 38h20M25.2 28h13.6M28.4 18h7.2" style="stroke:var(--alta,#B3122C)" stroke-width="2.2"/>
<path d="M17 52q2.5 4 5 0 2.5 4 5 0 2.5 4 5 0 2.5 4 5 0 2.5 4 5 0 2.5 4 5 0" fill="none" style="stroke:var(--orn-line,#8A6A1F)" stroke-width="1.4"/>
<circle cx="32" cy="45" r="3.2" fill="url(#g-foil)"/><circle cx="32" cy="4" r="2" fill="url(#g-foil)"/>
</symbol>
<symbol id="o-haldi" viewBox="0 0 64 64">
<path d="M40 22c6-12 16-14 20-12-2 8-10 14-20 12z" style="fill:var(--leaf,#2F5D3A)"/>
<path d="M26 22C22 10 12 6 6 8c2 9 10 14 20 14z" style="fill:var(--leaf,#2F5D3A)" opacity=".85"/>
<path d="M11 30c2-7 40-7 42 0z" style="fill:var(--genda,#F2B632)"/>
<path d="M8 30h48c0 14-10 24-24 24S8 44 8 30z" style="fill:var(--alta,#B3122C)"/>
<path d="M14 38c6 4 30 4 36 0" fill="none" stroke="url(#g-foil)" stroke-width="1.8"/>
<path d="M24 54h16l-2 5H26z" style="fill:var(--maroon,#5A0F1E)"/>
</symbol>
<symbol id="o-bhat" viewBox="0 0 64 64">
<path d="M3 42C12 26 46 20 61 30 52 46 18 54 3 42z" style="fill:var(--leaf,#2F5D3A)"/>
<path d="M6 41c16-6 36-10 52-10" fill="none" stroke="#9BC59D" stroke-width="1.2"/>
<path d="M18 38c2-10 22-12 26-2z" style="fill:var(--petal,#FFFDF7);stroke:var(--orn-line,#8A6A1F)" stroke-width="1"/>
<circle cx="48" cy="33" r="4.5" style="fill:var(--genda,#F2B632)"/><circle cx="13" cy="40" r="3.5" style="fill:var(--alta,#B3122C)"/>
<path d="M28 24c0-3 2-5 3-7M34 24c0-3 2-5 3-7" stroke="#C9A24B" fill="none" stroke-width="1.2" stroke-linecap="round"/>
</symbol>
${icons}
</svg>`;
