/**
 * Responsive image pipeline (build/dev time).
 * For every photo referenced in wedding.config.js it writes AVIF, WebP and JPEG at several
 * widths into /public/media/optimized, with a content hash in the file name (safe to cache
 * forever), plus a ~400-byte blurred LQIP and the dominant colour.
 * Results are cached by source hash, so only new/changed photos are re-encoded.
 */
import sharp from 'sharp';
import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const WIDTHS = [480, 800, 1200, 1600];
const FORMATS = [
  ['avif', { quality: 50, effort: 4 }, 'avif'],
  ['webp', { quality: 74, effort: 5 }, 'webp'],
  ['jpeg', { quality: 78, mozjpeg: true, progressive: true }, 'jpg'],
];

export async function optimizeImages(root, sources, log = console) {
  const pub = path.join(root, 'public');
  const outDir = path.join(pub, 'media/optimized');
  await mkdir(outDir, { recursive: true });
  const manifestPath = path.join(outDir, 'manifest.json');
  let cache = {};
  try { cache = JSON.parse(await readFile(manifestPath, 'utf8')); } catch { /* first run */ }

  const result = {};
  const keep = new Set(['manifest.json']);
  for (const src of [...new Set(sources)]) {
    const file = path.join(pub, src);
    if (!existsSync(file)) { log.warn(`[wedding] image not found: public${src}`); continue; }
    const buf = await readFile(file);
    const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 8);
    const hit = cache[src];
    if (hit && hit.hash === hash && hit.files.every((f) => existsSync(path.join(outDir, f)))) {
      result[src] = hit;
      hit.files.forEach((f) => keep.add(f));
      continue;
    }
    const meta = await sharp(buf).metadata();
    let { width, height } = meta;
    if ((meta.orientation || 1) >= 5) [width, height] = [height, width];
    const widths = [...new Set([...WIDTHS.filter((w) => w < width), Math.min(width, WIDTHS.at(-1))])].sort((a, b) => a - b);
    const base = path.basename(src).replace(/\.[^.]+$/, '').replace(/[^\w-]/g, '_');
    const files = [];
    const srcset = { avif: [], webp: [], jpeg: [] };
    for (const w of widths) {
      const pipeline = sharp(buf).rotate().resize({ width: w, withoutEnlargement: true });
      for (const [fmt, opts, ext] of FORMATS) {
        const name = `${base}-${w}.${hash}.${ext}`;
        await pipeline.clone()[fmt](opts).toFile(path.join(outDir, name));
        files.push(name);
        srcset[fmt].push(`/media/optimized/${name} ${w}w`);
      }
    }
    const lqip = await sharp(buf).rotate().resize({ width: 24 }).webp({ quality: 45 }).toBuffer();
    const { dominant } = await sharp(buf).stats();
    const fallbackW = widths.filter((w) => w <= 800).at(-1) || widths[0];
    result[src] = {
      hash,
      width,
      height,
      files,
      srcset: { avif: srcset.avif.join(', '), webp: srcset.webp.join(', '), jpeg: srcset.jpeg.join(', ') },
      fallback: `/media/optimized/${base}-${fallbackW}.${hash}.jpg`,
      lqip: `data:image/webp;base64,${lqip.toString('base64')}`,
      color: `rgb(${dominant.r},${dominant.g},${dominant.b})`,
    };
    files.forEach((f) => keep.add(f));
    log.info(`[wedding] optimised ${src} → ${widths.join('/')}w × AVIF/WebP/JPEG`);
  }
  for (const f of await readdir(outDir)) if (!keep.has(f)) await rm(path.join(outDir, f));
  await writeFile(manifestPath, JSON.stringify(result, null, 1));
  return result;
}
