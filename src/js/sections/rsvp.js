/**
 * RSVP form (lazy chunk, loaded when the section is near or the form is focused).
 * Bengali/English validation, honeypot, timeout, and one submit function per backend:
 * whatsapp (default, no backend) · apps-script · formspree · netlify · supabase.
 * WhatsApp stays available as a fallback for every backend.
 */
import data from 'virtual:wedding';
import { $, $$, storage, vibrate } from '../utils/dom.js';
import { cleanName } from '../utils/bn.js';
import { store } from '../core/store.js';
import { tr, num, ui } from '../core/i18n.js';

const cfg = data.rsvp;
const R = ui.rsvp;

function values(form) {
  const f = new FormData(form);
  const attending = f.get('attending') || '';
  return {
    name: cleanName(f.get('name'), 80),
    attending,
    guests: attending === 'no' ? 0 : Number(f.get('guests')),
    message: String(f.get('message') || '').trim(),
    company: String(f.get('company') || ''),
  };
}

function validate(v) {
  const errors = {};
  if (v.name.length < 2) errors.name = tr(R.errName);
  if (v.attending !== 'yes' && v.attending !== 'no') errors.attending = tr(R.errAttending);
  if (v.attending === 'yes' && !(Number.isInteger(v.guests) && v.guests >= 1 && v.guests <= cfg.maxGuests)) {
    errors.guests = tr(R.errGuests, { max: num(cfg.maxGuests) });
  }
  if (v.message.length > 500) errors.message = tr(R.errMessage);
  return errors;
}

function whatsappText(v) {
  const lines = [tr(R.waIntro)];
  if (v.name) lines.push(`${tr(R.waName)}: ${v.name}`);
  if (v.attending) lines.push(`${tr(R.waAttending)}: ${tr(v.attending === 'yes' ? R.yes : R.no)}`);
  if (v.attending === 'yes' && v.guests) lines.push(`${tr(R.waGuests)}: ${num(v.guests)}`);
  if (v.message) lines.push(`${tr(R.waMessage)}: ${v.message}`);
  return lines.join('\n');
}
const waUrl = (v) => `https://wa.me/${cfg.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(whatsappText(v))}`;

async function send(payload) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  const json = JSON.stringify(payload);
  try {
    switch (cfg.provider) {
      case 'apps-script':
        // text/plain keeps it a "simple" request (no CORS preflight); the response is opaque.
        await fetch(cfg.endpoint, { method: 'POST', mode: 'no-cors', body: json, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: ctrl.signal });
        return;
      case 'formspree': {
        const res = await fetch(cfg.endpoint, { method: 'POST', body: json, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: ctrl.signal });
        if (!res.ok) throw new Error(`formspree ${res.status}`);
        return;
      }
      case 'netlify': {
        const body = new URLSearchParams({ 'form-name': 'rsvp', ...Object.fromEntries(Object.entries(payload).map(([k, v]) => [k, String(v)])) });
        const res = await fetch(import.meta.env.BASE_URL, { method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, signal: ctrl.signal });
        if (!res.ok) throw new Error(`netlify ${res.status}`);
        return;
      }
      case 'supabase': {
        const res = await fetch(`${cfg.endpoint.replace(/\/$/, '')}/rest/v1/${encodeURIComponent(cfg.supabaseTable)}`, {
          method: 'POST', body: json, signal: ctrl.signal,
          headers: { apikey: cfg.supabaseAnonKey, Authorization: `Bearer ${cfg.supabaseAnonKey}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        });
        if (!res.ok) throw new Error(`supabase ${res.status}`);
        return;
      }
      default:
        throw new Error(`unknown RSVP provider "${cfg.provider}"`);
    }
  } finally {
    clearTimeout(timer);
  }
}

export function initRsvp() {
  const form = $('[data-rsvp-form]');
  if (!form || form.dataset.ready) return;
  form.dataset.ready = '1';
  const status = $('[data-rsvp-status]', form);
  const submit = $('[data-rsvp-submit]', form);
  const success = $('[data-rsvp-success]');
  const guests = form.elements.guests;
  const waBtn = $('[data-rsvp-wa]', form);

  const saved = storage.get('wedding:rsvp-name');
  if (saved && !form.elements.name.value) form.elements.name.value = saved;

  const showErrors = (errors) => {
    for (const el of $$('[data-error-for]', form)) {
      const key = el.dataset.errorFor;
      el.textContent = errors[key] || '';
      const input = key === 'attending' ? null : form.elements[key];
      if (input) input.setAttribute('aria-invalid', errors[key] ? 'true' : 'false');
    }
    const first = Object.keys(errors)[0];
    if (first) (first === 'attending' ? form.querySelector('input[name="attending"]') : form.elements[first]).focus();
  };

  form.addEventListener('change', (e) => {
    if (e.target.name === 'attending') form.classList.toggle('no-guests', e.target.value === 'no');
  });
  form.addEventListener('click', (e) => {
    const step = e.target.closest('[data-step]');
    if (!step) return;
    const n = Math.min(cfg.maxGuests, Math.max(1, (Number(guests.value) || 1) + Number(step.dataset.step)));
    guests.value = String(n);
    vibrate(6);
  });
  waBtn?.addEventListener('click', () => { waBtn.href = waUrl(values(form)); });

  const done = (v, viaWhatsapp) => {
    storage.set('wedding:rsvp-name', v.name);
    const text = viaWhatsapp ? R.successWhatsapp : v.attending === 'no' ? R.successNo : R.success;
    $('[data-rsvp-success-text]', success).textContent = tr(text);
    form.hidden = true;
    success.hidden = false;
    success.focus();
    if (store.get('tier') !== 'low' && store.get('motion') !== 'reduce') {
      import('../utils/confetti.js').then((m) => m.burst(success, store.get('tier')));
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = values(form);
    if (v.company) { done(v, false); return; } // honeypot: silently "succeed" for bots
    const errors = validate(v);
    showErrors(errors);
    if (Object.keys(errors).length) return;
    status.textContent = '';
    status.classList.remove('is-error');

    if (cfg.provider === 'whatsapp' || !cfg.provider) {
      window.open(waUrl(v), '_blank', 'noopener'); // synchronous: keeps the user gesture
      done(v, true);
      return;
    }
    submit.disabled = true;
    form.classList.add('is-sending');
    try {
      await send({
        name: v.name, attending: v.attending, guests: v.guests, message: v.message,
        guestParam: new URLSearchParams(location.search).get(data.guest.param) || '',
        lang: store.get('lang'), submittedAt: new Date().toISOString(),
      });
      done(v, false);
    } catch (err) {
      console.warn('[rsvp]', err);
      status.textContent = tr(R.error);
      status.classList.add('is-error');
      waBtn?.focus();
    } finally {
      submit.disabled = false;
      form.classList.remove('is-sending');
    }
  });
}
