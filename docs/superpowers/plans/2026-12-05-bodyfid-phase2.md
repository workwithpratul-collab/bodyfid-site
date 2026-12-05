# BODYFID Phase 2 (Effects) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]`.

**Goal:** Build the 12 effects in DESIGN.md §10 in vanilla JS + GSAP/ScrollTrigger on the existing `data-fx` hooks.

**Architecture:** All effects live in `js/animations.js`, one `init*()` function each, registered inside `gsap.matchMedia()` so reduced motion (and fine-pointer-only effects) revert cleanly. `main.js` keeps ownership of UI state and exposes three small hooks: a `bf:menu` event, `BF.morph` open/close for the panel, and `BF.refreshVideos()`. Effect CSS goes in a clearly marked block at the end of `components.css`.

**Tech Stack:** GSAP 3.13 core + ScrollTrigger (CDN, already loaded), Lenis (desktop only, already set up). No new libraries, no React.

**Spec:** user brief (Phase 2 message) + `DESIGN.md` §7, §10.

## Global Constraints
- Ease `cubic-bezier(0.22,1,0.36,1)` ≈ GSAP `expo.out`; animate only transform / opacity / clip-path / filter.
- Reduced motion: no motion, everything visible. No JS / CDN blocked: page complete.
- Phones: every effect has a touch version or a simpler fallback. Lenis desktop-only.
- Red ≤ 10% of a screen. No logo/image/video changes. No screenshots / headless runs this round.

## Review Focus
1. Hero headline must never stay hidden: the inline guard class is removed by JS and by a 3 s timeout.
2. Carousel drag must not swallow taps: a tap opens the panel, a drag never does.
3. Resizing across 1024px must not replay the hero or duplicate reel clones.
4. Esc / backdrop / close button all run the morph-back and always end with the dialog closed and the card visible.
5. Marquee reversing direction must not stop at time 0 (start the loop far from 0).

## Tasks
- [ ] 1. Inline motion guard in all 6 `<head>`s + `data-fx-enter` on hero lede/actions.
- [ ] 2. `main.js` hooks: `bf:menu` event, `BF.morph`, Esc via `cancel`, `BF.refreshVideos`, skip basic progress when `BF.fx.progress`.
- [ ] 3. `animations.js`: split-text, scroll-velocity, count-up (odometer digits), magic-bento, circular-gallery, morph-dialog, tilt, scroll-reveal, infinite-slider (+progressive blur), magnet, stagger-menu, scroll-progress.
- [ ] 4. Effect CSS block in `components.css`.
- [ ] 5. `node --check` both JS files; update DESIGN.md §10 status and write PROGRESS.md.
