# Build plan — "Sabeki Daker Saaj" Bengali wedding invitation

## 1. Stack (and why)
- **Vite + vanilla ES modules + hand-written CSS (@layer, custom properties, container queries).**
- A small **Vite plugin renders the whole page to static HTML at build time from
  `src/data/wedding.config.js`**. WhatsApp/Facebook crawlers do not run JS, so OG tags,
  JSON-LD and all visible copy must be in the HTML. It also makes LCP independent of JS.
- JS only adds behaviour. GSAP core + ScrollTrigger and Lenis are loaded with `import()`
  only on tiers that use them (never on LOW).
- No framework runtime (Astro/Next would add build complexity for no runtime gain here).

## 2. Folder structure
```
index.html                 shell; plugin injects <head> + <body> from config
vite.config.js
plugins/wedding-plugin.js  build-time renderer, image pipeline, font subsetting, ICS, SW
scripts/                   one-off generators (placeholders, OG image, card image/PDF, music)
public/                    media/, fonts/, icons, manifest, _headers
src/data/wedding.config.js THE ONLY FILE TO EDIT
src/templates/             build-time HTML templates (one per section)
src/styles/                tokens, base, ornaments, sections, tiers
src/js/core/               boot (inline), tier, loop (single rAF), store, i18n, reveal, motion
src/js/sections/           gate, hero, card, countdown, couple, story, events, venue, gallery, rsvp, ui
src/js/utils/              bn digits, bengali calendar, dom helpers
src/assets/svg/            ornament symbols (chalchitra, kalka, shola, mukut, fringe, icons)
```

## 3. Design tokens
Palette from the brief (`--shola … --foil`), injected from config into `:root`.
60/30/10 shola-milk / alta-maroon / jori. Light sections alternate with `--night`
sections (countdown, venue). Gold only decorative/large; body text `--ink`/`--maroon`
on light, `--shola` on dark. Easing `--ease-dhak: cubic-bezier(.22,1,.36,1)` (= GSAP
`power4.out`). Fonts: Tiro Bangla (display), Galada (names only, subset), Hind Siliguri
(body), Cormorant Garamond (Latin display, italic dates), Inter (Latin UI).

## 4. Animation map
| Section | High | Medium | Low / reduced motion |
|---|---|---|---|
| Gate | doors rotateY, alpona stroke-draw, FPS probe | same | fade only |
| Hero | masked name lines, chalchitra draw, 3-depth parallax, canvas petals (≤40/80) | masked lines, 1 parallax layer, ≤15 CSS petals | CSS fade |
| Card | desktop: pinned book-open scrub; mobile: scrub flip | desktop pin; mobile one-shot flip | stacked, static |
| Countdown | digit roll (WAAPI transform), diya/dhunuchi ambient | same | instant digits, no ambient |
| Couple | desktop: pinned meet-in-centre scrub; mobile: curtain reveal | same | fade |
| Story | scrubbed line (scaleY) + node reveals | same | static line |
| Events | dhak-rhythm stagger, tilt (desktop) | stagger | fade |
| Venue | map facade → iframe near viewport (idle) | same | facade, tap only |
| Gallery | desktop pinned horizontal track; masonry on mobile | masonry | masonry |
| RSVP | petal confetti on success | fewer petals | none |

## 5. Tier system
- Inline boot script (before CSS paints) reads deviceMemory, hardwareConcurrency,
  connection (saveData/effectiveType), DPR, pointer, reduced-motion, UA hints → sets
  `data-tier`, `data-motion`, `data-theme`, `lang` on `<html>`.
- `core/tier.js`: 1 s FPS probe on the gate, battery hint, then a live monitor on the
  single loop: avg FPS < 45 for 2 s → downgrade one tier (particles → parallax/ambient →
  reveals). Never upgrades.
- `core/loop.js`: one rAF loop; hands over to `gsap.ticker` once GSAP loads.
