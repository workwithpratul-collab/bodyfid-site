# BODYFID — Progress log

## Phase 1 — Foundation + structure (done 2026-12-05)
- DESIGN.md + PRODUCT.md, tokens / base / components / sections CSS.
- Home page (14 sections in brief order), 5 inner pages sharing header/footer.
- Video slots (JS injects `<video>` only for the matching screen size; placeholder stays if the file is missing).
- Mobile menu, sticky bottom bar, detail panels (native `<dialog>`), basic scroll progress.
- Every Phase 2 effect hook (`data-fx="…"`) placed in the markup.
- Plan: `docs/superpowers/plans/2026-12-05-bodyfid-phase1.md`.

## Phase 2 — Effects (done 2026-12-05)
Plan: `docs/superpowers/plans/2026-12-05-bodyfid-phase2.md`.

### Built (all in `js/animations.js`, one function each)
| Effect | Hook / where | Desktop | Phone |
|---|---|---|---|
| Split text | `[data-fx="split-text"]` hero h1 + every inner page h1 | Letters rise out of a word mask one by one on load, then lede + buttons fade up | Same |
| Scroll velocity | `.marquee` | Slow drift; speeds up to 6× with scroll, flips direction when scrolling up; paused off screen | Same (touch scroll velocity) |
| Count up | `.stat-num[data-count-to]` (2021, 2) | Digits roll like an odometer once in view; `[X]` placeholders untouched | Same |
| Magic bento | `.bento--facilities` | Soft light + thin red-light border glow follow the cursor, spill to nearby tiles | Glow appears under the finger on tap/drag, fades 0.7 s after lifting |
| Circular gallery | `.programs__list` | Cards on an arc; drag with momentum, arrow buttons, Tab/arrow keys | Swipe sideways; vertical swipe still scrolls the page |
| Morph dialog | program + coach cards → `#detail-panel` | Panel grows out of the card (clip-path, no stretching) and shrinks back on close/Esc/backdrop | Grows into the bottom sheet |
| Tilt | `.coach-card` | 3D tilt toward the cursor, max 8°, +2% scale | Off (flat) |
| Scroll reveal | `.h-section`, big CTA title | Words brighten 18% → 100% (and un-blur) with scroll, 2° lean settles | Same, without blur |
| Infinite slider | reel strip | Endless drift, pauses on hover, draggable, progressive blur edges | Endless drift, touch pauses + drag, resumes 1.2 s later; gradient edges only |
| Magnet | `[data-fx="magnet"]` buttons | Button leans toward the cursor (max 12px) | Off |
| Stagger menu | mobile menu | — | Panel wipes down, links rise 24px one by one (≤ 0.4 s), buttons last |
| Scroll progress | top red bar | ScrollTrigger scrub 0.3 s | Same |

### Files changed
- `js/animations.js` — rewritten: all effects + matchMedia registration.
- `js/main.js` — hooks: `bf:menu` event, `BF.morph` open/close/reset (incl. Esc via `cancel`), `BF.refreshVideos()`, basic progress bar only when GSAP doesn't own it.
- `css/components.css` — new "PHASE 2 — EFFECT STYLES" block at the end.
- All 6 HTML pages — inline motion guard in `<head>`; `index.html` hero lede/actions got `data-fx-enter`.
- `DESIGN.md` §10 — marked built + implementation rules.

### Decisions
- `gsap.matchMedia()` for reduced motion and mouse-only effects, so toggling the OS setting reverts cleanly.
- Morph uses clip-path + translate instead of scale (text and corners never stretch).
- Magnet uses the CSS `translate` property so the `:active` press scale still works.
- Odometer digits start from 0 (no invented "from" numbers); `data-count-from` is supported if wanted.
- Infinite slider moves each reel separately and wraps it, so phones need no duplicate videos; desktop adds aria-hidden copies only if 4 reels don't fill the screen.
- Progressive blur (backdrop-filter) desktop only; phones get the gradient fade (GPU cost).
- No screenshots / headless runs this round (user request). Only `node --check` syntax checks were run.

### What was next
- Logo, favicon and the guided form: done in Phase 3. Photos and videos are still to come.

## Phase 3 — Inner pages, guided form, demo popup, brand (done 2026-12-05)
Plan: `docs/superpowers/plans/2026-12-05-bodyfid-phase3.md`.

### Built
- **`js/config.js`**: one settings object. Every WhatsApp / call / Instagram link, the address, the map and the hours read from it. If a value is empty, the site shows a dimmed "soon" state with no link.
- **Wording**: "free trial" → "free demo" everywhere, and the number of days is never mentioned.
- **Brand**:
  - favicons (32 / 180 / 512)
  - the header wordmark logo
  - in the footer, the wordmark logo plus the emblem as a seal over the giant BODYFID
  - the emblem in the mobile menu
  - an emblem avatar beside "Follow us on Instagram"
  - the placeholder `logo.svg` and `favicon.svg` were deleted
  - `emblem-192.png` is a small copy for these uses
- **Image slots**: every placeholder knows its photo filename and shows the photo as soon as the file exists, so the placeholder stays when it is missing.
- **programs.html**: hero, sticky chips, one section per program (who it's for / what you get / how it works / photo / "Find your plan" with `?goal=`), and an FAQ.
- **trainers.html**: "Our coaching team" with the approach, 4 expertise cards (tilt + morph panels), "How coaching works", and hidden trainer-profile markup.
- **membership.html**: "Plans starting from Rs ____ / year", "Call for discounts", what's included (6), 4 plan lengths shown as "Call for price", and an FAQ.
- **about.html**: the "Since 2021" story (placeholder text), a 5-photo facilities gallery, timings, the address, a map placeholder, and Instagram.
- **join.html**: the 6-step guided form, a call/WhatsApp fallback card, and timings.
- **Free demo popup**: on all pages except join.html. It opens at 50% scroll or 25 s, once per session, with no overlay.

### Files changed
- New: `js/config.js`, `assets/img/brand/emblem-192.png`, the Phase 3 plan.
- Rewritten: `js/form.js`, programs / trainers / membership / about / join .html.
- Edited:
  - `index.html` (head, header, menu, bottom bar, links, image slots, footer)
  - `js/main.js` (`initConfigLinks`, `initImageSlots`, `initDemoPopup`)
  - `css/base.css` (global `[hidden]` rule)
  - `css/components.css` (logo, Phase 3 block)
  - `css/sections.css` (Phase 3 block)
  - `DESIGN.md` §13 + wording, `PRODUCT.md` wording, `assets/img/README.txt`
- Deleted: `assets/img/logo.svg`, `assets/img/favicon.svg`.

### Decisions
- Pending links have **no href** rather than `#`, so they can't jump or look broken.
- If no WhatsApp number is set, the popup button falls back to `join.html?extra=demo`, which pre-ticks the free demo.
- The form is plain HTML first, so all steps are visible without JS. JS turns it into a stepper.
- Choosing an answer by tap/click on a single-choice step moves on after 0.26 s. Keyboard arrow keys never auto-advance.
- Phone validation accepts 98765 43210 / +91… / 0…; the number must start with 6–9.
- `?goal=diet` pre-ticks the "Diet plan" extra (diet is not a goal option). `?extra=demo` pre-ticks "Free demo session".
- Plan lengths (monthly → yearly) show "Call for price". No prices were invented.
- No screenshots or headless runs (user request). Only `node --check` and grep sweeps were done.

### What's next
- Owner fills `js/config.js`: WHATSAPP_NUMBER, PHONE, ADDRESS, MAP_EMBED.
- Owner content: yearly price, story text, member count, reviews, trainer names (then unhide the profiles).
- Asset round: photos (names in `assets/img/README.txt`), videos, share.jpg, hero logo placement.

## Feedback round 1 (done 2026-12-05)
Plan: `docs/superpowers/plans/2026-12-05-bodyfid-feedback-1.md`.

### Changes
1. **Hero logo**: the wordmark sits above "Train harder. Get stronger." (220px on phones / 360px on desktop). It rises in just before the letters, and the h1 is unchanged.
2. **Header**: it hides on scroll down and returns on scroll up (300ms). It is always shown at the top, while the menu is open, while the footer is in view, and when focus is inside it.
3. **Layering bug**: there is now one z-index scale in `tokens.css`, and `<main>` is isolated, so page cards can never cover the header, menu, bar or popup. The programs section has extra top padding.
4. **Programs**:
   - The circular gallery was removed, along with its arrows and drag.
   - Desktop: a static fanned arc that settles in on scroll. Hover lifts and straightens a card, and a click opens the morph panel.
   - Phone/tablet: a scroll-snap row with a peek of the next card.
5. **Footer**: the giant BODYFID is now a background layer behind the columns, starting at the centre of the emblem seal. The copyright row is last.
6. **Popup**: a centred `<dialog>` with a graphite 60% dim + blur. Focus moves in and returns afterwards. It closes on ✕, Esc or a click on the dim. Scale/fade; reduced motion = fade. The timing rules are unchanged.
7. **Reels**: the 7 video slots became Instagram reel cards (`js/reels.js`, IDs in `js/config.js`). The embed loads only when a card is tapped (morph panel + iframe + "Watch on Instagram"). Life reel 3 was changed to DFXMxf0Nmb6 "Gym tour" at the user's request.
8. **Hero videos**: `assets/video/` holds no hero files yet, so nothing was compressed and the placeholders stay.
9. **Content**:
   - ADDRESS is "Anurag Tower, [area], Raipur, Chhattisgarh", and the [area] part is shown as a placeholder.
   - The About visit block now shows the building photo (facility-parking.jpg) beside the map.
10. **Found while checking**: the list reset was overriding the rail padding (the phone rows touched the screen edge). It is now zero-specificity.

### Checks
- `node --check` passes for all JS files.
- Playwright (the only browser run), programs + header at 1440 and 390:
  - The arc renders and settles.
  - The header stays on top of the cards (hit-test).
  - The header hides on scroll down and comes back on scroll up.
  - The phone row snaps and the next card peeks.
  - No sideways overflow.
- Nothing else was rendered (user request).

### Waiting on
- Hero videos (hero-1/2/3.mp4, hero-mobile.mp4) → compress + posters when they arrive.
- [area] in the address, plus WHATSAPP_NUMBER, PHONE and MAP_EMBED in `js/config.js`.

## Phase 4: design fixes + final polish (done 2026-12-05)
Plan: `docs/superpowers/plans/2026-12-05-bodyfid-phase4.md`. Details: DESIGN.md §15.

### Changes
- **A. Plan cards** (membership.html):
  - 4 premium cards with term label, Anton name, one line, hairline, "Call for price", a Call button + "Ask on WhatsApp" link, and a calm "Number coming soon" note.
  - Yearly is featured: red top line, "Our starting plan" tag, raised. It comes first on phones.
  - Layout: 4 / 2×2 / stack. Cards lift on hover and rise in on scroll.
  - One shared "Every plan includes" icon row replaces the old "What's included" grid.
  - The Home membership band has no plan cards, so it is unchanged.
- **B. FAQ chat** on membership (9 questions) and programs (6):
  - right-side question bubbles, typing dots, an emblem avatar and left-side reply bubbles
  - the "Still have a question?" WhatsApp ending
  - no-JS: everything open; reduced motion: no dots
  - The old `<details>` FAQ CSS was removed.
- **C. Copy**: stiff lines rewritten on Home and the inner pages ("Here is" → "Here's", "We will" → "We'll", "Meet the expertise" → "See what's covered", and others). All placeholders are unchanged.
- **D. SEO**:
  - titles, descriptions, canonical, OG + Twitter on all 6 pages
  - HealthClub JSON-LD on index (the opening days are marked for owner confirmation)
  - `share.jpg`, `sitemap.xml`, `robots.txt`, with the domain as `DOMAIN.example`
  - one h1 per page; no heading skips
- **E. Performance**:
  - 78 responsive files (WebP + JPG × 640/1024/1600) and a `<picture>` per photo slot
  - Anton preload, jsDelivr preconnect
  - videos use preload=metadata, and hero videos are gated by `HERO_VIDEOS` in config.js (no 404s)
- **Fixed while testing**: `--space-5` was used but never defined, which collapsed the gaps and margins in the new cards and chat.

### Checks (Playwright: 6 pages × 390 / 768 / 1440)
- No horizontal overflow anywhere.
- The header sits on top in hit-tests.
- One h1 per page, no heading skips.
- No images without alt.
- No tap targets under 40px.
- Plan cards are equal height per row, with the price line at the same offset in every card.
- FAQ: dots, then the reply; collapses on the second tap; Enter works from the keyboard; the focus outline is 2px.
- Reduced motion: no dots, cards fully visible.
- No-JS: all 9 answers and all cards visible.
- Popup centred (dx/dy 0) at 390 and 1440, focus on the CTA, Esc closes.
- Console: the only errors were the missing hero files, now gated, so the console is clean.
- JSON-LD parses.
- Screenshots: plan cards at 1440 and 390, and the chat at 390.

### Owner must provide
WhatsApp number, phone, [area] in the address, map embed, yearly price, plan prices (optional), opening days (confirm Mo–Su), owner story, member count, expert-trainer count, 3 reviews, trainer names/photos, hero videos + posters (then set `HERO_VIDEOS: true`), and the domain (replace `DOMAIN.example`).

## Phase 5: corrections round (done 2026-12-05)
Plan: `docs/superpowers/plans/2026-12-05-bodyfid-phase5.md`. Details: DESIGN.md §16.

### Changes
- **A. Footer word**:
  - It is sized to fit the width (`100cqi / 3.03`, from Anton's measured 3.023em advance).
  - Its box is trimmed to the real letter height, with no overflow clipping.
  - The seal sits centred just above it, overlapping the top edge by 22%.
  - The word and columns share one grid cell, so the footer always grows to fit.
  - On phones the columns start under the word.
  - All 6 pages updated.
- **B. Reel posters**:
  - A `poster` for each of the 7 reels in config.js, shown as a cover image with a graphite bottom gradient.
  - Small emblem on top.
  - Plain-card fallback if the file fails.
- **C. Stats**:
  - The boxes are gone: an open 4-column row with hairline dividers (2×2 on phones), the number with its label right under it, and labels aligned via subgrid.
  - "Expert trainers" → "Expert coaches"; "2 sessions" → "10 HRS / Training daily, 6–11 AM and 5–10 PM".
  - Headline "RAIPUR TRAINS HERE" with a switch-back comment.
  - Smaller gray placeholders; one short red line.
- **D. Hero videos**:
  - `HERO_VIDEOS: true`; the paths were already correct.
  - The overlay is darker through the middle for the watermark.
- **Found while checking**:
  - Home was 10px too wide at 320 (bottom bar and Instagram row). Fixed.

### Checks (Playwright via installed Chrome, file://, Home at 1440 + 390, plus reduced motion)
- Hero:
  - 1440: 3 clips play (hero-1/2/3).
  - 390: only hero-mobile plays.
  - Reduced motion: the posters show, there is no autoplay and the clips are paused at 0.
  - The headline reads clearly; the watermark is only faint.
- Stats: the labels sit 8px under the numbers and are aligned across the row; the 2×2 grid works on phones.
- Reel posters: all 7 load (540px wide).
- Footer word:
  - 1440: 449px font, letters span 42–1398px, letter top under the seal and bottom above the copyright row.
  - 390: 118px font, 16–374px.
- Overflow: none at 1440, 390 or 320 (Home). Console clean.
- Screenshots: hero, #stats and footer at 1440 and 390 only.
- Pre-existing, not fixed (outside this round): at 320px, join.html (stepper, 384px), membership.html and programs.html (chat bubbles + chips, 338px) are wider than the screen.

### Owner must provide
Member count (then switch the stats headline back to "[X]+ MEMBERS STRONG"), coach count, plus everything from Phase 4: WhatsApp number, phone, [area], map embed, prices, opening days, owner story, reviews, trainer names/photos, domain.

## Final fixing round (done 2026-12-05)

### Built
- **A. Brush stroke**:
  - Home snake: continuous, weaves through the gaps, passes behind cards and photos, and underlines "FIND YOUR PLAN". It draws with scroll and un-draws on scroll-up.
  - Phone, tablet and desktop tiers; reduced motion shows it fully drawn.
  - Inner pages get the h1 swipe.
- **B. Motion**:
  - brush page transition (≈680ms + load)
  - photo clip-path reveal
  - hero exit (scale 0.92 + darken)
- **C. Floating WhatsApp button**: ≥768 only; hidden with the menu or a dialog and on join; falls back to join.html.
- **D. Must-fix**:
  - 320px overflow fixed on every page (fieldset/grid min-width, chat tracks, button wrap)
  - `.nojekyll`; relative paths only
  - iOS video, backdrop and viewport fixes
  - link audit
  - custom 404.html (shared header/footer, "Back to home", noindex, works at nested paths)
- **E. Owner preview**:
  - GitHub Pages absolute URLs for canonical, OG and Twitter
  - new share.jpg
  - "Coming soon" chips and panels
  - dismissible preview strip (`PREVIEW_MODE`)
  - "Trainers" wording
- **F. Speed**:
  - self-hosted fonts
  - WebP logo, emblem and posters
  - responsive sizes
  - LCP photo preload
  - brush build made about 7× faster and time-sliced (it was a 4s long task on a throttled phone)
  - CLS fix on the reel section
  - reel and pending-link labels made consistent with their visible text
- `tools/sync-shared.js`: copies the shared header and footer from index.html to every other page (with aria-current set per page).

### Lighthouse (mobile, local gzip server)

| Page | Before (Perf / A11y / BP / SEO) | After (Perf / A11y / BP / SEO) |
|---|---|---|
| index.html | 80 / 93 / 100 / 92 | 93 / 100 / 100 / 100 (LCP 3.0s, CLS 0, TBT 40ms) |
| programs.html | 91 / 93 / 100 / 92 | 97 / 100 / 100 / 100 |
| 404.html | — | 100 / 100 / 100 / 66 (SEO lowered on purpose by noindex) |

GitHub Pages caches files for only 10 minutes; that can't be changed there.

### Checks (Playwright + Chrome, GitHub-Pages-like local server)
- All 7 pages at 320, 390, 768 and 1440: **0 problems**.
  - no overflow
  - header on top
  - preview strip in place
  - WhatsApp button rules hold
  - brush check = 0 on Home at every width (also checked at 340, 360, 375, 412, 820, 1000 and 1024)
  - inner swipes present
  - no leading-slash paths
  - console clean
- Link audit:
  - every internal link returns 200
  - every `?goal=` value maps to a form option
  - external links open in a new tab
- Demo popup centred at 1440 and 390. The page transition navigates and cleans up.
- Menu and panel hide the WhatsApp button. Reduced motion: snake fully drawn and no hero exit.
- Strip dismissal persists across pages.
- Screenshots: Home brush at 1440 and 390, and share.jpg.

### Owner must provide
- WhatsApp number and phone (then the "soon" tags disappear by themselves)
- member count and trainer count (stats chips)
- prices
- the [area] part of the address, plus the map embed
- opening days
- real reviews (name + year)
- trainer names and photos
- missing facility, program and trainer photos
- owner story
- final domain (then replace the GitHub Pages URL on all pages, sitemap.xml and robots.txt)
- `PREVIEW_MODE: false` when launching

## Polish round (done 2026-12-06)
Details: DESIGN.md §18.

### Built
- **A. Nav**:
  - Liquid-glass capsule around the five centre links on tablet and desktop. The header bar is removed there; the logo and "Book a free demo" float free.
  - Liquid cursor blob: GSAP stretch + elastic settle. It follows hover and keyboard focus, returns to the current page's link (or fades out on Home), and jumps with reduced motion.
  - A red 5px dot marks the current page. Phones are unchanged.
- **B. Brush texture**:
  - Home snake re-routed: it crosses in empty bands, frames the sections and ends under "FIND YOUR PLAN". It is painted with the real PNG along the path on canvas tiles (60 / 48 / 36px).
  - Inner h1 swipe: the PNG behind the lower half of the heading, with a clip-path wipe. The programs paragraph overlap is fixed, along with the same cause on every inner page.
  - share.jpg remade with the texture.
- **C. Transitions**: the full-screen red wipe is removed. Pages now use a native View Transitions cross-fade (220ms) with a stable header, and none with reduced motion.

### Checks (Playwright + Chrome, local server)
- Home at 390, 768 and 1440: snake built, text check 0 at each width, underline reached, no overflow, console clean. Reduced motion: fully drawn, check 0.
- Inner pages (programs, trainers, membership, about, join, 404) at 320, 390, 768 and 1440: the swipe ends 6–21px above the paragraph, no overflow, console clean.
- Header:
  - capsule at ≥ 768 and the menu button below that
  - fits at 768 (logo, capsule and button 13–14px apart)
  - links #F6F5F2 over the hero video
  - blob stretches while moving (≈185px mid-move) and settles at the link width; follows focus; sits on Programs on programs.html; hidden on Home; jumps with reduced motion
- Clicked through all nav links: no wipe element or class, View Transitions supported in Chrome, aria-current correct on every page.
- Screenshots: header at 1440, stats snake at 1440 and 390, programs heading at 1440 and 390.

### Owner must provide
Unchanged from the final round: WhatsApp number, phone, member and trainer counts, prices, the [area] part of the address + map, opening days, real reviews, trainer names and photos, missing photos, owner story, final domain, and `PREVIEW_MODE: false` at launch.

## Snake path round (done 2026-12-06)
Home brush snake only. Details: DESIGN.md §18 "Snake path round".

### Built
- Slimmer stroke: 42 / 34 / 26px.
- New route following the two mockups: a guide S-curve swinging between ~14% and ~80% of the width (one swing per ~2.5 sections), grid A* around text/buttons/chips, then a constrained curvature relaxation so the bends are calm arcs with no kinks where pieces join.
- Stats segment as in the mockup: over the heading, down right of the paragraph, down the divider before "10 HRS".
- It still ends as the "FIND YOUR PLAN" underline, now coming in from the left in one round turn.

### Checks (Playwright + Chrome)
- Home at 1440, 768 and 390: text hits 0, button/chip hits 0, underline reached, no horizontal overflow, console clean.
- Screenshots: stats at 1440 and 390, full page at 1440 and 390.
- Known: on desktop the stroke passes behind some cards (program, coach and reel cards). It is hidden there, as the brief allows, so it never shows on top of a photo or text.

## Signature strokes round (done 2026-12-06)
Home brush only. Details: DESIGN.md §19. Target: docs/mockups/three-signature-strokes.jpg.

### Built
- The continuous Home snake is removed (canvas tiles, routing, CSS, `data-brush-snake`). It supersedes the snake path round above.
- Three signature strokes, each its own canvas behind the content:
  1. A stats arc over the heading that comes down the 3|4 divider.
  2. A stroke coming out from behind the 4th trainer card and sweeping down-left above "Real people. Real results."
  3. A stroke behind the lower half of "FIND YOUR PLAN".
- Each stroke paints itself in with a ScrollTrigger scrub and un-paints on scroll-up. Reduced motion shows them fully painted.
- Tablet: thickness ×0.85, with stroke 1 adjusted to the narrower columns. Phones: a shorter arc, a short diagonal and the CTA stroke at 28 / 28 / 48px.
- Inner-page h1 swipes unchanged.

### Checks (Playwright + Chrome)
- Home at 1440, 1024, 900, 768 and 390: all three strokes built, no horizontal overflow, console clean.
- Strokes 1 and 2 clear text, buttons and chips at every width; on desktop stroke 1's curl sits ~10px from the "10" glyphs, as in the mockup.
- Scrub at 1024 and 390: 0% before each area, ~75% halfway, 100% at the end, back to 0% after scrolling to the top.
- Screenshots of the 3 stroke areas at 1024 and 390, compared with the mockup.

## Combined round (done 2026-12-07)
Mobile header, page background artworks, continuous Home stroke. Details: DESIGN.md §20. Plan: `docs/superpowers/plans/2026-12-07-combined-round.md`.

### Built
- **A. Mobile header**: hides on scroll down and shows on scroll up on phones too. The cause was the "focus inside the header keeps it shown" rule: tapping the menu button left focus there for good. Now only keyboard focus counts. The bottom bar always stays.
- **B. Artworks** on programs, trainers, membership, about and join:
  - sticky behind a run of sections, ~1/4 cut off at the right or left screen edge (alternating), lighten blend at .55 (About .40), graphite gradient from the text side, fading in and out at the run's ends;
  - revealed once with a brush-shaped mask wipe plus a 1.04 → 1 settle, then ~6% parallax;
  - phones: full width at .30, 640px WebP, framed on each focal point, fade + wipe, no parallax;
  - new files: WebP + 640px versions of the five artworks and two brush mask PNGs.
- **C. Home stroke**: the three signature strokes are removed. One continuous stroke follows the approved route (desktop waypoints mapped through layout landmarks, nudged clear of text) at 42 / 34 / 76px. Phones and tablets get a router-built route at 26 → 44px (tablet 34 → 60). It paints ahead of the screen centre and never un-paints.

### Checks (Playwright + Chrome, local server)
- Home stroke text/button/chip hits: **0** at 360, 390, 412, 768, 820, 1024, 1280 and 1440.
- Home at 1440 and 390: fully painted at the bottom, and still 100% after scrolling back to the top (no reverse). Reduced motion: 100% on load.
- Inner pages at 1440 and 390:
  - the artwork is armed before its run, revealed on reaching it (mask wipe ~1.2s, phone 0.9s + fade), then left unmasked;
  - still shown after scrolling up;
  - correct side and crop, opacity .55 / .40 / .30;
  - 640px WebP and focal points on phones.
- Text contrast over the artworks: every visible text box passes AA (desktop worst 4.91:1, phones worst 5.11:1). Two phone readings were text sitting under the fixed chip bar / bottom bar, not over the art.
- Phone header at 390: hidden after scrolling down, shown on scrolling up and with the menu open, hides again after the menu closes. The bottom bar never moves.
- No horizontal overflow and a clean console on all 7 pages at 320, 390, 768, 1024 and 1440.
- Screenshots: Home stats, First Visit and CTA at 1440, plus full Home at 1440 and 390; one mid-run shot per inner page at 1440 and 390.

### Known
- On desktop programs rows with the photo on the right, the photo covers most of the artwork, so it shows in the margin and fully on the flipped rows.
- On phones and tablets the router sends the stroke briefly off the screen edge where a block of text spans the full width (e.g. the First Visit steps).

## Client feedback round (done 2026-12-08)
Details: DESIGN.md §21. Plan: `docs/superpowers/plans/2026-12-08-client-feedback-round.md`.

### Built
- **A. Artworks at half width** (programs, trainers, membership, about, join; ≥ 768): the box is 2/3 of the screen, 1/4 of it off the edge, visible part = 50% of the screen, cover-cropped on each focal point. Stronger text-side gradient, layered halos, a graphite outline on the red step numerals, Trainers opacity .42, tablets at 80%. Phones unchanged.
- **B. Since 2019** everywhere: titles, meta/OG/Twitter, About h1, Home lede + stat, footer, JSON-LD, PRODUCT.md, DESIGN.md and share.jpg (text strip rebuilt).
- **C. Stats row**: SINCE 2019 / 4.7 Google rating (off-white stars, 4.7 filled) / 301 Google reviews / 10 HRS. Stats 2 and 3 link to the Google listing (new tab). The odometer now counts to decimals.
- **D. "4.7 ON GOOGLE"**: 3 real Google reviews word for word, 3 highlight quotes, "See all 301 reviews on Google". All data in `BF_CONFIG.GOOGLE`, rendered by the new `js/google.js`. No review/rating JSON-LD.
- **E. Contact**: real address, phone 079998 77069 and WhatsApp 917999877069 in config.js and written into every link in the HTML; all "soon" states removed. Free Google Maps embeds (dark filter, lazy) with "Get directions" in the footer and on About. JSON-LD gets the address, telephone, geo, hasMap and foundingDate 2019.
- **F. Footer**: the giant word fades to texture (#232427 + top fade), the columns sit on a dark glass panel, titles Inter 600 caps, text 16–17px, links underline on hover.
- **Version**: new `tools/bump-version.js` (`?v=` stamp on local css/js).

### Checks (Playwright CLI + Chrome, local server)
- Home at 1440 and 390: stats count up to 2019 / 4.7 / 301 / 10 (screen reader text "4.7"), Google links open in a new tab, reviews section and footer screenshotted at both widths.
- About at 1440: the map iframe loads (lazy, correct title and referrer policy), with directions under it, beside the building photo.
- Programs at 1440: artwork box 960px, visible 720px = exactly half; arm and clipboard in view.
- All 7 pages at 1440 and 390: no horizontal overflow, 0 console errors, every WhatsApp link goes to `https://wa.me/917999877069`, every call link to `tel:+917999877069`, no "soon" tags left, a map on every page.
- The Home brush stroke still clears text, buttons and chips: 0 hits at 1440, 1024, 768 and 390.
- Text contrast over the artworks: text hidden and screenshotted, then the brightest 5% of the background pixels in each text box measured, with halos on and text under the fixed header/bars skipped. All body copy passes AA at 1440, 1024 and 768 on all five pages (worst 4.81:1 at 1440, 5.01:1 at 1024, 5.26:1 at 768).
  - One exception by that box metric: the decorative red "01" step numeral on Trainers (aria-hidden) reads 2.5–2.8:1 at 1024 and 1280. That metric includes art outside the glyph. The numeral now has an 8px graphite outline, so its edges meet graphite at ≈3.8:1, and it reads clearly in the screenshot.

### Known
- The highlight quotes are the only italics on the site (client request). Inter has no italic file, so the browser slants it.
- Rating, count and reviews are a hand-kept copy of the Google listing: update `BF_CONFIG.GOOGLE` when they change.

### Owner must provide
Yearly price (and the other plan prices), member and trainer counts (for a future stats swap), opening days (JSON-LD assumes Mo–Su), trainer names and photos, the remaining missing photos, the owner story (About), the final domain, and `PREVIEW_MODE: false` at launch.

## Footer round (done 2026-12-08)
Details: DESIGN.md §22. Target: docs/mockups/footer-v6-desktop.jpg.

### Built
- **Desktop + tablet (≥ 768), "V6"**: no panel. A giant outlined BODYFID (3px #8A8C91 stroke at 55%, no fade) spans the footer, never cut at the edges. The 156px seal sits on the D/Y boundary, its bottom 42px into the letters, placed by `positionFooterSeal()` in js/main.js (DOM Range + canvas metrics; load, fonts.ready, resize). The columns sit on the word 56px below the letter tops: off-white text with a dark glow, #E06A71 14px tracked headings, 500 weight for links, address and times, a 17px brand line. 4 columns (.9 / .65 / .55 / 1.7fr) from 1024, 2×2 on tablets. The map is 150px with a 12px radius, "Get directions" is hidden, and the © row is tighter.
- **Phones (< 768)**: the 7 Dec footer restored exactly (computed styles identical to 751c2ef at 390), plus the map under the address and a full-width "Get directions".
- **Phone number text removed** from the footer on all screens (the call icon stays).
- **Times never wrap** anywhere (footer, About, join, menu, the Home stats label and First Visit line).
- All 7 pages synced with tools/sync-shared.js; version bumped.

### Checks (Playwright CLI + Chrome, local server)
- 1440 / 1024 / 820 / 768: the seal centre is exactly on the D/Y boundary (695 / 494 / 396 / 371px), its bottom is 42px below the cap top, the columns start 56–60px below it, no heading is covered, and the word has 13–14px clear at each edge.
- All 7 pages at 1440, 1024, 820, 390 and 320: no horizontal scroll, the seal never covers a heading, every time value on one line, no phone text, 0 console errors.
- The Home brush stroke still clears all text: 0 hits at 1440, 1024, 768 and 390.
- Screenshots: footer at 1440, 1024, 820 and 390.

## Footer fix: V6 proportions locked on wide screens (done 2026-12-08)
- Problem: from 1440 up the 32.5vw outline kept growing while the content did not (huge letters, content in the top half, spread columns, a flat map).
- Word locked at `min(32.5vw, 333px)` (plus the existing no-clip cap); footer columns and the © row locked to 980px of content, centred inside the letters. ≥ 768 only, mobile untouched.
- Checks at 1024 / 1280 / 1440 / 1920: word 330 / 333 / 333 / 333px, content 944 / 980 / 980 / 980px. The seal is exactly on the D/Y boundary with its bottom 42px below the letter tops. Headings start 57–58px below the letter tops, and the 150px map ends 27–30px below the bottom of the letters. No heading covered, no horizontal scroll. Screenshots at 1440 and 1920.

## Footer fix 2: full-width BODYFID, content scales with it (done 2026-12-08)
Previews: docs/mockups/footer-fix-wide.jpg (1536), footer-fix-1024.jpg. ≥ 768 only; mobile untouched.
- Undid the 333px word lock and the 980px content lock.
- Word `31.5vw` edge to edge, stroke `clamp(3px, .22vw, 4px)`. Content and © row `84vw`. Columns `1fr .7fr .6fr 1.8fr` with a `clamp(32px, 3vw, 64px)` gap. Text, headings and map scale with clamps.
- `positionFooterSeal()` now also sets the grid's padding-top: headings at letter top + clamp(44px, 4.5vw, 64px); seal bottom at letter top + clamp(24px, 2.5vw, 42px).
- Tablet 768–1023: 4 columns would be cramped in 645px, so it stays 2×2 (brand + timings / explore + visit) on the word.
- Checks at 768 / 1024 / 1280 / 1536 / 1920: seal exactly on the D/Y boundary; seal gap 24 / 26 / 32 / 38 / 42px and heading gap 44 / 46 / 58 / 64 / 64px, both equal to their targets. The seal never touches EXPLORE; equal word margins (18–46px); times on one line; no horizontal scroll. Screenshots at 1536, 1920, 1024 and 768 compared with the previews.

## Footer: V6 rebuilt as one scaled picture (done 2026-12-08)
Reference: docs/mockups/footer-v6-desktop.jpg (made at 1024). ≥ 768 only; mobile untouched (computed styles of all 61 footer elements at 390 identical to the previous commit).
- Undid both earlier fixes (333px / 980px lock, 31.5vw / 84vw / clamps). One unit: `--u: calc(100vw / 1024)` on `.site-footer`; every desktop/tablet footer size is `calc(N * var(--u))` (only unitless line-height and opacity are left).
- V6 values: word 333u, stroke 3u, opacity .55; panel 929u wide, padding 24u 48u, columns `.9fr .65fr .55fr 1.7fr`, gap 32u; text 17u, headings 14u / .14em / 12u below; times 16u after their label; map 150u tall, 14u under the address, radius 12u; © row 929u, 15u; seal 156u, padding 10u.
- `positionFooterSeal()`: u = innerWidth / 1024; headings at the D's glyph top + 56u, seal centred on the D/Y boundary with its bottom at glyph top + 42u.
- Matching V6 at 1024 also needed: stage padding-top 116u (letter tops 150u below the footer top), footer bottom padding 12u, © row 12u under the map, address capped at 310u so it breaks after "Krishna Nagar," and "Raipur," (3 lines) like V6.
- Checks: at 1024 / 1280 / 1536 / 1920 every measurement in u is the same (seal on D/Y, headings, columns, map, © row, footer height 559u). At 768 the text is 12.75px, headings 10.5px, © row 11.25px. Times on one line; no horizontal scroll on all 7 pages at 390–1920; console clean.
- Left as in the spec, not V6: the heading-to-first-line gap is ~8u smaller than V6 (spec says 12u), columns start within ±8u of V6, the © row is 929u wide (V6 ~942u).

## Footer: new "Emblem badge" on desktop/tablet (done 2026-12-08)
Details: DESIGN.md §23. ≥ 768 only; phones unchanged.
- New `.footer-badge` inside `<footer>`: a 300px badge (ring text that rotates once every 40s, thin inner circle, 176px emblem, faint red glow), a links row, an info line (times • short address • Get directions), socials and a © row. Every size is fixed px, centred, max 1100px.
- Removed: the V6 / --u / --t desktop CSS, the old ≥768 / ≥1024 column rules for the hidden stage, and `positionFooterSeal()` + `initFooterSeal()` in js/main.js. Rules for < 768 were not touched.
- All 7 pages synced, version bumped.

### Decisions made without asking
- **aria-current on footer links**: sync-shared.js copies the footer identically, so I added one line to it that marks the current page's `.footer-badge__link`. It is the only change outside footer markup/CSS/main.js besides ?v=.
- **Tablet wrap**: the info line needs 999px, so below 1100px it breaks into times / place on two centred lines, with no dot at the start of line 2. 1024 is two lines too (fixed px, by design); 1440 and 1920 are one line.
- **© row colour** #818388 instead of #7D7F84 (4.4:1 → 4.6:1, WCAG AA for 12.5px text).
- **Emblem srcset**: emblem-192.webp, plus emblem.png (800px, 548 KB, lazy) for 2× screens. There is no 352px webp, and images were out of scope.
- The `.impeccable/hook.cache.json` tool cache was left out of the commit (not footer).

### Checks (Playwright + Chrome, local server)
- 1024 / 1440 / 1920: emblem 176px and ring 300px at every width, exactly centred. The ring text closes the circle with no gap. Info line on 1 line at 1440/1920, 2 at 1024. No horizontal scroll.
- 820: two clean centred info lines, nothing cramped, no horizontal scroll.
- 390: footer screenshot pixel-identical to the previous commit (0 of 540,540 px differ), height 1385px both.
- Keyboard (about.html, 1440): Tab goes Programs → Join → Get directions → Instagram → WhatsApp → Call, each with the 2px #E06A71 focus ring. The hidden phone footer is skipped. About carries aria-current.
- Reduced motion: ring animation none.

## Final round before publish (done 2026-12-09)
Five items: the mobile badge footer, the new lockers photo, the link preview image, the Our Story text and the discounted price block. Details are in DESIGN.md §23 (phones) and §24. Nothing else was restyled.

### Built
1. **Footer = the emblem badge on every screen.**
   - The old phone footer is deleted:
     - markup: `.site-footer__stage` / `__bottom`, with the seal, the giant word, the columns and the footer map
     - its CSS: Phase 5 stage/seal/word rules, `.site-footer__grid/__brand`, `.footer-title`, `.footer-list`, `.footer-map`, `.site-footer__bottom`, `.site-footer .brand__logo`, `.emblem--seal`
   - Kept, because About and Join still use them: `.hours`, `.footer-address`, `.map-directions`, `.socials`.
   - Phones (< 768) follow docs/mockups/footer-mobile-badge.jpg:
     - 240px badge with the same spinning ring, 140px emblem
     - links in a 3 + 2 layout
     - stacked hours and address (address on 2 lines)
     - a "Get directions" pill with a map-pin icon
     - socials, then the © rows stacked
   - The footer's bottom padding equals the bottom bar's height, so the © lines sit 28px above the bar.
2. **Lockers photo.**
   - facility-lockers-new.jpg (1536×960) is now facility-lockers.jpg.
   - Regenerated 640/800/1024/1600 in jpg (q4) and webp (q78). The "1600" files are 1536 wide (no upscaling).
   - aria-label changed to "Locker area at BODYFID" on Home and About.
   - The -new file is deleted.
3. **Share image.**
   - og:image and twitter:image point to the absolute share-building.jpg URL on all 7 pages (404 included), plus the Home JSON-LD image.
   - 1200×630, new alt text, summary_large_image.
   - share.jpg is kept but no longer used.
4. **Our Story.**
   - The client's two paragraphs replace the placeholders (TODO comment and is-placeholder removed), word for word.
   - The closing line uses `.lede`.
   - Layout, artwork and reveal unchanged.
5. **Yearly price block** (Home membership band and Membership page).
   - Prices come from `BF_CONFIG.PRICE { regular: 10999, offer: 7999, period: "year" }`, formatted as ₹10,999 / ₹7,999.
   - "YEARLY PLAN" label.
   - Struck old price, with a 2px −8° line that draws once in view.
   - Anton ₹7,999 at stat size, then "/ year".
   - "Save ₹3,000" pill, calculated from the two prices, which fades in after the line.
   - "Call or WhatsApp us for current offers." with tel: and wa.me links.
   - Reduced motion: the line and pill simply show, with no animation.

### Decisions made without asking
- **Small red heading style**: the site has no red small heading any more (the V6 footer headings are gone). The label uses the existing `.detail-label` (Inter 500 14px, .08em, uppercase) recoloured #E06A71.
- **₹ in Anton**: U+20B9 is not in the self-hosted Anton/Inter latin subsets. The big price shows ₹ as a small Inter/system currency mark (0.4em, raised) before the Anton digits. In the old price and the pill, ₹ falls back to the system font.
- **Save pill background**: `rgba(92,31,36,.55)` (the brush maroon at 55% over graphite) instead of solid #5C1F24.
  - 13px #E06A71 text on solid #5C1F24 is 3.8:1, which fails AA.
  - The tint gives 4.65:1.
- **Bottom bar padding**: the body already had bottom padding for the bar. Below 768 that padding moves to the footer (body 0, footer = bar height + safe area), so the space is not doubled. 768–1023 is unchanged.
- **Phone address on 2 lines**: done with a second phone-only span. Any `<br>` or `<span>` inside the desktop address shifted the desktop kerning by a sub-pixel (37 px of difference at 768–1024). The desktop span is now byte-for-byte as before, and only one of the two spans is ever displayed.
- **"Get directions" pill**: the same link as on desktop, restyled on phones, plus a pin `<svg>` that is hidden at ≥ 768. There is only one link in the tab order.
- **Tap targets**: footer links get invisible 10px padding above and below (44px tall). The pill is 46px tall. The Call/WhatsApp links in the note get 12px invisible padding.
- **Kept per the brief, although the critique flagged them**:
  - the note line, even though the band's lede and button also ask people to call
  - the 42px social circles (WCAG AA minimum is 24px)
  - "/ year" at 15px
  - the "Save ₹3,000" wording
- **Inner pages' footer markup**: at the previous commit, the 6 inner pages still carried an older, ungrouped info line. The sync after the grouping edit was missed. This round's sync gives every page the approved index footer.
- **Placeholder CSS**: `.membership-band__price` and its `.is-placeholder` rule are removed. They only styled the old "Plans starting from" heading.
- **Home brush stroke**: the taller membership band moved the stroke onto the middle Google review at 1024 (134 hits; 0 before). A 32px gap under the price block (`--space-8`, also suggested by the critique) brings it back to 0 hits at 390/768/1024/1180/1280/1366/1440/1536/1920. 1100 has about 21 hits, the same as the previous commit (23): not new. brush.js is untouched.
- The `.impeccable/hook.cache.json` tool cache was modified before this round. It is left out of the commit.

### Critique (Impeccable, two separate reviews) and accessibility checks (Vercel web-design-guidelines)
- **Footer (phone)**: matches the mockup. Nothing was called cheap, cluttered or cramped. Ring text is about 10.8px, as in the mockup.
- **Price block fixes applied** (inside the block only):
  - wrapped row gap 8 → 16px, so the old price never sits on the new one
  - column gap 24px
  - strike overshoot −4% → −2%, so it no longer reaches the new price's ₹
  - pill 16px under the row, note 12px under the pill
  - 32px under the block, so it reads as one unit
  - tap padding on the note links
- **Detector**: the only in-scope findings are 3 "colour not in DESIGN.md" warnings (pill tint, © colour #818388, © border #26272B). These are deliberate AA nudges and are now documented. Out-of-scope findings (marquee, halo, preview strip and so on) were left alone.
- **Contrast** (measured):
  - label 5.42
  - old price, "/ year" and note 8.85
  - new price and links 16.1
  - pill 4.65
  - © 4.64
  - All pass AA.
- **Focus**: the global 2px #E06A71 `:focus-visible` ring covers every new link and the pill.
- **Reduced motion**: the ring does not spin, and the strike line and pill are static.

### Checks (Playwright + Chrome, local server)
- **Footer ≥ 768**: isolated footer screenshots are **pixel-identical** to the previous commit at 768, 820, 1024, 1280, 1440 and 1920 (0 px differ).
- **Footer at 390**:
  - badge 240, emblem 140, inner circle 186 (inset 27)
  - links 3 + 2, every link 44px tall
  - address on 2 lines, pill 180×46
  - at the bottom of the page the last © line ends at 744 and the bar starts at 772
- **Footer at 320**: links wrap 2 + 3 and the address takes 3 lines. No overflow.
- **Lockers**: correct on the Home bento tile and in the About gallery at 390 and 1440 (16:10, no distortion).
- **Our Story**: correct at 390 and 1440.
- **Price block**:
  - 390: the old price wraps above "₹7,999 / year"; no number breaks.
  - 1440: one row.
  - Animation sampled on Home: armed before scrolling; line scale 0 → 0.48 (120ms) → 0.95 (250ms) → 1; pill opacity 0 → 0.38 (450ms) → 1 (700ms).
  - Reduced motion: no `.is-armed`; line drawn and pill at opacity 1.
- **All 7 pages at 390, 768 and 1440**: no horizontal scroll and 0 console errors.

### Files changed
- `index.html`: footer (old phone footer removed, phone address span, pin icon), price block, lockers aria-label, share meta and JSON-LD image, ?v=
- `about.html`: Our Story, lockers aria-label, share meta, footer (sync), ?v=
- `membership.html`: price block, share meta, footer (sync), ?v=
- `programs.html`, `trainers.html`, `join.html`: share meta, footer (sync), ?v=
- `404.html`: share image meta added, footer (sync), ?v=
- `css/sections.css`: badge rules made global plus the phone block; old phone footer CSS removed; `.membership-band__price` rules removed; price block added
- `css/components.css`: `.emblem--seal` removed (old footer seal only)
- `js/config.js`: `PRICE`
- `js/main.js`: `initPrice()`
- `assets/img/facility-lockers.jpg` and the 8 `-640/-800/-1024/-1600` jpg/webp files: new photo
- `assets/img/share-building.jpg` (new), `docs/mockups/footer-mobile-badge.jpg` (new, the approved reference)
- `DESIGN.md` (§9, §15 SEO, §23 phones, new §24), `PROGRESS.md`

## Fix round (2026-12-09) — Emirates reel, reels loop, steam crop, open days, preview strip, image descriptions, price block

### Decisions (prompt left blanks or was open)
- **Which reel was "the Emirates reel"**: the blank at the top of the prompt was not filled in, and no reel mentions Emirates (posters, captions and repo checked). I replaced **"Cardio + cables" (DVyXzYbE1q0)**: it is the one whose poster file was already staged for deletion before this round, which matches "replace … remove its poster". If it should be a different one, change that one entry in `js/config.js → REELS.life` and put Cardio + cables back.
- **Reel row "stops at the end"**: the loop code was already there, but on phones it ran without any copies. It now always adds one aria-hidden copy of the set, so it wraps the same way on every screen.
- **Machines tour card meta**: shows "Instagram reel" like the others (the brief asks for an identical card; the clip is BODYFID's own Instagram reel and carries its watermark).
- **Open days**: the new line also changed the Home JSON-LD `openingHours` from Mo-Su to Mo-Sa (it said "assumed, must be confirmed").
- **Preview strip**: `PREVIEW_MODE: false`; the strip markup stays in the HTML and JS removes it (the existing switch).
- **Image descriptions**: written from the actual photos (e.g. the "barbell squat" photo is a barbell lift set-up; the "neck down" trainer photos describe what each trainer holds). The trainers.html template card (no photo yet) reads "Portrait of a BODYFID trainer".
- **Price intro**: kept the site's curly apostrophe in "this month’s offer".
- **Impeccable critique (price block, 390 + 1440)**: nothing to fix: line sits through the digit middle at both sizes, old price clearly secondary, green pill text far above AA. Noted, not changed: during the 500ms wipe the leading end of the line is square until it finishes.

### Checks (Playwright + Chrome, local server)
- Reel row: 4 originals + 4 copies at 390 and 1440, all cards 250×444 / 280×498; copies aria-hidden and not focusable; no video request before a tap; on tap the mp4 plays muted + inline (`preload="none"`), removed on close. Reduced motion: 4 cards, scrollable row at 390, no movement.
- Steam bath: full sign + door on the Home tile and in About's gallery at 390 and 1440.
- Membership chat bubble: "… 5–10 PM. Monday to Saturday. Closed on Sunday."
- No preview strip and no "Photo coming soon" label on any of the 7 pages.
- Price block: strike draws once (clip 12% → 0% within ~250ms of load at 1440), static with reduced motion.
- Home brush: 0 hits at 390, 768, 1024, 1280, 1440; 1100 unchanged (24, already there before).
- All 7 pages at 390 and 1440: no horizontal scroll, 0 console errors.

### Files changed
- `js/config.js`: REELS.life Cardio + cables → Machines tour (self-hosted), PREVIEW_MODE false
- `js/reels.js`: `video` reels (card link + muted inline <video> panel)
- `js/animations.js`: infinite slider always adds one duplicate set
- `css/components.css`: `.reel-embed video`, steam tile object-position
- `css/sections.css`: price block (old price size/colour, strike line, green pill, wipe animation)
- `index.html`: no-JS fallback reel card, image descriptions, aria-hidden placeholder labels, JSON-LD opening days, ?v=
- `about.html`, `programs.html`, `trainers.html`: image descriptions, aria-hidden placeholder labels, ?v=
- `membership.html`: open days line, intro text, ?v=
- `join.html`, `404.html`: ?v= only
- `assets/video/reel-machines.mp4`, `assets/img/posters/reels/reel-machines.jpg` (new); `assets/img/posters/reels/reel-DVyXzYbE1q0.jpg` (removed, nothing else used it)
- `DESIGN.md` (§24 price block, new §25), `PROGRESS.md`
