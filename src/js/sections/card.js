/**
 * Invitation card: chooses the layout once (stacked / flip / book), plus download and
 * share. Downloads use the pre-rendered JPEG/PDF from `npm run card` when it matches the
 * current config; otherwise the flat card is rendered on the device with html-to-image
 * (loaded only on click). In-app browsers that block downloads get a long-press-to-save view.
 */
import data from 'virtual:wedding';
import { $, mq, onVisible, inAppBrowser, isIOS } from '../utils/dom.js';
import { store } from '../core/store.js';
import { tr, ui } from '../core/i18n.js';
import { toast } from './ui.js';

export const wantsBook = () => mq('(min-width: 1000px) and (min-height: 620px)');

function showDialog(src) {
  const dlg = $('[data-card-dialog]');
  const img = $('[data-card-dialog-img]', dlg);
  img.src = src;
  img.alt = tr(ui.card.heading);
  dlg.hidden = false;
  const close = $('[data-card-dialog-close]', dlg);
  close.focus();
  const hide = () => { dlg.hidden = true; document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') hide(); };
  close.onclick = hide;
  dlg.onclick = (e) => { if (e.target === dlg) hide(); };
  document.addEventListener('keydown', onKey);
}

function save(url, filename) {
  if (inAppBrowser() || isIOS()) { showDialog(url); return; }
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
}

/** html-to-image serialises the node into its own SVG document, where <use href="#…">
 *  can't reach the page's sprite. Replace each <use> with a copy of its symbol (and the
 *  shared <defs>) so ornaments survive the export. */
function inlineSprite(root) {
  const defs = $('.sprite defs');
  const expand = (use) => {
    const ref = document.querySelector(use.getAttribute('href'));
    if (!ref) { use.remove(); return; }
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    for (const a of ['transform', 'class', 'style']) if (use.hasAttribute(a)) g.setAttribute(a, use.getAttribute(a));
    if (ref.tagName.toLowerCase() === 'symbol') {
      const vb = ref.getAttribute('viewBox');
      const svg = use.ownerSVGElement;
      if (vb && svg && !svg.hasAttribute('viewBox')) svg.setAttribute('viewBox', vb);
      for (const a of ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin']) if (ref.hasAttribute(a)) g.setAttribute(a, ref.getAttribute(a));
      g.append(...[...ref.childNodes].map((n) => n.cloneNode(true)));
    } else {
      g.append(ref.cloneNode(true));
      g.lastChild.removeAttribute('id');
    }
    use.replaceWith(g);
    g.querySelectorAll('use').forEach(expand);
  };
  root.querySelectorAll('use').forEach(expand);
  root.querySelectorAll('svg').forEach((svg) => { if (defs) svg.prepend(defs.cloneNode(true)); });
}

async function renderFlatCard() {
  toast(tr(ui.card.preparing));
  const [{ toJpeg }] = await Promise.all([import('html-to-image'), document.fonts.ready]);
  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;left:-12000px;top:0;pointer-events:none';
  holder.append($('#card-flat-tpl').content.cloneNode(true));
  inlineSprite(holder);
  document.body.append(holder);
  try {
    const node = holder.firstElementChild;
    const opts = { pixelRatio: 2, quality: 0.92, backgroundColor: '#2A0A12' };
    await toJpeg(node, opts); // first pass warms fonts/images (Safari)
    return await toJpeg(node, opts);
  } finally {
    holder.remove();
  }
}

export function initCard() {
  const card = $('[data-card3d]');
  if (!card) return;
  const tier = store.get('tier');
  const still = tier === 'low' || store.get('motion') === 'reduce';
  // book (desktop) is switched on by motion.js once GSAP is ready; phones flip.
  card.dataset.cardMode = still || wantsBook() ? 'stacked' : 'flip';

  if (card.dataset.cardMode === 'flip') {
    card.addEventListener('click', () => card.classList.toggle('is-flipped'));
    if (tier === 'medium') onVisible(card, () => card.classList.add('is-flipped'), { threshold: 0.55 });
  }

  const slug = data.card.slug;
  $('[data-card-download]')?.addEventListener('click', (e) => {
    if (inAppBrowser() || isIOS()) { e.preventDefault(); showDialog(e.currentTarget.href); }
  });
  $('[data-card-generate]')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    try { save(await renderFlatCard(), `${slug}-invitation.jpg`); }
    catch (err) { console.warn(err); toast(tr(ui.card.error)); }
    finally { btn.disabled = false; }
  });

  const shareText = () => tr(data.shareMessage).replace('{url}', data.url);
  const wa = $('[data-card-share-wa]');
  const syncWa = () => { if (wa) wa.href = `https://wa.me/?text=${encodeURIComponent(shareText())}`; };
  store.on('lang', syncWa);

  const native = $('[data-card-share-native]');
  if (native && navigator.share) {
    native.hidden = false;
    native.addEventListener('click', () => {
      navigator.share({ title: tr(data.title), text: shareText(), url: data.url }).catch(() => {});
    });
  }
}
