/**
 * Generates the placeholder artwork in /public/media (portraits + 8 pre-wedding photos).
 * Run once: `npm run placeholders`. Replace the JPEGs with real photos (same names) later.
 * Pure SVG → sharp, so it needs no browser and no fonts.
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../public/media/', import.meta.url));
const C = {
  shola: '#FFF8EC', milk: '#FFFDF7', alta: '#B3122C', maroon: '#5A0F1E', night: '#2A0A12',
  jori: '#C9A24B', rangta: '#E8D08A', oldGold: '#8A6A1F', genda: '#F2B632', leaf: '#2F5D3A',
};

const defs = (w, h) => `
<defs>
  <linearGradient id="foil" x1="0" y1="0" x2="1" y2="0.4">
    <stop offset="0" stop-color="#8A6A1F"/><stop offset=".3" stop-color="#E8C766"/>
    <stop offset=".5" stop-color="#FFF1B8"/><stop offset=".7" stop-color="#C9A24B"/><stop offset="1" stop-color="#7A5A14"/>
  </linearGradient>
  <radialGradient id="glow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#FFE7A3" stop-opacity=".9"/><stop offset=".4" stop-color="#F2B632" stop-opacity=".35"/>
    <stop offset="1" stop-color="#F2B632" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="vignette" cx=".5" cy=".45" r=".75">
    <stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/>
  </radialGradient>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/>
    <feColorMatrix values="0 0 0 0 .5  0 0 0 0 .4  0 0 0 0 .3  0 0 0 .22 0"/>
  </filter>
  <g id="petal"><path d="M0 0 C 10 -14 10 -34 0 -46 C -10 -34 -10 -14 0 0Z"/></g>
</defs>`;

const bg = (w, h, c1, c2, angle = 0.9) => `
<linearGradient id="bg" x1="0" y1="0" x2="${angle}" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
<rect width="${w}" height="${h}" fill="url(#bg)"/>`;

const finish = (w, h) => `
<rect width="${w}" height="${h}" fill="url(#vignette)"/>
<rect width="${w}" height="${h}" filter="url(#grain)"/>`;

/** Shola (pith) flower: layered white petals with a foil centre. */
function shola(cx, cy, r, petals = 12, color = C.shola, opacity = 1) {
  const s = r / 46;
  const ring = (n, scale, rot, op) =>
    Array.from({ length: n }, (_, i) =>
      `<use href="#petal" transform="translate(${cx} ${cy}) rotate(${(360 / n) * i + rot}) scale(${s * scale})" fill="${color}" fill-opacity="${op}" stroke="${C.oldGold}" stroke-opacity=".35" stroke-width="1.5"/>`).join('');
  return `<g opacity="${opacity}">${ring(petals, 1, 0, 0.95)}${ring(petals, 0.66, 180 / petals, 1)}
    <circle cx="${cx}" cy="${cy}" r="${r * 0.2}" fill="url(#foil)"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.08}" fill="${C.alta}"/></g>`;
}

/** Crown-shaped (mukut) arch outline. */
function mukutPath(x, y, w, h) {
  const m = x + w / 2;
  return `M${x} ${y + h} L${x} ${y + h * 0.42}
    C${x} ${y + h * 0.3} ${x + w * 0.12} ${y + h * 0.24} ${x + w * 0.2} ${y + h * 0.2}
    C${x + w * 0.24} ${y + h * 0.12} ${x + w * 0.34} ${y + h * 0.1} ${x + w * 0.38} ${y + h * 0.08}
    C${x + w * 0.44} ${y + h * 0.06} ${m - w * 0.02} ${y + h * 0.02} ${m} ${y}
    C${m + w * 0.02} ${y + h * 0.02} ${x + w * 0.56} ${y + h * 0.06} ${x + w * 0.62} ${y + h * 0.08}
    C${x + w * 0.66} ${y + h * 0.1} ${x + w * 0.76} ${y + h * 0.12} ${x + w * 0.8} ${y + h * 0.2}
    C${x + w * 0.88} ${y + h * 0.24} ${x + w} ${y + h * 0.3} ${x + w} ${y + h * 0.42} L${x + w} ${y + h}Z`;
}

const betelLeaf = (cx, cy, size, rot, fill) => `
<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${size / 100})">
  <path d="M0 -70 C 38 -70 62 -40 56 -6 C 50 30 18 54 0 86 C -18 54 -50 30 -56 -6 C -62 -40 -38 -70 0 -70Z" fill="${fill}"/>
  <path d="M0 -62 L0 80 M0 -20 C 18 -30 34 -30 46 -22 M0 -20 C -18 -30 -34 -30 -46 -22 M0 14 C 16 4 30 4 40 10 M0 14 C -16 4 -30 4 -40 10"
    stroke="${C.rangta}" stroke-opacity=".55" stroke-width="2.4" fill="none"/>
</g>`;

const diya = (cx, cy, s) => `
<g transform="translate(${cx} ${cy}) scale(${s})">
  <circle cx="0" cy="-70" r="120" fill="url(#glow)"/>
  <path d="M0 -118 C 14 -92 18 -74 0 -52 C -18 -74 -14 -92 0 -118Z" fill="#FFE7A3"/>
  <path d="M0 -100 C 7 -86 8 -74 0 -62 C -8 -74 -7 -86 0 -100Z" fill="${C.genda}"/>
  <path d="M-90 -40 C -60 10 60 10 90 -40 C 60 -26 -60 -26 -90 -40Z" fill="${C.alta}"/>
  <path d="M-90 -40 C -60 -26 60 -26 90 -40 L 104 -52 C 60 -36 -60 -36 -104 -52Z" fill="url(#foil)"/>
  <path d="M-44 4 L44 4 L30 26 L-30 26Z" fill="${C.maroon}"/>
</g>`;

function alpona(cx, cy, r, color = C.shola) {
  let out = '';
  [1, 0.78, 0.56].forEach((k, ring) => {
    out += `<circle cx="${cx}" cy="${cy}" r="${r * k}" fill="none" stroke="${color}" stroke-width="${4 - ring}" stroke-opacity=".9"/>`;
    const n = [24, 16, 8][ring];
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n;
      const x = cx + Math.cos(a) * r * k;
      const y = cy + Math.sin(a) * r * k;
      out += `<use href="#petal" transform="translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90}) scale(${0.9 - ring * 0.2})" fill="none" stroke="${color}" stroke-width="3"/>`;
      out += `<circle cx="${cx + Math.cos(a + Math.PI / n) * r * (k - 0.08)}" cy="${cy + Math.sin(a + Math.PI / n) * r * (k - 0.08)}" r="5" fill="${color}"/>`;
    }
  });
  return out + shola(cx, cy, r * 0.3, 10, color);
}

const marigoldString = (x, y1, y2, r) => {
  let s = `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${C.leaf}" stroke-width="2"/>`;
  for (let y = y1 + r, i = 0; y < y2; y += r * 1.7, i++) {
    const fill = i % 4 === 3 ? C.shola : i % 2 ? '#E5862A' : C.genda;
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/><circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="#000" fill-opacity=".12"/>`;
  }
  return s;
};

const bangles = (cx, cy, r) => `
<circle cx="${cx - r * 0.45}" cy="${cy}" r="${r}" fill="none" stroke="${C.oldGold}" stroke-width="${r * 0.22 + 6}"/>
<circle cx="${cx - r * 0.45}" cy="${cy}" r="${r}" fill="none" stroke="${C.shola}" stroke-width="${r * 0.22}"/>
<circle cx="${cx - r * 0.45}" cy="${cy}" r="${r}" fill="none" stroke="${C.oldGold}" stroke-width="2" stroke-dasharray="6 10"/>
<circle cx="${cx + r * 0.45}" cy="${cy}" r="${r}" fill="none" stroke="${C.alta}" stroke-width="${r * 0.22}"/>
<path d="M ${cx - r * 0.45 + r} ${cy} A ${r} ${r} 0 0 1 ${cx - r * 0.45 + r * Math.cos(0.9)} ${cy + r * Math.sin(0.9)}" fill="none" stroke="${C.shola}" stroke-width="${r * 0.22}"/>
<circle cx="${cx + r * 0.45}" cy="${cy}" r="${r * 1.11}" fill="none" stroke="url(#foil)" stroke-width="5"/>
<circle cx="${cx - r * 0.45}" cy="${cy}" r="${r * 1.11}" fill="none" stroke="url(#foil)" stroke-width="5"/>`;

function howrahBridge(w, h, y) {
  const c = C.night;
  const t1 = w * 0.3, t2 = w * 0.7, top = y - h * 0.32;
  let s = `<rect x="0" y="${y}" width="${w}" height="${h - y}" fill="${c}"/>`;
  s += `<path d="M0 ${y} L${t1 - 40} ${y} L${t1 - 22} ${top} L${t1 + 22} ${top} L${t1 + 40} ${y} L${t2 - 40} ${y} L${t2 - 22} ${top} L${t2 + 22} ${top} L${t2 + 40} ${y} L${w} ${y}" fill="none" stroke="${c}" stroke-width="16"/>`;
  s += `<path d="M${t1} ${top} Q ${w / 2} ${y - 10} ${t2} ${top} M0 ${y - 70} L${t1} ${top + 30} M${t2} ${top + 30} L${w} ${y - 70}" fill="none" stroke="${c}" stroke-width="12"/>`;
  for (let x = 20; x < w; x += 46) s += `<line x1="${x}" y1="${y}" x2="${x + 23}" y2="${y - 60 - Math.max(0, 140 - Math.abs(x - w / 2) / 3)}" stroke="${c}" stroke-width="5"/>`;
  return s;
}

const dhak = (cx, cy, s) => `
<g transform="translate(${cx} ${cy}) scale(${s})">
  <ellipse cx="0" cy="0" rx="150" ry="110" fill="${C.maroon}"/>
  <ellipse cx="-150" cy="0" rx="26" ry="110" fill="${C.shola}"/><ellipse cx="150" cy="0" rx="26" ry="110" fill="${C.rangta}"/>
  ${Array.from({ length: 9 }, (_, i) => `<path d="M-150 ${-110 + i * 27.5} L150 ${110 - i * 27.5}" stroke="${C.rangta}" stroke-width="3" opacity=".7"/>`).join('')}
  <rect x="-150" y="-8" width="300" height="16" fill="${C.alta}"/>
</g>`;

const kashPhool = (x, y, hgt, lean) => {
  let s = `<path d="M${x} ${y} Q ${x + lean * 0.3} ${y - hgt * 0.6} ${x + lean} ${y - hgt}" stroke="${C.rangta}" stroke-width="3" fill="none"/>`;
  for (let i = 0; i < 14; i++) {
    const t = 0.55 + i * 0.032;
    const px = x + lean * t * t, py = y - hgt * t;
    s += `<ellipse cx="${px + 10}" cy="${py}" rx="26" ry="7" fill="${C.milk}" opacity=".85" transform="rotate(-30 ${px} ${py})"/>`;
    s += `<ellipse cx="${px - 10}" cy="${py}" rx="26" ry="7" fill="${C.milk}" opacity=".75" transform="rotate(30 ${px} ${py})"/>`;
  }
  return s;
};

const kalka = (x, y, s, rot, fill) => `
<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
  <path d="M0 40 C -30 40 -40 10 -30 -14 C -18 -42 20 -50 30 -28 C 38 -10 24 4 10 0 C 2 -2 0 -10 6 -14" fill="${fill}" stroke="${C.oldGold}" stroke-width="2"/>
  <circle cx="-8" cy="12" r="6" fill="${C.shola}"/>
</g>`;

const W = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs(w, h)}${body}${finish(w, h)}</svg>`;

const art = {
  'groom.jpg': [1200, 1500, (w, h) => `${bg(w, h, C.maroon, C.night)}
    <path d="${mukutPath(150, 180, 900, 1200)}" fill="${C.alta}" fill-opacity=".25" stroke="url(#foil)" stroke-width="10"/>
    <g transform="translate(600 820)">
      <path d="M0 -520 L210 230 L-210 230Z" fill="${C.shola}"/>
      ${[-380, -250, -120, 10, 140].map((y, i) => `<path d="M${-(y + 520) * 0.28} ${y} L${(y + 520) * 0.28} ${y}" stroke="${i % 2 ? C.alta : C.jori}" stroke-width="12"/>`).join('')}
      <path d="M-210 230 Q 0 300 210 230" fill="none" stroke="url(#foil)" stroke-width="16"/>
      ${shola(0, -140, 70, 10)}
    </g>
    ${shola(170, 1380, 110, 12, C.shola, 0.9)}${shola(1060, 260, 80, 10, C.shola, 0.8)}`],
  'bride.jpg': [1200, 1500, (w, h) => `${bg(w, h, C.alta, C.maroon)}
    <path d="${mukutPath(150, 180, 900, 1200)}" fill="${C.night}" fill-opacity=".25" stroke="url(#foil)" stroke-width="10"/>
    <g transform="translate(600 760)">
      <path d="M-300 120 C -300 -200 -160 -360 0 -470 C 160 -360 300 -200 300 120 Z" fill="${C.shola}"/>
      ${Array.from({ length: 9 }, (_, i) => `<circle cx="${Math.cos(Math.PI + (Math.PI * i) / 8) * 220}" cy="${120 + Math.sin(Math.PI + (Math.PI * i) / 8) * 220}" r="16" fill="${C.alta}"/>`).join('')}
      <circle cx="0" cy="40" r="34" fill="${C.alta}"/>
      <path d="M-300 120 Q 0 200 300 120" fill="none" stroke="url(#foil)" stroke-width="18"/>
      ${shola(0, -260, 80, 12)}
    </g>
    ${shola(1050, 1380, 120, 12)}${shola(150, 300, 70, 10, C.shola, 0.8)}`],
  'pre-wedding-01.jpg': [1200, 1500, (w, h) => `${bg(w, h, C.maroon, C.night)}
    ${betelLeaf(470, 760, 420, 90, C.leaf)}${betelLeaf(730, 760, 420, -90, '#3B7148')}
    <circle cx="600" cy="760" r="60" fill="url(#glow)"/>${shola(600, 760, 40, 10)}
    ${shola(140, 160, 100, 12, C.shola, 0.85)}${shola(1080, 1340, 130, 14, C.shola, 0.9)}`],
  'pre-wedding-02.jpg': [1600, 1067, (w, h) => `${bg(w, h, C.night, C.maroon, 0.3)}
    ${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 97) % w}" cy="${(i * 53) % 420}" r="${2 + (i % 3)}" fill="${C.rangta}" opacity="${0.3 + (i % 5) / 8}"/>`).join('')}
    ${Array.from({ length: 11 }, (_, i) => marigoldString(80 + i * 144, 0, 520 + ((i * 137) % 380), 26)).join('')}
    <rect x="0" y="${h - 90}" width="${w}" height="90" fill="${C.alta}"/><rect x="0" y="${h - 96}" width="${w}" height="6" fill="url(#foil)"/>`],
  'pre-wedding-03.jpg': [1000, 1500, (w, h) => `${bg(w, h, C.night, '#14050A')}
    ${diya(500, 1000, 2.4)}${diya(220, 1260, 0.9)}${diya(800, 1240, 1.1)}
    ${shola(500, 330, 120, 14, C.shola, 0.9)}`],
  'pre-wedding-04.jpg': [1400, 1400, (w, h) => `${bg(w, h, '#A3341F', C.maroon)}${alpona(700, 700, 520)}`],
  'pre-wedding-05.jpg': [1200, 1500, (w, h) => `${bg(w, h, C.milk, '#F3E3C4')}
    <path d="${mukutPath(120, 140, 960, 1240)}" fill="none" stroke="${C.alta}" stroke-width="6"/>
    ${bangles(600, 760, 240)}${shola(200, 1340, 100, 12, C.shola, 1)}${shola(1010, 250, 80, 10, C.shola, 1)}`],
  'pre-wedding-06.jpg': [1600, 1067, (w, h) => `
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.maroon}"/><stop offset=".55" stop-color="${C.alta}"/><stop offset="1" stop-color="${C.genda}"/></linearGradient>
    <rect width="${w}" height="${h}" fill="url(#sky)"/><circle cx="${w * 0.5}" cy="${h * 0.62}" r="180" fill="${C.genda}" opacity=".85"/>
    <circle cx="${w * 0.5}" cy="${h * 0.62}" r="420" fill="url(#glow)"/>${howrahBridge(w, h, h * 0.78)}`],
  'pre-wedding-07.jpg': [1000, 1500, (w, h) => `${bg(w, h, '#7DA3C9', '#E9D9B8')}
    ${kashPhool(120, 1500, 900, 120)}${kashPhool(260, 1500, 700, -60)}${kashPhool(860, 1500, 820, -140)}${kashPhool(760, 1500, 600, 40)}
    ${dhak(500, 980, 1.5)}<path d="M380 770 L470 660 M620 770 L560 650" stroke="${C.oldGold}" stroke-width="10"/>
    ${Array.from({ length: 5 }, (_, i) => `<path d="M${350 + i * 70} 640 q 20 -60 0 -120" stroke="${C.alta}" stroke-width="6" fill="none" opacity=".7"/>`).join('')}`],
  'pre-wedding-08.jpg': [1200, 1500, (w, h) => `<rect width="${w}" height="${h}" fill="${C.milk}"/>
    <rect x="0" y="0" width="${w}" height="300" fill="${C.alta}"/><rect x="0" y="300" width="${w}" height="10" fill="url(#foil)"/>
    <rect x="0" y="${h - 300}" width="${w}" height="300" fill="${C.alta}"/><rect x="0" y="${h - 310}" width="${w}" height="10" fill="url(#foil)"/>
    ${Array.from({ length: 6 }, (_, i) => kalka(110 + i * 200, 150, 1.6, i % 2 ? 0 : 180, C.genda)).join('')}
    ${Array.from({ length: 6 }, (_, i) => kalka(110 + i * 200, h - 150, 1.6, i % 2 ? 180 : 0, C.genda)).join('')}
    ${shola(600, 750, 230, 16)}${betelLeaf(330, 750, 160, -30, C.leaf)}${betelLeaf(870, 750, 160, 30, C.leaf)}`],
};

await mkdir(OUT, { recursive: true });
for (const [name, [w, h, draw]] of Object.entries(art)) {
  const svg = W(w, h, draw(w, h));
  await sharp(Buffer.from(svg)).jpeg({ quality: 84, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(OUT + name);
  console.log('✓', name, `${w}×${h}`);
}
