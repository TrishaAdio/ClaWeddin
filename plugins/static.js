/**
 * Small generated files: web app manifest, robots.txt and app icons (from the palette).
 */
import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const petal = 'M0 0C7-10 7-26 0-36C-7-26-7-10 0 0Z';
const flower = (p) => {
  const ring = (n, s, off, fill) =>
    Array.from({ length: n }, (_, i) => `<path d="${petal}" transform="rotate(${(360 / n) * i + off}) scale(${s})" fill="${fill}" stroke="${p.jori}" stroke-width="1"/>`).join('');
  return `${ring(12, 1, 0, p.milk)}${ring(12, 0.62, 15, p.shola)}<circle r="9" fill="${p.jori}"/><circle r="3.5" fill="${p.alta}"/>`;
};

export const iconSvg = (p, size = 512, pad = 0.18) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
<rect width="100" height="100" rx="${pad > 0.15 ? 22 : 0}" fill="${p.maroon}"/>
<circle cx="50" cy="50" r="40" fill="none" stroke="${p.jori}" stroke-width="1.2"/>
<g transform="translate(50 50) scale(${1 - pad})">${flower(p)}</g></svg>`;

export async function writeStatic(root, ctx, write) {
  const { c } = ctx;
  const p = c.theme.palette;
  const pub = path.join(root, 'public');
  const icons = path.join(pub, 'icons');
  await mkdir(icons, { recursive: true });

  await write(path.join(icons, 'favicon.svg'), iconSvg(p, 64, 0.16));
  const sizes = { 'icon-192.png': [192, 0.18], 'icon-512.png': [512, 0.18], 'apple-touch-icon.png': [180, 0.1], 'icon-maskable-512.png': [512, 0.32] };
  // PNGs are re-rendered only when the palette changes.
  const stamp = JSON.stringify(p);
  const stampFile = path.join(icons, '.palette');
  const fresh = existsSync(stampFile) && (await readFile(stampFile, 'utf8')) === stamp;
  for (const [name, [size, pad]] of Object.entries(sizes)) {
    const file = path.join(icons, name);
    if (!fresh || !existsSync(file)) await sharp(Buffer.from(iconSvg(p, size, pad))).png().toFile(file);
  }
  await write(stampFile, stamp);

  if (c.site.pwa) {
    await write(path.join(pub, 'manifest.webmanifest'), JSON.stringify({
      name: `${ctx.coupleShort.bn} · ${c.ui.gate.title.bn}`,
      short_name: ctx.coupleShort.bn,
      description: c.site.description.bn,
      lang: 'bn',
      start_url: ctx.u('/'),
      scope: ctx.u('/'),
      display: 'standalone',
      background_color: p.shola,
      theme_color: p.maroon,
      icons: [
        { src: ctx.u('/icons/icon-192.png'), sizes: '192x192', type: 'image/png' },
        { src: ctx.u('/icons/icon-512.png'), sizes: '512x512', type: 'image/png' },
        { src: ctx.u('/icons/icon-maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    }, null, 2));
  }
  await write(path.join(pub, 'robots.txt'), c.site.noindex ? 'User-agent: *\nDisallow: /\n' : 'User-agent: *\nAllow: /\n');
}
