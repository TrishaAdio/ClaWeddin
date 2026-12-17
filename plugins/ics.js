/**
 * Writes static iCalendar files (public/calendar/*.ics) from the config.
 * Static files beat runtime Blob downloads: iOS Safari opens them straight into
 * "Add to Calendar", Android hands them to the calendar app, and no JS is needed.
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const utc = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const escText = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** RFC 5545 line folding at 75 octets, never splitting a UTF-8 sequence (Bengali is 3 bytes/char). */
function fold(line) {
  const out = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const b = Buffer.byteLength(ch);
    if (bytes + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; bytes = 0; }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}

function vevent(ev, ctx, stamp) {
  const v = ctx.venuesById[ev.venueId];
  const host = new URL(ctx.abs('/')).host;
  const desc = [
    `${ev.title.bn} · ${ctx.coupleShort.bn}`,
    `${ev.dateText.bn} · ${ev.timeText.bn}${ev.lagnaText ? ` (${ev.lagnaText.bn})` : ''}`,
    `${ctx.c.ui.events.dress.bn}: ${ev.dressCode.bn}`,
    '',
    `${ev.title.en} · ${ctx.coupleShort.en}`,
    `${ctx.c.ui.events.dress.en}: ${ev.dressCode.en}`,
    ctx.abs('/'),
  ].join('\n');
  return [
    'BEGIN:VEVENT',
    `UID:${ev.id}.${ctx.slug}@${host}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${utc(ev.start)}`,
    `DTEND:${utc(ev.end)}`,
    `SUMMARY:${escText(`${ev.title.bn} · ${ctx.coupleShort.bn}`)}`,
    `LOCATION:${escText(`${v.name.bn}, ${v.address.bn}`)}`,
    `GEO:${v.lat};${v.lng}`,
    `DESCRIPTION:${escText(desc)}`,
    `URL:${ctx.abs('/')}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escText(ev.title.bn)}`,
    'TRIGGER:-PT3H',
    'END:VALARM',
    'END:VEVENT',
  ];
}

function calendar(events, ctx, stamp) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${ctx.slug}//wedding invitation//BN`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escText(`${ctx.coupleShort.bn} · শুভ বিবাহ`)}`,
    ...events.flatMap((ev) => vevent(ev, ctx, stamp)),
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** @param {Date} updated  last config change; used as DTSTAMP so output is deterministic */
export async function writeCalendars(root, ctx, updated, write) {
  const dir = path.join(root, 'public/calendar');
  await mkdir(dir, { recursive: true });
  const stamp = utc(updated.toISOString());
  const files = [];
  for (const ev of ctx.c.events) {
    await write(path.join(dir, `${ev.id}.ics`), calendar([ev], ctx, stamp));
    files.push(`/calendar/${ev.id}.ics`);
  }
  await write(path.join(dir, 'all-events.ics'), calendar(ctx.c.events, ctx, stamp));
  files.push('/calendar/all-events.ics');
  return files;
}
