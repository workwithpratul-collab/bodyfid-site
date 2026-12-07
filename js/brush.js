/* ==========================================================================
   brush.js — the dry-brush system

   Texture: assets/img/brand/brush-stroke-maroon.png (2396×336, maroon
   #5C1F24, real bristle streaks, ragged start, tail flicking up at the right).
   The stroke body sits in the lower part of the file (rows ≈110–330); the top
   third is only the tail flick.

   1. Home: ONE continuous stroke (combined round, docs/mockups/
      continuous-stroke-route.jpg) on a single layer at z -1 inside <main>,
      so cards and photos hide it and text paints above it. Desktop + tablet:
      the client's waypoints (x = % of each section's content box, y = px
      from the section top at 1009px, scaled by section height), centripetal
      Catmull-Rom, 42px (34px through the First Visit gap, swelling to 76px
      under FIND YOUR PLAN). Phones: an A* route around text, 26 → 44px.
      Paint: every 0.75px one thin slice of the texture, rotated to the path;
      ragged start, body passing back and forth every ~1600px (no seams),
      the flicking tail at the end. Canvas bands of 1024px; only the bands
      near the screen hold pixels. It paints in as you scroll DOWN, slightly
      ahead of the screen centre, and never un-paints. DPR ≤ 2.
   2. Inner pages: the PNG itself behind the lower half of the page h1, like
      a painted highlight, wiped open left to right on load. It always ends
      above the paragraph under the h1.

   Brush colour is texture, not accent (the 10% red rule does not count it).
   Reduced motion: the stroke is shown fully painted, the swipe without a
   wipe. The stroke needs no GSAP (its own passive scroll listener + rAF).
   ========================================================================== */

(function () {
  "use strict";

  var TEX_SRC = "assets/img/brand/brush-stroke-maroon.png";
  var TEX_W = 2396, TEX_H = 336;
  var BODY_MID = 220, BODY_H = 230;          // texel rows: centre + height of the stroke body
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var BF = (window.BF = window.BF || {});

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  // Sample an absolute M / L / Q / C path string every `step` px → [{x, y, s}]
  // (s = length so far), in plain JS, in one pass.
  function samplePath(d, step) {
    var tok = d.match(/[MLQC]|-?\d*\.?\d+(?:e-?\d+)?/gi) || [];
    var poly = [], i = 0, cmd = "", x = 0, y = 0;
    var num = function () { return parseFloat(tok[i++]); };
    while (i < tok.length) {
      if (/[MLQC]/i.test(tok[i])) cmd = tok[i++].toUpperCase();
      if (cmd === "M" || cmd === "L") { x = num(); y = num(); poly.push([x, y]); }
      else if (cmd === "Q" || cmd === "C") {
        var p = cmd === "Q" ? [x, y, num(), num(), num(), num()] : [x, y, num(), num(), num(), num(), num(), num()];
        var ex = p[p.length - 2], ey = p[p.length - 1];
        var n = Math.max(8, Math.ceil(Math.hypot(ex - x, ey - y) / 3));
        for (var k = 1; k <= n; k++) {
          var t = k / n, u = 1 - t, px, py;
          if (cmd === "Q") { px = u * u * p[0] + 2 * u * t * p[2] + t * t * p[4]; py = u * u * p[1] + 2 * u * t * p[3] + t * t * p[5]; }
          else { px = u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6]; py = u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]; }
          poly.push([px, py]);
        }
        x = ex; y = ey;
      } else break;
    }
    if (poly.length < 2) return [];
    var out = [{ x: poly[0][0], y: poly[0][1], s: 0 }], acc = 0, next = step;
    for (var j = 1; j < poly.length; j++) {
      var ax = poly[j - 1][0], ay = poly[j - 1][1], bx = poly[j][0], by = poly[j][1];
      var L = Math.hypot(bx - ax, by - ay);
      while (L > 0 && next <= acc + L) {
        var f = (next - acc) / L;
        out.push({ x: ax + (bx - ax) * f, y: ay + (by - ay) * f, s: next });
        next += step;
      }
      acc += L;
    }
    var last = poly[poly.length - 1];
    out.push({ x: last[0], y: last[1], s: acc });
    return out;
  }

  // The visual lines of an element's text, merged per line (split text gives
  // one rect per word / letter) → [{left, right, top, bottom, width, height}]
  function textLines(el) {
    var range = document.createRange(); range.selectNodeContents(el);
    var list = [].slice.call(range.getClientRects()).filter(function (r) { return r.width > 0 && r.height > 0; });
    var lines = [];
    list.sort(function (a, b) { return a.top - b.top; }).forEach(function (r) {
      var c = r.top + r.height / 2, hit = null;
      lines.forEach(function (L) { if (Math.abs(L.c - c) < Math.min(L.h, r.height) / 2) hit = L; });
      if (!hit) { hit = { c: c, h: r.height, left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity }; lines.push(hit); }
      hit.left = Math.min(hit.left, r.left); hit.right = Math.max(hit.right, r.right);
      hit.top = Math.min(hit.top, r.top); hit.bottom = Math.max(hit.bottom, r.bottom);
    });
    lines.forEach(function (L) { L.width = L.right - L.left; L.height = L.bottom - L.top; });
    return lines;
  }
  function lastLine(el) {
    var L = textLines(el);
    return L.length ? L[L.length - 1] : el.getBoundingClientRect();
  }

  var texPromise = null;
  function loadTexture() {
    if (texPromise) return texPromise;
    texPromise = new Promise(function (resolve, reject) {
      var img = new Image();
      img.decoding = "async";
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = TEX_SRC;
    });
    return texPromise;
  }

  BF.brush = { samplePath: samplePath, texture: TEX_SRC };

  /* ------------------------------------------------------------------------
     1. Home: ONE continuous stroke (docs/mockups/continuous-stroke-route.jpg)
     ------------------------------------------------------------------------ */
  // Layout landmarks of each section in the approved mockup (its own pixels,
  // 424 wide = 1009 css px; ×1009/424 below), read off the image: section
  // height, heading block [top, bottom] (null: none) and each content block
  // [top, bottom] in order. A waypoint's y is mapped piece by piece through
  // the same landmarks measured on the live page, so it keeps its place
  // relative to the headings, cards and gaps at any desktop width.
  var MOCK_K = 1009 / 424;
  var REF_LM = {
    stats: [277, [54, 104], [[133, 225]]],
    facilities: [624, [54, 101], [[137, 573]]],
    programs: [422, [67, 114], [[161, 350]]],
    "first-visit": [360, [54, 102], [[175, 261], [284, 307]]],
    coaches: [377, [54, 101], [[137, 321]]],
    results: [454, [53, 100], [[137, 400]]],
    life: [441, [54, 102], [[137, 348], [363, 385]]],
    membership: [266, null, [[81, 185]]],
    testimonials: [282, [54, 77], [[122, 207]]],
    cta: [585 / MOCK_K, [54, 97], [[137, 157], [176, 198]]]
  };
  // the live blocks of a section: children of its .container(s) and its other
  // direct children, top to bottom; the first is the heading block if any
  function liveLandmarks(sec, ref) {
    var t = sec.getBoundingClientRect().top, blocks = [];
    [].forEach.call(sec.children, function (ch) {
      if (getComputedStyle(ch).position === "absolute") return;
      if (ch.classList.contains("container")) [].forEach.call(ch.children, function (c) { blocks.push(c); });
      else blocks.push(ch);
    });
    var rects = blocks.map(function (e) { var r = e.getBoundingClientRect(); return [r.top - t, r.bottom - t]; })
      .filter(function (r) { return r[1] > r[0]; });
    var pairs = [[0, 0]], want = (ref[1] ? 1 : 0) + ref[2].length;
    if (rects.length !== want) return null;              // layout differs: fall back to height scaling
    var refBlocks = (ref[1] ? [ref[1]] : []).concat(ref[2]);
    refBlocks.forEach(function (rb, i) { pairs.push([rb[0] * MOCK_K, rects[i][0]], [rb[1] * MOCK_K, rects[i][1]]); });
    pairs.push([ref[0] * MOCK_K, sec.getBoundingClientRect().height]);
    return pairs;
  }
  function mapLM(y, P) {
    for (var i = 1; i < P.length; i++) if (y <= P[i][0] || i === P.length - 1) {
      var a = P[i - 1], c = P[i];
      return a[1] + (y - a[0]) / ((c[0] - a[0]) || 1) * (c[1] - a[1]);
    }
    return y;
  }
  // Desktop + tablet route: [x % of the section's content box width, y px from
  // the section top at 1009px, thickness px (default 42)]. Centripetal
  // Catmull-Rom through all of them, thickness eased between points.
  var ROUTE = [
    ["stats", [[-8.9, 87], [21.6, 69], [52.0, 79], [74.3, 138], [84.0, 233], [82.0, 322], [75.3, 389], [73.1, 512]]],
    ["facilities", [[73.8, 19], [81.3, 121], [85.8, 216], [82.3, 306], [61.4, 621], [38.7, 1021], [19.8, 1381]]],
    ["programs", [[32.7, 0], [61.4, 45], [83.7, 125], [86.4, 265], [78.3, 365], [51.5, 635], [25.8, 865], [38.7, 980]]],
    // 34px while threading the gap between the 2nd and 3rd steps
    ["first-visit", [[69.4, 40], [85.4, 135], [87.2, 260], [79.3, 350], [68.4, 410, 38], [66.0, 510, 34], [65.8, 630, 34], [63.4, 730, 34], [55.5, 810, 38]]],
    ["coaches", [[63.4, 49], [81.3, 114], [87.2, 224], [79.8, 319], [49.6, 554], [23.8, 794], [41.6, 879]]],
    ["results", [[75.3, 57], [87.4, 167], [86.4, 277], [64.4, 477], [41.6, 777], [29.7, 997], [51.5, 1077]]],
    ["life", [[81.3, 60], [87.2, 155], [85.2, 255], [59.5, 545], [46.6, 795], [55.5, 955]]],
    ["membership", [[58.7, 45], [58.5, 225], [58.8, 375], [59.5, 525]]],
    ["testimonials", [[73.3, 12], [84.7, 132], [83.7, 242], [69.4, 402], [53.5, 562], [25.8, 647]]],
    // swells to 76px for the final segment under FIND YOUR PLAN
    ["cta", [[6.9, 91], [5.2, 191], [12.9, 238, 56], [33.4, 219, 76], [57.0, 209, 76], [79.1, 198, 76], [92.2, 173, 76]]]
  ];
  var T_BASE = 42;
  var ROUTER = { phone: [26, 44], tablet: [34, 60] };     // router thickness: body, swell under FIND YOUR PLAN
  var REPEAT = 1600;                                     // px of path per pass of the texture
  var TAPER_IN = 0.02;
  var BAND = 1024;                                       // canvas tile height (css px)

  // Text, buttons and chips the stroke must not cross, and the opaque boxes
  // (cards, photos, panels) that hide it. Read in the final pose of the
  // entrance effects. Text that sits on a cover is dropped (the stroke under
  // that cover is hidden anyway). Rects in <main> coordinates.
  function readLayout(main, mr) {
    var covers = [], obst = [];
    var off = function (r) { return { l: r.left - mr.left, t: r.top - mr.top, r: r.right - mr.left, b: r.bottom - mr.top }; };
    var secs = [].slice.call(main.querySelectorAll("section")).filter(function (s) { return s.id && s.id !== "hero"; });
    secs.forEach(function (sec) {
      [].slice.call(sec.querySelectorAll("*")).forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.width < 40 || r.height < 40) return;
        var tag = el.tagName, cs;
        if (tag === "IMG" || tag === "VIDEO" || tag === "IFRAME") { covers.push(off(r)); return; }
        cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none") return;
        var m = /rgba?\(([^)]+)\)/.exec(cs.backgroundColor), a = m ? m[1].split(",") : null;
        if (a && (a.length < 4 || parseFloat(a[3]) > 0.9)) covers.push(off(r));
      });
      var walk = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, null), node, range = document.createRange();
      var clipCache = new Map();
      var clipOf = function (el) {                         // visible box of el: its clipping ancestors, intersected
        if (!el || el === sec) return null;
        if (clipCache.has(el)) return clipCache.get(el);
        var up = clipOf(el.parentElement), cs = getComputedStyle(el), c = up;
        if (cs.overflowX !== "visible" || cs.overflowY !== "visible") {
          var r = el.getBoundingClientRect(), o = { l: r.left, t: r.top, r: r.right, b: r.bottom };
          c = up ? { l: Math.max(up.l, o.l), t: Math.max(up.t, o.t), r: Math.min(up.r, o.r), b: Math.min(up.b, o.b) } : o;
        }
        clipCache.set(el, c);
        return c;
      };
      while ((node = walk.nextNode())) {
        if (!/\S/.test(node.nodeValue)) continue;
        var host = node.parentElement;
        if (host.closest("[hidden], .sr-only, .visually-hidden")) continue;
        var clip = clipOf(host);
        range.selectNodeContents(node);
        [].forEach.call(range.getClientRects(), function (r) {
          if (r.width <= 1 || r.height <= 1) return;
          var q = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
          if (clip) { q.left = Math.max(q.left, clip.l); q.top = Math.max(q.top, clip.t); q.right = Math.min(q.right, clip.r); q.bottom = Math.min(q.bottom, clip.b); }
          if (q.right - q.left > 1 && q.bottom - q.top > 1) obst.push(off(q));
        });
      }
      [].forEach.call(sec.querySelectorAll(".btn, .chip, button, input, select, textarea, [role='button']"), function (el) {
        var r = el.getBoundingClientRect(); if (r.width > 1 && r.height > 1) obst.push(off(r));
      });
    });
    var inside = function (o) { return covers.some(function (c) { return o.l >= c.l - 1 && o.r <= c.r + 1 && o.t >= c.t - 1 && o.b <= c.b + 1; }); };
    return { covers: covers, obst: obst.filter(function (o) { return !inside(o); }) };
  }

  // Phones: a simplified route through the stacked layout. It swings between
  // ~15% and ~85% of the width in the gaps between sections and finds its way
  // down each section on a grid (A*) around text, buttons and chips — passing
  // behind cards and photos is allowed (they hide it). The grid path is then
  // pulled tight and smoothed; any smoothed bit that touches text falls back
  // to the grid path there.
  function phoneRoute(main, mr, vw, lay, T_PHONE, T_PHONE_END) {
    var C = 6, R = T_PHONE / 2 + 7;                       // grid cell, clearance from text
    var secOf = function (id) { var s = document.getElementById(id); if (!s) return null; var r = s.getBoundingClientRect(); return { t: r.top - mr.top, b: r.bottom - mr.top }; };
    var ids = ["stats", "facilities", "programs", "first-visit", "coaches", "results", "life", "membership", "testimonials", "cta"];
    var S0 = secOf("stats"), cta = document.getElementById("cta-title");
    if (!S0 || !cta) return null;
    var cr = cta.getBoundingClientRect(), cbox = { l: cr.left - mr.left, t: cr.top - mr.top, w: cr.width, h: cr.height };
    // the grid runs 6 cells (36px) past each screen edge: where a full-width
    // block of text leaves no gap, the stroke slips off screen and back
    var y0 = S0.t, y1 = cbox.t + cbox.h * 1.1, PADC = 6, cols = Math.ceil(vw / C) + 2 * PADC, rows = Math.ceil((y1 - y0) / C) + 1;
    var block = new Uint8Array(cols * rows);
    lay.obst.forEach(function (o) {
      var c0 = Math.max(0, Math.floor((o.l - R) / C) + PADC), c1 = Math.min(cols - 1, Math.ceil((o.r + R) / C) + PADC);
      var r0 = Math.max(0, Math.floor((o.t - R - y0) / C)), r1 = Math.min(rows - 1, Math.ceil((o.b + R - y0) / C));
      for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) block[r * cols + c] = 1;
    });
    var free = function (x, y) {
      var c = Math.round(x / C) + PADC, r = Math.round((y - y0) / C);
      if (c < 0 || c >= cols || r < 0 || r >= rows) return r >= 0 && r < rows;   // off the sides: allowed
      return !block[r * cols + c];
    };
    var snap = function (p) {                              // nearest free cell
      for (var d = 0; d < 40; d++) for (var dy = -d; dy <= d; dy++) for (var dx = -d; dx <= d; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== d) continue;
        var x = p.x + dx * C, y = p.y + dy * C;
        if (x > 4 && x < vw - 4 && free(x, y)) return { x: x, y: y };
      }
      return p;
    };
    // targets: start off the left edge, then alternate 85% / 15% at each section boundary
    var T = [{ x: -0.06 * vw, y: S0.t + 34 }], side = 1;
    ids.slice(1, -1).forEach(function (id) { var s = secOf(id); if (s) { T.push(snap({ x: (side ? 0.85 : 0.15) * vw, y: s.t })); side = 1 - side; } });
    // the final swell comes in from just off the left edge, under the heading
    var end = { x: Math.min(cbox.l - 0.06 * cbox.w, -16), y: cbox.t + cbox.h * 1.1 };
    T.push(end);

    function astar(a, b) {                                 // 8-neighbour A* on the grid between two targets
      var ca = Math.max(0, Math.min(cols - 1, Math.round(a.x / C) + PADC)), ra = Math.round((a.y - y0) / C);
      var cb = Math.max(0, Math.min(cols - 1, Math.round(b.x / C) + PADC)), rb = Math.round((b.y - y0) / C);
      var rlo = Math.max(0, Math.min(ra, rb) - 40), rhi = Math.min(rows - 1, Math.max(ra, rb) + 40);
      var H = rhi - rlo + 1, N = H * cols, g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
      var idx = function (r, c) { return (r - rlo) * cols + c; };
      // pull toward the straight swing a → b (in cells), so the stroke crosses
      // the width behind cards instead of hugging an edge; text still wins
      var swing = function (r, c) { var f = rb === ra ? 1 : Math.max(0, Math.min(1, (r - ra) / (rb - ra))); return Math.abs(c - (ca + (cb - ca) * f)) * 0.03; };
      var open = [[0, ra, ca]]; g[idx(ra, ca)] = 0;
      var push = function (e) { open.push(e); var i = open.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (open[p][0] <= e[0]) break; open[i] = open[p]; i = p; } open[i] = e; };
      var pop = function () {
        var top = open[0], last = open.pop();
        if (open.length) { var i = 0; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < open.length && open[l][0] < (m === i ? last[0] : open[m][0])) m = l; if (r < open.length && open[r][0] < (m === i ? last[0] : open[m][0])) m = r; if (m === i) break; open[i] = open[m]; i = m; } open[i] = last; }
        return top;
      };
      var hit = -1;
      while (open.length) {
        var cur = pop(), r = cur[1], c = cur[2], k = idx(r, c);
        if (closed[k]) continue; closed[k] = 1;
        if (r === rb && c === cb) { hit = k; break; }
        for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
          if (!dr && !dc) continue;
          var nr = r + dr, nc = c + dc;
          if (nr < rlo || nr > rhi || nc < 0 || nc >= cols) continue;
          var nk = idx(nr, nc);
          if (closed[nk] || (block[nr * cols + nc] && Math.hypot(nr - rb, nc - cb) > 4)) continue;
          var ng = g[k] + (dr && dc ? 1.4142 : 1) * (nc < PADC || nc >= cols - PADC ? 1.8 : 1) + swing(nr, nc);   // off screen only when needed
          if (ng < g[nk]) { g[nk] = ng; from[nk] = k; push([ng + Math.hypot(nr - rb, nc - cb), nr, nc]); }
        }
      }
      if (hit < 0) return [a, b];
      var out = [];
      for (var q = hit; q >= 0; q = from[q]) out.push({ x: (q % cols - PADC) * C, y: y0 + (Math.floor(q / cols) + rlo) * C });
      out.reverse(); out[0] = a; out[out.length - 1] = b;
      return out;
    }
    var grid = [T[0]];
    for (var i = 1; i < T.length; i++) grid = grid.concat(astar(T[i - 1], T[i]).slice(1));

    var clear = function (p, q) {                          // straight line p→q stays clear of text
      var n = Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 3);
      for (var k = 0; k <= n; k++) { var t = k / n; if (!free(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t)) return false; }
      return true;
    };
    // pull tight (keep each target: they set the swing), max 420px per leg
    var keep = [0], isT = {};
    T.forEach(function (t) { var j = grid.indexOf(t); if (j >= 0) isT[j] = 1; });
    var at = 0;
    while (at < grid.length - 1) {
      var nx = at + 1;
      for (var j = at + 2; j < grid.length; j++) {
        if (Math.hypot(grid[j].x - grid[at].x, grid[j].y - grid[at].y) > 420 || !clear(grid[at], grid[j])) break;
        nx = j; if (isT[j]) break;
      }
      for (var t2 = at + 1; t2 < nx; t2++) if (isT[t2]) { nx = t2; break; }
      keep.push(nx); at = nx;
    }
    // smooth; where the curve touches text, put the grid points of that leg back
    for (var pass = 0; pass < 8; pass++) {
      var P = keep.map(function (k) { return grid[k]; }), bad = {};
      var dense = catmullW(P.map(function (p) { return { x: p.x, y: p.y, w: T_PHONE }; }));
      dense.forEach(function (d) { if (!free(d.x, d.y)) bad[Math.floor(d.seg)] = 1; });
      var segs = Object.keys(bad);
      if (!segs.length) break;
      var next = [];
      keep.forEach(function (k, n) {
        next.push(k);
        if (bad[n] && n + 1 < keep.length) { var m = Math.floor((k + keep[n + 1]) / 2); if (m !== k && m !== keep[n + 1]) next.push(m); }
      });
      if (next.length === keep.length) break;
      keep = next;
    }
    var pts = keep.map(function (k) { return { x: grid[k].x, y: grid[k].y, w: T_PHONE }; });
    // final segment under FIND YOUR PLAN (box shares of the h2), swelling to 44px
    [[0.26, 1.02, (T_PHONE + T_PHONE_END) / 2], [0.60, 0.97, T_PHONE_END], [0.92, 0.9, T_PHONE_END], [1.06, 0.74, T_PHONE_END]].forEach(function (p) {
      pts.push({ x: cbox.l + p[0] * cbox.w, y: cbox.t + p[1] * cbox.h, w: p[2] });
    });
    pts[pts.length - 5].w = T_PHONE + 4;
    return pts;
  }

  // Desktop: the client's waypoints, nudged only where the stroke would touch
  // text, a button or a chip on this layout (the live columns sit a little
  // off the mockup's). Each pass pushes the nearest waypoint away from what
  // it touches by the overlap (+4px); up to 10 passes. The final swell under
  // FIND YOUR PLAN (below cutY) is behind the letters by design.
  function nudgeRoute(P, obst, cutY) {
    for (var pass = 0; pass < 10; pass++) {
      var D = catmullW(P), mv = P.map(function () { return null; }), any = false;
      for (var i = 0; i < D.length; i += 2) {
        var d = D[i]; if (d.y > cutY) break;
        var r = d.w / 2 + 4;
        for (var j = 0; j < obst.length; j++) {
          var o = obst[j];
          if (d.x < o.l - r || d.x > o.r + r || d.y < o.t - r || d.y > o.b + r) continue;
          var nx = d.x - Math.max(o.l, Math.min(d.x, o.r)), ny = d.y - Math.max(o.t, Math.min(d.y, o.b)), len = Math.hypot(nx, ny), vx, vy;
          if (len >= r) continue;
          if (len < 0.01) { var goL = d.x - o.l < o.r - d.x; vx = goL ? -(d.x - o.l + r) : (o.r - d.x + r); vy = 0; }
          else { vx = nx / len * (r - len); vy = ny / len * (r - len); }
          var k = Math.max(0, Math.min(P.length - 1, Math.round(d.seg)));
          if (!mv[k] || Math.hypot(vx, vy) > Math.hypot(mv[k][0], mv[k][1])) mv[k] = [vx, vy];
          any = true;
        }
      }
      if (!any) break;
      P = P.map(function (p, k) { return mv[k] ? { x: p.x + mv[k][0] * 1.15, y: p.y + mv[k][1] * 1.15, w: p.w } : p; });
    }
    return P;
  }

  // Centripetal Catmull-Rom through {x, y, w} → dense points with the
  // thickness eased between waypoints, and seg = index of the leg (+ t).
  function catmullW(P) {
    var pts = [P[0]].concat(P, [P[P.length - 1]]), out = [{ x: P[0].x, y: P[0].y, w: P[0].w, seg: 0 }];
    function tj(t, a, b) { return t + Math.pow(Math.hypot(b.x - a.x, b.y - a.y) || 0.01, 0.5); }
    for (var i = 1; i < pts.length - 2; i++) {
      var p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2];
      var t0 = 0, t1 = tj(t0, p0, p1), t2 = tj(t1, p1, p2), t3 = tj(t2, p2, p3);
      var steps = Math.max(2, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 4));
      for (var k = 1; k <= steps; k++) {
        var f = k / steps, t = t1 + (t2 - t1) * f;
        var a1x = (t1 - t) / (t1 - t0) * p0.x + (t - t0) / (t1 - t0) * p1.x, a1y = (t1 - t) / (t1 - t0) * p0.y + (t - t0) / (t1 - t0) * p1.y;
        var a2x = (t2 - t) / (t2 - t1) * p1.x + (t - t1) / (t2 - t1) * p2.x, a2y = (t2 - t) / (t2 - t1) * p1.y + (t - t1) / (t2 - t1) * p2.y;
        var a3x = (t3 - t) / (t3 - t2) * p2.x + (t - t2) / (t3 - t2) * p3.x, a3y = (t3 - t) / (t3 - t2) * p2.y + (t - t2) / (t3 - t2) * p3.y;
        var b1x = (t2 - t) / (t2 - t0) * a1x + (t - t0) / (t2 - t0) * a2x, b1y = (t2 - t) / (t2 - t0) * a1y + (t - t0) / (t2 - t0) * a2y;
        var b2x = (t3 - t) / (t3 - t1) * a2x + (t - t1) / (t3 - t1) * a3x, b2y = (t3 - t) / (t3 - t1) * a2y + (t - t1) / (t3 - t1) * a3y;
        var e = f * f * (3 - 2 * f);
        out.push({
          x: (t2 - t) / (t2 - t1) * b1x + (t - t1) / (t2 - t1) * b2x,
          y: (t2 - t) / (t2 - t1) * b1y + (t - t1) / (t2 - t1) * b2y,
          w: p1.w + (p2.w - p1.w) * e, seg: i - 1 + f
        });
      }
    }
    return out;
  }

  function initStroke() {
    var main = document.querySelector("main");
    if (!main) return;
    var host = document.createElement("div");
    host.className = "brush-strokes";
    host.setAttribute("aria-hidden", "true");
    main.insertBefore(host, main.firstChild);
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var STEP = 0.75, img = null;
    // g = geometry, tiles = canvas bands, head = samples painted (float),
    // goal = furthest sample reached (only ever grows: no un-painting)
    var st = { g: null, tiles: [], head: 0, goal: 0, frac: 0, raf: 0, tex: null };
    BF.brushStroke = st;

    function geometry(mr, vw) {
      // desktop (≥ 1024) follows the client's route; the stacked tablet and
      // phone layouts get the router
      var phone = vw < 1024, P = [], lay = null, RT = vw < 768 ? ROUTER.phone : ROUTER.tablet;
      main.classList.add("brush-measuring");
      try {
        if (phone) { lay = readLayout(main, mr); P = phoneRoute(main, mr, vw, lay, RT[0], RT[1]) || []; }
        else {
          ROUTE.forEach(function (sec) {
            var el = document.getElementById(sec[0]); if (!el) return;
            var r = el.getBoundingClientRect(), box = (el.querySelector(".container") || el).getBoundingClientRect();
            var ref = REF_LM[sec[0]], lm = liveLandmarks(el, ref), ky = r.height / (ref[0] * MOCK_K);
            sec[1].forEach(function (p) {
              var y = lm ? mapLM(p[1], lm) : p[1] * ky;
              P.push({ x: box.left - mr.left + p[0] / 100 * box.width, y: r.top - mr.top + y, w: p[2] || T_BASE });
            });
          });
          lay = readLayout(main, mr);
          var ct = document.getElementById("cta-title");
          P = nudgeRoute(P, lay.obst, ct ? ct.getBoundingClientRect().top - mr.top - 4 : 1e9);
        }
      } finally { main.classList.remove("brush-measuring"); }
      if (P.length < 2) return null;
      // dense curve → even samples every STEP px, with thickness
      var D = catmullW(P), xs = [], ys = [], ws = [], ss = [], acc = 0, next = 0;
      for (var i = 1; i < D.length; i++) {
        var a = D[i - 1], b = D[i], L = Math.hypot(b.x - a.x, b.y - a.y);
        while (L > 0 && next <= acc + L) {
          var f = (next - acc) / L;
          xs.push(a.x + (b.x - a.x) * f); ys.push(a.y + (b.y - a.y) * f); ws.push(a.w + (b.w - a.w) * f); ss.push(next);
          next += STEP;
        }
        acc += L;
      }
      var n = xs.length, total = acc, Tmax = 0;
      var g = {
        n: n, L: total, phone: phone, lay: lay, pts: P,
        xs: new Float32Array(xs), ys: new Float32Array(ys), an: new Float32Array(n), us: new Float32Array(n),
        th: new Float32Array(n), du: new Float32Array(n), pm: new Float32Array(n)
      };
      // texture u along the path: ragged start → body passes back and forth
      // (one pass per ~REPEAT px, so it never shows a seam) → the flicking tail
      var U0 = 0.16 * TEX_W, U1 = 0.84 * TEX_W;
      var headL = Math.min(300, total * 0.04), tailL = Math.min(420, total * 0.05, vw * 0.3), midL = Math.max(1, total - headL - tailL);
      var passes = Math.max(1, Math.round(midL / REPEAT)); if (passes % 2 === 0) passes += 1;   // odd: the body ends where the tail starts
      var per = midL / passes, maxY = -1e9;
      for (var j = 0; j < n; j++) {
        var s = ss[j], u;
        if (s < headL) u = s / headL * U0;
        else if (s > total - tailL) u = U1 + (s - (total - tailL)) / tailL * (TEX_W - U1);
        else { var ph = (s - headL) / per, k = Math.floor(ph), fr = ph - k; u = U0 + (k % 2 ? 1 - fr : fr) * (U1 - U0); }
        g.us[j] = Math.min(TEX_W - 1, Math.max(0, u));
        var q = Math.min(n - 1, j + 2), o = Math.max(0, j - 2);
        g.an[j] = Math.atan2(ys[q] - ys[o], xs[q] - xs[o]);
        var t = s / total, sc = t < TAPER_IN ? 0.35 + 0.65 * (function (v) { return v * v * (3 - 2 * v); })(t / TAPER_IN) : 1;
        g.th[j] = ws[j] * sc;
        Tmax = Math.max(Tmax, ws[j]);
        maxY = Math.max(maxY, ys[j]); g.pm[j] = maxY;      // prefix max of y: head lookup by scroll
      }
      for (var m = 0; m < n; m++) g.du[m] = Math.abs(g.us[Math.min(n - 1, m + 1)] - g.us[m]) || STEP / REPEAT * (U1 - U0);
      g.Tmax = Tmax; g.pad = Tmax * 1.15;
      return g;
    }

    function makeTex(g) {
      var k = g.Tmax / BODY_H * dpr, c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(TEX_W * k)); c.height = Math.max(1, Math.round(TEX_H * k));
      var x = c.getContext("2d");
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
      x.drawImage(img, 0, 0, c.width, c.height);
      return { c: c, k: k, cy: BODY_MID * k };
    }

    // tiles: one band of BAND px each, as wide as the stroke is in that band;
    // only the bands near the screen hold pixels (memory stays small on phones)
    function makeTiles(g, W) {
      var nb = Math.ceil((g.pm[g.n - 1] + g.pad) / BAND) + 1, T = [];
      for (var b = 0; b < nb; b++) T.push({ b: b, top: b * BAND, x0: 1e9, x1: -1e9, cv: null, ctx: null, live: false });
      for (var i = 0; i < g.n; i += 4) {
        var lo = Math.max(0, Math.floor((g.ys[i] - g.pad) / BAND)), hi = Math.min(nb - 1, Math.floor((g.ys[i] + g.pad) / BAND));
        for (var b2 = lo; b2 <= hi; b2++) { T[b2].x0 = Math.min(T[b2].x0, g.xs[i] - g.pad); T[b2].x1 = Math.max(T[b2].x1, g.xs[i] + g.pad); }
      }
      return T.filter(function (t) { return t.x1 > t.x0; }).map(function (t) {
        t.x0 = Math.max(0, Math.floor(t.x0)); t.x1 = Math.min(W, Math.ceil(t.x1));
        t.w = Math.max(1, t.x1 - t.x0); t.h = BAND;
        return t;
      });
    }

    function paintInto(t, a, b) {
      var g = st.g, tex = st.tex, ctx = t.ctx, top = t.top - g.pad, bot = t.top + t.h + g.pad;
      var th = tex.c.height, cy = tex.cy, dw = STEP * dpr + 0.9;
      for (var i = a; i < b; i++) {
        var y = g.ys[i]; if (y < top || y > bot) continue;
        var co = Math.cos(g.an[i]), si = Math.sin(g.an[i]), s = g.th[i] / g.Tmax;
        var sw = Math.max(0.6, g.du[i] * tex.k), sx = Math.min(g.us[i] * tex.k, tex.c.width - sw);
        ctx.setTransform(co, si, -si, co, (g.xs[i] - t.x0) * dpr, (y - t.top) * dpr);
        ctx.drawImage(tex.c, sx, 0, sw, th, 0, -cy * s, dw, th * s);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    function realize(t) {
      if (t.live) return;
      if (!t.cv) { t.cv = document.createElement("canvas"); host.appendChild(t.cv); }
      t.cv.width = Math.round(t.w * dpr); t.cv.height = Math.round(t.h * dpr);
      t.cv.style.cssText = "left:" + t.x0 + "px;top:" + t.top + "px;width:" + t.w + "px;height:" + t.h + "px";
      t.ctx = t.cv.getContext("2d"); t.live = true; t.painted = 0;
      paintInto(t, 0, Math.floor(st.head)); t.painted = Math.floor(st.head);
    }
    function release(t) {
      if (!t.live) return;
      t.cv.width = 0; t.cv.height = 0; t.cv.style.display = "none"; t.ctx = null; t.live = false;
    }

    var mainTop = 0;
    function headFor(y) {                                   // last sample whose path so far stays above y
      var g = st.g, lo = 0, hi = g.n - 1;
      if (g.pm[0] > y) return 0;
      while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (g.pm[mid] <= y) lo = mid; else hi = mid - 1; }
      return lo + 1;
    }
    function view() {
      var vh = window.innerHeight, top = window.scrollY - mainTop;
      return { top: top, vh: vh };
    }
    function tick() {
      st.raf = 0;
      var g = st.g; if (!g) return;
      var v = view(), lo = v.top - v.vh * 0.75, hi = v.top + v.vh * 1.75;
      st.tiles.forEach(function (t) { if (st.hold || (t.top + t.h > lo && t.top < hi)) realize(t); else release(t); });
      if (st.head < st.goal) {
        var step = Math.max(6, (st.goal - st.head) * 0.14);   // brush-like catch-up
        var h0 = Math.floor(st.head);
        st.head = Math.min(st.goal, st.head + step);
        var h1 = Math.floor(st.head);
        if (h1 > h0) st.tiles.forEach(function (t) { if (t.live) { paintInto(t, Math.max(h0, t.painted), h1); t.painted = Math.max(t.painted, h1); } });
        st.frac = st.head / g.n;
        if (st.head < st.goal) st.raf = requestAnimationFrame(tick);
      }
    }
    function onScroll() {
      var g = st.g; if (!g) return;
      var v = view();
      // the head runs slightly ahead of the screen centre; it only ever grows
      var want = reduce ? g.n : headFor(v.top + v.vh * 0.62);
      if (want > st.goal) st.goal = want;
      if (!st.raf) st.raf = requestAnimationFrame(tick);
    }

    function build() {
      st.tiles.forEach(function (t) { release(t); if (t.cv) t.cv.remove(); });
      var mr = main.getBoundingClientRect(), vw = main.clientWidth;
      mainTop = mr.top + window.scrollY;
      var keepFrac = st.frac;
      var g = geometry(mr, vw);
      st.g = g; st.tiles = [];
      if (!g) return;
      st.tex = makeTex(g);
      st.tiles = makeTiles(g, vw);
      // keep the painted progress across rebuilds
      st.head = st.goal = reduce ? g.n : Math.min(g.n, Math.round(keepFrac * g.n));
      st.frac = st.head / g.n;
      st.built = true; st.width = vw;
      onScroll();
    }

    // Test hook: hold every band at once (for a full-page screenshot)
    st.showAll = function () { st.tiles.forEach(realize); st.hold = true; };

    // Test hook: samples that come within the stroke's half-width of text,
    // buttons or chips (the final swell under FIND YOUR PLAN is by design).
    st.check = function () {
      var g = st.g; if (!g) return null;
      var mr = main.getBoundingClientRect();
      main.classList.add("brush-measuring");
      var lay; try { lay = readLayout(main, mr); } finally { main.classList.remove("brush-measuring"); }
      var cta = document.getElementById("cta-title").getBoundingClientRect(), ct = cta.top - mr.top - 4;
      var hits = [], vw = main.clientWidth;
      for (var i = 0; i < g.n; i += 3) {
        var x = g.xs[i], y = g.ys[i], r = g.th[i] / 2;
        if (y > ct) break;
        if (x < -r || x > vw + r) continue;
        lay.obst.forEach(function (o) {
          var dx = Math.max(o.l - x, 0, x - o.r), dy = Math.max(o.t - y, 0, y - o.b);
          if (dx * dx + dy * dy < r * r) hits.push({ i: i, x: Math.round(x), y: Math.round(y), o: [Math.round(o.l), Math.round(o.t), Math.round(o.r), Math.round(o.b)] });
        });
      }
      var groups = {};
      hits.forEach(function (h) { var k = h.o.join(","); (groups[k] = groups[k] || { o: h.o, n: 0, x: h.x, y: h.y }).n++; });
      return { hits: hits.length, groups: Object.keys(groups).map(function (k) { return groups[k]; }), first: hits.slice(0, 12), n: g.n, L: Math.round(g.L), tiles: st.tiles.length, live: st.tiles.filter(function (t) { return t.live; }).length };
    };

    var lastW = 0, lastH = 0, timer = 0;
    function rebuild(force) {
      var W = main.clientWidth, H = main.scrollHeight;
      if (!force && W === lastW && Math.abs(H - lastH) < 4) return;
      lastW = W; lastH = H;
      build();
    }
    function soon() { clearTimeout(timer); timer = setTimeout(rebuild, 250); }

    var started = false;
    function start() {
      if (started) return; started = true;
      loadTexture().then(function (im) {
        img = im;
        rebuild(true);
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", soon);
        if ("ResizeObserver" in window) new ResizeObserver(soon).observe(main);
        BF.rebuildBrush = function () { rebuild(true); };
      }, function () { /* texture missing: no stroke, nothing else breaks */ });
    }
    // build once the layout has settled (fonts + images + entrance effects)
    var go = function () { setTimeout(start, 400); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (started) soon(); });
  }

  /* ------------------------------------------------------------------------
     2. Inner pages: the texture behind the lower half of the page h1
     ------------------------------------------------------------------------ */
  function initHeadingSwipe() {
    var h1 = document.querySelector(".page-hero h1");
    if (!h1) return;
    var hero = h1.closest(".page-hero");
    var para = h1.nextElementSibling;
    var el = document.createElement("div");
    el.className = "brush-swipe" + (reduce ? "" : " is-hidden");
    el.setAttribute("aria-hidden", "true");
    hero.insertBefore(el, hero.firstChild);
    var shown = reduce;
    var ROT = -1.5;                                          // degrees, rising to the right like the tail
    var BODY_TOP = 0.33, BODY_BOT = 0.98;                    // stroke body inside the PNG (share of height)

    function place() {
      // measure the h1 and the paragraph in their final pose (their entrance
      // animations move them while this runs; nothing is painted meanwhile)
      hero.classList.add("brush-measuring");
      try { measure(); } finally { hero.classList.remove("brush-measuring"); }
    }
    function measure() {
      var hr = hero.getBoundingClientRect();
      var lines = textLines(h1);
      if (!lines.length) return;
      var last = lines[lines.length - 1];
      var wide = 0; lines.forEach(function (L) { wide = Math.max(wide, L.width); });
      var fs = parseFloat(getComputedStyle(h1).fontSize);
      // Anton capitals: baseline ≈ line centre + 0.44em, cap height ≈ 0.875em
      var base = last.top + last.height / 2 + fs * 0.42;
      var w = Math.max(last.width * 0.9, wide * 0.76);
      w = Math.min(w, hr.width - (last.left - hr.left) + fs * 0.1);
      var tilt = 2;                                          // pivot is the left end: the box only rises to the right
      var limit = para ? para.getBoundingClientRect().top - 6 : hr.bottom;
      var bodyTop = base - fs * 0.4;                         // lower half of the letters
      var bodyBot = Math.min(base + fs * 0.12, limit - tilt);
      if (bodyBot - bodyTop < fs * 0.25) bodyTop = bodyBot - fs * 0.25;
      var hgt = (bodyBot - bodyTop) / (BODY_BOT - BODY_TOP);
      var top = bodyTop - hgt * BODY_TOP;
      el.style.width = w.toFixed(1) + "px";
      el.style.height = hgt.toFixed(1) + "px";
      el.style.transform = "translate(" + (last.left - hr.left - fs * 0.12).toFixed(1) + "px," + (top - hr.top).toFixed(1) + "px) rotate(" + ROT + "deg)";
      BF.brushSwipe = { bottom: top + hgt * BODY_BOT, limit: limit, w: w, h: hgt };
    }
    function reveal() {
      place();
      if (shown) return;
      shown = true;
      void el.offsetWidth;
      el.classList.add("is-drawing");
      requestAnimationFrame(function () { el.classList.remove("is-hidden"); });
    }
    var w0 = window.innerWidth, timer = 0;
    function start() { setTimeout(reveal, 250); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
    window.addEventListener("resize", function () {
      if (window.innerWidth === w0) return; w0 = window.innerWidth;
      clearTimeout(timer); timer = setTimeout(place, 150);
    });
  }

  function boot() {
    if (BF.brushBooted) return; BF.brushBooted = true;
    if (document.body.hasAttribute("data-brush-stroke")) initStroke();
    initHeadingSwipe();
  }
  if (document.readyState === "complete") boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
