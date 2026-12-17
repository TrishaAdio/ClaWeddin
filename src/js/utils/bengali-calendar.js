/**
 * Bengali (Bangla) calendar conversion — used at BUILD TIME only (zero runtime cost).
 *
 * Three systems are supported:
 *  - 'surya-siddhanta' : traditional West Bengal panjika reckoning (Gupta Press style).
 *                        Solar ingress (sankranti) from the Surya Siddhanta, using the
 *                        algorithm of Reingold & Dershowitz, "Calendrical Calculations".
 *  - 'lahiri'          : same Bengal rule, but sankranti from modern astronomy with the
 *                        Lahiri ayanamsa (Bishuddha Siddhanta style).
 *  - 'bangladesh'      : the fixed revised calendar of Bangladesh (2019 revision).
 *
 * Bengal rule (India): a month starts on the civil day after the day of its sankranti
 * (a sankranti between midnight and sunrise belongs to the previous Bengali day, and is
 * then "after midnight", so it lands on the same civil result).
 *
 * Panjikas differ by a day now and then. Always let the family's panjika win:
 * set `bengaliDate` manually on an event in wedding.config.js to override.
 */

export const MONTHS_BN = [
  'বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন',
  'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র',
];
export const MONTHS_EN = [
  'Boishakh', 'Joishtho', 'Asharh', 'Srabon', 'Bhadro', 'Ashwin',
  'Kartik', 'Ogrohayon', 'Poush', 'Magh', 'Falgun', 'Choitro',
];

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const toBnDigits = (s) => String(s).replace(/\d/g, (d) => BN_DIGITS[d]);

/** Traditional ordinal suffix used in invitations: ১লা, ২রা, ৩রা, ৪ঠা, ৫ই … ১৯শে, ২০শে … */
export function bnDayOrdinal(day) {
  const n = toBnDigits(day);
  if (day === 1) return `${n}লা`;
  if (day === 2 || day === 3) return `${n}রা`;
  if (day === 4) return `${n}ঠা`;
  if (day >= 5 && day <= 18) return `${n}ই`;
  return `${n}শে`;
}

const DAY_MS = 86400000;
const IST_OFFSET_DAYS = 5.5 / 24;

/* ---------- Surya Siddhanta (Calendrical Calculations, "modern Hindu") ---------- */
const SIDEREAL_YEAR = 365 + 279457 / 1080000;
const ANOMALISTIC_YEAR = 1577917828000 / (4320000000 - 387);
// Kali Yuga epoch, midnight at Ujjain = JD 588465.5. We work in JD.
const KALI_EPOCH_JD = 588465.5;
const CREATION_JD = KALI_EPOCH_JD - 1955880000 * SIDEREAL_YEAR;
const UJJAIN_ZONE_DAYS = (5 + 461 / 9000) / 24; // local mean time of Ujjain

const rad = (d) => (d * Math.PI) / 180;
const mod = (a, b) => ((a % b) + b) % b;

function sineTable(entry) {
  const exact = 3438 * Math.sin(rad(entry * 3.75));
  const error = 0.215 * Math.sign(exact) * Math.sign(Math.abs(exact) - 1716);
  return Math.round(exact + error) / 3438;
}
function hinduSine(theta) {
  const entry = theta / 3.75;
  const fraction = mod(entry, 1);
  return fraction * sineTable(Math.ceil(entry)) + (1 - fraction) * sineTable(Math.floor(entry));
}
function hinduArcsin(amp) {
  if (amp < 0) return -hinduArcsin(-amp);
  let pos = 0;
  while (amp > sineTable(pos)) pos++;
  const below = sineTable(pos - 1);
  return 3.75 * (pos - 1 + (amp - below) / (sineTable(pos) - below));
}
/** Mean position: solar mean longitude measured from the Kali epoch is exact (integer revolutions). */
function meanPosition(jdLocal, period, fromCreation) {
  const t = fromCreation ? jdLocal - CREATION_JD : jdLocal - KALI_EPOCH_JD;
  return 360 * mod(t / period, 1);
}
/** Surya Siddhanta true sidereal longitude of the Sun. `jd` is UT. */
function ssSolarLongitude(jd) {
  const local = jd + UJJAIN_ZONE_DAYS;
  const lambda = meanPosition(local, SIDEREAL_YEAR, false);
  const offset = hinduSine(meanPosition(local, ANOMALISTIC_YEAR, true));
  const size = 14 / 360;
  const contraction = Math.abs(offset) * (1 / 42) * size;
  const equation = hinduArcsin(offset * (size - contraction));
  return mod(lambda - equation, 360);
}

/* ---------- Modern astronomy + Lahiri ayanamsa ---------- */
function lahiriSolarLongitude(jd) {
  const T = (jd - 2451545.0) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(rad(M)) +
    (0.019993 - 0.000101 * T) * Math.sin(rad(2 * M)) +
    0.000289 * Math.sin(rad(3 * M));
  const omega = 125.04 - 1934.136 * T;
  const apparent = L0 + C - 0.00569 - 0.00478 * Math.sin(rad(omega));
  const years = T * 100;
  const ayanamsa = 23.85306 + (50.2788 * years + 0.000111 * years * years) / 3600;
  return mod(apparent - ayanamsa, 360);
}

const jdFromMs = (ms) => ms / DAY_MS + 2440587.5;
const msFromJd = (jd) => (jd - 2440587.5) * DAY_MS;

/** Moment (ms, UT) when the sidereal Sun reaches `target` degrees, searching near `guessMs`. */
function findIngress(longitudeFn, target, guessMs) {
  // angular distance still to travel, in (-180, 180]
  const delta = (jd) => mod(longitudeFn(jd) - target + 180, 360) - 180;
  let lo = jdFromMs(guessMs) - 20;
  let hi = jdFromMs(guessMs) + 20;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (delta(mid) < 0) lo = mid; else hi = mid;
  }
  return msFromJd((lo + hi) / 2);
}

/** Civil date in IST as an integer day number (days since 1970-01-01 IST). */
const istDayNumber = (ms) => Math.floor(ms / DAY_MS + IST_OFFSET_DAYS);

function indianBengaliDate(dateMs, longitudeFn) {
  const day = istDayNumber(dateMs);
  // The month in effect is the latest month whose start (sankranti day + 1) is <= day.
  const lon = longitudeFn(jdFromMs(dateMs));
  let monthIndex = Math.floor(lon / 30); // 0 = Mesha = Boishakh
  for (let guard = 0; guard < 3; guard++) {
    const target = monthIndex * 30;
    const approx = dateMs - (mod(lon - target, 360) / 360) * 365.2564 * DAY_MS;
    const start = istDayNumber(findIngress(longitudeFn, target, approx)) + 1;
    if (start <= day) {
      // Bengali year: 1433 began in April 2026. Months Boishakh..Choitro.
      const startMs = start * DAY_MS;
      const g = new Date(startMs);
      const gYear = g.getUTCFullYear();
      const year = monthIndex <= 8 && g.getUTCMonth() >= 3 ? gYear - 593 : gYear - 594;
      return { day: day - start + 1, monthIndex, year };
    }
    monthIndex = mod(monthIndex - 1, 12);
  }
  throw new Error('Bengali date conversion failed');
}

/** Bangladesh revised calendar (2019): Boishakh–Ashwin 31 days, Falgun 29 (30 in leap years), rest 30. */
function bangladeshBengaliDate(dateMs) {
  const BD_OFFSET = 6 / 24;
  const dayNum = Math.floor(dateMs / DAY_MS + BD_OFFSET);
  const d = new Date(dayNum * DAY_MS);
  const y = d.getUTCFullYear();
  const newYear = Date.UTC(y, 3, 14) / DAY_MS;
  const startYear = dayNum >= newYear ? y : y - 1;
  let rest = dayNum - Date.UTC(startYear, 3, 14) / DAY_MS;
  const gLeap = (yy) => (yy % 4 === 0 && yy % 100 !== 0) || yy % 400 === 0;
  const lengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, gLeap(startYear + 1) ? 30 : 29, 30];
  let m = 0;
  while (rest >= lengths[m]) { rest -= lengths[m]; m++; }
  return { day: rest + 1, monthIndex: m, year: startYear - 593 };
}

/**
 * @param {string|Date} date ISO string with offset, e.g. "2027-02-07T19:30:00+05:30"
 * @param {'surya-siddhanta'|'lahiri'|'bangladesh'} system
 * @returns {{day:number, monthIndex:number, year:number, bn:string, en:string}}
 */
export function toBengaliDate(date, system = 'surya-siddhanta') {
  const ms = new Date(date).getTime();
  let r;
  if (system === 'bangladesh') r = bangladeshBengaliDate(ms);
  else r = indianBengaliDate(ms, system === 'lahiri' ? lahiriSolarLongitude : ssSolarLongitude);
  return {
    ...r,
    bn: `${bnDayOrdinal(r.day)} ${MONTHS_BN[r.monthIndex]} ${toBnDigits(r.year)}`,
    en: `${r.day} ${MONTHS_EN[r.monthIndex]} ${r.year}`,
  };
}
