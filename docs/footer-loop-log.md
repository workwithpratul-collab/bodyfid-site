# Footer polish loop: log

Start: commit 746ba20 ("V6 rebuilt as one scaled picture"). Mobile baseline: docs/footer-loop/baseline-390.png
(taken at 746ba20 before the loop; restored from the stash `stopped ralph footer run`).
Measurements: a script reads the real glyph box of the D (Range + canvas metrics), column text extents, seal box etc.
"Letter height" (LH) = D cap top to baseline = 286.2u.

## Assumptions (the brief said: choose what best matches V6, log it, keep going)

- **A1 (item 4 vs items 3/8/10, a conflict in the checklist itself):** the seal must cut 25–30% of its height
  into the letters = 39–47u = 13.6–16.4% of LH below the letter tops. TIMINGS/EXPLORE sit under the seal in V6
  (seal spans x 416–572u, EXPLORE starts ~480u). Headings at 4–6% of LH (11–17u) would run into the seal (item 3),
  unless Timings/Explore move out from under the seal. That leaves a ≥172u gap in a row of 4 evenly spaced columns
  (item 8): with column widths of ≥660u in an 833u content box, even gaps can be at most ~57u. So items 3, 4 and 8
  can't all pass. Chosen: keep the V6 position (headings at letter top + 56u = 19.6% of LH, 14u clear of the seal).
  **Item 4 will stay FAIL**; nothing in the allowed scope can fix it without breaking 3, 8 or 10.
- **A2 (items 1/9 vs the --t rule):** with font-size N × --t, a size reaching 14px at 1024 is 15.4px at max (×1.1).
  Item 1 (headings 13–15) and item 9 (bottom row 14–15) can't both hold for a plain N × --t, so these two use
  `min(N × --t, 15px)`: headings 14px at 1024 (V6) → 15px, bottom row 15px (V6). Still --t based.
- **A3:** the logo, social circles and icons are treated like text (--t), not layout: a 75px logo / 90px circles at
  1920 read as oversized next to 18.7px text. The word, outline, seal, paddings, column gaps and map stay on --u.
- **A4:** "content edges" for item 9 = the left of the brand column and the right of the visit column (the map).
- **A5:** `.claude/ralph-loop.local.md` (loop state) is never committed; `.impeccable/hook.cache.json` is changed by a
  tooling hook, not by me: reverted each iteration, out of scope.

## Iteration 1

**Changed (footer only):**
- `--t: min(var(--u), 1.1px)`; body text 17t, headings min(14t, 15px), bottom row min(15t, 15px); logo 40t,
  socials 48t / icons 20t, hours gap 16t, heading margin 12t.
- Columns `auto auto auto auto` + `justify-content: space-between` (equal gaps at every width).
- Each column is a flex column with `min-height: --col-h` (positionFooterSeal sets it = from the headings to the
  bottom of the letters): socials `margin-top: auto`, Explore list `space-between`, map `margin-top: auto`.
- Visit column `max(288t, 280u)`; map 100% of it × 112u (39% of LH); address max 310t.
- Bottom row padding 0 48u (lines up with the content), margin-top 24u.
- js: positionFooterSeal also sets `--col-h` (cleared below 768).

**Checklist** (1024 / 1280 / 1536 / 1920):
1. PASS: body 17 / 18.7 / 18.7 / 18.7px; headings 14 / 15 / 15 / 15px; letter-spacing .14em.
2. PASS: word margins 8.7 / 10.8 / 13 / 16.3px each side, symmetric; scrollWidth overflow 0.
3. PASS: seal centre − D/Y boundary = 0px; cut 26.9% of the seal; no text overlaps it; seal → first heading 14 / 17.5 / 21 / 26.7px.
4. **FAIL** (A1): headings 19.6% of LH below the letter tops (56 / 70 / 84 / 105px).
5. PASS: socials, Join, map bottoms 2.6 / 0 / 0 / 0px from the letter bottoms.
6. PASS: label → time gap 16 / 18 / 18 / 18px, no wrap.
7. PASS: address 3 lines; map 39.1% of LH; ratio 2.6 / 2.5 / 2.5 / 2.5 (288×112, 350×140, 420×168, 525×210).
8. PASS (measured): gaps between column contents 43/42/42, 79/76/77, 125/122/123, 194/191/192px. EXPLORE sits in
   the open space right of the D / on the Y's thin left arm, not on a thick vertical stroke.
9. PASS: 15px; left 96/119/143/179 = content left; right 929/1161/1393/1741 = content right ±1.
10. PASS: 1024 composition = V6 (seal, word, column order, map under the address, © row). Differences: the address
    breaks "…Mathpurena, / Raipur, Chhattisgarh…" (288t column), the © row is inset 48u, the map is 112u tall (V6 150).
11. PASS: iter-1-390.png vs baseline-390.png: 0 changed pixels (390×1386).
12. **FAIL**, critic (Impeccable critique, single context; detector run on index.html: footer finding only
    "#CFCFCB outside DESIGN.md colours", which is the V6 colour the brief pins, so a false positive):
    "Text is now a refined size: good. But at 1920 the columns are stretched to fill the letters and read
    *unbalanced*: Explore at a ~90px pitch reads as five loose words; the brand column has a ~200px hole between
    the description and the socials; four columns, four different vertical rhythms."
13. PASS: diff only in the footer block of css/sections.css (lines 1304–1480) and positionFooterSeal in js/main.js.

**Next:** give the columns one shared vertical rhythm on wide screens instead of four different stretches.

## Iteration 2

**Tried first (failed, don't repeat):** brand column `justify-content: space-between` (logo / description / socials
spread evenly). The logo floated away from its own description: worse. Reverted.

**Changed:**
- One row pitch shared by Timings and Explore: rows are 32t tall; `--row-gap` =
  (column height − heading block − 5 rows) / 4, never under 8t. Explore uses it instead of `space-between`, and the
  Timings rows use the same gap, so Morning lines up with Programs and Evening with Trainers (within 3px).
- Brand back to iteration 1 (logo + description together, socials at the bottom).

**Checklist** (1024 / 1280 / 1536 / 1920):
1. PASS: body 17 / 18.7 / 18.7 / 18.7; headings 14 / 15 / 15 / 15; .14em.
2. PASS: word margins symmetric 8.7–16.3px; overflow 0.
3. PASS: seal centred on D/Y (0px off), cut 26.9%, no text under it, 14–26.7px clear of the headings.
4. **FAIL** (A1): 19.6% of LH (56 / 70 / 84 / 105px).
5. PASS: socials / Join / map bottoms 2.6 / 0 / 2.6px (1024) and 0 / −0.1 / 0px (wider).
6. PASS: label → time 16 / 18 / 18 / 18px, no wrap.
7. PASS: 3 lines; map 39.1% of LH; ratio 2.6 / 2.5 / 2.5 / 2.5.
8. PASS: content gaps 43/42/42, 79/76/77, 125/122/123, 194/191/192px.
9. PASS: 15px, edges = content edges (±1px).
10. PASS: 1024 as V6 (row pitch at 1024 = 42px vs V6 ~40px).
11. PASS: 390 vs baseline: 0 px in two of three captures; one capture had 3px in rows 541–543, the fixed mobile
    header's edge at screenshot time (timing), not the footer.
12. **FAIL**, critic: "1280 and 1536 now read as one deliberate grid: Timings and Explore share rows, brand and
    visit anchor the bottom corners. At 1920 the shared pitch is 90px with 18.7px text (4.8× the size): the
    Morning/Evening pair splits into two loose facts and Explore reads as five islands. Unbalanced at 1920 only."
13. PASS: diff only in the footer block (css 1304–1487) and positionFooterSeal (js 785–825).

**Next:** the 1920 looseness comes from filling ~430px of column with ~7 lines of fixed-size text. Options left:
give the leftover space to the gap between the description/address and the bottom anchors instead of the rows
(rows keep a calm pitch, still ending at the letter bottoms through the bottom anchors), or cap the pitch.
