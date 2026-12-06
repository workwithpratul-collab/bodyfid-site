/* ==========================================================================
   brush.js — the dry-brush system (polish round)

   Texture: assets/img/brand/brush-stroke-maroon.png (2396×336, maroon
   #5C1F24, real bristle streaks, ragged start, tail flicking up at the right).
   The stroke body sits in the lower part of the file (rows ≈110–330); the top
   third is only the tail flick.

   1. Home: one stroke snakes down the page behind the content, from below
      the hero to the "Find your plan" CTA, which it underlines.
      Route: every line of text that sits directly on the page is a hard
      obstacle; photos, buttons and cards are very expensive to cross (the
      stroke only slips behind one when it spans the full width). Full-width
      empty bands (the gaps between blocks) are found on a grid, and the
      stroke crosses the page in them, switching sides each time: it enters
      from the left edge, sweeps right above a heading, runs down the right
      side, comes back left through the next gap, and so on. A* joins the
      crossings; the result is string-pulled, its corners rounded and checked
      against the text again (BF.brushSnake.check must be 0).
      Paint: the PNG is laid ALONG the path on <canvas> tiles: every ~0.75px
      one thin vertical slice of the texture is drawn, rotated to the path
      tangent, so the bristles follow the curves. The ragged start and the
      flicking tail keep their own proportions (the tail lands under "FIND
      YOUR PLAN"); the long middle of the texture is mirrored back and forth
      so it never shows a seam. Only new slices are painted as you scroll;
      scrolling back up repaints the tiles that changed. Only tiles near the
      viewport exist (memory stays small on phones). devicePixelRatio ≤ 2.
   2. Inner pages: the PNG itself behind the lower half of the page h1, like
      a painted highlight, wiped open left to right on load. It always ends
      above the paragraph under the h1.

   Brush colour is texture, not accent (the 10% red rule does not count it).
   Reduced motion: the snake is shown fully drawn, the swipe without a wipe.
   Runs first (before GSAP); GSAP only smooths the scroll scrub, and without
   it the snake simply shows fully drawn.
   ========================================================================== */

(function () {
  "use strict";

  var TEX_SRC = "assets/img/brand/brush-stroke-maroon.png";
  var TEX_W = 2396, TEX_H = 336;
  var BODY_MID = 220, BODY_H = 230;          // texel rows: centre + height of the stroke body
  var HEAD_END = 300, TAIL_START = 1500;     // texel columns: ragged start | middle | tail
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
     1. Home: the snake
     ------------------------------------------------------------------------ */
  function initSnake() {
    var main = document.querySelector("main");
    var cta = document.querySelector("#cta .cta-big__title");
    var startAfter = document.querySelector(".marquee") || document.querySelector("#hero");
    if (!main || !cta || !startAfter) return;

    var host = document.createElement("div");
    host.className = "brush-snake";
    host.setAttribute("aria-hidden", "true");
    main.insertBefore(host, main.firstChild);

    var state = { built: false, n: 0, head: 0, total: 1, marks: [], tiles: {} };
    BF.brushSnake = state;

    var coverCache = new Map();
    // the opaque box or photo between this element and <main>, or null
    function isCover(e) {
      var tag = e.tagName;
      if (tag === "IMG" || tag === "PICTURE" || tag === "VIDEO") return true;
      var cs = getComputedStyle(e);
      var bg = cs.backgroundColor.match(/[\d.]+/g) || [];
      var alpha = bg.length === 4 ? +bg[3] : bg.length === 3 ? 1 : 0;
      return cs.backgroundImage !== "none" || alpha > 0.6;
    }
    // the outermost opaque box or photo between this element and <main>, or null
    function coverOf(el) {
      var chain = [], v = null;
      for (var e = el; e && e !== main; e = e.parentElement) {
        if (coverCache.has(e)) { v = coverCache.get(e); break; }
        chain.push(e);
      }
      for (var i = chain.length - 1; i >= 0; i--) {
        if (!v && isCover(chain[i])) v = chain[i];
        coverCache.set(chain[i], v);
      }
      return v;
    }

    var SKIP = ".brush-snake, #hero, .marquee, template, [hidden], .sr-only";
    function collect(mainRect, startY) {
      var text = [], boxes = [], seen = new Set();
      // measure headings in their final pose: the scroll-reveal headings are
      // rotated / shifted until they scroll in (no paint happens in between)
      main.classList.add("brush-measuring");
      function addBox(el) {
        if (!el || seen.has(el)) return; seen.add(el);
        var r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2 || r.bottom - mainRect.top < startY - 80) return;
        boxes.push({ x0: r.left - mainRect.left, x1: r.right - mainRect.left, y0: r.top - mainRect.top, y1: r.bottom - mainRect.top, el: el });
      }
      var walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      var range = document.createRange();
      while (walker.nextNode()) {
        var node = walker.currentNode;
        if (!node.nodeValue.trim()) continue;
        var el = node.parentElement;
        if (!el || el.closest(SKIP)) continue;
        var cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none") continue;
        var cover = coverOf(el);
        if (cover) { addBox(cover); continue; }        // the whole card / photo is the obstacle
        var fs = parseFloat(cs.fontSize) || 16;
        // glyph band: Anton capitals span 0.875em (measured), Inter caps +
        // descenders ≈ 1.1em; centred on the line box
        var anton = /Anton/.test(cs.fontFamily);
        var glyph = fs * (anton ? 0.9 : 1.1), lift = anton ? fs * 0.02 : 0;
        range.selectNodeContents(node);
        var list = range.getClientRects();
        for (var i = 0; i < list.length; i++) {
          var r = list[i];
          if (r.width < 1 || r.height < 1) continue;
          var cy = r.top + r.height / 2 - mainRect.top - lift;
          var h = Math.min(r.height, glyph);
          if (cy + h / 2 < startY - 40) continue;
          text.push({ x0: r.left - mainRect.left, x1: r.right - mainRect.left, y0: cy - h / 2, y1: cy + h / 2, el: el });
        }
      }
      // photos, video slots and buttons without a covering card
      [].forEach.call(main.querySelectorAll("img, picture, video, iframe, .btn, button, input, select, textarea, [data-slot], .video-slot"), function (el) {
        if (el.closest(SKIP)) return;
        var c = coverOf(el);
        addBox(c || el);
      });
      main.classList.remove("brush-measuring");
      return { text: text, boxes: boxes };
    }

    // binary min-heap on two flat arrays (keys f, values n)
    function Heap() { this.f = []; this.n = []; this.size = 0; }
    Heap.prototype.push = function (n, f) {
      var F = this.f, Nn = this.n, i = this.size++;
      while (i > 0) {
        var p = (i - 1) >> 1;
        if (F[p] <= f) break;
        F[i] = F[p]; Nn[i] = Nn[p]; i = p;
      }
      F[i] = f; Nn[i] = n;
    };
    Heap.prototype.pop = function () {
      var F = this.f, Nn = this.n, top = Nn[0], size = --this.size;
      if (size > 0) {
        var f = F[size], n = Nn[size], i = 0;
        for (;;) {
          var l = 2 * i + 1;
          if (l >= size) break;
          var m = (l + 1 < size && F[l + 1] < F[l]) ? l + 1 : l;
          if (F[m] >= f) break;
          F[i] = F[m]; Nn[i] = Nn[m]; i = m;
        }
        F[i] = f; Nn[i] = n;
      }
      return top;
    };

    // build() is a generator: layout is read up front, then the search
    // yields every few thousand steps so it runs in small slices (no long
    // task on phones). runBuild() drives it.
    function* build() {
      var mainRect = main.getBoundingClientRect();
      var W = main.clientWidth, H = main.scrollHeight;
      var phone = W < 768;
      var tablet = !phone && W < 1024;
      var C = phone ? 4 : tablet ? 6 : 10;               // grid cell (px)
      var T = phone ? 36 : tablet ? 48 : 60;             // stroke thickness
      var half = T / 2;
      var pad = half + (phone ? 12 : tablet ? 8 : 10);    // clearance from text (phones: also closes the thin gaps between columns)
      var boxPad = half + (phone ? 2 : 6);
      // the grid reaches past both screen edges, so the stroke can ride the
      // edge with part of its width off screen (narrow phone gutters)
      var OX = Math.ceil((T + C * 2) / C) * C;
      var startRect = startAfter.getBoundingClientRect();
      var startY = startRect.bottom - mainRect.top + (phone ? 40 : 64);

      // underline: centred in the gap between the letters of the title and
      // the letters of the line below (from CSS boxes: the split-text
      // letters may still be mid-animation)
      // (layout boxes, not getBoundingClientRect: the title is rotated
      // during its scroll reveal, which makes its client box taller)
      function layoutTop(el) { var y = 0; for (var e = el; e && e !== main; e = e.offsetParent) y += e.offsetTop; return y; }
      var ccs = getComputedStyle(cta);
      var ctaFs = parseFloat(ccs.fontSize), ctaLh = parseFloat(ccs.lineHeight) || ctaFs;
      var glyphBottom = layoutTop(cta) + cta.offsetHeight - parseFloat(ccs.paddingBottom) - Math.max(0, ctaLh - ctaFs * 0.875) / 2;
      var ledeEl = cta.nextElementSibling, ledeTop = glyphBottom + T * 2;
      if (ledeEl) {
        var lcs = getComputedStyle(ledeEl), lfs = parseFloat(lcs.fontSize), llh = parseFloat(lcs.lineHeight) || lfs * 1.5;
        ledeTop = layoutTop(ledeEl) + parseFloat(lcs.paddingTop) + Math.max(0, llh - lfs * 1.1) / 2;
      }
      var ctaLine = lastLine(cta);
      var underY = (glyphBottom + ledeTop) / 2;
      state.under = { gap: Math.round(ledeTop - glyphBottom), y: Math.round(underY) };
      var underX0 = ctaLine.left - mainRect.left - (phone ? 10 : 28);
      var underX1 = ctaLine.right - mainRect.left + (phone ? 10 : 28);

      var T0 = performance.now(), tm = {};
      var got = collect(mainRect, startY), text = got.text, boxes = got.boxes;
      tm.collect = performance.now() - T0;
      var cols = Math.ceil((W + 2 * OX) / C), rows = Math.ceil((underY + 200) / C);
      var N = cols * rows;
      var blocked = new Uint8Array(N), soft = new Uint8Array(N);
      function colOf(x) { return Math.floor((x + OX) / C); }
      function xOf(c) { return (c + 0.5) * C - OX; }
      function mark(arr, x0, y0, x1, y1) {
        var c0 = Math.max(0, colOf(x0)), c1 = Math.min(cols - 1, colOf(x1));
        var r0 = Math.max(0, Math.floor(y0 / C)), r1 = Math.min(rows - 1, Math.floor(y1 / C));
        for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) arr[r * cols + c] = 1;
      }
      text.forEach(function (t) { mark(blocked, t.x0 - pad, t.y0 - pad, t.x1 + pad, t.y1 + pad); });
      boxes.forEach(function (b) { mark(soft, b.x0 - boxPad, b.y0 - boxPad, b.x1 + boxPad, b.y1 + boxPad); });
      // the centre line stays within half a stroke of the screen
      var edgeIn = phone ? -2 : 2;                            // phones: the centre line may sit a stroke-half off screen
      mark(blocked, -OX - C, 0, -half + edgeIn, rows * C);
      mark(blocked, W + half - edgeIn, 0, W + OX + C, rows * C);
      mark(blocked, -OX, 0, W + OX, startY - C);              // nothing above the start
      (function carve() {                                     // underline corridor stays open
        var c0 = Math.max(0, colOf(underX0 - T)), c1 = Math.min(cols - 1, colOf(underX1 + T));
        var r0 = Math.max(0, Math.floor((underY - 2) / C)), r1 = Math.min(rows - 1, Math.floor((underY + 2) / C));
        for (var rr = r0; rr <= r1; rr++) for (var cc = c0; cc <= c1; cc++) { blocked[rr * cols + cc] = 0; soft[rr * cols + cc] = 0; }
      })();

      // distance to the nearest obstacle (BFS, capped) → step cost
      var dist = new Uint8Array(N).fill(255), q = [];
      for (var i = 0; i < N; i++) if (blocked[i] || soft[i]) { dist[i] = 0; q.push(i); }
      var CAP = phone ? 8 : tablet ? 10 : 12;
      for (var h = 0; h < q.length; h++) {
        var cur = q[h], dc = dist[cur]; if (dc >= CAP) continue;
        var cc = cur % cols, cr = (cur - cc) / cols;
        if (cc > 0 && dist[cur - 1] > dc + 1) { dist[cur - 1] = dc + 1; q.push(cur - 1); }
        if (cc < cols - 1 && dist[cur + 1] > dc + 1) { dist[cur + 1] = dc + 1; q.push(cur + 1); }
        if (cr > 0 && dist[cur - cols] > dc + 1) { dist[cur - cols] = dc + 1; q.push(cur - cols); }
        if (cr < rows - 1 && dist[cur + cols] > dc + 1) { dist[cur + cols] = dc + 1; q.push(cur + cols); }
      }
      var costOf = new Float32Array(CAP + 1);
      for (var ci = 0; ci <= CAP; ci++) costOf[ci] = 1 + (ci >= CAP ? 0 : 5 / (1 + ci));
      var SOFT = 40;                                          // behind a photo / card: only when there is no way round
      tm.grid = performance.now() - T0;

      // Full-width empty bands: rows where nothing sits between the edges
      var cL = colOf(0), cR = colOf(W);
      var bands = [], run = -1;
      for (var r = 0; r <= rows; r++) {
        var free = r < rows;
        if (free) for (var c = cL; c <= cR; c++) { var k = r * cols + c; if (blocked[k] || soft[k]) { free = false; break; } }
        if (free && run < 0) run = r;
        if (!free && run >= 0) { bands.push({ y0: run * C, y1: r * C }); run = -1; }
      }
      // pick crossings: a little apart from each other, never inside the CTA
      var minGap = phone ? 200 : tablet ? 240 : 240;
      var picks = [], lastY = -Infinity;
      bands.forEach(function (b) {
        var y = (b.y0 + b.y1) / 2;
        if (y < startY || y > underY - (phone ? 180 : 240)) return;
        if (y - lastY < minGap) return;
        picks.push(y); lastY = y;
      });

      // Serpentine: enter at the left edge, cross, run down the side, cross back…
      var xL = phone ? -half * 0.35 : W * 0.045, xR = phone ? W + half * 0.35 : W * 0.955;
      var way = [], side = 0;
      picks.forEach(function (y, idx) {
        var a = side ? xR : (idx === 0 ? -half * 0.6 : xL), b = side ? xL : xR;
        way.push({ x: a, y: y }, { x: b, y: y });
        side = 1 - side;
      });
      if (!way.length) way.push({ x: -half * 0.6, y: startY });
      way.push({ x: underX0, y: underY });

      var gS = new Float32Array(N), fromS = new Int32Array(N), closedS = new Uint8Array(N);
      function nearestFree(x, y) {
        var c = Math.min(cols - 1, Math.max(0, colOf(x))), r = Math.min(rows - 1, Math.max(0, Math.floor(y / C)));
        if (!blocked[r * cols + c]) return r * cols + c;
        for (var rad = 1; rad < 200; rad++) {
          for (var dr = -rad; dr <= rad; dr++) for (var dc2 = -rad; dc2 <= rad; dc2++) {
            if (Math.max(Math.abs(dr), Math.abs(dc2)) !== rad) continue;
            var rr = r + dr, c2 = c + dc2;
            if (rr < 0 || rr >= rows || c2 < 0 || c2 >= cols) continue;
            if (!blocked[rr * cols + c2]) return rr * cols + c2;
          }
        }
        return -1;
      }
      var DX = [1, -1, 0, 0, 1, -1, 1, -1], DY = [0, 0, 1, -1, 1, 1, -1, -1];
      var DL = [1, 1, 1, 1, 1.414, 1.414, 1.414, 1.414];
      function* astar(a, b) {
        var g = gS.fill(Infinity), from = fromS.fill(-1), closed = closedS.fill(0);
        var bc = b % cols, br = (b - bc) / cols;
        var heap = new Heap(); g[a] = 0; heap.push(a, 0);
        var guard = 0;
        while (heap.size && guard++ < 600000) {
          if ((guard & 2047) === 0) yield;
          var cur = heap.pop();
          if (cur === b) break;
          if (closed[cur]) continue; closed[cur] = 1;
          var cc = cur % cols, cr = (cur - cc) / cols, gc = g[cur];
          for (var k = 0; k < 8; k++) {
            var nc = cc + DX[k], nr = cr + DY[k];
            if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
            var ni = nr * cols + nc;
            if (blocked[ni] || closed[ni]) continue;
            var ng = gc + DL[k] * (costOf[dist[ni] > CAP ? CAP : dist[ni]] + (soft[ni] ? SOFT : 0));
            if (ng < g[ni]) {
              g[ni] = ng; from[ni] = cur;
              var hx = nc > bc ? nc - bc : bc - nc, hy = nr > br ? nr - br : br - nr;
              heap.push(ni, ng + (hx > hy ? hx + 0.414 * hy : hy + 0.414 * hx));
            }
          }
        }
        if (from[b] === -1 && a !== b) return null;
        var path = [b];
        while (path[path.length - 1] !== a) path.push(from[path[path.length - 1]]);
        return path.reverse().map(function (i) { var c = i % cols; return { x: xOf(c), y: ((i - c) / cols + 0.5) * C }; });
      }
      function clear(p0, p1) {                               // line of sight (no text, no box)
        var n = Math.ceil(Math.hypot(p1.x - p0.x, p1.y - p0.y) / (C / 2));
        for (var i = 0; i <= n; i++) {
          var x = p0.x + (p1.x - p0.x) * i / n, y = p0.y + (p1.y - p0.y) * i / n;
          var c = colOf(x), r = Math.floor(y / C);
          if (c < 0 || c >= cols || r < 0 || r >= rows) return false;
          var k = r * cols + c;
          if (blocked[k] || soft[k]) return false;
        }
        return true;
      }
      function pull(pts) {                                   // string pulling
        var out = [pts[0]], i = 0;
        while (i < pts.length - 1) {
          var j = pts.length - 1;
          while (j > i + 1 && !clear(pts[i], pts[j])) j--;
          out.push(pts[j]); i = j;
        }
        return out;
      }

      var cells = way.map(function (w) { return nearestFree(w.x, w.y); });
      var line = [], dbg = [];
      var at = cells[0];
      for (var k = 1; k < cells.length; k++) {
        if (at < 0 || cells[k] < 0) { dbg.push("nofree"); if (at < 0) at = cells[k]; continue; }
        var seg = yield* astar(at, cells[k]);
        dbg.push(seg ? seg.length : "skip");
        if (!seg) continue;
        var legs = seg.length > 2 ? pull(seg) : seg;
        line = line.concat(line.length ? legs.slice(1) : legs);
        at = cells[k];
      }
      tm.astar = performance.now() - T0;
      if (line.length < 2) return false;
      // first point: start just past the left edge so the ragged start enters the screen
      line[0] = { x: Math.min(line[0].x, -half * 0.6), y: line[0].y };
      state.debug = { bands: bands.length, picks: picks.map(Math.round), segs: dbg };

      // rounded corners; shrink a corner if the curve would touch text
      var R = phone ? 48 : tablet ? 90 : 150;
      function cornerPath(pts, radii) {
        var d = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
        for (var i = 1; i < pts.length - 1; i++) {
          var a = pts[i - 1], b = pts[i], c = pts[i + 1];
          var l1 = Math.hypot(b.x - a.x, b.y - a.y), l2 = Math.hypot(c.x - b.x, c.y - b.y);
          var r = Math.min(radii[i], l1 / 2, l2 / 2);
          var p1 = { x: b.x + (a.x - b.x) * r / l1, y: b.y + (a.y - b.y) * r / l1 };
          var p2 = { x: b.x + (c.x - b.x) * r / l2, y: b.y + (c.y - b.y) * r / l2 };
          d += "L" + p1.x.toFixed(1) + " " + p1.y.toFixed(1) + "Q" + b.x.toFixed(1) + " " + b.y.toFixed(1) + " " + p2.x.toFixed(1) + " " + p2.y.toFixed(1);
        }
        var e = pts[pts.length - 1];
        return d + "L" + e.x.toFixed(1) + " " + e.y.toFixed(1);
      }
      function bucketize(list, m) {
        var B = 64, out = [];
        list.forEach(function (t) {
          var o = { x0: t.x0 - m, x1: t.x1 + m, y0: t.y0 - m, y1: t.y1 + m, el: t.el };
          for (var b = Math.max(0, Math.floor(o.y0 / B)); b <= Math.floor(o.y1 / B); b++) (out[b] = out[b] || []).push(o);
        });
        return function (pt) {
          var l = out[Math.floor(pt.y / B)];
          if (!l) return null;
          for (var i = 0; i < l.length; i++) { var t = l[i]; if (pt.x > t.x0 && pt.x < t.x1 && pt.y > t.y0 && pt.y < t.y1) return t; }
          return null;
        };
      }
      var hits = bucketize(text, half + 2);
      var hitsBox = bucketize(boxes, half - 2);
      var radii = line.map(function () { return R; });
      var d, samples;
      for (var attempt = 0; attempt < 6; attempt++) {
        d = cornerPath(line, radii);
        samples = samplePath(d, phone ? 6 : 8);
        var bad = false;
        for (var si = 0; si < samples.length; si++) {
          if (hits(samples[si])) {
            bad = true;
            var best = 1, bd = Infinity;
            for (var v = 1; v < line.length - 1; v++) { var dd = Math.hypot(line[v].x - samples[si].x, line[v].y - samples[si].y); if (dd < bd) { bd = dd; best = v; } }
            radii[best] = attempt >= 4 ? 0 : radii[best] / 2;
          }
        }
        if (!bad) break;
      }
      tm.corners = performance.now() - T0;

      // the underline: a gentle sweep under "Find your plan" (only when the
      // line really got there)
      if (at === cells[cells.length - 1]) {
        var mid = (underX0 + underX1) / 2, sag = phone ? 3 : 6;
        d += "Q" + mid.toFixed(1) + " " + (underY + sag).toFixed(1) + " " + underX1.toFixed(1) + " " + (underY - sag).toFixed(1);
      }
      var STEP = 0.75;
      samples = samplePath(d, STEP);
      yield;

      // tangent angle per sample (smoothed over ±3px)
      var n = samples.length, total = samples[n - 1].s;
      var ang = new Float32Array(n), xs = new Float32Array(n), ys = new Float32Array(n), us = new Float32Array(n), du = new Float32Array(n);
      for (var j = 0; j < n; j++) {
        var A = samples[Math.max(0, j - 4)], Bp = samples[Math.min(n - 1, j + 4)];
        ang[j] = Math.atan2(Bp.y - A.y, Bp.x - A.x);
        xs[j] = samples[j].x; ys[j] = samples[j].y;
      }
      // texture column per sample: start and tail at their own scale (k px
      // per texel), the middle mirrored back and forth, a whole number of
      // half-cycles so both joins are seamless
      var kpx = T / BODY_H;
      var headLen = HEAD_END * kpx, tailLen = (TEX_W - TAIL_START) * kpx;
      var midLen = total - headLen - tailLen, span = TAIL_START - HEAD_END;
      var halves = 1, stretch = 1;
      if (midLen > 0) {
        halves = Math.max(1, Math.round(midLen / (span * kpx * 2.2)));
        if (halves % 2 === 0) halves += 1;                    // odd: the middle ends at TAIL_START
        stretch = midLen / (span * kpx * halves);
      }
      for (var j2 = 0; j2 < n; j2++) {
        var s = samples[j2].s, u, dd2;
        if (midLen <= 0) { u = s / total * TEX_W; dd2 = STEP / total * TEX_W; }
        else if (s < headLen) { u = s / kpx; dd2 = STEP / kpx; }
        else if (s > total - tailLen) { u = TAIL_START + (s - (total - tailLen)) / kpx; dd2 = STEP / kpx; }
        else {
          var m = (s - headLen) / (kpx * stretch), cyc = m % (2 * span);
          u = HEAD_END + (cyc < span ? cyc : 2 * span - cyc); dd2 = STEP / (kpx * stretch);
        }
        us[j2] = Math.min(TEX_W - 0.5, u); du[j2] = dd2;
      }

      // draw-head lookup: the furthest point reached at a given page depth
      var marks = [], maxY = -Infinity;
      for (var j3 = 0; j3 < n; j3 += 8) { maxY = Math.max(maxY, ys[j3]); marks.push([maxY, j3]); }
      marks.push([Math.max(maxY, ys[n - 1]), n - 1]);

      // checks (must stay 0 for text; boxes = where it slips behind a photo/card)
      var badN = 0, behind = 0, badEl = [];
      for (var j4 = 0; j4 < n; j4 += 4) {
        var pt = { x: xs[j4], y: ys[j4] }, t = hits(pt);
        if (t) { badN++; if (badEl.length < 4) badEl.push((t.el.className || t.el.tagName) + " / " + t.el.textContent.trim().slice(0, 24)); }
        if (hitsBox(pt)) behind++;
      }
      tm.done = performance.now() - T0;

      return {
        W: W, H: H, T: T, n: n, total: total, xs: xs, ys: ys, ang: ang, us: us, du: du, marks: marks,
        check: badN, behind: behind, badEl: badEl, nText: text.length, nBox: boxes.length, boxList: boxes.map(function (b) { return (b.el.className || b.el.tagName).toString().slice(0, 30) + " " + Math.round(b.x0) + "," + Math.round(b.y0) + "-" + Math.round(b.x1) + "," + Math.round(b.y1); }), timing: tm, kpx: kpx, ended: at === cells[cells.length - 1]
      };
    }

    /* ---- painting --------------------------------------------------------- */
    var TILE = 512, dpr = Math.min(2, window.devicePixelRatio || 1);
    var geo = null, tex = null, img = null, tileIdx = [];

    function makeTex() {
      // the texture pre-scaled once to the stroke size (smooth downscale, so
      // the thin bristles do not shimmer)
      var k = geo.kpx * dpr;
      var c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(TEX_W * k)); c.height = Math.max(1, Math.round(TEX_H * k));
      var x = c.getContext("2d");
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
      x.drawImage(img, 0, 0, c.width, c.height);
      tex = { c: c, k: k, cy: BODY_MID * k };
    }
    function indexTiles() {
      // which samples touch which tile (with a stroke's reach either side)
      tileIdx = [];
      var reach = geo.T * 1.2, count = Math.ceil(geo.H / TILE);
      for (var t = 0; t < count; t++) tileIdx.push([]);
      for (var i = 0; i < geo.n; i++) {
        var y = geo.ys[i];
        var t0 = Math.max(0, Math.floor((y - reach) / TILE)), t1 = Math.min(count - 1, Math.floor((y + reach) / TILE));
        for (var t2 = t0; t2 <= t1; t2++) tileIdx[t2].push(i);
      }
    }
    function paint(tile, a, b) {
      var list = tileIdx[tile.i]; if (!list || !list.length || b <= a) return;
      var lo = 0, hi = list.length;                          // first index >= a
      while (lo < hi) { var mid = (lo + hi) >> 1; if (list[mid] < a) lo = mid + 1; else hi = mid; }
      var ctx = tile.ctx, top = tile.i * TILE, k = tex.k, th = tex.c.height, cy = tex.cy;
      var dw = 0.75 * dpr + 0.9;
      for (var j = lo; j < list.length; j++) {
        var i = list[j]; if (i >= b) break;
        var an = geo.ang[i], co = Math.cos(an), si = Math.sin(an);
        ctx.setTransform(co, si, -si, co, geo.xs[i] * dpr, (geo.ys[i] - top) * dpr);
        var sx = geo.us[i] * k, sw = Math.max(0.6, geo.du[i] * k);
        if (sx + sw > tex.c.width) sx = tex.c.width - sw;
        ctx.drawImage(tex.c, sx, 0, sw, th, 0, -cy, dw, th);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    function sync(tile) {
      if (tile.upto === state.head) return;
      if (tile.upto < state.head) paint(tile, tile.upto, state.head);
      else { tile.ctx.clearRect(0, 0, tile.cv.width, tile.cv.height); paint(tile, 0, state.head); }
      tile.upto = state.head;
    }
    function updateTiles() {
      if (!geo || !tex) return;
      var vh = window.innerHeight, top = -main.getBoundingClientRect().top;
      var t0 = Math.max(0, Math.floor((top - vh * 0.5) / TILE));
      var t1 = Math.min(tileIdx.length - 1, Math.floor((top + vh * 1.5) / TILE));
      if (state.all) { t0 = 0; t1 = tileIdx.length - 1; }      // checks only: paint every tile
      var tiles = state.tiles;
      Object.keys(tiles).forEach(function (key) {
        var i = +key;
        if (i < t0 || i > t1) { tiles[key].cv.width = 0; tiles[key].cv.remove(); delete tiles[key]; }
      });
      for (var i = t0; i <= t1; i++) {
        if (!tileIdx[i].length) continue;
        if (!tiles[i]) {
          var cv = document.createElement("canvas");
          cv.width = Math.round(geo.W * dpr); cv.height = Math.round(TILE * dpr);
          cv.style.width = geo.W + "px"; cv.style.height = TILE + "px"; cv.style.top = i * TILE + "px";
          host.appendChild(cv);
          tiles[i] = { i: i, cv: cv, ctx: cv.getContext("2d"), upto: 0 };
        }
        sync(tiles[i]);
      }
    }
    function setHead(p) {
      if (!geo) return;
      state.head = Math.max(0, Math.min(geo.n, Math.round(p * geo.n)));
      Object.keys(state.tiles).forEach(function (k) { sync(state.tiles[k]); });
    }

    // progress at the current scroll: the head sits 75% down the screen
    function target() {
      var headY = -main.getBoundingClientRect().top + window.innerHeight * 0.75;
      var m = geo.marks, lo = 0, hi = m.length - 1;
      if (!m.length || headY < m[0][0]) return 0;
      while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (m[mid][0] <= headY) lo = mid; else hi = mid - 1; }
      return m[lo][1] / geo.n;
    }

    var quick = null, proxy = { p: 0 }, frame = 0;
    function onScroll() {
      if (frame) return;
      frame = requestAnimationFrame(function () {
        frame = 0;
        if (!geo) return;
        updateTiles();
        if (reduce || !window.gsap) { setHead(1); return; }
        var t = target();
        if (!quick) quick = window.gsap.quickTo(proxy, "p", { duration: 0.45, ease: "power2.out", onUpdate: function () { setHead(proxy.p); } });
        quick(t);
      });
    }

    function install(g) {
      geo = g;
      host.style.height = g.H + "px";
      Object.keys(state.tiles).forEach(function (k) { state.tiles[k].cv.width = 0; state.tiles[k].cv.remove(); });
      state.tiles = {};
      makeTex(); indexTiles();
      state.built = true; state.n = g.n; state.total = g.total; state.check = g.check; state.behind = g.behind; state.nText = g.nText; state.nBox = g.nBox; state.boxList = g.boxList;
      state.badEl = g.badEl; state.timing = g.timing; state.stroke = g.T; state.ended = g.ended;
      state.head = (reduce || !window.gsap) ? g.n : Math.round((quick ? proxy.p : (proxy.p = target())) * g.n);
      updateTiles();
      onScroll();
    }

    var lastW = 0, lastH = 0, timer = 0, job = 0;
    function rebuild(force) {
      var W = main.clientWidth, H = main.scrollHeight;
      if (!force && W === lastW && Math.abs(H - lastH) < 4) return;
      lastW = W; lastH = H;
      coverCache = new Map();
      clearTimeout(job);                                     // a newer build replaces a running one
      var it = build();
      (function step() {
        var t0 = performance.now();
        for (;;) {
          var r = it.next();
          if (r.done) { if (r.value) install(r.value); return; }
          if (performance.now() - t0 > 12) break;
        }
        job = setTimeout(step, 0);
      })();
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
      }, function () { /* texture missing: no snake, nothing else breaks */ });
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
    if (document.body.hasAttribute("data-brush-snake")) initSnake();
    initHeadingSwipe();
  }
  if (document.readyState === "complete") boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
