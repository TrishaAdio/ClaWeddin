/**
 * vite-plugin-wedding
 * ───────────────────
 * Build-time renderer for the invitation. On `vite dev` and `vite build` it:
 *  1. loads src/data/wedding.config.js,
 *  2. optimises photos (plugins/images.js) and prepares fonts (plugins/fonts.js),
 *  3. writes calendar files, manifest, robots.txt and icons into /public,
 *  4. renders the full page HTML into index.html (<!--app-head--> / <!--app-body-->),
 *  5. exposes the small runtime slice of the config as `import data from 'virtual:wedding'`,
 *  6. on build, emits sw.js with the hashed asset list and adds a hash-based CSP.
 */
import { readFile, writeFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { minifySync } from 'vite';
import { optimizeImages } from './images.js';
import { prepareFonts } from './fonts.js';
import { writeCalendars } from './ics.js';
import { writeStatic } from './static.js';
import { serviceWorkerSource } from './sw.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CONFIG = path.join(ROOT, 'src/data/wedding.config.js');
const PAGE = path.join(ROOT, 'src/templates/page.js');
const BOOT = path.join(ROOT, 'src/js/core/boot.js');
const VIRTUAL = 'virtual:wedding';
const RESOLVED = '\0' + VIRTUAL;
const sha = (s, n = 64) => crypto.createHash('sha256').update(s).digest('hex').slice(0, n);

async function writeIfChanged(file, content) {
  if (existsSync(file)) {
    const old = await readFile(file);
    if (Buffer.compare(old, Buffer.from(content)) === 0) return false;
  }
  await writeFile(file, content);
  return true;
}

function buildCsp(c, bootScript) {
  const hash = crypto.createHash('sha256').update(bootScript).digest('base64');
  const connect = ["'self'"];
  const form = ["'self'"];
  const ep = c.rsvp.endpoint ? new URL(c.rsvp.endpoint).origin : '';
  if (c.rsvp.provider === 'apps-script') connect.push('https://script.google.com', 'https://script.googleusercontent.com');
  if (ep && !connect.includes(ep)) connect.push(ep);
  if (ep) form.push(ep);
  return [
    "default-src 'self'",
    `script-src 'self' 'sha256-${hash}'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://*.google.com https://*.googleapis.com https://*.gstatic.com",
    "font-src 'self' data:",
    `connect-src ${connect.join(' ')}`,
    'frame-src https://www.google.com https://maps.google.com',
    "media-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    `form-action ${form.join(' ')}`,
  ].join('; ');
}

/** Prefix every URL in the image manifest with the site's base path. */
const mediaWithBase = (media, u) => Object.fromEntries(Object.entries(media).map(([src, m]) => [src, {
  ...m,
  fallback: u(m.fallback),
  srcset: Object.fromEntries(Object.entries(m.srcset).map(([fmt, s]) => [fmt, s.split(', ').map(u).join(', ')])),
}]));

export default function weddingPlugin() {
  let server = null;
  let isBuild = false;
  let logger = console;
  let memo = null;
  let base = '/';

  // Dev: Vite's SSR loader re-imports edited modules. Build: plain Node import.
  const importModule = (file) => (server ? server.ssrLoadModule(file) : import(pathToFileURL(file).href));

  async function prepare() {
    const config = (await importModule(CONFIG)).default;
    const page = await importModule(PAGE);
    const ctx = page.buildContext(config, { base });
    const { c } = ctx;

    const sources = [c.couple.groom.photo.src, c.couple.bride.photo.src, ...c.gallery.map((g) => g.src)];
    ctx.media = mediaWithBase(await optimizeImages(ROOT, sources, logger), ctx.u);
    await prepareFonts(ROOT, c, logger);
    const updated = (await stat(CONFIG)).mtime;
    const calendars = await writeCalendars(ROOT, ctx, updated, writeIfChanged);
    await writeStatic(ROOT, ctx, writeIfChanged);

    // Pre-rendered card (npm run card) is only used while it matches the current content.
    const cardHash = sha(page.flatCardMarkup(ctx), 16);
    let stamp = {};
    try { stamp = JSON.parse(await readFile(path.join(ROOT, 'public/media/invitation-card.json'), 'utf8')); } catch { /* not generated yet */ }
    const has = (p) => existsSync(path.join(ROOT, 'public', p));
    ctx.card.fresh = stamp.hash === cardHash && has(c.invitation.image);
    ctx.card.pdfFresh = stamp.hash === cardHash && has(c.invitation.pdf);
    ctx.cardHash = cardHash;

    const bootSrc = (await readFile(BOOT, 'utf8'))
      .replace('__DEFAULT_LANG__', c.site.defaultLang)
      .replace('__THEME_MODE__', c.theme.mode)
      .replace('__GUEST_PARAM__', c.guest.param);
    ctx.bootScript = minifySync('boot.js', bootSrc, { compress: true, mangle: true }).code.trim();
    ctx.csp = isBuild ? buildCsp(c, ctx.bootScript) : '';

    for (const w of page.configWarnings(ctx)) logger.warn(`[wedding] TODO: ${w}`);
    return {
      head: page.renderPageHead(ctx),
      body: page.renderPageBody(ctx),
      runtime: page.runtimeData(ctx),
      precache: ['/', ...page.PRELOAD_FONTS, ...calendars, ...(c.site.pwa ? ['/manifest.webmanifest'] : [])].map(ctx.u),
      pwa: c.site.pwa,
    };
  }
  const state = () => (memo ??= prepare().catch((e) => { memo = null; throw e; }));

  return {
    name: 'wedding',
    // Production builds are served under site.url's path, e.g. https://user.github.io/repo/
    // → base "/repo/". Dev always runs at "/". An explicit `base` in vite.config.js wins.
    async config(userConfig, { command, isPreview }) {
      if ((command !== 'build' && !isPreview) || userConfig.base) return null;
      const cfg = (await import(`${pathToFileURL(CONFIG).href}?t=${Date.now()}`)).default;
      let p = '/';
      try { p = new URL(cfg.site.url).pathname; } catch { /* invalid URL: serve from root */ }
      return { base: p.endsWith('/') ? p : `${p}/` };
    },
    configResolved(cfg) {
      isBuild = cfg.command === 'build';
      logger = cfg.logger;
      base = cfg.base || '/';
    },
    configureServer(s) {
      server = s;
      const watched = [path.join(ROOT, 'src/data'), path.join(ROOT, 'src/templates'), BOOT];
      s.watcher.on('change', (file) => {
        if (!watched.some((w) => file.startsWith(w))) return;
        memo = null;
        const mod = s.moduleGraph.getModuleById(RESOLVED);
        if (mod) s.moduleGraph.invalidateModule(mod);
        s.ws.send({ type: 'full-reload' });
      });
    },
    resolveId(id) {
      return id === VIRTUAL ? RESOLVED : null;
    },
    async load(id) {
      if (id !== RESOLVED) return null;
      const { runtime } = await state();
      return `export default ${JSON.stringify(runtime)};`;
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const { head, body } = await state();
        return html.replace('<!--app-head-->', head).replace('<!--app-body-->', body);
      },
    },
    async generateBundle(_, bundle) {
      const { precache, pwa } = await state();
      if (!pwa) return;
      const assets = Object.keys(bundle).filter((f) => /\.(js|css)$/.test(f) && f.startsWith('assets/')).map((f) => `${base}${f}`);
      const list = [...new Set([...precache, ...assets])];
      const html = bundle['index.html'];
      const version = sha(list.join('|') + (html ? String(html.source) : ''), 10);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: serviceWorkerSource(version, list, base) });
    },
  };
}
