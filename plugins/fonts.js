/**
 * Self-hosted fonts: copies the needed WOFF2 subsets from @fontsource into /public/fonts
 * with stable names, and subsets Galada down to the glyphs of the couple's names
 * (Galada is only used for the names, so the file drops from ~67 KB to a few KB).
 */
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';

const require = createRequire(import.meta.url);
const fs = (pkg, file) => path.join(path.dirname(require.resolve(`${pkg}/package.json`)), 'files', file);

const COPY = {
  'tiro-bangla-bengali-400.woff2': fs('@fontsource/tiro-bangla', 'tiro-bangla-bengali-400-normal.woff2'),
  'tiro-bangla-latin-400.woff2': fs('@fontsource/tiro-bangla', 'tiro-bangla-latin-400-normal.woff2'),
  'hind-siliguri-bengali-400.woff2': fs('@fontsource/hind-siliguri', 'hind-siliguri-bengali-400-normal.woff2'),
  'hind-siliguri-bengali-600.woff2': fs('@fontsource/hind-siliguri', 'hind-siliguri-bengali-600-normal.woff2'),
  'hind-siliguri-latin-400.woff2': fs('@fontsource/hind-siliguri', 'hind-siliguri-latin-400-normal.woff2'),
  'hind-siliguri-latin-600.woff2': fs('@fontsource/hind-siliguri', 'hind-siliguri-latin-600-normal.woff2'),
  'cormorant-garamond-latin-500.woff2': fs('@fontsource/cormorant-garamond', 'cormorant-garamond-latin-500-normal.woff2'),
  'cormorant-garamond-latin-500-italic.woff2': fs('@fontsource/cormorant-garamond', 'cormorant-garamond-latin-500-italic.woff2'),
  'cormorant-garamond-latin-600.woff2': fs('@fontsource/cormorant-garamond', 'cormorant-garamond-latin-600-normal.woff2'),
  'inter-latin-var.woff2': fs('@fontsource-variable/inter', 'inter-latin-wght-normal.woff2'),
};

export async function prepareFonts(root, config, log = console) {
  const out = path.join(root, 'public/fonts');
  await mkdir(out, { recursive: true });
  for (const [name, src] of Object.entries(COPY)) {
    if (!existsSync(path.join(out, name))) await copyFile(src, path.join(out, name));
  }

  const { groom, bride } = config.couple;
  const text = (l) => [groom.firstName[l], bride.firstName[l], groom.name[l], bride.name[l], config.ui.hero.and[l], config.couple.monogram[l], ' &·'].join('');
  const jobs = [
    ['galada-names-bengali.woff2', fs('@fontsource/galada', 'galada-bengali-400-normal.woff2'), text('bn')],
    ['galada-names-latin.woff2', fs('@fontsource/galada', 'galada-latin-400-normal.woff2'), text('en')],
  ];
  // Punctuation subsets: Bengali text uses ASCII commas, slashes, the middle dot… Without
  // these, a single comma would pull the whole Latin file (14–27 KB) onto the critical path.
  // "E" and "N" are included for the EN language button. Keep in sync with fonts.css.
  const punct = ' !"#$%&\'()*+,-./0123456789:;<=>?@EN\u00a0\u00b7\u2013\u2014\u2018\u2019\u201c\u201d\u2026';
  const punctJobs = [
    ['hind-siliguri-punct-400.woff2', fs('@fontsource/hind-siliguri', 'hind-siliguri-latin-400-normal.woff2')],
    ['tiro-bangla-punct-400.woff2', fs('@fontsource/tiro-bangla', 'tiro-bangla-latin-400-normal.woff2')],
  ];
  for (const [name, src] of punctJobs) {
    const file = path.join(out, name);
    if (existsSync(file)) continue;
    try {
      const { default: subsetFont } = await import('subset-font');
      await writeFile(file, await subsetFont(await readFile(src), punct, { targetFormat: 'woff2' }));
    } catch (e) {
      log.warn(`[wedding] punctuation subset failed (${e.message}); copying the Latin file.`);
      await copyFile(src, file);
    }
  }

  const stampFile = path.join(out, '.galada-stamp');
  const stamp = crypto.createHash('sha1').update(jobs.map((j) => j[2]).join('|')).digest('hex');
  const current = existsSync(stampFile) ? await readFile(stampFile, 'utf8') : '';
  if (current === stamp && jobs.every(([n]) => existsSync(path.join(out, n)))) return;

  for (const [name, src, chars] of jobs) {
    try {
      const { default: subsetFont } = await import('subset-font');
      const sub = await subsetFont(await readFile(src), chars, { targetFormat: 'woff2' });
      await writeFile(path.join(out, name), sub);
      log.info(`[wedding] subset Galada → ${name} (${(sub.length / 1024).toFixed(1)} KB)`);
    } catch (e) {
      log.warn(`[wedding] Galada subsetting failed (${e.message}); using the full font.`);
      await copyFile(src, path.join(out, name));
    }
  }
  await writeFile(stampFile, stamp);
}
