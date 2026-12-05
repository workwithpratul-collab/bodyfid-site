/* ==========================================================================
   brush.js — the dark-red dry-brush system (final round)

   1. Brush geometry: one centre line → 5–9 "bristle" strokes with their own
      wobble, width, opacity and dry ends. That is the dry-brush texture: built
      once per layout, never filtered or re-generated per frame.
   2. Page transitions: an internal link click sweeps a brush across the
      screen, the next page loads under it and the brush wipes away.
      Skipped for same-page anchors, other sites, new tabs, modifier clicks
      and reduced motion. Navigation never depends on it: if anything fails
      the browser just follows the link.
   3. Home: one stroke snakes down the page behind the content, from below
      the hero to the "Find your plan" CTA, which it underlines. It draws with
      scroll and un-draws on the way back up.
      Routing: every line of text that sits directly on the page is an
      obstacle; the stroke is found with A* on a coarse grid (cost rises near
      text), string-pulled, its corners rounded, then checked again against
      the text. It lives at z-index -1 inside <main>, so it is always under
      cards, photos and buttons anyway.
   4. Inner pages: a short swipe painted behind the page h1 on load.

   Colour #5C1F24 (deep maroon, darker than --red): texture, not accent.
   Reduced motion: strokes shown fully drawn, no transitions.
   Runs first (before GSAP); GSAP is only used for the scroll scrub, and
   without it the snake simply shows fully drawn.
   ========================================================================== */

(function () {
  "use strict";

  var BRUSH = "#5C1F24";
  var BRUSH_LIGHT = "#74303A";
  var SVGNS = "http://www.w3.org/2000/svg";
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var BF = (window.BF = window.BF || {});

  /* ------------------------------------------------------------------------
     1. Brush geometry
     ------------------------------------------------------------------------ */
  function rng(seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  // smooth 1-D value noise in [-1, 1]
  function noise(seed, scale) {
    var r = rng(seed), lattice = [];
    for (var i = 0; i < 4096; i++) lattice.push(r() * 2 - 1);
    return function (t) {
      var x = t / scale, i0 = Math.floor(x), f = x - i0;
      var a = lattice[((i0 % 4096) + 4096) % 4096], b = lattice[(((i0 + 1) % 4096) + 4096) % 4096];
      var u = f * f * (3 - 2 * f);
      return a + (b - a) * u;
    };
  }

  // Sample an SVG path "d" every `step` px → [{x, y, s}] (s = length so far).
  // Absolute M / L / Q / C paths (all this file makes) are sampled in plain
  // JS in one pass: getPointAtLength is slow on long paths (each call walks
  // the path from the start), which made the phone build take seconds.
  function samplePath(d, step) {
    var tok = d.match(/[MLQC]|-?\d*\.?\d+(?:e-?\d+)?/gi);
    if (tok && !/[^MLQC\d\s,.\-e]/i.test(d)) {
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
      if (poly.length > 1) {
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
    }
    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden");
    var p = document.createElementNS(SVGNS, "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
    document.body.appendChild(svg);
    var len = p.getTotalLength(), pts = [];
    for (var s = 0; s <= len; s += step) { var q = p.getPointAtLength(s); pts.push({ x: q.x, y: q.y, s: s }); }
    var e = p.getPointAtLength(len); pts.push({ x: e.x, y: e.y, s: len });
    svg.remove();
    return pts;
  }

  // Bristle recipe: offset across the stroke (−0.5…0.5 of width), width
  // factor, opacity, lighter tone?
  var BRISTLES_FULL = [
    [0, 0.44, 0.96, 0], [-0.2, 0.3, 0.9, 0], [0.21, 0.3, 0.9, 0],
    [-0.35, 0.16, 0.78, 0], [0.36, 0.15, 0.75, 0],
    [-0.46, 0.07, 0.5, 0], [0.47, 0.06, 0.45, 0],
    [-0.08, 0.08, 0.55, 1], [0.13, 0.06, 0.5, 1]
  ];
  var BRISTLES_LITE = [
    [0, 0.5, 0.96, 0], [-0.24, 0.3, 0.88, 0], [0.25, 0.3, 0.86, 0],
    [-0.44, 0.1, 0.55, 0], [0.1, 0.1, 0.55, 1]
  ];

  /* Build bristle <path>s for a centre line.
     opts: width, seed, lite, taperIn, taperOut (px) */
  function bristles(pts, opts) {
    var W = opts.width, out = [], list = opts.lite ? BRISTLES_LITE : BRISTLES_FULL;
    var total = pts[pts.length - 1].s || 1;
    // normals
    var nx = [], ny = [];
    for (var i = 0; i < pts.length; i++) {
      var a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)];
      var dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
      nx.push(-dy / l); ny.push(dx / l);
    }
    var widthNoise = noise(opts.seed + 7, 140);
    list.forEach(function (bd, j) {
      var wob = noise(opts.seed * 31 + j * 101, 90 + j * 13);
      var r = rng(opts.seed * 7 + j * 17);
      // dry ends: outer bristles start a little later / stop a little earlier
      var edge = Math.abs(bd[0]) > 0.3;
      var s0 = r() * (edge ? 60 : 18), s1 = total - r() * (edge ? 90 : 24);
      var d = "", first = true;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (p.s < s0 || p.s > s1) continue;
        var tIn = Math.min(1, p.s / (opts.taperIn || 60));
        var tOut = Math.min(1, (total - p.s) / (opts.taperOut || 80));
        var taper = Math.min(tIn, tOut);
        taper = 0.35 + 0.65 * taper * (2 - taper);
        var wv = W * taper * (1 + 0.18 * widthNoise(p.s));
        var off = (bd[0] + wob(p.s) * 0.07) * wv;
        var x = p.x + nx[i] * off, y = p.y + ny[i] * off;
        d += (first ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
        first = false;
      }
      if (!d) return;
      var path = document.createElementNS(SVGNS, "path");
      path.setAttribute("d", d);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", bd[3] ? BRUSH_LIGHT : BRUSH);
      path.setAttribute("stroke-width", Math.max(1, W * bd[1]).toFixed(1));
      path.setAttribute("stroke-opacity", bd[2]);
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      path.setAttribute("pathLength", "1");
      out.push(path);
    });
    return out;
  }

  // dash helpers (every bristle has pathLength=1)
  function setDraw(paths, p) {
    var off = String(1 - p);
    for (var i = 0; i < paths.length; i++) paths[i].style.strokeDashoffset = off;
  }
  function prepDraw(paths, p) {
    paths.forEach(function (el) { el.style.strokeDasharray = "1 1"; });
    setDraw(paths, p);
  }

  // The last visual line of an element's text, as one box. Split text
  // (words / letters in spans) gives one rect per piece, so merge the pieces
  // that share the last line.
  function lastLine(el) {
    var range = document.createRange(); range.selectNodeContents(el);
    var list = [].slice.call(range.getClientRects()).filter(function (r) { return r.width > 0 && r.height > 0; });
    if (!list.length) return el.getBoundingClientRect();
    var maxC = -Infinity, ref = null;
    list.forEach(function (r) { var c = r.top + r.height / 2; if (c > maxC) { maxC = c; ref = r; } });
    var box = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
    list.forEach(function (r) {
      if (Math.abs(r.top + r.height / 2 - maxC) > ref.height / 2) return;
      box.left = Math.min(box.left, r.left); box.right = Math.max(box.right, r.right);
      box.top = Math.min(box.top, r.top); box.bottom = Math.max(box.bottom, r.bottom);
    });
    box.width = box.right - box.left; box.height = box.bottom - box.top;
    return box;
  }

  BF.brush = { bristles: bristles, samplePath: samplePath, color: BRUSH };

  /* ------------------------------------------------------------------------
     2. Page transitions
     <html class="is-arriving"> is set by the inline <head> script when the
     previous page sent us here with a brush; CSS shows the cover at once,
     here it wipes away. The head script also removes it after 1.2 s, so a
     failed script can never leave the page covered.
     ------------------------------------------------------------------------ */
  var WIPE_KEY = "bf-wipe";
  function arrive() {
    if (!root.classList.contains("is-arriving")) return;
    // two frames so the covered state is painted before the wipe starts
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        root.classList.add("is-revealing");
        setTimeout(function () { root.classList.remove("is-arriving", "is-revealing"); }, 420);
      });
    });
  }
  arrive();

  // Back/forward cache: never come back to a covered page
  window.addEventListener("pageshow", function (e) {
    var w = document.querySelector(".bf-wipe");
    if (w) w.remove();
    if (e.persisted) root.classList.remove("is-arriving", "is-revealing", "is-leaving");
  });

  function isInternalPageLink(a, e) {
    if (!a || e.defaultPrevented || e.button !== 0) return false;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
    if (a.target && a.target !== "_self") return false;
    if (a.hasAttribute("download") || a.hasAttribute("data-panel-target") || a.hasAttribute("data-no-wipe")) return false;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#") return false;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return false; }
    if (url.protocol !== location.protocol || url.host !== location.host) return false;
    if (!/(\.html|\/)$/.test(url.pathname)) return false;
    // same page + hash = in-page anchor
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return false;
    return url;
  }

  if (!reduce) {
    // window (not document) so panel / menu handlers run first and can cancel
    window.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      var url = isInternalPageLink(a, e);
      if (!url) return;
      try {
        var wipe = document.createElement("div");
        wipe.className = "bf-wipe";
        wipe.setAttribute("aria-hidden", "true");
        document.body.appendChild(wipe);
        e.preventDefault();
        try { sessionStorage.setItem(WIPE_KEY, "1"); } catch (err) { /* private mode: no arrival wipe */ }
        void wipe.offsetWidth;                     // commit the start position
        wipe.classList.add("is-in");
        var go = function () { location.href = url.href; };
        setTimeout(go, 300);
      } catch (err) { /* let the browser follow the link normally */ }
    });
  }

  /* ------------------------------------------------------------------------
     3. Home: the snake
     ------------------------------------------------------------------------ */
  function initSnake() {
    var main = document.querySelector("main");
    var cta = document.querySelector("#cta .cta-big__title");
    var startAfter = document.querySelector(".marquee") || document.querySelector("#hero");
    if (!main || !cta || !startAfter) return;

    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", "brush-snake");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    main.insertBefore(svg, main.firstChild);

    var state = { paths: [], marks: [], total: 1, built: false, width: 0, height: 0, p: 0 };
    BF.brushSnake = state;

    var coverCache = new Map();
    function isCovered(el) {
      // true if an opaque box or a photo sits between this text and <main>
      var chain = [], hit = false;
      for (var e = el; e && e !== main; e = e.parentElement) {
        if (coverCache.has(e)) { hit = coverCache.get(e); break; }
        chain.push(e);
        var tag = e.tagName;
        if (tag === "IMG" || tag === "PICTURE" || tag === "VIDEO") { hit = true; break; }
        var cs = getComputedStyle(e);
        var bg = cs.backgroundColor.match(/[\d.]+/g) || [];
        var alpha = bg.length === 4 ? +bg[3] : bg.length === 3 ? 1 : 0;
        if (cs.backgroundImage !== "none" || alpha > 0.6) { hit = true; break; }
      }
      chain.forEach(function (c) { coverCache.set(c, hit); });
      return hit;
    }

    function collectText(mainRect, startY) {
      var rects = [];
      var walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      var range = document.createRange();
      while (walker.nextNode()) {
        var node = walker.currentNode;
        if (!node.nodeValue.trim()) continue;
        var el = node.parentElement;
        if (!el || el.closest(".brush-snake, #hero, .marquee, template, [hidden], .sr-only")) continue;
        if (isCovered(el)) continue;
        var cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none") continue;
        var fs = parseFloat(cs.fontSize) || 16;
        // glyph band: Anton capitals span 0.875em over the baseline (measured),
        // Inter caps + descenders ≈ 1.1em; centred on the line box
        var anton = /Anton/.test(cs.fontFamily);
        var glyph = fs * (anton ? 0.9 : 1.1), lift = anton ? fs * 0.02 : 0;
        range.selectNodeContents(node);
        var list = range.getClientRects();
        for (var i = 0; i < list.length; i++) {
          var r = list[i];
          if (r.width < 1 || r.height < 1) continue;
          var cy = r.top + r.height / 2 - mainRect.top - lift;
          var h = Math.min(r.height, glyph);
          var y0 = cy - h / 2, y1 = cy + h / 2;
          if (y1 < startY - 40) continue;
          rects.push({ x0: r.left - mainRect.left, x1: r.right - mainRect.left, y0: y0, y1: y1, el: el });
        }
      }
      return rects;
    }

    // --- grid + A* --------------------------------------------------------
    // binary min-heap on two flat arrays (keys f, values n): no per-node objects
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

    // build() is a generator: all layout is read up front, then the path
    // search yields every few thousand steps so it runs in small slices
    // (no long task on phones). runBuild() drives it.
    function* build() {
      var mainRect = main.getBoundingClientRect();
      var W = main.clientWidth, H = main.scrollHeight;
      var phone = W < 768;
      var tablet = !phone && W < 1024;                // 768–1023: medium brush
      var narrow = phone || tablet;                   // screen-edge rule, simple sides
      var C = phone ? 4 : tablet ? 6 : 10;            // grid cell (px)
      var stroke = phone ? 9 : tablet ? 16 : 30;      // brush width
      var half = stroke / 2;
      var pad = half + (phone ? 2 : tablet ? 5 : 10); // clearance from text
      var startRect = startAfter.getBoundingClientRect();
      var startY = startRect.bottom - mainRect.top + (phone ? 28 : 48);

      var ctaBox = cta.getBoundingClientRect();
      var ledeEl = cta.nextElementSibling;
      var ledeTop = ledeEl ? ledeEl.getBoundingClientRect().top : ctaBox.bottom + 60;
      var ctaLine = lastLine(cta);
      var ctaFs = parseFloat(getComputedStyle(cta).fontSize);
      // the h2 box itself (its words may still be mid-reveal, so not their rects)
      var glyphBottom = Math.max(ctaBox.bottom, ctaLine.top + ctaLine.height / 2 + ctaFs * 0.46 - 40);
      var underY = (glyphBottom + Math.max(glyphBottom + stroke, ledeTop)) / 2 - mainRect.top;
      var underX0 = ctaLine.left - mainRect.left - (phone ? 6 : 24);
      var underX1 = ctaLine.right - mainRect.left + (phone ? 6 : 24);
      var endY = underY;

      var T0 = performance.now(), tm = {};
      var text = collectText(mainRect, startY);
      tm.text = performance.now() - T0;
      var cols = Math.ceil(W / C), rows = Math.ceil((endY + 200) / C);
      var blocked = new Uint8Array(cols * rows);
      function mark(x0, y0, x1, y1) {
        var c0 = Math.max(0, Math.floor(x0 / C)), c1 = Math.min(cols - 1, Math.floor(x1 / C));
        var r0 = Math.max(0, Math.floor(y0 / C)), r1 = Math.min(rows - 1, Math.floor(y1 / C));
        for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) blocked[r * cols + c] = 1;
      }
      text.forEach(function (t) { mark(t.x0 - pad, t.y0 - pad, t.x1 + pad, t.y1 + pad); });
      // page edges. Phones: the centre line may run right along the screen
      // edge (half the stroke is simply cut off), else the gutter beside
      // edge-to-edge text is too narrow to pass on a 320–390px screen.
      var edge = narrow ? 1 : half + 1;
      mark(-C, 0, edge, rows * C);
      mark(W - edge, 0, W + C, rows * C);
      mark(0, 0, W, startY - C);                          // nothing above the start
      // the underline corridor under "Find your plan" stays open (it sits in
      // the gap between the title and the line below it)
      (function carve() {
        var c0 = Math.max(0, Math.floor((underX0 - stroke) / C)), c1 = Math.min(cols - 1, Math.floor((underX1 + stroke) / C));
        var r0 = Math.max(0, Math.floor((underY - 2) / C)), r1 = Math.min(rows - 1, Math.floor((underY + 2) / C));
        for (var rr = r0; rr <= r1; rr++) for (var cc = c0; cc <= c1; cc++) blocked[rr * cols + cc] = 0;
      })();

      // distance to the nearest blocked cell (BFS, capped) → cost
      var dist = new Uint8Array(cols * rows).fill(255), q = [];
      for (var i = 0; i < blocked.length; i++) if (blocked[i]) { dist[i] = 0; q.push(i); }
      var CAP = phone ? 10 : tablet ? 12 : 14;
      for (var h = 0; h < q.length; h++) {
        var cur = q[h], dc = dist[cur]; if (dc >= CAP) continue;
        var cc = cur % cols, cr = (cur - cc) / cols;
        if (cc > 0 && dist[cur - 1] > dc + 1) { dist[cur - 1] = dc + 1; q.push(cur - 1); }
        if (cc < cols - 1 && dist[cur + 1] > dc + 1) { dist[cur + 1] = dc + 1; q.push(cur + 1); }
        if (cr > 0 && dist[cur - cols] > dc + 1) { dist[cur - cols] = dc + 1; q.push(cur - cols); }
        if (cr < rows - 1 && dist[cur + cols] > dc + 1) { dist[cur + cols] = dc + 1; q.push(cur + cols); }
      }
      tm.grid = performance.now() - T0;
      // per-cell step cost, precomputed: 1 far from text, up to 7 right next to it
      var costOf = new Float32Array(CAP + 1);
      for (var ci = 0; ci <= CAP; ci++) costOf[ci] = 1 + (ci >= CAP ? 0 : 6 / (1 + ci));
      var N = cols * rows;
      var gS = new Float32Array(N), fromS = new Int32Array(N), closedS = new Uint8Array(N);

      function nearestFree(x, y) {
        var c = Math.min(cols - 1, Math.max(0, Math.round(x / C))), r = Math.min(rows - 1, Math.max(0, Math.round(y / C)));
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
        while (heap.size && guard++ < 400000) {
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
            var ng = gc + DL[k] * costOf[dist[ni] > CAP ? CAP : dist[ni]];
            if (ng < g[ni]) {
              g[ni] = ng; from[ni] = cur;
              var hx = nc > bc ? nc - bc : bc - nc, hy = nr > br ? nr - br : br - nr;   // octile distance
              heap.push(ni, ng + (hx > hy ? hx + 0.414 * hy : hy + 0.414 * hx));
            }
          }
        }
        if (from[b] === -1 && a !== b) return null;
        var path = [b];
        while (path[path.length - 1] !== a) path.push(from[path[path.length - 1]]);
        return path.reverse().map(function (i) { var c = i % cols; return { x: (c + 0.5) * C, y: ((i - c) / cols + 0.5) * C }; });
      }

      function clear(p0, p1) {                              // line of sight on the grid
        var n = Math.ceil(Math.hypot(p1.x - p0.x, p1.y - p0.y) / (C / 2));
        for (var i = 0; i <= n; i++) {
          var x = p0.x + (p1.x - p0.x) * i / n, y = p0.y + (p1.y - p0.y) * i / n;
          var c = Math.floor(x / C), r = Math.floor(y / C);
          if (c < 0 || c >= cols || r < 0 || r >= rows || blocked[r * cols + c]) return false;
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

      // Waypoints: alternate sides at each gap between sections
      var secs = [].slice.call(main.children).filter(function (s) {
        return s.tagName === "SECTION" && s.id !== "hero" && s.id !== "cta";
      });
      var way = [{ x: W * (narrow ? 0.03 : 0.07), y: startY }];
      var side = 1;
      secs.forEach(function (s, idx) {
        if (phone && idx % 2) return;                        // phones: simpler path
        var y = s.getBoundingClientRect().bottom - mainRect.top;
        way.push({ x: side ? W * (narrow ? 0.97 : 0.93) : W * (narrow ? 0.03 : 0.07), y: y });
        side = 1 - side;
      });
      way.push({ x: underX0, y: underY });

      var cells = way.map(function (w) { return nearestFree(w.x, w.y); });
      var line = [], dbg = [];
      // A waypoint that can't be reached (a section whose text runs edge to
      // edge on a narrow phone shuts it in) is skipped: the next leg starts
      // from the last point actually reached, so the line stays continuous
      // and never jumps across text.
      var at = cells[0];
      for (var k = 1; k < cells.length; k++) {
        if (at < 0 || cells[k] < 0) { dbg.push("nofree"); if (at < 0) at = cells[k]; continue; }
        var seg = yield* astar(at, cells[k]);
        dbg.push(seg ? seg.length : "skip");
        if (!seg) continue;
        // pull each leg on its own so every waypoint (the side switches) stays
        var legs = seg.length > 2 ? pull(seg) : seg;
        line = line.concat(line.length ? legs.slice(1) : legs);
        at = cells[k];
      }
      tm.astar = performance.now() - T0;
      if (line.length < 2) return false;
      var pulled = line;
      state.debug = { way: way.map(function (w) { return [Math.round(w.x), Math.round(w.y)]; }), cells: cells.map(function (c) { return c < 0 ? -1 : [(c % cols) * C, Math.floor(c / cols) * C]; }), segs: dbg, pulled: pulled.length };

      // rounded corners; shrink a corner if the curve would touch text
      var R = phone ? 36 : tablet ? 70 : 140;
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
      var tight = text.map(function (t) { return { x0: t.x0 - half - 2, x1: t.x1 + half + 2, y0: t.y0 - half - 2, y1: t.y1 + half + 2 }; });
      var BUCKET = 64, buckets = [];                      // text rects by 64px row band
      tight.forEach(function (t) {
        for (var b = Math.max(0, Math.floor(t.y0 / BUCKET)); b <= Math.floor(t.y1 / BUCKET); b++) (buckets[b] = buckets[b] || []).push(t);
      });
      function hits(pt) {
        var list = buckets[Math.floor(pt.y / BUCKET)];
        if (!list) return false;
        for (var i = 0; i < list.length; i++) { var t = list[i]; if (pt.x > t.x0 && pt.x < t.x1 && pt.y > t.y0 && pt.y < t.y1) return true; }
        return false;
      }
      var radii = pulled.map(function () { return R; });
      var d, samples;
      for (var attempt = 0; attempt < 6; attempt++) {
        d = cornerPath(pulled, radii);
        samples = samplePath(d, narrow ? 6 : 8);
        var bad = false;
        for (var si = 0; si < samples.length; si++) {
          if (hits(samples[si])) {
            bad = true;
            // halve the radius of the corner nearest to this sample
            var best = 1, bd = Infinity;
            for (var v = 1; v < pulled.length - 1; v++) { var dd = Math.hypot(pulled[v].x - samples[si].x, pulled[v].y - samples[si].y); if (dd < bd) { bd = dd; best = v; } }
            radii[best] = attempt >= 4 ? 0 : radii[best] / 2;
          }
        }
        if (!bad) break;
      }

      tm.corners = performance.now() - T0;
      // the underline: a gentle sweep under "Find your plan" (only when the
      // line really got there; otherwise it simply ends where it stopped)
      if (at === cells[cells.length - 1]) {
        var mid = (underX0 + underX1) / 2, sag = phone ? 3 : 8;
        d += "Q" + mid.toFixed(1) + " " + (underY + sag).toFixed(1) + " " + underX1.toFixed(1) + " " + (underY - sag).toFixed(1);
        samples = samplePath(d, narrow ? 6 : 8);
      }

      // draw-head lookup: the furthest point reached at a given page depth
      state.marks = [];
      var maxY = -Infinity;
      samples.forEach(function (s) { maxY = Math.max(maxY, s.y); state.marks.push([maxY, s.s]); });
      state.total = samples[samples.length - 1].s;
      var bad = samples.filter(hits);
      state.check = bad.length;                        // must stay 0
      state.bad = bad.slice(0, 6).map(function (b) { return [Math.round(b.x), Math.round(b.y)]; });
      state.badEl = bad.length ? text.filter(function (t) {
        var b = bad[0], m = half + 2;
        return b.x > t.x0 - m && b.x < t.x1 + m && b.y > t.y0 - m && b.y < t.y1 + m;
      }).map(function (t) { return t.el.className + " / " + t.el.textContent.slice(0, 24) + " / " + Math.round(t.y0) + "-" + Math.round(t.y1); }) : [];
      state.text = text.length;

      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      svg.setAttribute("width", W);
      svg.setAttribute("height", H);
      svg.replaceChildren();
      var g = document.createElementNS(SVGNS, "g");
      var seed = 20211 + (phone ? 7 : 0);
      state.paths = bristles(samples, { width: stroke, seed: seed, lite: phone, taperIn: phone ? 40 : tablet ? 60 : 90, taperOut: phone ? 30 : tablet ? 45 : 60 });
      state.paths.forEach(function (p) { g.appendChild(p); });
      svg.appendChild(g);
      tm.done = performance.now() - T0;
      state.timing = tm;
      state.width = W; state.height = H; state.built = true;
      return true;
    }

    // progress at the current scroll: the head sits 75% down the screen
    function target() {
      var mainTop = main.getBoundingClientRect().top;
      var headY = -mainTop + window.innerHeight * 0.75;
      var m = state.marks, lo = 0, hi = m.length - 1;
      if (!m.length || headY < m[0][0]) return 0;
      while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (m[mid][0] <= headY) lo = mid; else hi = mid - 1; }
      return m[lo][1] / state.total;
    }

    var quick = null;
    function render() {
      var gsap = window.gsap;
      if (!state.built) return;
      if (reduce || !gsap) { setDraw(state.paths, 1); return; }
      var t = target();
      if (!quick) {
        var proxy = { p: t };
        quick = gsap.quickTo(proxy, "p", { duration: 0.45, ease: "power2.out", onUpdate: function () { setDraw(state.paths, proxy.p); } });
        setDraw(state.paths, t);
      }
      quick(t);
    }

    var lastW = 0, lastH = 0, timer = 0;
    function rebuild(force) {
      var W = main.clientWidth, H = main.scrollHeight;
      if (!force && W === lastW && Math.abs(H - lastH) < 4) return;
      lastW = W; lastH = H;
      coverCache = new Map();
      runBuild(function (ok) {
        if (!ok) return;
        if (reduce || !window.gsap) setDraw(state.paths, 1);
        else { prepDraw(state.paths, quick ? target() : 0); quick = null; render(); }
      });
    }
    var job = 0;
    function runBuild(done) {
      clearTimeout(job);                               // a newer build replaces a running one
      var it = build();
      (function step() {
        var t0 = performance.now();
        for (;;) {
          var r = it.next();
          if (r.done) { done(r.value); return; }
          if (performance.now() - t0 > 12) break;
        }
        job = setTimeout(step, 0);
      })();
    }
    function soon() { clearTimeout(timer); timer = setTimeout(rebuild, 250); }

    var started = false;
    function start() {
      if (started) return; started = true;
      rebuild(true);
      window.addEventListener("scroll", render, { passive: true });
      window.addEventListener("resize", soon);
      if ("ResizeObserver" in window) new ResizeObserver(soon).observe(main);
      BF.rebuildBrush = function () { rebuild(true); };
    }
    // build once the layout has settled (fonts + images + entrance effects)
    var go = function () { setTimeout(start, 400); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (started) soon(); });
  }

  /* ------------------------------------------------------------------------
     4. Inner pages: a swipe behind the page h1
     ------------------------------------------------------------------------ */
  function initHeadingSwipe() {
    var h1 = document.querySelector(".page-hero h1");
    if (!h1) return;
    var hero = h1.closest(".page-hero");
    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", "brush-swipe");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    hero.insertBefore(svg, hero.firstChild);
    var paths = [], drawn = false;

    function build() {
      var hr = hero.getBoundingClientRect();
      var L = lastLine(h1);
      if (!L.width) return;
      var fs = parseFloat(getComputedStyle(h1).fontSize);
      var phone = window.innerWidth < 768;
      var y = L.top + L.height / 2 - hr.top + fs * 0.12;
      var x0 = L.left - hr.left - fs * 0.25, x1 = L.right - hr.left + fs * 0.35;
      var d = "M" + x0 + " " + (y + fs * 0.06) + "C" + (x0 + (x1 - x0) * 0.35) + " " + (y - fs * 0.05) + " " + (x0 + (x1 - x0) * 0.7) + " " + (y + fs * 0.08) + " " + x1 + " " + (y - fs * 0.04);
      svg.setAttribute("viewBox", "0 0 " + hr.width + " " + hr.height);
      svg.setAttribute("width", hr.width);
      svg.setAttribute("height", hr.height);
      svg.replaceChildren();
      paths = bristles(samplePath(d, 5), { width: fs * 0.62, seed: 777 + Math.round(x1), lite: phone, taperIn: fs * 0.5, taperOut: fs * 0.3 });
      paths.forEach(function (p) { svg.appendChild(p); });
      if (reduce || drawn) { setDraw(paths, 1); return; }
      prepDraw(paths, 0);
      void svg.getBoundingClientRect();
      svg.classList.add("is-drawing");
      setTimeout(function () { setDraw(paths, 1); drawn = true; }, 380);
    }
    var timer = 0, w = window.innerWidth;
    function start() { build(); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
    window.addEventListener("resize", function () {
      if (window.innerWidth === w) return; w = window.innerWidth;
      clearTimeout(timer); timer = setTimeout(function () { drawn = true; build(); }, 200);
    });
  }

  function boot() {
    if (BF.brushBooted) return; BF.brushBooted = true;
    if (document.body.hasAttribute("data-brush-snake")) initSnake();
    initHeadingSwipe();
  }
  // DOMContentLoaded fires after every deferred script (GSAP included) ran
  if (document.readyState === "complete") boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
