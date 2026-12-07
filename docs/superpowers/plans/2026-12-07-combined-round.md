# BODYFID combined round — Implementation Plan

**Goal:** mobile header hides on scroll; one background artwork per inner page; one continuous brush stroke on Home.

**Architecture:** static HTML/CSS/vanilla JS. Header logic in `js/main.js`; artworks are markup in each inner page + CSS (`css/sections.css` §20) + `js/page-art.js` (GSAP/ScrollTrigger); the stroke replaces the three signature strokes in `js/brush.js` (canvas bands, own scroll listener).

**Spec:** the client brief for this round (pasted in session, 2026-12-07) + `docs/mockups/continuous-stroke-route.jpg`.

## Global constraints
- DESIGN.md colours / 10% red rule / Anton + Inter / motion rules (transform, opacity, clip-path, mask only).
- Mobile-first; reduced motion = no animation, content shown.
- No invented facts.

## Tasks
1. **Mobile header** — `js/main.js` `initHeader`: only *keyboard* focus (`:focus-visible`) pins the header. Root cause: a tap on the menu button left focus in the header, so on phones it never hid again. Bottom bar untouched.
   Check: at 390, scroll down → `.site-header.is-hidden`; up → shown; after open/close menu still hides; `.bottom-bar` transform none throughout.
2. **Artwork assets** — `assets/img/backgrounds/bg-*.webp`, `bg-*-640.webp`, `bg-*-640.jpg` (ffmpeg); brush masks `assets/img/brand/brush-mask-lead-{left,right}.png` (made from brush-stroke-maroon.png alpha, ragged edge feathering into solid).
3. **Artwork markup + CSS** — wrap each run in `.art-run.art-run--{left|right}[data-art-run]` with `--art-focus`; `.art-run__layer` (abs, z −1, top/bottom mask fade) › `.art-run__sticky` (sticky, 100svh, graphite backdrop) › `.art-run__art` (2:3 box, translate ±25%, lighten, opacity .55 / About .40 / phones .30, text-side gradient) › `picture` › `.art-run__img`.
   Runs: programs (personal training → diet, right), trainers (coaches → how coaching works, left), membership (plans section, right), about (story → space, left), join (form section, right).
4. **Reveal + parallax** — `js/page-art.js`: ScrollTrigger `once` at `top 78%` → mask-position wipe 1.2s (phone 0.9s + fade), img scale 1.04 → 1; parallax yPercent 2.8 → −2.8 scrubbed over the run (≥768 only). Reduced motion / no GSAP: static.
   Check: before = masked, after = no inline mask, scroll up = still shown; no horizontal overflow.
5. **Continuous stroke** — `js/brush.js`: `ROUTE` waypoints + `REF_H` (section heights at 1009 from the mockup dividers) → Catmull-Rom with per-point thickness → samples every 0.75px → texture ping-pong every ~1600px → 1024px canvas bands realised near the viewport. Head = furthest sample whose path stays above 62% of the screen; never decreases. Phones: grid A* route around text through 15% / 85% targets at section boundaries, smoothed, 26 → 44px.
   Check: `BF.brushStroke.check().hits === 0` at 1440 / 1024 / 390; head never drops after scrolling up; reduced motion fully painted.
6. **Docs** — DESIGN.md §20, PROGRESS.md round entry.

## Review focus
- Page loaded mid-scroll (deep link / refresh): artwork reveals at once, stroke paints up to the current point.
- Resizing / rotating a phone: stroke rebuilds, keeps progress; artwork mask recomputed.
- Text contrast over the brightest parts of the artworks (flipped program rows put text on the art side).
- Memory on phones: only nearby canvas bands hold pixels.
- Lenis (desktop) scroll still drives the stroke (window scroll events).
