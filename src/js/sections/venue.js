/**
 * Venue tabs (ARIA tabs pattern) + Google Map facade.
 * The heavy Maps iframe is never part of the initial load: on HIGH/MEDIUM it is created
 * when the venue section is within 300px of the viewport (during browser idle time);
 * on LOW / Save-Data only when the guest taps "Show map".
 */
import { $, $$, idle, onVisible } from '../utils/dom.js';
import { store } from '../core/store.js';

let mapModule;
const loadMap = async (container) => {
  mapModule ||= import('./venue-map.js');
  (await mapModule).mountMap(container);
};

export function initVenue() {
  const section = $('[data-venue]');
  if (!section) return;
  const tabs = $$('[role="tab"]', section);
  const panels = $$('[data-venue-panel]', section);
  const auto = store.get('tier') !== 'low' && !(window.__boot && window.__boot.save);
  let near = false;

  const activeMap = () => $('[data-venue-panel]:not([hidden]) [data-map]', section);

  function select(tab, focus = false) {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    }
    for (const p of panels) p.hidden = p.id !== tab.getAttribute('aria-controls');
    if (focus) tab.focus();
    if (auto && near) loadMap(activeMap());
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(e.key in keys)) return;
      e.preventDefault();
      select(tabs[(keys[e.key] + tabs.length) % tabs.length], true);
    });
  });

  section.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-map-load]');
    if (btn) loadMap(btn.closest('[data-map]'));
  });

  if (auto) onVisible(section, () => { near = true; idle(() => loadMap(activeMap())); }, { rootMargin: '300px 0px' });
}
