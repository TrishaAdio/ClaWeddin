# অর্ণব ও ঋতুপর্ণার শুভ বিবাহ — digital wedding invitation

A single-page Bengali wedding invitation (ডিজিটাল বিয়ের কার্ড) in the **"Sabeki Daker Saaj"** theme:
shola-pith white, alta and maroon, jori gold. Bengali first with an English toggle, built to open
from a WhatsApp link on an ordinary phone and stay at 60 fps.

| Gate | Hero | Card (phone) | Countdown |
|---|---|---|---|
| ![](docs/screenshots/phone-gate.jpg) | ![](docs/screenshots/phone-hero.jpg) | ![](docs/screenshots/phone-card.jpg) | ![](docs/screenshots/phone-countdown.jpg) |

| Desktop hero | Book-open card (pinned scroll) |
|---|---|
| ![](docs/screenshots/desktop-hero.jpg) | ![](docs/screenshots/desktop-card-open.jpg) |
| **শুভদৃষ্টি: couple meet in the centre** | **Royal-night theme, English** |
| ![](docs/screenshots/desktop-couple.jpg) | ![](docs/screenshots/desktop-night-en.jpg) |

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173 — edits to the config reload the page
npm run build      # production build in dist/
npm run preview    # serve dist/ at http://localhost:4173
```

Node 20+ is required. The first build takes about a minute because it encodes every photo to
AVIF/WebP/JPEG; later builds reuse the cache and finish in under a second.

Handy URL parameters: `?guest=মৌসুমী` (personal greeting), `?lang=en`, `?nogate` (skip the doors),
`?tier=low|medium|high` (force a quality tier for testing).

---

## ⚠️ Check before sharing

1. **The Bengali dates.** The data asked for ২৪/২৫/২৬শে মাঘ ১৪৩৩ for 6/7/8 February 2027, and the
   site shows exactly that (manual override in the config). My calculation disagrees by one to two days:

   | Date | Your data | Surya Siddhanta (traditional WB panjika) | Lahiri (Bishuddha style) | Bangladesh calendar |
   |---|---|---|---|---|
   | Sat 6 Feb 2027 | ২৪শে মাঘ | ২২শে মাঘ | ২৩শে মাঘ | ২৩শে মাঘ |
   | Sun 7 Feb 2027 | ২৫শে মাঘ | ২৩শে মাঘ | ২৪শে মাঘ | ২৪শে মাঘ |
   | Mon 8 Feb 2027 | ২৬শে মাঘ | ২৪শে মাঘ | ২৫শে মাঘ | ২৫শে মাঘ |

   The Surya Siddhanta method reproduces prokerala.com's West Bengal date for 11 Dec 2026
   (২৪শে অগ্রহায়ণ) and the West Bengal Poila Boishakh dates for 2023–2026, so I trust it. **Please
   confirm with the family's panjika.** The date also appears inside the invitation text
   (`invitation.lines`), so change it there too. To use the computed date instead, delete the
   `bengaliDate` line from an event; `bengaliCalendar` in the config picks the method.
2. **`site.url`** is `https://trishaadio.github.io/ClaWeddin/`. If you move to a custom domain,
   change it there and re-run `npm run assets` and `npm run deploy` (the link preview and the
   printed card use this URL).
3. **Venue coordinates** for all three venues are placeholders (marked `TODO`).
4. Placeholder text marked `TODO` in the config: event notes, end times, Grand Angan's street address.
5. Photos and music are placeholders (see below).

---

## Editing the details

Everything lives in **`src/data/wedding.config.js`**. Every visible string is `{ bn, en }`;
write Bengali digits inside `bn` strings. Main blocks:

| Block | What it controls |
|---|---|
| `site` | public URL, page title/description, `noindex`, OG image path, PWA on/off |
| `theme.palette` | all colours (`--shola`, `--alta`, … `--foil`); `theme.mode` `light`/`night`/`auto` |
| `religion` | header line (শ্রী শ্রী দুর্গা সহায়) and icon preset `hindu`/`muslim`/`other` |
| `couple` | names, professions, parents, addresses, bios, portrait files |
| `invitation` | সবিনয় নিবেদন text (one array entry per line), hosts, RSVP line, share message |
| `story` | the "Our story" timeline |
| `venues` | name, address, lat/lng, landmark, parking, transport, phone |
| `events` | title, ISO `start`/`end` (drive countdown, badges, calendars), display date/time, dress code, note |
| `countdown` | target time, screen-reader announcement interval |
| `contacts`, `rsvp` | phone numbers, WhatsApp number, RSVP backend |
| `gallery` | photo list with Bengali + English alt text |
| `music`, `guest` | music file, greeting template for `?guest=` |
| `ui` | every heading, button label and message |

Nothing else needs editing. The build turns this file into static HTML, calendar files,
the web-app manifest and icons.

### Photos

Put JPEG/PNG files in `public/media/` and point the config at them (or overwrite the
placeholders with the same names: `groom.jpg`, `bride.jpg`, `pre-wedding-01.jpg` …
`pre-wedding-08.jpg`). Any size or aspect ratio works; portraits look best at 4:5. On the
next `dev`/`build` each photo becomes AVIF + WebP + JPEG at 480/800/1200/1600 px with a blurred
placeholder, stored in `public/media/optimized/` with content-hashed names.
`npm run placeholders` recreates the placeholder artwork.

### Music

Replace `public/media/shehnai-instrumental.mp3` (the current file is a synthesised tanpura
drone with a short Raag Yaman phrase, made by `npm run music`). Use a mono MP3 of about
64–96 kbps so it stays small. It never preloads, and it only plays if the guest turns on
"সানাইয়ের সুরে খুলুন" on the gate or taps the music button.

### Link preview image and downloadable card

```bash
npm run og      # public/media/og-image.jpg (1200×630) from the real hero
npm run card    # public/media/invitation-card.jpg + .pdf
npm run assets  # both
```

These use a headless browser (`npx playwright install chromium` once) so the Bengali text is
shaped by the same fonts guests see. The card files carry a content stamp. If you change
names, dates or text later and forget to re-run `npm run card`, the site notices the
mismatch, hides the stale PDF and renders the card on the guest's phone instead.

---

## RSVP backends

Set `rsvp.provider` in the config. The guest can always use "WhatsApp এ জানান" as well.

**`whatsapp` (default, no backend).** The submit button opens WhatsApp with a filled-in Bengali
message: name, yes/no, number of guests and the message.

**`apps-script` (Google Sheets).** Create a Sheet → Extensions → Apps Script, paste the code
below, then Deploy → New deployment → Web app (execute as *Me*, access *Anyone*). Put the
`/exec` URL in `rsvp.endpoint`.

```js
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const safe = (v) => (/^[=+\-@]/.test(String(v)) ? "'" + v : v); // blocks formula injection
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('RSVP') || ss.insertSheet('RSVP');
  if (sh.getLastRow() === 0) sh.appendRow(['Time', 'Name', 'Attending', 'Guests', 'Message', 'Guest link', 'Lang']);
  sh.appendRow([new Date(), safe(d.name), d.attending, Number(d.guests) || 0, safe(String(d.message).slice(0, 500)), safe(d.guestParam), d.lang]);
  return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
}
```

**`formspree`.** Create a form at formspree.io and set `rsvp.endpoint` to `https://formspree.io/f/XXXX`.

**`netlify`.** Deploy on Netlify. The form is already in the static HTML with `data-netlify`, so
submissions appear in the Netlify dashboard.

**`supabase`.** Set `endpoint` to `https://PROJECT.supabase.co`, `supabaseAnonKey`, and create:

```sql
create table public.rsvp (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  name text not null check (char_length(name) <= 80),
  attending text check (attending in ('yes', 'no')),
  guests int check (guests between 0 and 20),
  message text check (char_length(message) <= 500),
  "guestParam" text, lang text, "submittedAt" timestamptz
);
alter table public.rsvp enable row level security;
create policy "guests can insert" on public.rsvp for insert to anon with check (true);
-- no select policy: guests cannot read each other's replies
```

The build adds the backend's origin to the Content-Security-Policy automatically.

---

## Deploying

The build reads the path from `site.url` and uses it as the base path, so the same code works
at a domain root (`https://example.com/`) or under a sub-path (`https://user.github.io/repo/`).

- **GitHub Pages (current setup):** `npm run deploy` builds and publishes `dist/` to the
  `gh-pages` branch. Pages serves that branch (Settings → Pages → Deploy from a branch →
  `gh-pages`, `/ (root)`). The live site is
  [trishaadio.github.io/ClaWeddin](https://trishaadio.github.io/ClaWeddin/). GitHub Pages
  ignores custom headers, so caching falls back to GitHub's defaults (10 minutes).
- **Netlify:** connect the repo (uses `netlify.toml`), or drag `dist/` onto app.netlify.com/drop.
- **Vercel:** import the repo; `vercel.json` sets the build and headers.
- **Cloudflare Pages:** build command `npm run build`, output `dist`. Headers come from `public/_headers`.

After editing the config: `npm run assets` (if names, dates or text changed), then `npm run deploy`.

Caching: hashed assets and optimised images are cached for a year (`immutable`), fonts for a
week, HTML and `sw.js` are revalidated on every visit. The service worker makes repeat visits
instant and keeps the invitation and calendar files available offline.

---

## How it is built

**Stack: Vite + vanilla ES modules + hand-written CSS.** A small Vite plugin
(`plugins/wedding-plugin.js`) renders the whole page to static HTML at build time from the
config. I chose this over Astro/Next.js because:

- WhatsApp/Facebook crawlers don't run JavaScript, so OG tags and JSON-LD must be static.
- The hero text is in the HTML, so the LCP doesn't wait for any script (mobile LCP ≈ 1 s).
- There is no framework runtime. The initial JS is 11.6 KB gzipped, and GSAP is loaded only
  on tiers that use it.

```
index.html                     shell: <!--app-head--> / <!--app-body-->
plugins/
  wedding-plugin.js            renders page, virtual:wedding runtime data, CSP, sw.js
  images.js fonts.js ics.js static.js sw.js
scripts/                       placeholders, music, OG/card renderer, qa/ test scripts
public/media/                  your photos, music, OG image, card files
src/data/wedding.config.js     ← the only file to edit
src/templates/                 build-time HTML (one module per section + SVG sprite)
src/styles/                    tokens, base, ornaments, components, sections/, motion
src/js/core/                   boot (inline), tier, loop, store, i18n, reveal, images, motion
src/js/sections/               gate, ui, countdown, card, venue(+map), gallery, lightbox, rsvp, particles
src/js/utils/                  dom, Bengali digits, Bengali calendar, confetti
```

**Bilingual text.** Every string is rendered twice (`<span lang="bn">` / `<span lang="en">`) and CSS
hides the inactive language, so switching is instant and each span carries the right `lang` for
fonts and screen readers. Attributes such as `alt` and `aria-label` are swapped by JS.

### Quality tiers

1. **Boot (inline, before first paint)** reads `deviceMemory`, `hardwareConcurrency`, `connection`
   (Save-Data, effective type, downlink), pointer type, Android version, `prefers-reduced-motion`,
   and sets `data-tier` on `<html>`:
   - LOW: Save-Data, 2g/3g, ≤2 GB RAM, ≤4 cores on phones, Android < 9
   - MEDIUM: ≤4 GB RAM, ≤6 cores on Android, phones that hide memory, ≤4-core desktops, slow 4G
   - HIGH: everything else. iPhones hide their specs, so for them the FPS probe decides.
2. **Probe:** 1 second of rAF sampling while the gate is shown. Below 45 fps drops one tier,
   below 25 fps goes straight to LOW. A low battery that isn't charging also drops one tier.
3. **Monitor:** average below 45 fps over any 2-second window drops one tier, live, and it never
   upgrades again. Order: canvas particles → CSS petals, Lenis off, tilt off; then petals off,
   parallax killed, ambient and shimmer off, cursor and magnetic buttons off. Pinned scenes stay,
   so the scroll position never jumps.

| | HIGH | MEDIUM | LOW / reduced motion |
|---|---|---|---|
| Smooth scroll | Lenis (mouse/trackpad) | native | native |
| Hero | 3 parallax layers, ≤40/≤80 canvas petals (DPR ≤ 2) | 1 parallax layer, ≤15 CSS petals | static |
| Card | desktop: pinned book-open; phone: flip on scroll | desktop: pinned; phone: one-shot flip | stacked pages |
| Couple (desktop) | pinned meet-in-centre | pinned | stacked |
| Gallery (desktop) | pinned horizontal track | masonry | masonry |
| Extras | tilt, cursor, magnetic buttons, glass pill | cursor, magnetic buttons | — |
| Map | auto-loads near the venue section (idle) | same | tap "ম্যাপ দেখুন" |
| GSAP / Lenis download | yes / yes | yes / no | none |

With reduced motion, everything is visible immediately, the countdown changes without rolling,
and the gate opens without the door swing.

### Animation rules

- One frame loop (`core/loop.js`). GSAP's ticker takes it over when GSAP loads, and Lenis,
  particles, the FPS monitor and the countdown all subscribe to it.
- One-shot reveals are CSS transitions toggled once by IntersectionObserver. GSAP only drives
  scrubs, pins and parallax.
- Only `transform` and `opacity` are animated. Foil shimmers use a sliding mask window whose
  content slides the opposite way. `will-change` is set only while a pin is active.
- Easing is `cubic-bezier(.22,1,.36,1)` (GSAP `power4.out`): the "dhak" fast attack and soft
  landing. Staggers land in pairs like a dhak beat.
- Looping CSS animations pause in off-screen sections. Below-the-fold sections use
  `content-visibility: auto`.

---

## Performance checklist

- [x] Hero is HTML text, no hero image. LCP is text and nothing in the HTML is lazy-rendered.
- [x] Two fonts preloaded (Tiro Bangla + Hind Siliguri Bengali). Galada is subset to the
      couple's names (12 KB). Punctuation subsets avoid pulling whole Latin files.
      `font-display: swap` with metric-adjusted fallbacks.
- [x] `<picture>` with AVIF → WebP → JPEG, `srcset`/`sizes`, explicit width/height, blur-up LQIP,
      `loading="lazy"`, `decoding="async"`.
- [x] Initial JS 11.6 KB gz. GSAP+ScrollTrigger (47 KB), Lenis (7 KB), lightbox, map, RSVP,
      confetti and html-to-image are lazy chunks.
- [x] Maps iframe behind an SVG facade; never part of the page load.
- [x] Audio `preload="none"`, starts only after a tap.
- [x] Calendar files are static `.ics` (no JS needed; iOS opens "Add to Calendar" directly).
- [x] No third-party requests on load, no trackers, no cookies.
- [x] Passive listeners, rAF-aligned pointer work, no layout reads inside animation frames.
- [x] Hash-based CSP, `noindex` by default, personal numbers only in tap-to-call links (not in JSON-LD).

### Measured results (production build, this sandbox)

**Lighthouse 13.9, mobile preset** (Moto G Power emulation, simulated slow 4G, 4× CPU), three runs each:

| Entry | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| First visit (gate) | **100** | 100 | 100 | 66* | 0.9–1.1 s | 0.9–1.1 s | 10–30 ms | 0 |
| Repeat visit / deep link (hero) | **100** | 100 | 100 | 69* | 0.9–1.1 s | 0.9–1.1 s | 0 ms | 0.001 |
| Desktop preset | **100** | 100 | 100 | 66* | 0.3 s | 0.3 s | 0 ms | 0 |

\* The only failing SEO audit is "page is blocked from indexing", which is the intended `noindex`.
Initial transfer: 258 KB (fonts 200 KB, HTML 23 KB, CSS 14 KB, JS 12 KB, images 10 KB).
INP needs real interactions and can't be measured in a navigation run; TBT (≤30 ms) is the lab stand-in.

**Scroll smoothness** (`npm run qa:fps`): scripted full-page scroll at 390×844, 4× CPU slowdown,
Fast-3G-like network (562 ms RTT, 1.44 Mbps):

| Tier | Avg fps | p95 frame | Frames > 33 ms |
|---|---|---|---|
| HIGH (forced) | 58 | 17 ms | 0.8 % |
| MEDIUM (forced) | 59 | 17 ms | 0.8 % |
| LOW (also chosen automatically on that network) | 59 | 17 ms | 0.6 % |

At 20× CPU the probe measured 18 fps and switched to LOW before the scene started. In a live test
(HIGH, then 30× CPU mid-scroll) the monitor stepped HIGH → MEDIUM (40 fps) → LOW (9 fps) within
about 4 s, removed particles, Lenis and the cursor, and threw no errors.

These are headless-Chromium lab numbers with DevTools throttling, not readings from a real
mid-range phone.

### What was tested

`npm run qa:*` scripts (they need `npm run build` first):

- `qa:functional`: 39 checks, all passing. Guest greeting, inert page behind the gate, music
  opt-in/pause, BN↔EN (title, h1, alt text), night theme, Bengali countdown digits, ICS and Google
  Calendar times, "Next up" badges, venue tabs + arrow keys, copy address, map auto-load, lightbox
  (keyboard, swipe, Escape, focus return), RSVP validation in Bengali, WhatsApp message, petal
  confetti, card links. No console errors.
- `qa:viewports`: 360×640, 390×844 (LOW), 412×915 (EN), 768×1024, 1024×768, 1440×900 (night),
  1920×1080, reduced motion. No horizontal overflow, nothing left hidden, no errors.
- `qa:countdown`: fake clock before / during / after the wedding: the states switch to
  "শুভ বিবাহ চলছে" and "শুভ বিবাহ সম্পন্ন হয়েছে — আপনাদের আশীর্বাদ চাই", badges move to
  "এখন চলছে" / "সম্পন্ন".
- `qa:offline`: the CSP meta tag is present and the inline boot script still runs under it; after
  one visit the page (with CSS and fonts) and the calendar files load with the network off.
- `qa:lighthouse`, `qa:fps`, `qa:tiers`, `qa:screenshots`.

**Not tested:** real iOS Safari, Android Chrome on a device, the WhatsApp/Facebook/Instagram
in-app browsers, Firefox, Safari and Edge. WebKit and Firefox builds would not start in this
sandbox (missing system libraries). The code feature-detects everything it uses (IntersectionObserver,
Web Share, Clipboard, Battery, WAAPI, `color-mix`, service worker) and shows a long-press-to-save view
where downloads are blocked, but please open the deployed link on an iPhone and from inside
WhatsApp before sending it to everyone.

---

## Accessibility and privacy

Semantic landmarks, one `h1`, skip link, visible focus rings (≥ 2.5 px), keyboard support for
the gate, tabs, calendar menus and lightbox. The countdown announces politely once a minute
(configurable) instead of every second. Text contrast is at least 4.5:1: gold appears only as
decoration or on large text over dark backgrounds, body text is ink/maroon on light and shola
on dark. Images have Bengali and English alt text. The `?guest=` value is cleaned, capped at
40 characters and only ever inserted as text.
