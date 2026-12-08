# Client feedback round (2026-12-08) Implementation Plan

> **For agentic workers:** executed inline (native) in one go, as the client asked.

**Goal:** Half-width page artworks, "since 2019", Google rating + reviews, real contact details + maps, a readable footer.

**Architecture:** Static site. Facts live in `js/config.js` (`BF_CONFIG`). `main.js → initConfigLinks()` fills links, address and maps; the shared header and footer are edited in index.html and copied with `node tools/sync-shared.js`.

**Tech Stack:** HTML, CSS, vanilla JS, GSAP + ScrollTrigger (already loaded), Playwright CLI for the checks.

**Spec:** the client brief in this session (Parts A–G).

## Global Constraints
- Free only: plain HTML/CSS/JS, the Google Maps iframe embed (no key). No widgets, no API.
- No aggregateRating / Review JSON-LD. Review wording kept as written.
- DESIGN.md: 10% red rule, Anton/Inter, motion rules, no gold stars.
- Map iframe: `loading="lazy"`, `referrerpolicy="no-referrer-when-downgrade"`, title "BODYFID Fitness Center on Google Maps".
- The Google URL `https://www.google.com/maps?cid=8505108859074839149` opens in a new tab with `rel="noopener"`.

## Review Focus
1. JS off: WhatsApp and call links must still work (static `href`s written into the HTML, not only by JS).
2. Odometer with a decimal ("4.7"): the dot stays static and the screen reader reads "4.7".
3. A wider artwork at 768–1023 must not cover the text: check contrast at 1440 and 1024.
4. The map iframe in the footer of all 7 pages: lazy, so no cost above the fold; dark filter keeps labels readable.
5. Removing `.send-box__soon` / `.plan__soon` must not break `js/form.js` (null guard).

---

### Task 1: Config + contact (Part E, the data half)
**Files:** `js/config.js`, `js/main.js` (initConfigLinks, map iframe title, `data-config="phone-display"`), every page (static hrefs), `js/form.js` (null guard).
- [ ] Set ADDRESS, PHONE, PHONE_DISPLAY "079998 77069", WHATSAPP_NUMBER, MAP_URL, MAP_DIRECTIONS, MAP_EMBED, GOOGLE {rating, count, url, reviews, highlights}.
- [ ] Rewrite the static `data-link` anchors: whatsapp → `https://wa.me/917999877069[?text=…]`, phone → `tel:+917999877069`, drop `is-pending`; remove `.plan__soon` and `.send-box__soon`.
- [ ] `data-link="directions"` / `data-link="map"` types read MAP_DIRECTIONS / MAP_URL.
- [ ] Verify: `grep -c 'is-pending' *.html` → 0; Playwright: every `a[data-link=whatsapp]` href starts with `https://wa.me/917999877069`.

### Task 2: Maps (Part E, the view half)
**Files:** index.html footer (then sync), about.html Visit block, `css/sections.css`/`components.css`.
- [ ] Footer Visit: address, map iframe (static in HTML, `.map-embed`), "Get directions" ghost button.
- [ ] About: map next to the building photo + "Get directions".
- [ ] `.map-embed iframe { filter: invert(.9) hue-rotate(180deg) grayscale(.3); border-radius: 16px }`.
- [ ] Verify: iframe present and loaded at about.html 1440.

### Task 3: Since 2019 (Part B)
- [ ] Replace every relevant "2021" (titles, meta, OG/Twitter, about h1 + story, stats, footer, JSON-LD) and PRODUCT/DESIGN docs; regenerate share.jpg's bottom line.
- [ ] Verify: `grep -rn 2021 --include=*.html --include=*.js .` → only unrelated hits.

### Task 4: Stats row (Part C)
**Files:** index.html `#stats`, `js/animations.js initCountUp` (decimals), `css/sections.css` (stars).
- [ ] Stat 2 `<a class="stat stat--link">` 4.7 + 5 stars (4 full + 70% partial, off-white, partial in --red-light) + "Google rating" + "on Google". Stat 3: 301 + "Google reviews".
- [ ] initCountUp accepts `^\d+(\.\d+)?$`; "." rendered as a static `.odo__dot`.
- [ ] Verify at 1440 + 390: numbers end on 4.7 and 301, links have target=_blank.

### Task 5: Testimonials (Part D)
**Files:** index.html `#testimonials` (static cards = no-JS fallback; values match config), `css/sections.css`.
- [ ] Heading "4.7 on Google", sub-line, 3 review cards (5 stars, name, "Google review" tag), highlight strip, ghost button "See all 301 reviews on Google".
- [ ] JS (`main.js initGoogleReviews`) re-renders from `BF_CONFIG.GOOGLE` so updates need only config.js.

### Task 6: Half-width artworks (Part A)
**Files:** `css/sections.css` §20, page `style` attributes (`--art-focus-d`).
- [ ] ≥768: `.art-run__art { width: 66.667vw; aspect-ratio: auto; height: 100% }`, translate ±25% → visible 50vw; `object-position: var(--art-focus-d)`.
- [ ] Gradient strengthened; verify AA contrast with the art showing.

### Task 7: Footer readability (Part F)
**Files:** `css/components.css`/`sections.css` footer rules.
- [ ] Wordmark #232427 + mask fading to the top; columns on the glass panel; titles Inter 600 13–14px caps; text 16–17px.
- [ ] Verify contrast AA on each footer element.

### Task 8: Checks, docs, version, commit, push (Part G)
- [ ] Playwright: Home 1440/390, about 1440, programs 1440; overflow, console, wa.me links, maps.
- [ ] `node tools/bump-version.js` (new: adds `?v=YYYYMMDDHHmm` to local css/js on every page).
- [ ] PROGRESS.md + DESIGN.md §21, then git status, add, commit, push (no force).
