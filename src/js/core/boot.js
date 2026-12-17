/**
 * BOOT — inlined into <head> (minified by the build) and run before the first paint.
 *
 * Sets on <html>:
 *   lang         bn | en           (?lang= → saved choice → config default)
 *   data-theme   light | night     (saved choice → config theme.mode, 'auto' follows the OS)
 *   data-motion  full | reduce     (prefers-reduced-motion)
 *   data-tier    high | medium | low   ← first, synchronous guess of the device's quality tier
 *   data-gate    on | skip         (gate skipped for deep links, repeat visits in a session, ?nogate)
 *   data-pointer fine | coarse
 *   data-guest   present when ?guest= is set, so the greeting line reserves its space (no CLS)
 *
 * Quality tier (see src/js/core/tier.js for the runtime FPS confirmation):
 *   LOW    save-data, 2g/3g, ≤2 GB RAM, ≤4 cores on phones, Android < 9
 *   MEDIUM ≤4 GB RAM, ≤6 cores on Android, phones that hide memory, ≤4-core desktops, slow 4G
 *   HIGH   everything else (iOS hides its specs, so the FPS probe decides there)
 * `?tier=low|medium|high` forces a tier for testing.
 */
(function () {
  var d = document.documentElement;
  var q = new URLSearchParams(location.search);
  var ls = {};
  try { ls = window.localStorage || {}; } catch (e) { /* storage blocked (private mode / in-app) */ }
  var get = function (k) { try { return ls.getItem ? ls.getItem(k) : null; } catch (e) { return null; } };
  var mm = function (m) { return window.matchMedia && matchMedia(m).matches; };

  d.className = d.className.replace('no-js', 'js');

  var lang = q.get('lang') || get('wedding:lang') || '__DEFAULT_LANG__';
  d.lang = lang === 'en' ? 'en' : 'bn';

  var mode = get('wedding:theme') || '__THEME_MODE__';
  d.setAttribute('data-theme', mode === 'night' || (mode === 'auto' && mm('(prefers-color-scheme: dark)')) ? 'night' : 'light');

  var reduce = mm('(prefers-reduced-motion: reduce)');
  d.setAttribute('data-motion', reduce ? 'reduce' : 'full');

  var n = navigator;
  var c = n.connection || n.mozConnection || n.webkitConnection;
  var mem = n.deviceMemory;
  var cores = n.hardwareConcurrency;
  var ua = n.userAgent || '';
  var coarse = mm('(pointer: coarse)');
  var apple = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && n.maxTouchPoints > 1);
  var android = ua.match(/Android (\d+)/);
  var mobile = coarse || (n.userAgentData && n.userAgentData.mobile) || /Mobi|Android/i.test(ua);
  var tier = 2;
  var reasons = [];
  var cap = function (t, why) { reasons.push(why); if (t < tier) tier = t; };

  if (c && c.saveData) cap(0, 'save-data');
  if (c && /(^|-)[23]g$/.test(c.effectiveType || '')) cap(0, 'network-' + c.effectiveType);
  if (mem && mem <= 2) cap(0, 'memory-' + mem + 'gb');
  if (cores && cores <= 4 && mobile && !apple) cap(0, 'cores-' + cores);
  if (android && +android[1] < 9) cap(0, 'android-' + android[1]);
  if (mem && mem <= 4) cap(1, 'memory-' + mem + 'gb');
  if (cores && cores <= 6 && mobile && !apple) cap(1, 'cores-' + cores);
  if (cores && cores <= 4 && !mobile) cap(1, 'desktop-cores-' + cores);
  if (mobile && !apple && !mem) cap(1, 'memory-unknown');
  if (c && c.effectiveType === '4g' && c.downlink && c.downlink < 1.5) cap(1, 'slow-4g');

  var forced = q.get('tier');
  var names = ['low', 'medium', 'high'];
  if (names.indexOf(forced) > -1) { tier = names.indexOf(forced); reasons = ['forced']; }
  d.setAttribute('data-tier', names[tier]);
  d.setAttribute('data-pointer', mm('(pointer: fine)') ? 'fine' : 'coarse');

  var opened = false;
  try { opened = sessionStorage.getItem('wedding:gate') === 'open'; } catch (e) { /* ignore */ }
  d.setAttribute('data-gate', opened || location.hash.length > 1 || q.has('nogate') ? 'skip' : 'on');

  var guest = (q.get('__GUEST_PARAM__') || '').trim();
  if (guest) d.setAttribute('data-guest', '');

  window.__boot = { tier: names[tier], reasons: reasons, mobile: !!mobile, apple: apple, save: !!(c && c.saveData) };

  // Safety net: if the app bundle fails to start, never leave content hidden behind the gate or reveals.
  setTimeout(function () { if (!window.__app) d.classList.add('no-app'); }, 4000);
})();
