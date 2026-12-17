/**
 * Language switching. Visible copy is pre-rendered in both languages (see
 * src/templates/helpers.js), so switching only flips <html lang>, swaps translatable
 * attributes and re-renders the few strings JS writes itself (countdown, toasts…).
 */
import data from 'virtual:wedding';
import { store } from './store.js';
import { html, $$, storage } from '../utils/dom.js';
import { toBn } from '../utils/bn.js';

export const ui = data.ui;
export const lang = () => store.get('lang') || 'bn';

/** Pick the current language from {bn,en} and fill {placeholders}. */
export function tr(obj, vars) {
  let s = typeof obj === 'string' ? obj : obj?.[lang()] ?? obj?.bn ?? '';
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}
/** Numbers in Bengali digits when the page is Bengali. */
export const num = (x) => (lang() === 'bn' ? toBn(x) : String(x));

const attrCache = new WeakMap();
function applyAttrs() {
  const i = lang() === 'en' ? 1 : 0;
  for (const el of $$('[data-i18n-attrs]')) {
    let map = attrCache.get(el);
    if (!map) { map = JSON.parse(el.dataset.i18nAttrs); attrCache.set(el, map); }
    for (const [name, pair] of Object.entries(map)) el.setAttribute(name, pair[i]);
  }
}

function syncButtons() {
  for (const b of $$('[data-lang-set]')) b.setAttribute('aria-pressed', String(b.dataset.langSet === lang()));
}

export function setLang(next) {
  if (next !== 'bn' && next !== 'en') return;
  if (next === lang()) return;
  const swap = () => {
    html.lang = next;
    store.set('lang', next);
    applyAttrs();
    syncButtons();
    document.title = data.title[next];
    storage.set('wedding:lang', next);
  };
  const instant = store.get('motion') === 'reduce' || store.get('tier') === 'low' || !html.classList.contains('gate-done');
  if (instant) { swap(); return; }
  html.classList.add('lang-switching');
  setTimeout(() => {
    swap();
    requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('lang-switching')));
  }, 200);
}

export function initI18n() {
  store.set('lang', html.lang === 'en' ? 'en' : 'bn');
  if (lang() !== 'bn') { applyAttrs(); document.title = data.title[lang()]; }
  syncButtons();
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lang-set]');
    if (b) setLang(b.dataset.langSet);
  });
}
