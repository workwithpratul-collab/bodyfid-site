# BODYFID Phase 3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]`.

**Goal:** Real inner pages, the guided "Find your plan" stepper, the free demo popup, brand assets, and one site config.

**Architecture:** `js/config.js` defines `window.BF_CONFIG` and loads before `main.js` on every page. `main.js` gains `initConfigLinks()` (every `[data-link]` / `[data-config]` reads the config; empty → visible "coming soon" state, never a dead link), `initImageSlots()` (`.media-ph[data-img]` gets an `<img>` only if the file loads) and `initDemoPopup()`. `form.js` owns the stepper on join.html. Header/footer are edited once in index.html and copied to the inner pages by the scratchpad generator.

**Tech Stack:** unchanged (HTML/CSS/vanilla JS, GSAP + ScrollTrigger, Lenis).

**Spec:** Phase 3 brief + DESIGN.md + PRODUCT.md.

## Global Constraints
- "free trial" → "free demo" everywhere; never a number of days.
- No invented prices, names, years, address; `.is-placeholder` for anything unconfirmed.
- Missing images: placeholder stays, never a broken image icon.
- Popup: ≥50% scroll or 25 s, never on load, once per session, no overlay, no focus steal, Esc closes, not on join.html.
- Form: 6 steps, progress bar, Back/Next, inline plain-word errors, Indian 10-digit phone, review with Edit, WhatsApp send or "coming soon" + call fallback, `?goal=` preselect. Nothing stored.
- No screenshots / headless runs.

## Review Focus
1. Empty WHATSAPP_NUMBER / PHONE → no `href="#"`, no `wa.me/?text`, visible "soon" state.
2. Phone validation accepts `98765 43210`, `+91 98765 43210`, `098765 43210`; rejects 9 digits and numbers starting 0–5.
3. Popup must not appear while the menu or a detail panel is open, and never twice in a session (sessionStorage may throw in private mode → wrap).
4. Stepper keyboard: Enter in a text field goes Next, focus moves to the new step's heading, Edit jumps back and returns to Review on Next.
5. `?goal=diet` (no matching goal) → preselect the Diet plan extra instead of failing.

## Tasks
- [x] 1. config.js + `initConfigLinks` + wording sweep + brand assets (favicons, header logo, menu/footer emblem, IG avatar; delete logo.svg / favicon.svg).
- [x] 2. `initImageSlots` + `data-img` on home and inner page slots.
- [x] 3. Inner pages (programs, trainers, membership, about) via generator.
- [x] 4. join.html stepper markup + `form.js` + CSS.
- [x] 5. Demo popup (`initDemoPopup`) + CSS.
- [x] 6. `node --check`, grep sweeps (free trial, href="#", logo.svg), DESIGN.md / PROGRESS.md / PRODUCT.md updates.
