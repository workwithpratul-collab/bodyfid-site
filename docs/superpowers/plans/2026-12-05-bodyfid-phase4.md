# BODYFID Phase 4 — Design fixes + final polish

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]`.

**Goal:** premium membership plan cards, FAQ as a chat, copy polish, local SEO, responsive images, an a11y pass and a final test.

**Architecture:**
- Inner pages are still generated from index.html's shared parts (scratchpad `gen-p3.js`). Plan cards, the
  "Every plan includes" row and the chat FAQ are generator helpers.
- Behaviour:
  - `main.js → initFaqChat()` collapses answers on load (they stay in the DOM and are visible without JS) and
    plays a 600ms typing indicator before each reply.
  - `animations.js → initRiseIn()` staggers the plan cards in (ScrollTrigger once).
  - `initImageSlots()` builds `<picture>` (WebP 640/1024/1600 + JPG fallback) from `data-img`.
- SEO: unique titles and descriptions; OG + Twitter on every page; HealthClub JSON-LD on index;
  `share.jpg`, `sitemap.xml` and `robots.txt` (domain placeholder).

## Global Constraints
- No invented prices, offers or "most popular". Placeholders stay visible.
- Reduced motion: no typing dots, no rise-in, no lift.
- Playwright: 6 pages × 390/768/1440, scripted checks; screenshots only of plan cards + FAQ chat.

## Review Focus
1. FAQ: a fast double tap mid-typing must not leave the dots stuck (cancel the timer on collapse).
2. Plan "soon" state: no `soon` pill inside the plan buttons, and the muted note is shown instead.
3. Missing responsive file → the placeholder stays (`img` error handler on `<picture>`).
4. Yearly first on phones (`order`) without breaking the DOM/tab order → use CSS order only below 640 (accepted).
5. JSON-LD must be valid JSON (parse it in the test).

## Tasks
- [x] 1. Responsive images (ffmpeg) + `<picture>` in `initImageSlots`; video preload=metadata; share.jpg.
- [x] 2. Plan cards + includes row + rise-in (generator, CSS, animations.js).
- [x] 3. FAQ chat (generator helper, main.js, CSS) on membership + programs.
- [x] 4. Copy polish across index + generator.
- [x] 5. SEO: heads, JSON-LD, sitemap, robots; font preload.
- [x] 6. Playwright sweep + fixes; DESIGN.md / PROGRESS.md.
