# BODYFID Phase 1 (Foundation + Structure) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A complete, static, mobile-first mockup of the BODYFID site (home + 5 pages) with every section, video slot and Phase 2 effect hook in place, but no scroll effects yet.

**Architecture:** Plain HTML pages share one header/footer block (copied between `<!-- SHARED:HEADER -->` / `<!-- SHARED:FOOTER -->` markers). CSS is split into tokens → base → components → sections. JS is split by responsibility: `main.js` (UI behaviour), `animations.js` (GSAP/Lenis setup only), `form.js` (Phase 3 stub).

**Tech Stack:** HTML5, CSS custom properties, vanilla JS (ES2020, no modules so it runs from `file://`), GSAP 3 + ScrollTrigger and Lenis from jsDelivr CDN, Google Fonts (Anton, Inter 400/500).

**Spec:** the client brief pasted at session start + `DESIGN.md` (written in Task 1).

## Global Constraints

- Colors only from tokens: graphite #18191B, surface #37393D, white #F6F5F2, gray #B8B8B5, red #C9474F, red-light #E06A71, red-button #B53F47.
- Red ≤ ~10% of any screen; never red text on `--surface`; `--red` only for text ≥ 24px.
- Anton = headlines/stat numbers, uppercase, 2-5 words. Inter 400/500 = everything else.
- Hero headline 48px mobile → 96-120px desktop; body 16px mobile → 18px desktop.
- No frameworks, no Tailwind, no build step. No lorem ipsum, no invented facts (unknown numbers shown as marked placeholders).
- Video paths exactly: `assets/video/hero-1.mp4`, `hero-2.mp4`, `hero-3.mp4`, `hero-mobile.mp4`, `transformation-main.mp4`, `transformation-2.mp4`, `transformation-3.mp4`, `life-1.mp4`…`life-4.mp4`.
- Phones load only `hero-mobile.mp4` in the hero.
- Every Phase 2 effect gets a `data-fx="<name>"` hook; no effect is built now.
- Accessible: skip link, focus-visible rings, alt/aria-labels, `prefers-reduced-motion`.

## Review Focus

1. Video files missing (the current state) → placeholder box stays visible, no broken video icon, no console error spam.
2. Phone at 390px / 320px → no horizontal overflow; sticky bottom bar never covers the footer content.
3. Keyboard only → menu and detail panels open, trap focus, close on Esc, return focus to the trigger.
4. `prefers-reduced-motion: reduce` → no autoplaying video, no marquee motion, no Lenis smoothing.
5. Page opened from `file://` (no server) → layout, fonts and JS still work (no ES modules, no external `<use>` sprites).

---

### Task 1: Design system docs
**Files:** Create `DESIGN.md`, `PRODUCT.md`.
- [ ] DESIGN.md: tokens, type scale, spacing, radius, components, section list, Phase 2 effects map (with `data-fx` names), rules.
- [ ] PRODUCT.md: audience, mode (Persuade), tone, assumptions labelled.

### Task 2: CSS foundation
**Files:** Create `css/tokens.css`, `css/base.css`, `css/components.css`, `css/sections.css`.
**Produces:** classes `.container`, `.btn`, `.btn--primary|--ghost|--sm`, `.h-display`, `.h-section`, `.media-ph`, `.video-slot`, `.card`, `.panel` (dialog), `.site-header`, `.mobile-menu`, `.bottom-bar`, `.progress-bar`.
- [ ] Verify: 390px and 1440px screenshots show no overflow.

### Task 3: Home page markup (sections 1-14 in brief order)
**Files:** Create `index.html`, `assets/img/logo.svg`, `assets/img/favicon.svg`, `assets/icons/*.svg`.
- [ ] Every section present with `id`, real copy, placeholders marked with `.is-placeholder`.

### Task 4: Behaviour
**Files:** Create `js/main.js`, `js/animations.js`, `js/form.js`.
**Produces:** `window.BF = { lenis, prefersReducedMotion, isDesktop }` (from animations.js); `initVideoSlots()`, `initMenu()`, `initPanels()`, `initProgress()`, `initHeader()` in main.js.
- [ ] Video slot: `<div class="video-slot" data-video-src data-video-mode="ambient|tap" data-video-media="desktop|mobile|all">`; JS injects `<video>` only for matching media; on `loadeddata` → `.is-ready`; on `error` → remove video, keep placeholder.
- [ ] Panels: native `<dialog>` filled from the card's `<template data-panel-content>`.
- [ ] Verify Review Focus 1-4 in a headless browser.

### Task 5: Other pages
**Files:** Create `programs.html`, `trainers.html`, `membership.html`, `about.html`, `join.html` (same header/footer, `aria-current="page"` on own link).
- [ ] join.html holds the `data-stepper` mount + step outline for Phase 3.

### Task 6: Verify + report
- [ ] Screenshots at 390 and 1440; Impeccable detector; fix; summarise.
