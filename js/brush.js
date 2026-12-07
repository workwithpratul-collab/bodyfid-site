/* ==========================================================================
   brush.js — the dry-brush system (polish round)

   Texture: assets/img/brand/brush-stroke-maroon.png (2396×336, maroon
   #5C1F24, real bristle streaks, ragged start, tail flicking up at the right).
   The stroke body sits in the lower part of the file (rows ≈110–330); the top
   third is only the tail flick.

   1. Home: three separate "signature strokes" (signature strokes round,
      docs/mockups/three-signature-strokes.jpg), each on its own <canvas> in
      a layer at z -1 inside <main>, so cards, photos and text paint above:
        1 stats: enters left above "Raipur trains here", arcs over to the
          right, curls down right of the paragraph, runs down the divider
          between the 3rd and 4th stat and fades out below the row;
        2 slips out from behind the 4th trainer card and sweeps down-left
          through the gap above "Real people. Real results.";
        3 behind the lower half of "FIND YOUR PLAN", ending in the flick.
      Points (STROKES below) are mapped from the 1024px layout through layout
      landmarks; centripetal Catmull-Rom through them. Paint: every 0.75px one
      thin vertical slice of the texture (u = distance / length × texture
      width), rotated to the tangent, its height tapered 35% → 100% → 35%
      at the ends. Each stroke paints in with a ScrollTrigger scrub (first
      point at 80% of the screen → last point at 40%) and un-paints on the
      way back. Debounced rebuild on resize; devicePixelRatio ≤ 2.
   2. Inner pages: the PNG itself behind the lower half of the page h1, like
      a painted highlight, wiped open left to right on load. It always ends
      above the paragraph under the h1.

   Brush colour is texture, not accent (the 10% red rule does not count it).
   Reduced motion: the strokes are shown fully painted, the swipe without a
   wipe. Without GSAP / ScrollTrigger the strokes simply show fully painted.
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

  // Centripetal Catmull-Rom through points → a dense "M x y L x y …" path
  // (no kinks where segments join; centripetal = no loops or overshoot)
  function catmull(P) {
    if (P.length < 2) return "";
    var pts = [P[0]].concat(P, [P[P.length - 1]]), d = "M" + P[0].x.toFixed(1) + " " + P[0].y.toFixed(1);
    function tj(t, a, b) { return t + Math.pow(Math.hypot(b.x - a.x, b.y - a.y) || 0.01, 0.5); }
    for (var i = 1; i < pts.length - 2; i++) {
      var p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2];
      var t0 = 0, t1 = tj(t0, p0, p1), t2 = tj(t1, p1, p2), t3 = tj(t2, p2, p3);
      var steps = Math.max(2, Math.ceil(Math.hypot(p2.x - p1.x, p2.y - p1.y) / 4));
      for (var k = 1; k <= steps; k++) {
        var t = t1 + (t2 - t1) * k / steps;
        var a1x = (t1 - t) / (t1 - t0) * p0.x + (t - t0) / (t1 - t0) * p1.x, a1y = (t1 - t) / (t1 - t0) * p0.y + (t - t0) / (t1 - t0) * p1.y;
        var a2x = (t2 - t) / (t2 - t1) * p1.x + (t - t1) / (t2 - t1) * p2.x, a2y = (t2 - t) / (t2 - t1) * p1.y + (t - t1) / (t2 - t1) * p2.y;
        var a3x = (t3 - t) / (t3 - t2) * p2.x + (t - t2) / (t3 - t2) * p3.x, a3y = (t3 - t) / (t3 - t2) * p2.y + (t - t2) / (t3 - t2) * p3.y;
        var b1x = (t2 - t) / (t2 - t0) * a1x + (t - t0) / (t2 - t0) * a2x, b1y = (t2 - t) / (t2 - t0) * a1y + (t - t0) / (t2 - t0) * a2y;
        var b2x = (t3 - t) / (t3 - t1) * a2x + (t - t1) / (t3 - t1) * a3x, b2y = (t3 - t) / (t3 - t1) * a2y + (t - t1) / (t3 - t1) * a3y;
        var x = (t2 - t) / (t2 - t1) * b1x + (t - t1) / (t2 - t1) * b2x, y = (t2 - t) / (t2 - t1) * b1y + (t - t1) / (t2 - t1) * b2y;
        d += "L" + x.toFixed(1) + " " + y.toFixed(1);
      }
    }
    return d;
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
     1. Home: three signature strokes (docs/mockups/three-signature-strokes.jpg)
     ------------------------------------------------------------------------ */
  // Points: x = share of the anchor's content width (may run past 0 / 1 to
  // enter or leave off screen). y = px from the anchor's top, measured at
  // 1024px wide; `lm` lists layout landmarks (px from the anchor top at 1024)
  // and how to find them now, so y is mapped piece by piece and every point
  // keeps its place in the layout at any width. Stroke 3 uses shares of the
  // h2 box for x and y.
  var STROKES = [
    { // 1 · stats: over the heading, down right of the paragraph, down the 3rd|4th stat divider
      anchor: "#stats-title", T: 44, tin: 0.15, tout: 0.22,
      pts: [[-0.09, -41], [0.21, -59], [0.51, -49], [0.73, 10], [0.83, 105], [0.81, 194], [0.74, 261], [0.73, 384], [0.74, 551]],
      lm: function (a) {
        var lede = document.querySelector("#stats .lede").getBoundingClientRect(), row = document.querySelector("#stats .stat-row").getBoundingClientRect();
        return [[0, 0], [56, a.height], [134, lede.bottom - a.top], [198, row.top - a.top], [388, row.bottom - a.top]];
      },
      // tablets: narrower columns, so the right-hand points sit on the real 3|4 divider (75%) and past the paragraph
      tablet: { pts: [[-0.09, -41], [0.21, -59], [0.51, -49], [0.75, 6], [0.865, 100], [0.85, 165], [0.765, 212], [0.747, 300], [0.747, 400], [0.75, 551]] },
      // phones: arc over the heading, then down the free strip right of the paragraph, fading before the stat grid
      phone: { T: 28, tout: 0.3, pts: [[-0.08, -26], [0.25, -44], [0.6, -40], [0.86, -22], [0.96, 12], [0.975, 60], [0.965, 110], [0.955, 150]] }
    },
    { // 2 · out from behind the 4th trainer card, down-left through the gap above the results heading
      anchor: "#results-title", T: 44, tin: 0, tout: 0.25,
      pts: [[1.08, -428], [0.93, -295], [0.74, -198], [0.47, -137], [0.21, -101], [-0.06, -70]],
      lm: function (a) {
        var list = document.querySelector(".coaches__list").getBoundingClientRect();
        return [[-704, list.top - a.top], [-256, list.bottom - a.top], [0, 0]];
      },
      phone: { T: 28, tin: 0.2, pts: [[1.06, -138], [0.7, -112], [0.35, -84], [-0.06, -58]] }
    },
    { // 3 · behind the lower half of FIND YOUR PLAN, rising to the right, ending in the flick
      anchor: "#cta-title", T: 80, tin: 0.10, tout: 0, box: true,
      pts: [[-0.06, 1.03], [0.26, 0.86], [0.60, 0.78], [0.92, 0.67], [1.10, 0.48]],
      phone: { T: 48 }
    }
  ];

  function initStrokes() {
    var main = document.querySelector("main");
    if (!main) return;
    var host = document.createElement("div");
    host.className = "brush-strokes";
    host.setAttribute("aria-hidden", "true");
    main.insertBefore(host, main.firstChild);
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var STEP = 0.75, img = null, list = [];
    var state = { built: false, strokes: list };
    BF.brushStrokes = state;

    function mapY(y, lms) {
      if (!lms) return y;
      if (y <= lms[0][0]) return lms[0][1] + (y - lms[0][0]);
      for (var i = 1; i < lms.length; i++) {
        if (y <= lms[i][0]) { var a = lms[i - 1], b = lms[i]; return a[1] + (y - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); }
      }
      var l = lms[lms.length - 1]; return l[1] + (y - l[0]);
    }
    function ease01(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

    // geometry of one stroke, in <main> coordinates
    function geometry(def, mr, vw) {
      var phone = vw < 768, tablet = !phone && vw < 1024;
      var src = (phone && def.phone) || (tablet && def.tablet) || {};
      var a = document.querySelector(def.anchor); if (!a) return null;
      var ar = a.getBoundingClientRect();
      var T = (src.T || def.T) * (tablet ? 0.85 : 1);
      var tin = src.tin != null ? src.tin : def.tin, tout = src.tout != null ? src.tout : def.tout;
      var pts = src.pts || def.pts, lms = def.box || phone || !def.lm ? null : def.lm(ar);
      var cs = getComputedStyle(a), x0 = ar.left + parseFloat(cs.paddingLeft), w = ar.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var P = pts.map(function (p) {
        return def.box
          ? { x: ar.left - mr.left + p[0] * ar.width, y: ar.top - mr.top + p[1] * ar.height }
          : { x: x0 - mr.left + p[0] * w, y: ar.top - mr.top + mapY(p[1], lms) };
      });
      var S = samplePath(catmull(P), STEP), n = S.length;
      if (n < 2) return null;
      var L = S[n - 1].s, k = T / BODY_H;
      var xs = new Float32Array(n), ys = new Float32Array(n), an = new Float32Array(n), us = new Float32Array(n), th = new Float32Array(n);
      var x0b = 1e9, y0b = 1e9, x1b = -1e9, y1b = -1e9;
      for (var i = 0; i < n; i++) {
        var p = S[i], q = S[Math.min(n - 1, i + 2)], o = S[Math.max(0, i - 2)];
        xs[i] = p.x; ys[i] = p.y; an[i] = Math.atan2(q.y - o.y, q.x - o.x);
        us[i] = p.s / L * TEX_W;                              // u = distance / length × texture width
        var t = p.s / L, s = 1;                               // taper: 35% → 100% → 35%
        if (tin > 0 && t < tin) s = 0.35 + 0.65 * ease01(t / tin);
        if (tout > 0 && t > 1 - tout) s = Math.min(s, 0.35 + 0.65 * ease01((1 - t) / tout));
        th[i] = s;
        x0b = Math.min(x0b, p.x); x1b = Math.max(x1b, p.x); y0b = Math.min(y0b, p.y); y1b = Math.max(y1b, p.y);
      }
      var pad = T * 1.2;                                      // texture rows above/below the body (tail flick)
      return {
        n: n, L: L, T: T, k: k, xs: xs, ys: ys, an: an, us: us, th: th, du: STEP / L * TEX_W,
        box: { x: Math.floor(x0b - pad), y: Math.floor(y0b - pad), w: Math.ceil(x1b - x0b + pad * 2), h: Math.ceil(y1b - y0b + pad * 2) },
        first: P[0].y, last: P[P.length - 1].y
      };
    }

    function makeTex(g) {
      var k = g.k * dpr, c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(TEX_W * k)); c.height = Math.max(1, Math.round(TEX_H * k));
      var x = c.getContext("2d");
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
      x.drawImage(img, 0, 0, c.width, c.height);
      return { c: c, k: k, cy: BODY_MID * k };
    }

    // paint samples [a, b) of one stroke: thin texture slices rotated to the path
    function paint(st, a, b) {
      var g = st.g, tex = st.tex, ctx = st.ctx, bx = g.box.x, by = g.box.y;
      var th = tex.c.height, cy = tex.cy, dw = STEP * dpr + 0.9, sw = Math.max(0.6, g.du * tex.k);
      for (var i = a; i < b; i++) {
        var co = Math.cos(g.an[i]), si = Math.sin(g.an[i]), s = g.th[i];
        ctx.setTransform(co, si, -si, co, (g.xs[i] - bx) * dpr, (g.ys[i] - by) * dpr);
        var sx = Math.min(g.us[i] * tex.k, tex.c.width - sw);
        ctx.drawImage(tex.c, sx, 0, sw, th, 0, -cy * s, dw, th * s);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    function setHead(st, p) {
      var h = Math.max(0, Math.min(st.g.n, Math.round(p * st.g.n)));
      if (h === st.head) return;
      if (h > st.head) paint(st, st.head, h);
      else { st.ctx.clearRect(0, 0, st.cv.width, st.cv.height); paint(st, 0, h); }
      st.head = h;
    }

    function build() {
      list.forEach(function (st) { if (st.trig) st.trig.kill(); st.cv.width = 0; st.cv.remove(); });
      list.length = 0;
      main.classList.add("brush-measuring");                  // final pose of scroll-reveal headings
      var mr = main.getBoundingClientRect(), vw = window.innerWidth, geos;
      try { geos = STROKES.map(function (d) { return geometry(d, mr, vw); }); }
      finally { main.classList.remove("brush-measuring"); }
      var mainTop = mr.top + window.scrollY;
      var ST = window.ScrollTrigger, gs = window.gsap, animate = !reduce && gs && ST;
      geos.forEach(function (g, i) {
        if (!g) return;
        var cv = document.createElement("canvas");
        cv.width = Math.round(g.box.w * dpr); cv.height = Math.round(g.box.h * dpr);
        cv.style.cssText = "left:" + g.box.x + "px;top:" + g.box.y + "px;width:" + g.box.w + "px;height:" + g.box.h + "px";
        cv.className = "brush-strokes__s" + (i + 1);
        host.appendChild(cv);
        var st = { g: g, cv: cv, ctx: cv.getContext("2d"), tex: makeTex(g), head: 0, p: 0 };
        list.push(st);
        if (!animate) { setHead(st, 1); return; }
        // scrub: from the first point at 80% of the screen to the last at 40%;
        // eased (a little ahead of the scroll) and smoothed like a brush
        var quick = gs.quickTo(st, "p", { duration: 0.35, ease: "power2.out", onUpdate: function () { setHead(st, st.p); } });
        st.trig = ST.create({
          trigger: main,
          start: function () { return mainTop + g.first - window.innerHeight * 0.8; },
          end: function () {
            var s = mainTop + g.first - window.innerHeight * 0.8, e = mainTop + g.last - window.innerHeight * 0.4;
            return Math.max(e, s + window.innerHeight * 0.25);
          },
          onUpdate: function (self) { quick(gs.parseEase("power1.out")(self.progress)); },
          onRefresh: function (self) { st.p = gs.parseEase("power1.out")(self.progress); setHead(st, st.p); }
        });
        st.p = gs.parseEase("power1.out")(st.trig.progress); setHead(st, st.p);
      });
      state.built = true; state.width = vw;
    }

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
        window.addEventListener("resize", soon);
        if ("ResizeObserver" in window) new ResizeObserver(soon).observe(main);
        BF.rebuildBrush = function () { rebuild(true); };
      }, function () { /* texture missing: no strokes, nothing else breaks */ });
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
    if (document.body.hasAttribute("data-brush-strokes")) initStrokes();
    initHeadingSwipe();
  }
  if (document.readyState === "complete") boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
