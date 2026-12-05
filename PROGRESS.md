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
