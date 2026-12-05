# BODYFID Feedback Round 1 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]`.

**Goal:** Apply the client's first feedback round: hero logo, hiding header + z-index scale, static program arc,
layered footer, centred demo popup, Instagram reel cards, address/visit tweaks.

**Architecture:**
- `tokens.css` gets one z-index scale. `<main>` becomes its own stacking context (`isolation: isolate`), so
  nothing inside the page (tilt, arc, sticky chips) can ever paint over the header, menu, bar, popup or dialogs.
- The circular gallery is removed. Its replacement `initProgramArc()` works like this:
  - Desktop (≥1024): the CSS fans the 4 cards into an arc, and ScrollTrigger settles them from flat into it.
  - Below 1024: the plain Phase 1 `.rail` scroll-snap row.
- Reel IDs and labels live in `BF_CONFIG.REELS`. The new `js/reels.js` (loads after config, before animations) builds:
  - the cards: `<a href=instagram>` (the no-JS fallback)
  - a `<template>` per reel, holding an `iframe` to `/reel/ID/embed`
  - the existing panel + morph flow, which loads the iframe only on tap
- The demo popup becomes a native `<dialog>` (`showModal`). The browser then provides the top layer, focus trap, Esc and
  focus return; the backdrop is graphite at 60% + blur.
- The footer word becomes an absolute background layer starting at the emblem's centre, behind the columns.

**Spec:** user's "feedback round 1" message (+ mid-turn change: Life reel 3 = DFXMxf0Nmb6 "Gym tour").

## Global Constraints
- Easing `cubic-bezier(0.22,1,0.36,1)`. Header slide is 300ms. Reduced motion: no slide or scale, fades only.
- Instagram embed loads only on tap, never on page load. Do not invent names, durations or kilos.
- Playwright only for programs + header layering at 1440 and 390. No other screenshots.

## Review Focus
1. **Header shows** at the top, while the menu is open, while the footer is in view, and when keyboard focus enters it.
2. **Slider drag:** dragging never opens a reel; cloned reel cards are not tabbable.
3. **Closing a reel panel:** it empties the panel so the video stops.
4. **Popup Esc/backdrop:** closes with an animation, returns focus, and resumes Lenis.
5. **Arc settle:** if JS fails, the CSS arc is the final state (nothing hidden).

## Tasks
- [x] 1. z-scale tokens, main isolation, header hide/show (main.js + CSS, jump-nav follows).
- [x] 2. Hero logo + split-text timeline + guard.
- [x] 3. Program arc (remove gallery JS/CSS, new init + CSS).
- [x] 4. Reels: config, reels.js, index markup, card CSS, panel/slider fixes.
- [x] 5. Footer layering (index → regenerate inner pages).
- [x] 6. Centred popup dialog.
- [x] 7. Address placeholder, about visit photo, hero videos (none present → skip).
- [x] 8. node --check, Playwright check, DESIGN.md/PROGRESS.md.
