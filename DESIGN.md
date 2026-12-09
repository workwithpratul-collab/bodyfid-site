---
version: 1.0
name: BODYFID-design-system
description: |
  Premium sportswear-campaign system for BODYFID Fitness Center, Raipur (since 2019).
  Dark graphite canvas, towering uppercase Anton headlines, calm Inter body text,
  and one disciplined red accent. Campaign energy (Nike Training, Gymshark, Equinox,
  Barry's) without intimidation: generous space, plain friendly copy, beginners and
  women addressed directly. Structure borrowed from the Nike analysis in
  awesome-design-md (photo-first, restrained chrome, pill CTAs); every colour and
  font below is BODYFID's own.

colors:
  graphite: "#18191B"     # main background
  surface: "#37393D"      # cards, panels, placeholders
  white: "#F6F5F2"        # headings, body text
  gray: "#B8B8B5"         # secondary text, icons
  red: "#C9474F"          # accent, BIG text only (>= 24px)
  red-light: "#E06A71"    # small red text, links on graphite
  red-button: "#B53F47"   # primary button background
  line: "rgba(246,245,242,0.12)"   # hairline borders (white at 12%)
  surface-hover: "#424448"         # hover tone for surface cards/buttons only
  red-button-hover: "red-button mixed 15% toward black"  # primary hover (keeps white text >= 4.5:1)

typography:
  display:   { fontFamily: Anton, fontSize: "48px -> 120px", lineHeight: 0.92, textTransform: uppercase, letterSpacing: "0.005em" }
  section:   { fontFamily: Anton, fontSize: "36px -> 72px",  lineHeight: 0.95, textTransform: uppercase }
  card-title:{ fontFamily: Anton, fontSize: "24px -> 30px",  lineHeight: 1,    textTransform: uppercase }
  stat:      { fontFamily: Anton, fontSize: "60px -> 96px",  lineHeight: 0.9 }
  body:      { fontFamily: Inter, fontWeight: 400, fontSize: "16px -> 18px", lineHeight: 1.55 }
  body-sm:   { fontFamily: Inter, fontWeight: 400, fontSize: 14px, lineHeight: 1.45 }
  label:     { fontFamily: Inter, fontWeight: 500, fontSize: 14px, lineHeight: 1.4 }
  button:    { fontFamily: Inter, fontWeight: 500, fontSize: 16px, lineHeight: 1 }

rounded:
  sm: 4px      # small chips, progress bar
  md: 8px      # media, cards
  lg: 16px     # panels / dialogs
  full: 9999px # every button

spacing: # 4px base, only these values
  1: 4px
  2: 8px
  3: 12px
  4: 16px
  6: 24px
  8: 32px
  10: 40px
  12: 48px
  16: 64px
  20: 80px
  24: 96px
  32: 128px
---

# BODYFID Design System

Source of truth for every phase. Tokens live in `css/tokens.css`; if this file and the
CSS disagree, fix the CSS.

## 1. Overview

**Feel:** a sportswear campaign shot at night. The graphite canvas recedes, the video and
photography carry the energy, Anton headlines hit like a poster, and Inter keeps everything
else calm and readable. Red is a signal, not a theme.

**Who it is for:** people in Raipur who want to start or restart training, many of them
beginners and women. The design must say "you belong here" as loudly as "train hard".
That means: lots of space, short friendly sentences under every bold headline, no aggressive
imagery (no screaming faces, no gore of veins), a clear "first visit" path.

**Mode:** Persuade. One primary action everywhere: **Find your plan** (join.html).
Secondary: call / WhatsApp, book a free demo (never say how many days).

## 2. Colour

| Token | Hex | Use | Never |
|---|---|---|---|
| `--graphite` | #18191B | Page background, header when scrolled, mobile menu | — |
| `--surface` | #37393D | Cards, panels, placeholder boxes, secondary buttons | Red text on it |
| `--white` | #F6F5F2 | Headlines, body text, primary button text | Pure #FFF |
| `--gray` | #B8B8B5 | Secondary text, captions, icons, meta | Main headlines |
| `--red` | #C9474F | ONE highlighted word in a big headline, progress bar, stat accents ≥ 24px | Text under 24px (contrast 3.6:1) |
| `--red-light` | #E06A71 | Small red text and inline links on graphite (5.4:1) | On surface cards |
| `--red-button` | #B53F47 | Primary button background (white text 5.3:1) | Large fills, backgrounds |

**The 10% rule.** On any one screen, red covers at most ~10% of the pixels: one button,
one word, one thin bar. If a screen already has a red button, the headline stays white.

**Overlays.** Over video only: `linear-gradient` from graphite (0.92) at the bottom to
graphite (0.25) at the top, so the headline always reads. This is the only background
gradient in the system.

**Hairlines:** `--line` (white at 12%) for card borders, dividers and placeholder boxes.
Borders go all the way round or not at all.

## 3. Typography

Fonts: Google Fonts, `Anton` (400) + `Inter` (400, 500), `display=swap`.

- **Anton**: headlines and stat numbers only. ALWAYS uppercase. 2–5 words. Never for
  sentences, never for buttons.
- **Inter 400**: body copy. **Inter 500**: labels, nav, buttons. **Inter 600**: the footer badge ring text on tablet + desktop only (§23). No other weights.
- Max line length for body: 60ch. Headlines use `text-wrap: balance`; body `text-wrap: pretty`.
- No italics anywhere, except the Google highlight quotes on Home (client request, §21).

| Style (class) | Mobile | Desktop (≥1024) | Notes |
|---|---|---|---|
| `.h-display` | 48px | 96–120px (clamp) | Hero only, line-height 0.92 |
| `.h-section` | 36px | 72px | One per section |
| `.h-card` | 24px | 30px | Card + panel titles |
| `.stat-num` | 60px | 96px | Stats row |
| `.lede` | 18px | 20px | Intro line under a section heading |
| body | 16px | 18px | Inter 400, 1.55 |
| `.text-sm` | 14px | 14px | Captions, meta, footer |

## 4. Spacing & layout

- 4px base, only the values in the front matter. Tokens `--space-1` … `--space-32`.
- Container: max 1320px; side padding 16px (<480), 24px (≥480), 40px (≥1024).
- Section padding: 80px mobile, 128px desktop (top and bottom). More space above a
  heading than below it.
- Grid gaps: 12px mobile, 16–24px desktop.
- Breakpoints (mobile first): 480, 768, 1024 (desktop nav, triptych hero), 1280.
- Test widths: 320, 390, 768, 1024, 1440.

## 5. Radius, depth, borders

- Buttons: `--radius-full` (pill). Cards and media: `--radius-md` (8px). Panels: `--radius-lg` (16px).
- Nested radius: inner = outer − gap (only when > 2px).
- Depth comes from tone (graphite → surface), not shadows. The only shadow is on open
  panels: `0 24px 64px rgba(0,0,0,.5)`.
- No glassmorphism except: the phone header once scrolled (`backdrop-filter: blur(12px)`), and
  the nav capsule on tablet + desktop (§18). Both sit over content that scrolls under them.

## 6. Components

| Component | Class | Spec |
|---|---|---|
| Primary button | `.btn.btn--primary` | `--red-button` bg, `--white` text, Inter 500 16px, 52px tall (44px `--sm`), pill. Hover: lighten to `--red`, lift 1px. Active: scale .98. |
| Ghost button | `.btn.btn--ghost` | Transparent, 1px `--line` border, white text. Hover: surface bg. |
| Surface button | `.btn.btn--surface` | `--surface` bg, white text (WhatsApp in bottom bar). |
| Text link | `.link` | `--red-light`, underline offset 4px, underline thickens on hover. |
| Card | `.card` | `--surface` bg, 8px radius, white/gray text only. Tappable cards are `<button>`s. |
| Media placeholder | `.media-ph` | Graphite bg, 1px dashed `--line` border, gray label centred. Swap for `<img>` later. |
| Video slot | `.video-slot` | Placeholder box + JS-injected `<video>` (see §8). |
| Detail panel | `dialog.panel` | Native `<dialog>`. Bottom sheet on mobile, centred 640px panel on desktop. Esc / backdrop / close button close it; focus returns to the card. |
| Header | `.site-header` | Fixed, transparent over hero, graphite 88% + blur once scrolled. 64px mobile, 80px desktop. |
| Progress bar | `.progress-bar` | Fixed top, 3px, `--red`, `transform: scaleX()`. |
| Mobile menu | `.mobile-menu` | Full-screen graphite panel, Anton links 48px, contact row at bottom. |
| Bottom bar | `.bottom-bar` | Mobile only (<1024). Fixed bottom: Join (primary) + WhatsApp (surface), 12px padding, safe-area aware. |
| Placeholder value | `.is-placeholder` | Dashed underline in `--gray`, for numbers/prices the client must fill. |

Icons: hand-authored inline SVG (24px grid, 1.75 stroke, `currentColor`) for UI; brand
glyphs (Instagram, WhatsApp) as filled SVGs. Copies live in `assets/icons/`.

## 7. Motion rules (all phases)

- Easing: `cubic-bezier(0.22, 1, 0.36, 1)` (`--ease-out`). Durations: 200ms (hover colour),
  300ms (UI), 600–800ms (reveals). Never `linear` except marquee/infinite loops.
- Animate `transform`, `opacity`, `clip-path`, `filter` only. Never top/left/width/height.
- `prefers-reduced-motion: reduce` → no autoplay video, no marquee, no Lenis, reveals become
  plain fades or nothing. Content is never hidden waiting for an animation.
- Magnetic buttons and 3D tilt: desktop pointer devices only (`(hover: hover) and (pointer: fine)`).
- Phase 2 effects go through GSAP + ScrollTrigger. Lenis drives scroll on desktop only
  (touch scrolling stays native for mid-range Android performance).

## 8. Video slots

All videos: `muted`, `playsinline`, `preload="metadata"`, `object-fit: cover`.
JS (`initVideoSlots` in `js/main.js`) injects the `<video>` only when the slot's media query
matches, so phones never download desktop clips. If the file is missing, the placeholder stays.

| Slot | Path | Mode | Loads on |
|---|---|---|---|
| Hero left/centre/right (540×960) | `assets/video/hero-1.mp4`, `hero-2.mp4`, `hero-3.mp4` | ambient (autoplay loop) | ≥1024px |
| Hero phone (720×1280) | `assets/video/hero-mobile.mp4` | ambient | <1024px |
| Transformation featured | `assets/video/transformation-main.mp4` | tap to play (with sound + controls) | all |
| Transformation cards | `assets/video/transformation-2.mp4`, `transformation-3.mp4` | tap to play | all |
| Life reels | `assets/video/life-1.mp4` … `life-4.mp4` | ambient (muted loop) | all |

Posters: `assets/img/posters/<same-name>.jpg` (e.g. `hero-1.jpg`). Hero clips use
`object-position: center bottom` so the top of each clip is cropped away.

## 9. Home page sections (order is fixed)

1. Header — logo, nav (Programs, Trainers, Membership, About, Join), "Book a free demo"; mobile menu + bottom bar; red scroll progress bar.
2. Hero `#hero` — video triptych / phone video, "TRAIN HARDER. GET STRONGER.", one line, "Find your plan", discount call strip.
3. Marquee `#marquee` — "TRAIN HARD • BODYFID • RAIPUR •".
4. Stats `#stats` — "RAIPUR TRAINS HERE" + open stat row (Since 2019, 4.7 Google rating, 301 Google reviews, 10 HRS daily), see §16 and §21.
5. Facilities `#facilities` — bento: spacious floor, separate cardio zone, steam bath, lockers, parking.
6. Programs `#programs` — personal training, weight loss, strength, diet plans; tap → detail panel.
7. First visit `#first-visit` — 3 beginner steps.
8. Coaches `#coaches` — 4 expertise cards (no names), neck-down images; tap → detail panel.
9. Transformations `#results` — "REAL PEOPLE. REAL RESULTS." + 3 Instagram reel cards (featured + 2), see §14.
10. Life at BODYFID `#life` — reel strip + "Follow us on Instagram".
11. Membership teaser `#membership` — the yearly price block (§24) + "Call for discounts".
12. Testimonials `#testimonials` — "4.7 ON GOOGLE": 3 real Google review cards, highlight quotes, link to all reviews (§21).
13. Big CTA `#cta` — "FIND YOUR PLAN".
14. Footer — "Emblem badge" on every screen size: rotating ring text around the emblem, links, hours + address + directions, socials, © row; centred, fixed px (§23). Phones get the same parts stacked (§23, final round).

Other pages: programs, trainers, membership, about, join (guided form in Phase 3).

## 10. Phase 2 effects map (BUILT in Phase 2 — `js/animations.js`)

Recreate in vanilla JS + GSAP. The React libraries are visual reference only.

**Implementation rules (Phase 2):**
- One `init*()` function per effect in `js/animations.js`, registered through
  `gsap.matchMedia()`: group `(prefers-reduced-motion: no-preference)` for everything,
  plus `… and (hover: hover) and (pointer: fine)` for tilt + magnet. Reduced motion = none run.
- Effect CSS lives at the end of `css/components.css` ("PHASE 2 — EFFECT STYLES"); every
  rule is scoped to a class JS adds (`.is-gallery`, `.is-looping`, `.is-glow`, `.is-js`, …).
- Only exception to "nothing hidden before JS": the inline `fx-pending` guard in each
  `<head>` hides the split-text headline + `[data-fx-enter]` for at most 3 s.
- `main.js` ↔ `animations.js` contract: `bf:menu` event (menu open/close), `BF.morph`
  {open, close, reset} (panel), `BF.refreshVideos()` (reel clones), `BF.fx.progress`.

| Effect | Reference | Hook in markup | Notes |
|---|---|---|---|
| Hero headline letters slam in | React Bits "Split Text" | `[data-fx="split-text"]` on `.hero__title` (words already wrapped in `.word`) | Split into chars in JS; keep `aria-label` on the h1 |
| Marquee speeds up with scroll velocity | React Bits "Scroll Velocity" | `[data-fx="scroll-velocity"]` on `.marquee`, track `.marquee__track` | Replace CSS loop with GSAP ticker |
| Stats count / slide up | React Bits "Count Up", Motion Primitives "Sliding Number" | `[data-fx="count-up"]` + `data-count-to="2019"` (decimals like "4.7" allowed) on `.stat-num` | Placeholder numbers have empty `data-count-to` → skip |
| Facilities glow follows cursor/finger | React Bits "Magic Bento" | `[data-fx="magic-bento"]` on `.bento--facilities`, tiles `.bento__tile` | Use CSS vars `--glow-x/--glow-y` |
| Program arc (replaced the circular gallery in feedback round 1) | — | `[data-fx="program-arc"]` on `.programs__list` | ≥1024: static CSS arc, settles in on scroll. <1024: scroll-snap row. See §14 |
| Card expands into detail panel | Motion Primitives "Morphing Dialog" | `[data-fx="morph-dialog"]` on cards + `[data-panel-target]`; dialog `#detail-panel` | Use GSAP Flip-style FLIP from card rect to panel rect |
| Coach cards 3D tilt (desktop only) | React Bits "Tilted Card" | `[data-fx="tilt"]` on `.coach-card` | Only `(hover:hover) and (pointer:fine)` |
| Section headings word-by-word reveal | React Bits "Scroll Reveal" | `[data-fx="scroll-reveal"]` on `.h-section` | Words from 30% to 100% opacity |
| Reel strip infinite slider + blur edges | Motion Primitives "Infinite Slider" + "Progressive Blur" | `[data-fx="infinite-slider"]` on `.reel__track`; edges `.reel__edge` | Pause on hover/touch |
| Magnetic buttons (desktop only) | React Bits "Magnet" | `[data-fx="magnet"]` on key `.btn`s | Pointer-fine only |
| Mobile menu links stagger in | React Bits "Staggered Menu" | `[data-fx="stagger-menu"]` on `.mobile-menu__list` | 60ms step, ≤400ms total |
| Scroll progress bar | Motion Primitives "Scroll Progress" | `[data-fx="scroll-progress"]` on `.progress-bar` | Phase 1 has a basic rAF version; swap to ScrollTrigger |
| Guided form (Phase 3) | React Bits "Stepper", Origin UI inputs | `[data-stepper]` on `join.html` | Radio cards, segmented control, progress bar; sends to WhatsApp |

## 11. Copy rules

- Headlines: Anton, uppercase, 2–5 words. Under each: one plain, warm sentence.
- Talk to the reader ("you"). Reassure beginners. No shaming, no "no pain no gain".
- No invented facts. Unknown numbers, prices, names, reviews and the address use visible
  placeholders (`[X]`, `Rs ____`, "Add a member review") styled `.is-placeholder`.
- Buttons: verb + object ("Find your plan", "Book a free demo", "Call for discounts").

## 12. Accessibility checklist

Skip link first in tab order · visible `:focus-visible` ring (2px `--red-light`, 3px offset) ·
every icon button has an `aria-label` · placeholder media use `role="img"` + `aria-label` ·
menu button reflects `aria-expanded` · dialogs trap focus natively · body text contrast ≥ 4.5:1 ·
tap targets ≥ 44px · reduced motion respected · `lang="en"` · one `h1` per page.

## 13. Phase 3 additions (brand, config, inner pages, form, popup)

**Site config — `js/config.js` (`window.BF_CONFIG`).** The only place for WhatsApp,
phone, Instagram, address, map embed and hours. Markup hooks, filled by
`main.js → initConfigLinks()`:
- `<a data-link="whatsapp|phone|instagram" [data-wa-text="…"]>`. If the value is empty, the link
  gets no `href`, `.is-pending` (55% opacity) and a "soon" tag. Never write `href="#"`.
- `data-config="address|map|hours-morning|hours-evening"` replaces the text, or puts the map iframe in
  `.footer-map` / `.visit__map`.
- Helpers: `BF.waLink(text)`, `BF.telLink()`, `BF.waNumber()`. A 10-digit number gets 91 added.

**Brand assets — `assets/img/brand/`:**
- Header: `logo-wordmark.png`, 32px tall (40px on desktop). The alt text is "BODYFID Fitness Center".
- Footer: the same logo (40px), plus `emblem-192.png` as a seal overlapping the giant wordmark.
- Mobile menu: a 40px emblem beside the hours.
- Instagram button: a 48px emblem avatar.
- The emblem file is a JPEG with dark corners, so `.emblem` is always clipped to a circle.
- Favicons: `favicon-32.png`, `icon-512.png`, `apple-touch-icon.png`.

**Image slots.** `<div class="media-ph" data-img="assets/img/x.jpg" role="img" aria-label="Photo coming soon: …">`.
`initImageSlots()` adds an `<img>` that fades in only after it loads, so a missing file keeps
the placeholder.

**Inner pages:**
- They share the page hero (split text + `data-fx-enter`), `.section-head` with scroll-reveal h2,
  `.detail-label`, `.checklist`, `.mini-steps`, and the `.faq` (native `<details>`).
- They are generated from index.html's shared head, header and footer (Phase 3 generator).
- Trainer profiles exist as a `hidden` section in trainers.html. Unhide it only with real names.

**Guided form — `join.html`, `js/form.js`:**
- The HTML holds all 6 steps visible. JS adds `.is-stepper` and shows one step at a time.
- Choices use radio cards (`.choice`, white 2px ring when checked) and a segmented control
  for time.
- Progress: numbered dots plus a 3px red bar (`scaleX`).
- Errors use `.field-error` (red-light on graphite only).
- Next uses `.is-incomplete`: it looks dimmed but stays clickable.
- Step change: out 0.18s / in 0.42s expo.out, ±24px x. Reduced motion swaps instantly.

**Free demo popup — `main.js → initDemoPopup()`:**
- Centred native `<dialog class="demo-pop">` (feedback round 1, see §14).
- Opens at 50% scroll or after 25 s. It never opens before 2 s, waits while the menu or a panel is open,
  and shows once per session (`sessionStorage` key `bf-demo-popup-seen`). It never runs on join.html.
- Graphite 60% dim + 4px blur. Focus moves in and returns after. Esc, ✕ or a click on the dim closes it.
- Motion: scale 0.96 → 1 + fade (300ms in, 200ms out); reduced motion = fade.

**Copy:** always "free demo", never "free trial", and never a number of days.

## 14. Feedback round 1

**Z-index scale (tokens.css).** Never use raw numbers; use these tokens:
- `--z-content` 0: `<main>`, which is `isolation: isolate`
- `--z-raised` 10: sticky bits inside main
- `--z-footer` 1
- `--z-header` 100
- `--z-progress` 110
- `--z-bottom-bar` 120
- `--z-menu` 200
- `--z-skip` 1000

`<main>` is its own stacking context, so a transformed or tilted card in the page can never cover the
header, menu, bar or popup. The dialogs (panel, popup) use the browser top layer.

**Header.** It slides up (`translateY(-100%)`, 300ms, `--ease-out`) while scrolling down and comes back on scroll up,
with a 6px dead zone. It is always shown:
- near the top
- while the menu is open
- while the footer is in view
- when focus is inside it

`html.is-header-hidden` also lifts the programs chip row. Reduced motion makes the slide instant.

**Hero lockup.** `logo-wordmark.png` sits above the h1 (220px on phones, 360px on desktop; it is not the h1). It rises in (0.7s) and the split
text overlaps its last 0.45s. The `[data-fx-logo]` element is covered by the head guard.

**Programs:**
- ≥1024: no carousel. A fixed CSS arc on the `li`s: `--arc-y` 40/6/6/40px, `--arc-r` −4/−1.6/1.6/4°, pivoting on the bottom centre.
- `initProgramArc` settles the cards from flat into the arc (ScrollTrigger once, stagger from the centre).
- Hover/focus lifts the card 14px and cancels 70% of its lean. A click opens the morph panel.
- <1024: the `.rail` scroll-snap row with a peek of the next card, no arrows and no 3D.

**Instagram reels (`js/reels.js`, `BF_CONFIG.REELS.life / .results`):**
- Card: `<a class="reel-card">` to the reel on instagram.com (the no-JS fallback), on --surface, 9:16, with the emblem at the top-left,
  a red play disc (the only red), and an Anton label + a gray "Instagram reel" line.
- Hover lifts it 4px (fine pointer only); `:active` scales it to 0.98.
- Tap: the morph panel. Its `<template>` creates `iframe …/reel/ID/embed` (lazy, titled, fullscreen) plus a
  "Watch on Instagram" link. Closing empties the panel, so the video stops.
- No Instagram script is ever loaded.
- The slider ignores taps that were drags, and its cloned cards have `tabindex=-1`.

**Footer.**
- The emblem seal sits centred at the top.
- The giant BODYFID (#37393D) is a background layer (`z-index:-1` inside the
  footer) behind the columns. **Replaced in Phase 5 (§16): the word is now sized to fit and never clipped.**
- The copyright row stays last.

**Lists.** `:where(ul,ol)[role=list]` reset (zero specificity) so component padding, such as the rail gutters, applies.

**Address.** `[square brackets]` in `BF_CONFIG.ADDRESS` render as a visible `.is-placeholder`.

## 15. Phase 4 (design fixes + final polish)

**Plan cards (membership.html).** `ul.plans[data-fx="rise-in"] > li.plan > article.plan__card`.
- Order inside each card, on one grid (equal heights, the line row absorbs extra height):
  1. term label (Inter xs caps, gray)
  2. name (Anton, uppercase)
  3. one line
  4. hairline (`--line-strong`)
  5. "Call for price" price line (Anton, white)
  6. primary Call button + "Ask on WhatsApp" text link
  7. "Number coming soon" note
- Padding 24px (phone) / 32px (≥1024). Layout: 1 column with Yearly first (CSS `order`) → 2×2 from 640px → 4 in a row from 1280px.
- Yearly: 2px inset red top line + `--line-strong` outline, tag "Our starting plan" (white text on graphite, never red text on surface), raised 12px at ≥1280. Never "most popular" or "best value".
- Pending numbers: the "soon" pills are hidden inside plans; the button turns quiet (surface-hover, gray text) and one muted note explains it (`.plan:has(.is-pending) .plan__soon`).
- Hover (fine pointer): lift 4px, outline brightens to 40% white. Scroll-in: `initRiseIn` (y 32 → 0, stagger 0.07, once). Reduced motion: neither.
- "Every plan includes" is one shared row under the cards (6 items with 40px icon discs), never repeated in cards.

**FAQ as a chat** (`[data-chat]`, membership + programs). Heading "Got questions?" + a warm one-line intro.
- Question = `<button class="chat__q" aria-expanded aria-controls>` on the right, `--surface`, corner 20/20/6/20.
- Answer = `.chat__a` on the left: emblem-192 avatar (32px) + bubble on `--surface-hover`, max 60ch, corner 20/20/20/6.
- In the HTML every answer is open (no-JS safe). `initFaqChat` collapses them; a tap shows 3 dots for 600ms, then the bubble (260ms fade/rise). Tap again collapses; several can be open; the timer is cancelled on collapse. Reduced motion: no dots, no fade.
- Ends with a "Still have a question?" bubble + "Ask on WhatsApp" (config link).
- Shared answers live in the generator `FAQ` object. Unknown opening days show `[days to be confirmed]`.

**Tokens.** `--space-5: 20px` added (it was referenced but missing).

**Images.** Every photo has `-640/-1024/-1600` `.webp` + `.jpg` copies next to it (ffmpeg, WebP q78, JPG q4).
`initImageSlots` builds `<picture>` (WebP source + JPG `srcset`, `sizes` from `data-sizes`, default `(min-width:1024px) 40vw, 92vw`), lazy unless the slot has `data-eager` (then `fetchpriority="high"`). Slots keep their aspect-ratio box, so no layout shift. Re-run the ffmpeg loop (PROGRESS.md) after replacing a photo.

**Videos.** `preload="metadata"` always. Hero slots load only when `BF_CONFIG.HERO_VIDEOS` is true (it stays false until the files exist, so no 404s); phones still inject only `hero-mobile`.

**SEO.** Unique title + description per page (local terms: gym / fitness center / personal trainer / weight loss + Raipur), canonical, OG + Twitter on every page, `assets/img/share-building.jpg` (1200×630, the lit building; final round, §24). The old `share.jpg` is kept but unused. HealthClub JSON-LD on index only (the generator strips it from inner pages). `sitemap.xml` and `robots.txt` live in the root. Every `DOMAIN.example` must be replaced at launch. Anton latin woff2 is preloaded.

## 16. Phase 5 (corrections round)

**Footer word (never clipped).** Markup: `footer > .site-footer__stage > (.site-footer__seal, .site-footer__bg > p.site-footer__wordmark, .site-footer__grid)`, then `.site-footer__bottom`.
- The stage is a 2-row grid. Row 1 holds the seal. In row 2 the word and the columns share one cell, so the row grows to the taller of the two and the footer always contains the whole word.
- Size: Anton "BODYFID" is **3.023em** wide, so `font-size: calc(100cqi / 3.03)` (container query on `.site-footer__bg`, max 1600px, gutter padding; `vw` fallback) fits the width.
- Box: in a `line-height: 1` box the letters run **0.0485em → 0.939em**, so `margin: -0.0485em 0 -0.061em` trims the box to the letters. There is no `overflow: hidden` on the word. The measurements come from canvas `measureText`. Re-measure if the font changes.
- Seal: `--seal` clamp(72px, 10vw, 128px). It dips 22% (`--seal-overlap`) over the top edge of the letters, centred.
- At ≥1024 the word and the columns are centred together; at 1440 the word is 449px and the columns 344px, all inside it.
- <1024 the word sits at the top of row 2. On phones (<768) the columns start under the letters (padding = overlap + 0.89 × font size + 32px), so text never sits on the word.
- Inner pages carry the same footer markup. It was copied from index.html, so edit index first and copy.

**Stats row (`#stats`).** No boxes.
- `ul.stat-row` is 4 columns from 768px with 1px `--line` dividers, and 2×2 on phones (a hairline cross).
- Each `li.stat` spans 2 rows with `grid-template-rows: subgrid`: the numbers share one row (bottom-aligned) and the labels the next, 8px under the number, so they line up even beside a small placeholder.
- Label: Inter 400 gray, 14 → 16px, max 22ch.
- The one red accent is a 48×3px `--red` line above the row. The "+" stays white.
- Placeholders inside `.stat-num` are 0.55em, gray, with a 1px dashed underline.
- "10 HRS": `<span data-fx="count-up" data-count-to="10">` + `.stat__unit` (0.5em). The odometer runs on the inner span only.
- Headline "RAIPUR TRAINS HERE"; an HTML comment says to switch back to "[X]+ MEMBERS STRONG" once the member count is known.

**Reel posters.** `BF_CONFIG.REELS[].poster` (540×960, `assets/img/posters/reels/reel-<ID>.jpg`).
- reels.js adds `.has-poster` and an `<img class="reel-card__poster">` (lazy, object-fit cover). The path must be local (letters, digits, `/ . _ -`, no `..`).
- `::after` gradient: graphite 0.94 at the bottom → 0.08 at 70% → 0.3 at the top, plus the hairline. Emblem, play disc and label sit above it (z 1).
- If the poster fails (original or slider clone), the img and class are removed: the plain card shows.

**Hero videos live.** `HERO_VIDEOS: true`. The files are pre-graded; never re-encode them. The overlay is darker for the "BODY FID" watermark in the centre of the clips: graphite 0.96 / 0.86 (35%) / 0.72 (60%) / 0.5 (85%) / 0.45 at the top.

**320px.** The bottom-bar columns are `minmax(0,1fr)` and `.ig-row` wraps (both were 10px too wide).

## 17. Final round (fixing round, 2026-12-05)

### Brush system (`js/brush.js`, colour `--brush: #5C1F24`) — superseded by §18 (texture brush)
- **Home snake** (`<body data-brush-snake>`):
  - One continuous dry-brush stroke (9 bristle paths on desktop, 5 on phones). It starts under the marquee and ends as an underline under "FIND YOUR PLAN".
  - It is an SVG inside `<main>` at z-index -1: above the page background, below every card, photo and text.
  - Routing:
    - Every text line in `<main>` is measured. Text sitting on an opaque card or photo is ignored, because the stroke passes behind it anyway.
    - An A* search runs on a grid and keeps away from text. Waypoints switch sides at each section gap.
    - Corners are rounded and shrink when they would touch text. `BF.brushSnake.check` must be 0, meaning no sample of the line touches text.
  - Tiers:

    | Tier | Width | Stroke | Grid cell | Notes |
    |---|---|---|---|---|
    | Phone | < 768 | 9px | 4px | every other section; the centre line may ride the screen edge |
    | Tablet | 768–1023 | 16px | 6px | — |
    | Desktop | ≥ 1024 | 30px | 10px | — |

  - The build runs in ~12ms slices (a generator), so it never causes a long task. It rebuilds on resize, on a `<main>` size change and when fonts load.
  - Draw: `stroke-dashoffset` follows the scroll, with the head 75% down the screen (gsap.quickTo, 0.45s). It un-draws when scrolling back up.
  - Reduced motion: the stroke is shown fully drawn.
- **Inner pages**: a short swipe behind the last line of the h1 draws once on load (750ms). There is no snake on inner pages.
- 10% red rule: the brush is a dark maroon, not the brand red, and sits behind the content. It counts as texture, not accent.

### Page transitions
- **Replaced in the polish round (§18):** the full-screen brush wipe is gone. Pages cross-fade with the View Transitions API.

### Motion extras (`js/animations.js`)
- **Photo reveal**: facility, program, trainer and gallery photos below the fold wipe open (clip-path from the bottom up) and settle from scale 1.08 to 1. They play once. The start state is set in JS, so photos are visible without JS.
- **Hero exit**: scrolling out of the hero scales the video layer to 0.92 and darkens it to 0.75 graphite. None with reduced motion.

### Floating WhatsApp button (`.wa-float`)
- Shown at ≥ 768px only:
  - 56px graphite circle with a thin border
  - a "Chat with us" label slides out on hover or focus
  - one pulse at 6s
- Hidden when the menu or any dialog (panel, popup) is open. Removed on join.html.
- `WHATSAPP_NUMBER` empty → links to join.html.
- z-index: `--z-float` (115).

### Preview strip
- A 36px strip on top: "Preview: final details coming from BODYFID". It sits in the normal flow (no layout jump), and the fixed header follows it.
- The close button hides it for the session.
- `PREVIEW_MODE: false` in config.js removes it.

### Placeholders
- Missing facts show as small surface chips with a dot ("Coming soon", "price coming soon", "area coming soon"). Missing paragraphs show as dashed soft panels.
- Pending WhatsApp and call links still work: they open join.html, with a small "soon" tag.

### Wording
- "Trainers" everywhere as the noun (nav, titles, the stats label "Expert trainers", headings). "Coaching" is used only as an activity. "Free demo" is unchanged.

### Hosting, iOS, speed
- Every path is relative. `.nojekyll` is in the root. `404.html` adds a `<base>` for nested missing paths.
- Canonical, og:url, og:image and twitter:image point at the GitHub Pages URL. The `DOMAIN.example` swap is kept as a comment.
- `share.jpg` (1200×630, 52KB): the floor photo darkened, the wordmark centred over a maroon brush sweep, and "GYM IN RAIPUR · SINCE 2019" (line rebuilt in the feedback round, §21), all inside the centre square.
- iOS:
  - hero videos have both the `muted` and `autoplay` attributes, `playsinline`, no controls, and a `play()` nudge on canplay
  - every `backdrop-filter` has a `-webkit-` twin, plus an opaque fallback
  - 100vh fallbacks are placed before svh/dvh
  - the popup uses dvh and the safe-area inset
- Fonts: Anton and Inter (latin woff2) are self-hosted in `assets/fonts` and preloaded. There is no Google Fonts request; lenis.css is inlined into base.css.
- Images:
  - logo as 400/800 WebP with srcset; emblem as 96/192 WebP
  - hero posters as WebP, painted as slot backgrounds and preloaded by media query
  - an 800w size step for photos, with per-slot `data-sizes`
  - the first photo on Programs and Trainers is eager and preloaded
- `#life { contain: layout paint }`: stops Chrome reporting the reel track as a layout shift during ScrollTrigger's load refresh.

## 18. Polish round (2026-12-06)

### Nav: liquid-glass capsule (tablet + desktop, ≥ 768px)
- The header has **no bar** at ≥ 768 (transparent, scrolled or not). The logo (left) and "Book a free demo" (right) float free.
- Only the centre links sit in the capsule (`.site-nav`): radius 999px, padding 6px, `rgba(24,25,27,.55)`, `blur(18px) saturate(150%)` (+ `-webkit-`), 1px border white 14%, inset top highlight white 16%, shadow `0 12px 32px rgba(0,0,0,.38)`, and a `::before` sheen (white 9% → 0%). Without backdrop-filter support: solid `rgba(24,25,27,.9)`.
- Links: Inter 500, 15px, `--white`, padding 9px 16px (12px on 768–1023), 40px tall. Current page: a 5px `--red` dot under the label. The old underline is gone.
- **Liquid cursor** (`.site-nav__blob`, js/main.js `initNavBlob`): one SVG pill (white 13% fill with a brighter top edge, white 14% border) behind the links. On hover or keyboard focus it moves to that link: the leading edge runs ahead (240ms, power3.out) and the trailing edge follows with `elastic.out(1, .75)` (420ms), so it stretches in the direction of travel and settles. Leaving the capsule sends it back to the current page's link; on Home it fades out. Reduced motion: it jumps. Only the SVG rect's x and width change (no layout).
- Tablet sizes: logo 28px tall, CTA padding 16px. At 768 the three items fit with about 13px between them.
- Phones (< 768) are unchanged: logo + menu button, solid bar once scrolled. Hide on scroll down / show on scroll up, at the top, at the footer and with the menu open all still apply.

### Brush: the real dry-brush texture
- Texture file: `assets/img/brand/brush-stroke-maroon.png` (2396×336, #5C1F24). The stroke body is rows ≈110–330; above it is only the tail flick. The SVG bristle generator is gone.
- **Home snake**: removed in the signature strokes round. Home now has three separate strokes (§19).
- **Inner page h1 swipe** (`.brush-swipe`): the PNG behind the lower half of the h1's last line. Width = the larger of 90% of that line and 76% of the widest line. Rotated −1.5° from its left end and wiped open with `clip-path` (750ms) on load.
  - Its bottom is clamped 6px above the paragraph's line box, measured in the final pose. The programs.html bug came from measuring while the paragraph was still mid-entrance.
  - Checked on all 6 inner pages at 320, 390, 768 and 1440: 6–21px clear.
- **share.jpg**: the texture behind the wordmark (1200×630, 52KB).
- 10% rule: unchanged. The brush is maroon texture, not accent.

### Page transitions
- The red brush wipe is deleted (JS, CSS, head script, `--z-wipe`).
- `@view-transition { navigation: auto; }`: the old page fades out and the new one fades in, 220ms, `--ease-out`, no blur or colour. The header has `view-transition-name: site-header` with a 0s group, so it does not flicker. Unsupported browsers load normally. Reduced motion: `navigation: none`.

## 19. Signature strokes round (2026-12-06) — Home brush

> **Superseded by §20 (combined round):** the three strokes are removed; Home has one continuous stroke again.

Target: `docs/mockups/three-signature-strokes.jpg` (approved by the client). The continuous Home snake (its canvas tiles, routing and CSS) has been removed, along with the snake-route mockups' rules. The inner-page h1 swipes are unchanged.

### The three strokes
Each stroke is its own `<canvas>`, in `.brush-strokes`, a layer at z −1 inside `<main>` (an isolated stacking context). Every card, photo, button and line of text paints above it, and the layer clips at the page width. Between the strokes the page stays clean black.

| # | Anchor (y = 0) | Path | Thickness (desktop / tablet / phone) | Taper in / out |
|---|---|---|---|---|
| 1 | `#stats-title` "RAIPUR TRAINS HERE" | enters from the left above the heading, arcs over to the right, curls down right of the paragraph, runs down the divider between the 3rd and 4th stat and fades out below the row | 44 / 37 / 28 | 15% / 22% (phone 30% out) |
| 2 | `#results-title` "REAL PEOPLE. REAL RESULTS." | starts behind the 4th trainer card ("Diet and nutrition"), comes out from under it and sweeps down-left through the gap, leaving past the left edge ~70px above the heading | 44 / 37 / 28 | none / 25% (phone 20% in) |
| 3 | `#cta-title` "FIND YOUR PLAN" | behind the lower half of the letters, rising to the right, ending in the texture's upward flick | 80 / 68 / 48 | 10% / none |

- **Coordinates** (`STROKES` in js/brush.js): x is a share of the anchor's content width (it may run below 0 or above 1 to enter or leave off screen); y is px from the anchor's top at 1024px wide. Stroke 3 uses shares of the h2 box for both x and y.
- **Layout landmarks**: y is mapped piecewise through landmarks measured at 1024, so every point keeps its place at any width. Stroke 1 uses the h2 bottom (56), paragraph bottom (134), stat row top (198) and stat row bottom (388). Stroke 2 uses the trainer list top (−704) and bottom (−256).
- **Tablet (768–1023)**: same anchors, thickness ×0.85. Stroke 1 has its own x values on the right, because the columns are narrower: the curl stays past the paragraph, rejoins the real 3|4 divider (75%) above the stat row, and runs between the "Coming soon" chip and "10".
- **Phones (< 768)**: own point sets, no landmarks.
  - Stroke 1: a short arc over the heading, then down the free strip right of the paragraph, fading out before the stat grid. It clears the heading by 7px and the paragraph by 19px.
  - Stroke 2: one short diagonal in the gap between the trainer rail and the results heading.
  - Stroke 3: same idea as desktop.
- **Smoothing**: centripetal Catmull-Rom through the points.

### Paint
- Every 0.75px, one thin vertical slice of the PNG is drawn, rotated to the path tangent.
- u = distance along the path / path length × texture width, as the brief asks: the texture stretches once along each stroke, so its ragged start and its flicking tail land at the two ends.
- Taper: each slice's height is scaled 35% → 100% (smoothstep) over the taper-in share, and back to 35% over the taper-out share, on top of the texture's own feathered tail.
- The texture is pre-scaled once per stroke. devicePixelRatio ≤ 2.

### Motion
- One ScrollTrigger per stroke, scrubbing from the first point at 80% of the viewport height to the last point at 40%, with at least a quarter screen between start and end.
- Progress goes through power1.out, so the brush runs slightly ahead of the scroll (≈75% painted halfway), then through gsap.quickTo (0.35s, power2.out) for a brush-like lag.
- Scrolling down paints only the new slices; scrolling back up clears and repaints up to the new head, so the stroke un-paints.
- Debounced rebuild (250ms) on resize and on a `<main>` size change.
- Reduced motion, or no GSAP: all three strokes are shown fully painted.

### Rules
- The strokes never sit in front of anything; they pass behind cards and photos. Stroke 3 sits behind the "FIND YOUR PLAN" letters by design.
- Strokes 1 and 2 keep clear of text, buttons and chips. The one near-touch: on desktop, stroke 1's curl ends about 10px from the "10" glyphs, inside the empty top of that tall line box, as in the mockup.
- Colour: the texture's maroon only. The red 10% rule is unchanged (brush = texture, not accent).

## 20. Combined round (2026-12-07) — mobile header, page artworks, continuous stroke

### A. Mobile header
- Phones behave like desktop: the header slides up (translateY −100%, 300ms `--ease-out`) when scrolling down, and comes back when scrolling up. It is always shown at the top of the page, while the menu is open and while the footer is in view. Reduced motion: instant (base.css kill switch).
- Only **keyboard** focus (`:focus-visible`) inside the header keeps it shown. The old "any focus inside" rule was the phone bug: a tap on the menu button (and closing the menu) left focus on that button, so the header never hid again.
- The bottom bar (Join + WhatsApp) never hides.

### B. Page background artworks (`css/sections.css` §20, `js/page-art.js`)
| Page | Run (wrapped in `.art-run`) | File | Side | Phone focus (`--art-focus`) |
|---|---|---|---|---|
| programs | Personal training → Diet plans (stops before the FAQ chat) | bg-programs | right | 65% 55% (arm + clipboard) |
| trainers | expertise cards → How coaching works | bg-trainers | left | 50% 62% (folded arms) |
| membership | plan cards → Every plan includes | bg-membership | right | 58% 50% (hand on the door) |
| about | Our story (since 2019) → The space gallery | bg-about | left | 45% 55% (the brothers) |
| join | the guided form + aside | bg-join | right | 55% 62% (handshake) |

- Never behind the page hero, FAQ chat, CTA band or footer. Sections inside stay transparent; cards, photos and chips keep their surfaces and paint above it.
- Files: `assets/img/backgrounds/bg-*.webp` (1024×1536), `bg-*-640.webp` / `bg-*-640.jpg` for phones, the original JPG as fallback, in one `<picture>`. `loading="lazy"` (switched to eager when its reveal starts).
- Structure: `.art-run` (relative, isolated) › `.art-run__layer` (absolute, z −1, `overflow: clip`, mask fade in/out over min(26svh, 220px) at the top and bottom of the run) › `.art-run__sticky` (sticky, top 0, 100svh, graphite backdrop) › `.art-run__art` › `img`.
- Tablet + desktop (≥ 768): the box is 100svh tall, 2:3, pushed 25% off its side (`translate: ±25%`), so ~3/4 shows. `mix-blend-mode: lighten` melts the black into the graphite. Opacity .55 (About .40, via `--art-op-d`). A graphite gradient goes from the text side (85%, then 45% at 28%) to clear at 62%. Copy inside a run gets a soft graphite halo (`text-shadow`).
- Phones (< 768): full width × 100svh, `object-fit: cover` on the focal point, opacity .30, 640px file, no parallax.
- **Reveal (once)**: ScrollTrigger `once` at the run's top reaching 78% of the screen. A brush-shaped mask (`assets/img/brand/brush-mask-lead-left.png` / `-right.png`, made from the alpha of brush-stroke-maroon.png: ragged bristle edge feathering into solid) slides from the cropped screen edge inward, 1.2s power2.inOut, while the image settles from scale 1.04 to 1 (1.6s). Phones: 0.9s plus a fade from 0 to .30. The mask is removed when done, and scrolling back up never hides the artwork again.
- **Parallax** (≥ 768): image `yPercent` 2.8 → −2.8 scrubbed over the run (~6%); the img is 106% tall so its edges never show.
- Only mask-position, opacity and transform animate. Reduced motion, or no GSAP: shown statically.
- Contrast (measured behind every text box with the text hidden, brightest 5% of pixels): desktop worst 4.91:1 for 16px text, phones worst 5.11:1. All pass AA.

### C. Home: one continuous stroke (`js/brush.js`) — replaces §19
Target: `docs/mockups/continuous-stroke-route.jpg` (client-approved).
- **Desktop (≥ 1024)**: the client's waypoints (`ROUTE`): x = % of each section's `.container` box (incl. padding), y = px from the section top at 1009px. y is mapped piece by piece through layout landmarks (`REF_LM`): the section top, the heading block, each content block and the section bottom, read off the mockup (×1009/424) and measured live. Plain height scaling put it on text, because the real sections differ from the mockup by up to ±35%.
- **Nudge**: where the live columns sit a little off the mockup's, the nearest waypoint is pushed just clear of the text, button or chip it touches (overlap + 4px, up to 10 passes). Examples: the "10 HRS" stat, the step 03 title.
- **Thickness**: 42px; 34px through the gap between the 2nd and 3rd First Visit steps; swelling smoothly (56 → 76px) for the final segment under FIND YOUR PLAN, which sits behind the lower half of the letters by design. 2% taper-in.
- **Tablet (768–1023) and phones**: these layouts are stacked (e.g. First Visit is one column), so they use a router. A* on a 6px grid around text, buttons and chips (passing behind cards and photos is fine), through targets at alternating ~85% / 15% at each section boundary, with a pull toward that diagonal. It may slip into a 36px corridor just off the screen edge where a full-width text block leaves no gap. The path is pulled tight, then smoothed; any smoothed bit that touches text gets its grid points back. Thickness: phone 26 → 44px, tablet 34 → 60px.
- **Paint**: centripetal Catmull-Rom, a texture slice every 0.75px rotated to the path. u = the ragged start (first 4%), then the body passing back and forth every ~1600px (an odd number of passes, so no seam), then the flicking tail (min(420px, 30% of the width)). DPR ≤ 2.
- **Canvas**: one layer (`.brush-strokes`, z −1 in `<main>`) of 1024px bands, each only as wide as the stroke in it. Only the bands from 0.75 screens above to 1.75 below the view hold pixels; the others are released and repainted on return.
- **Motion (no reverse)**: its own passive scroll listener (no GSAP). The goal is the last sample whose path stays above 62% of the screen height (slightly ahead of the centre); it only grows. The head eases toward it (14% per frame, at least 6 samples). Scrolling up never un-paints. Debounced rebuild (250ms) on resize or when `<main>` changes size, keeping the painted share. Reduced motion: fully painted at once.
- Sections on Home are transparent, so the stroke shows in the gaps.
- Test hooks: `BF.brushStroke.check()` (samples within half the stroke width of text, buttons or chips; text inside clipped boxes counts only where visible), `BF.brushStroke.showAll()` (all bands, for full-page screenshots).

## 21. Client feedback round (2026-12-08)

Plan: `docs/superpowers/plans/2026-12-08-client-feedback-round.md`. Everything is free: plain HTML/CSS/JS and the Google Maps iframe embed (no API key, no widget, no review plugin).

### A. Page artworks: half the screen (≥ 768)
- `.art-run__art` is **66.667% of the screen wide** (was a 2:3 box) and still pushed 25% of its own width off its edge, so the visible part is **exactly 50%** (720px at 1440, measured). Full viewport height, sticky, `object-fit: cover` (top/bottom crop).
- Focal points: `--art-focus-d` per page (programs 50% 55%, trainers 50% 62%, membership 50% 50%, about 50% 55%, join 50% 62%). The phone values (`--art-focus`) are unchanged.
- Text-side gradient, now stronger: graphite .94 → .70 (22%) → .25 (42%) → clear (58%).
- Halos: body copy gets a layered graphite `text-shadow` (2 / 6 / 16px); headings, `.detail-label` and step numerals get one too. The red step numerals (`.step__num`) also get an 8px graphite `-webkit-text-stroke` under the fill (`paint-order: stroke fill`, inside `@supports`), so every glyph edge meets graphite (≈3.8:1).
- Opacity: Trainers now `--art-op-d: .42` (About stays .40, the rest .55). Tablets (768–1023) show every artwork at 80% of that.
- Blend, mask fade, once-only reveal and parallax are unchanged (page-art.js measures the box live). Phones are unchanged.

### B. Since 2019
Every "2021" became 2019: page titles, meta, OG and Twitter text, the About h1 and story placeholder, the Home lede and first stat, footer text, JSON-LD `foundingDate`, PRODUCT.md and share.jpg. share.jpg has no source file. Its text strip (y 352–400) was rebuilt from the floor photo with a per-row linear grade fit to the untouched pixels (mean error 2.4/255, under 2 levels of difference at the seam). The line was redrawn in Inter 500 at 21px with 5.3px tracking, matching the old 425px width.

### C. Stats row: Google trust stats
- Row: **2019** Training Raipur since / **4.7** Google rating + stars + "on Google ↗" / **301** Google reviews + "on Google ↗" / **10 HRS**.
- Stats 2 and 3 are `a.stat__link` (a 2-row subgrid inside the `li`, so the numbers and labels stay on the shared rows) to the Google listing, `target="_blank" rel="noopener"`, with sr-only "(opens in a new tab)". Hover: the name turns white and "on Google" underlines.
- Odometer: `initCountUp` accepts `^\d+(\.\d+)?$`. A "." is a static `.odo__dot`, and the sr-only text keeps "4.7".
- **Stars** (`.stars`, `.stars--sm`): one CSS mask tile per star (a 1em star in a 1.25em tile) over a two-stop gradient: off-white filled, white at 30% unfilled. `--fill = floor(r) × 1.25em + fraction × 1em` (4.7 → 5.7em). No gold, no red. No Google logo image, plain text only.

### D. Real Google reviews (`#testimonials`)
- "4.7 ON GOOGLE" + "301 reviews from people who train here." 3 cards (`.g-review`: surface, 8px radius, 5 stars, "Google review" pill, text, first name + initial, "Local Guide" badge for Parker, no dates). Then "What reviewers mention" with 3 italic highlight quotes on hairlines, then the ghost button "See all 301 reviews on Google ↗".
- Class `.g-review` (not `.review`: that name belongs to the join form's answer summary).
- Data: `BF_CONFIG.GOOGLE { rating, count, url, reviews[], highlights[] }`. **js/google.js** (loaded after config.js, before animations.js) rewrites the stats numbers, stars, heading, sub-line, button, cards and highlights from config. The HTML holds the same content for no-JS visitors.
- Rules: reviews word for word, never edited or invented. **No `aggregateRating` or `Review` JSON-LD** (Google treats them as self-serving). A comment in the JSON-LD block says so.

### E. Contact, WhatsApp, maps
- config.js: `WHATSAPP_NUMBER 917999877069`, `PHONE +917999877069`, `PHONE_DISPLAY "079998 77069"`, the full `ADDRESS`, `MAP_URL`, `MAP_DIRECTIONS`, `MAP_EMBED`.
- Every `data-link="whatsapp|phone"` anchor in the HTML now carries its real `href` (wa.me/917999877069 with the encoded `data-wa-text`, or tel:+917999877069). The `is-pending` classes, the plan "Number coming soon" notes and the join form's "WhatsApp number coming soon" box are removed (form.js null-guards it). The floating button, demo popup and form all use `BF.waLink`.
- New link types: `data-link="map"` (MAP_URL) and `data-link="directions"` (MAP_DIRECTIONS). `data-config="phone-display"` sets the shown number.
- **Map** (`.map-embed`): an iframe written into the HTML (`loading="lazy"`, `referrerpolicy="no-referrer-when-downgrade"`, title "BODYFID Fitness Center on Google Maps", allowfullscreen), radius 16px (8px on About, matching the photo), 1px hairline. Filter `invert(.9) hue-rotate(180deg) grayscale(.3)` gives a dark map with readable labels. A "Get directions" ghost button (pin icon) sits under each map. initConfigLinks keeps the iframe `src` in step with MAP_EMBED.
- Footer Visit column: title, address, phone (tel link), map, directions. About "Visit us": address, "Phone and WhatsApp", map + directions beside the building photo.
- JSON-LD HealthClub: full streetAddress + postalCode 492015, `telephone`, `geo` (21.2099786, 81.6433198), `hasMap`, `foundingDate` 2019.

### F. Footer readability — replaced by §22 (footer round)
- Wordmark `#232427` on #18191B with a mask: transparent at the top, 35% at 30%, solid from 85%. It reads as texture.
- `.site-footer__panel` (inside `.site-footer__grid`, which now only places it): `rgba(24,25,27,.72)` + `blur(10px)` (with `-webkit-`), solid `#1A1B1D` fallback via `@supports`, 1px `rgba(255,255,255,.08)`, radius 20px. Padding 32/24 (phone), 40 (tablet), 48 (desktop). Columns: 1 / 2 / `1.2fr .8fr .8fr 1.4fr`.
- Titles: Inter 600, 13px (14px ≥ 1024), uppercase, .08em, #F6F5F2. Text and links 16px (17px ≥ 1024), line-height 1.6, white; secondary (brand line, hours labels) #B8B8B5; links underline on hover. Bottom row 15px gray.
- Contrast on the panel, worst case over the word (#232427): white 14.3:1, gray 7.8:1, both AA. Inter's font-face now declares `400 600` (the file is variable).

### Cache busting
`node tools/bump-version.js` stamps `?v=YYYYMMDDHHmm` on every local css/js reference in all 7 pages. Run it before each push.

## 22. Footer round (2026-12-08) — "V6" desktop/tablet, 7 Dec footer on phones

**≥ 768 superseded by §23 (Emblem badge).** The V6 CSS and `positionFooterSeal()` were removed. The "< 768" and "Everywhere" parts below still apply.

Target: `docs/mockups/footer-v6-desktop.jpg` (approved). Replaces the §21 glass panel. CSS: `css/sections.css`, block "Footer (footer round)". JS: `js/main.js → positionFooterSeal()`.

### Markup (shared footer in index.html, copied by `node tools/sync-shared.js`)
`.site-footer__stage › .site-footer__seal, .site-footer__bg › p.site-footer__wordmark, .site-footer__grid › .site-footer__panel › (brand, Timings, Explore, Visit)`, then `.site-footer__bottom`. The phone number text is gone everywhere (the call icon in the socials row stays). Visit = heading, address, map iframe, "Get directions".

### ≥ 768: "V6"
- **No panel**: `.site-footer__panel` is transparent, with no border, blur, shadow or padding. The columns sit straight on the word.
- **Full-width scaling (footer fix 2, replaces the 333px / 980px lock)**: previews `docs/mockups/footer-fix-wide.jpg` (1536) and `footer-fix-1024.jpg`. The word is `31.5vw` (≈95vw wide, equal margins), stroke `clamp(3px, .22vw, 4px)`. The grid and the © row are `84vw` wide with no side padding. Columns ≥1024 `1fr .7fr .6fr 1.8fr`, gap `clamp(32px, 3vw, 64px)`; tablets stay 2×2. Text `clamp(17px, 1.3vw, 22px)`, headings `clamp(14px, .95vw, 16px)`, map height `clamp(110px, 13vw, 240px)`. `positionFooterSeal()` also sets the grid's padding-top so the headings start at cap top + `clamp(44px, 4.5vw, 64px)`. The seal bottom sits at cap top + `clamp(24px, 2.5vw, 42px)` (`--seal-room` 144px). The fixed 42px / 56px values below are superseded.
- **V6 scaled with --u (replaces both fixes above)**: ≥768 the footer is the 1024px V6 picture scaled as one: `--u: calc(100vw / 1024)` on `.site-footer`, every size `calc(N * var(--u))` (word 333u, stroke 3u, panel 929u with padding 24u 48u and columns `.9fr .65fr .55fr 1.7fr` / gap 32u, text 17u, headings 14u, map 150u, © row 929u / 15u, seal 156u). `positionFooterSeal()` puts the headings at the D glyph top + 56u and the seal bottom at glyph top + 42u, centred on D/Y. Stage padding-top 116u, address max 310u (3 lines). Tablets get the same picture smaller (text 12.75px at 768). The 31.5vw / 84vw / clamp values above are superseded.
- **Outlined word**: Anton, `color: transparent`, `-webkit-text-stroke: 3px #8A8C91`, opacity .55, no mask or fade, no scaleY. `font-size: min(32.5vw, (100cqi − 24px) / 3.03)` (the cap keeps the whole 3.023em-wide word plus its outline inside the footer: 13–14px clear at each edge at 1440/1024/820/768), `line-height: .86`, nowrap, centred. `margin-top: .0215em` puts the letters at the top of the shared grid cell. `.site-footer__stage { overflow-x: clip }`.
- **Same cell**: the word (`.site-footer__bg`, full width, no max-width/padding) and the columns (`.site-footer__grid`, padding-top 62px) share grid row 1, top-aligned. The columns start **56px below the cap top** (measured 56–60px at every width).
- **Seal**: 156px disc, `#18191B`, 10px padding, emblem inside, z 2. Absolutely positioned in the stage. It must have `grid-row/column: auto`: a placed grid item is positioned in its grid area, which starts below the stage's 128px `--seal-room` padding. `positionFooterSeal()`: a Range on the word's text node (chars 2–3 = "D") gives the D's right edge (= the D/Y boundary) and the font's ascent line; `measureText("D")` gives ascent − cap height. So `left` = the D's right edge (translate −50%) and `top` = cap top + 42 − 156. It runs on init, on load, on `document.fonts.ready` and on resize (120ms debounce). Below 768 it clears its inline styles. CSS fallback: left 45%.
  - The seal's bottom sits 42px below the cap top and the headings start 56px below it, so the seal can never cover TIMINGS / EXPLORE / VISIT (checked on all 7 pages at 1440/1024/820).
- **Text**: all #F6F5F2 with `text-shadow: 0 0 2px #18191B, 0 0 6px #18191B, 0 0 14px #18191B` (the outline never shows through), including the © row. Morning/Evening #CFCFCB. Headings #E06A71, Inter 600, 14px, uppercase, .14em. Links, address and time values weight 500. Brand line 17px. Body 16px (17px ≥ 1024).
- **Columns**: ≥ 1024 `.9fr .65fr .55fr 1.7fr`, column-gap 32px. 768–1023: 2 × 2 (brand + timings / explore + visit), still over the word.
- **Map**: full column width, 150px tall, radius 12px. It may run past the bottom of the letters. "Get directions" is hidden at ≥ 768.
- © row: margin-top 40px (was 64).

### < 768: exactly the 7 Dec footer (commit 751c2ef)
- None of the ≥768 rules apply. The §14 / Phase 5 rules give the solid `#37393D` word at 100cqi/3.03 with the seal dipping into it, stacked columns under the letters, gray Inter 500 titles, 16px text.
- Computed styles of every footer element at 390 are identical to 751c2ef. The only differences are heights from the new content.
- New on phones: "since 2019", the map right under the address (full width, 16:9, radius 12px) and a full-width "Get directions" (`MAP_DIRECTIONS`, new tab). The bottom bar is unchanged.

### Everywhere
Time values never wrap: `.hours dd`, `[data-config^="hours-"]` and the `.nowrap` spans in Home's "10 HRS" stat label and First Visit line get `white-space: nowrap`.

## 23. Desktop footer = "Emblem badge" (idea 5, 2026-12-08)

**Final round (2026-12-09): the badge is the footer on every screen size.** The phone section at the end of §23 replaces the §22 "< 768" footer, and that footer's markup and CSS are deleted. Originally this section applied to ≥ 768 only, and phones kept the §22 "< 768" footer unchanged (390px screenshot pixel-identical to the previous commit). CSS: `css/sections.css`, block "≥ 768: Emblem badge footer". No JS: `positionFooterSeal()` is gone.

### Markup (first child of `<footer>`, shared via `node tools/sync-shared.js`)
`.footer-badge › .footer-badge__mark (svg.footer-badge__ring, span.footer-badge__line, img.footer-badge__emblem), nav.footer-badge__nav, p.footer-badge__info (2 × .footer-badge__group › 2 × .footer-badge__item), ul.socials.footer-badge__socials, .footer-badge__bottom`.
- `.footer-badge` is `display: none` by default. At ≥ 768 it shows and `.site-footer__stage` + `.site-footer__bottom` are hidden. Both footers stay in the HTML, so only one is ever in the tab order.
- sync-shared.js adds `aria-current="page"` to the matching `.footer-badge__link` on each page (index has no Home link, so none there).

### Sizes (fixed px, never scaled: the same size on every screen)
- Container: max-width 1100px, centred, padding 110 / 40 / 36, centred text, #18191B. `.site-footer` padding 0 at ≥ 768 (its 1px top border stays).
- Badge 300 × 300. Ring: SVG viewBox 300, a circle path of r 128 starting at the top, `textPath` with `textLength="800"` and `lengthAdjust="spacing"` (circumference 804, no gap). "BODYFID FITNESS CENTER • RAIPUR • SINCE 2019 •", Inter 600 13.5px, .32em, uppercase, #B8B8B5; dots #E06A71. Rotates 360° every 40s, linear; off with reduced motion. `aria-hidden`.
- Inner line: inset 34px, a 1px #2A2B2F circle. Emblem 176px, round, `0 0 0 1px #2C2D31, 0 20px 60px rgba(0,0,0,.45)`, srcset emblem-192.webp / emblem.png (800). Glow: `::before` inset −60px, `radial-gradient(circle, rgba(201,71,79,.10), transparent 62%)`.
- Links row: 64px below. Programs · Trainers · Membership · About · Join, Inter 500 15px, .02em, #F6F5F2, gap 44px. Hover and current page #E06A71 (200ms).
- Info line: 26px below, Inter 14.5px #B8B8B5. Morning **6–11 AM** • Evening **5–10 PM** • short address • Get directions ↗ (`MAP_DIRECTIONS`, new tab, #E06A71 500, 1px underline rgba(224,106,113,.4)). Values #F6F5F2 500, nowrap. Separators: 4px #C9474F dots, 22px each side. The times come from `HOURS` (data-config). The short address is written in the HTML, because data-config would put in the long form.
- Below 1100px the line (999px wide) does not fit. It breaks into two centred lines, times / place, and the dot between the two groups is hidden. It is one line from 1100px.
- Socials: 34px below, 42px circles, 1px #37393D, 17px icons, gap 12. Hover border #E06A71.
- © row: 56px below, 1px #26272B top border, padding-top 24, space-between, Inter 12.5px, .04em. Colour #818388: the spec's #7D7F84 is 4.4:1 on graphite, nudged to 4.6:1 for AA.
- No map in the desktop footer (the full map stays on About).

### Phones (< 768): the badge stacked (final round, 2026-12-09)
Reference: `docs/mockups/footer-mobile-badge.jpg` (approved). CSS: `css/sections.css`, block "< 768: the badge footer stacked for phones". The ≥ 768 badge is unchanged: it is pixel-identical to the previous commit at 768, 820, 1024, 1280, 1440 and 1920.
- Padding 72 / 22 / 28, everything centred. The footer's bottom padding is `--bottom-bar-h` + the safe area. It replaces the body's bottom padding below 768, so the fixed Join/WhatsApp bar never covers the © lines.
- Badge 240 × 240: the same SVG ring, scaled down (viewBox 300, same textPath, 40s spin, no spin with reduced motion). Inner line inset 27. Emblem 140, at 50 / 50. Glow inset −48.
- Links: 40px below, `max-width: 320px`, gap 14 / 28 → Programs · Trainers · Membership / About · Join. Each link has 10px of invisible padding above and below, so every tap target is 44px tall and the layout does not change.
- Info: 28px below, one column, gap 10, no red dots: Morning / Evening / the address on 2 lines.
  - The 2-line address is a second span (`.footer-badge__addr-m`, phones only). Only one of the two spans is ever displayed.
  - The desktop span (`.footer-badge__addr`) is left exactly as it was. Putting any element inside that text run moved the desktop kerning by a sub-pixel.
- "Get directions" is the same link, restyled as a pill:
  - inline-flex, 46px tall, margin-top 12
  - 16px pin icon in #E06A71 (`.footer-badge__pin`, hidden ≥ 768)
  - 1px #E06A71 border, radius 999, padding 13 / 26
  - Inter 500 15px, white
  - links to `MAP_DIRECTIONS` in a new tab
  - the ↗ is hidden on phones
- Socials: 30px below, the same 42px circles.
- © rows: a centred column, gap 8, 40px below.
- No map in the footer. The map stays on About.

## 24. Final round (2026-12-09) — yearly price block, share image, Our Story

### Yearly price block (`.price-block`)
This block replaces the "Plans starting from Rs ____ / year" heading inside the membership band, on Home (`#membership`) and on Membership. The band itself is unchanged.
- **Code**: CSS at the end of `css/sections.css`. JS in `js/main.js → initPrice()`.
- **Data**: `BF_CONFIG.PRICE { regular, offer, period }` in `js/config.js`. Numbers use Indian digit grouping (`toLocaleString("en-IN")`). The HTML holds the same numbers for visitors without JavaScript.

**Layout, top to bottom:**
1. **Label**: `h2.detail-label.price-block__label` "Yearly plan", #E06A71. It keeps the section's `aria-labelledby` id.
2. **Price row**: flex, wraps, baseline-aligned, gap 16 / 24.
   - Old price: `<s class="price-block__old">` with sr-only "Regular price". Inter 400 at `--fs-stat × .5`, soft grey #8A8C91, nowrap. *(Fix round 2026-12-09)*
   - Strike line: an `::after` on the old price: one straight line 2.5px thick, round ends, #C9474F, 4px past the ₹ and the last 9, through the middle of the digits, `rotate(-4deg)` around its own centre. *(Fix round 2026-12-09; was 2px `--red` at −8deg.)*
   - New price: `.price-block__now` holds the Anton number at `--fs-stat` (60 → 96px), white, plus "/ year" in Inter 15px gray. It is nowrap, so "/ year" always stays with the number.
   - ₹ in the big price: U+20B9 is missing from the self-hosted Anton/Inter latin subsets. `.price-block__cur` sets it as a small Inter/system mark (0.4em, weight 500, raised 0.95em) before the Anton digits.
3. **Save pill** (light green since the fix round, 2026-12-09): Inter 600 13px, letter-spacing .04em, radius 999, same box as before (padding 5 / 11 + 1px border).
   - Text #7EE2A8 on `rgba(74,222,128,.12)`, border 1px `rgba(126,226,168,.35)`. Well above AA.
   - This green is used only here: it means "you save", next to the red label and strike.
4. **Note**: "Call or WhatsApp us for current offers.", gray 14px.
   - Call is a `tel:` link and WhatsApp a `wa.me` link, both from config.
   - Links are white with a 1px underline and 12px of invisible tap padding.

The block has 32px below it, before the band's lede.

**Motion:**
- When motion is allowed, JS adds `.is-armed`: the strike line starts fully clipped (`clip-path: inset(0 100% 0 0)`, so the tilt stays centred), and the pill at opacity 0 and scale .92.
- An IntersectionObserver (rootMargin −12% at the bottom, fires once) adds `.is-drawn`.
- The line then wipes in left to right over 500ms (`--ease-out`). After a 500ms delay, the pill fades and scales in over 300ms.
- With reduced motion, no JS or no IntersectionObserver, both show statically.

**Rules:**
- If `offer` ≥ `regular`, the struck price and the pill are removed.
- 10% rule: red only on the label and the strike line.
- The Home stroke (§20 C) routes through this band. The 32px gap under the block keeps the stroke clear of the reviews at 1024. Re-run `BF.brushStroke.check()` at 1024 after changing the block's height.

### Share image
On every page, 404 included:
- `og:image` and `twitter:image` point to `https://workwithpratul-collab.github.io/bodyfid-site/assets/img/share-building.jpg`
- size 1200 × 630
- alt text "BODYFID Fitness Center building in Raipur, lit up at night"
- `twitter:card` is summary_large_image

The JSON-LD `image` on Home points to the same file.

### About: Our story
- The placeholder panels are gone.
- Two real paragraphs: the two brothers, 2019, and the gym as spacious, organised and budget-friendly.
- A closing line in the existing `.lede` style: "Room to train. A system that works. A fee that makes sense."

## 25. Fix round (2026-12-09) — reels, steam crop, open days, image descriptions

### "Life at BODYFID" reel row = infinite loop
- `initInfiniteSlider` (`js/animations.js`) now **always** adds one full copy of the set (before, copies were added only when the set was narrower than the screen, so phones ran the 4 originals alone). More copies are added only if the strip is still too short.
- Copies: `li.is-clone`, `aria-hidden="true"`, every link/button `tabIndex = -1`, no video inside.
- Look, card size (250 / 280), gap and speed (30 / 42 px/s) unchanged. Pause on mouse hover; on touch, holding pauses it and it resumes 1.2s after release. It stops while off screen.
- Reduced motion: no loop, no copies, a normal scrollable row.

### Self-hosted reel card ("Machines tour")
- `BF_CONFIG.REELS.life` entries may have `video: "assets/video/<file>.mp4"` (720×1280). The card is identical to the Instagram cards (poster, play disc, label, "Instagram reel" meta: the clip is one of BODYFID's own Instagram reels), but its link is the mp4.
- Tapping opens the same detail panel; the panel holds `<video muted playsinline autoplay loop controls preload="none">` in the 9:16 `.reel-embed` frame (object-fit cover). The video element is created only when the panel opens, and removed on close, so nothing downloads before a tap.

### Steam bath tile
- Home facilities tile only: `.bento__tile--steam .media-ph__img { object-position: center 20%; }` so the whole STEAM BATH sign and door show. About's gallery copy is unchanged (already shows the full sign).

### Image descriptions
- No slot says "Photo coming soon: …" any more: every `aria-label` (and so the generated `alt`) describes what the photo shows. The visible "Photo: …" placeholder labels are `aria-hidden="true"`.
