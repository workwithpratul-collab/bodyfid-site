# BODYFID Phase 5: corrections round (plan)

Goal: fix the clipped footer word, add reel posters, redesign #stats, switch on the hero videos.

- [x] 1. Reel posters: `poster` per reel in config.js; reels.js renders a lazy cover `<img>` + `.has-poster`; CSS gradient; fallback on error (cards + slider clones).
- [x] 2. Stats: markup → `ul.stat-row` (4 / 2×2, hairlines, subgrid labels), new headline + owner comment, "10 HRS" with the odometer on the inner span, quieter placeholders, one red line.
- [x] 3. Footer: measure Anton (canvas) → fit `100cqi / 3.03`, trim the box with negative em margins; stage grid (seal row + shared cell for word + columns); copy the footer to the 5 inner pages.
- [x] 4. Hero: `HERO_VIDEOS: true`; darken the overlay's middle band for the watermark.
- [x] 5. Verify: Playwright at 1440/390 (+ reduced motion), overflow, console; screenshots of hero/#stats/footer only.
- [x] 6. Docs: DESIGN.md §16, PROGRESS.md.
