/* ==========================================================================
   animations.js — every motion effect on the site (Phase 2)

   HOW THIS FILE IS ORGANISED
   1. Environment checks + window.BF (shared with main.js)
   2. GSAP / ScrollTrigger / Lenis setup (Lenis: desktop mouse only)
   3. One function per effect, in the order of DESIGN.md §10:
        initSplitText        hero + page headlines, letters slam in once
        initScrollVelocity   marquee speeds up with scroll, follows direction
        initCountUp          stats roll up like an odometer ("Sliding Number")
        initMagicBento       facilities glow follows cursor / finger
        initHeroExit         hero video layer shrinks + darkens as you leave it
        initPhotoReveal      photos wipe open (clip-path) + settle from 1.08
        initProgramArc       programs: static fanned arc, settles in on scroll (desktop)
        initMorphDialog      card expands into the detail panel and back
        initTilt             coach cards tilt in 3D (mouse only)
        initScrollReveal     section headings light up word by word
        initInfiniteSlider   reel strip loops, pauses on hover / touch
        initMagnet           buttons lean toward the cursor (mouse only)
        initStaggerMenu      mobile menu links stagger in
        initScrollProgress   red top bar driven by ScrollTrigger
   4. Registration with gsap.matchMedia()

   GROUND RULES (DESIGN.md §7)
   - Only transform, opacity, clip-path and filter are animated.
   - "expo.out" is GSAP's closest match to our CSS ease cubic-bezier(0.22,1,0.36,1).
   - prefers-reduced-motion: NOTHING here runs. gsap.matchMedia() reverts every
     effect if the setting changes while the page is open.
   - Nothing is hidden in HTML/CSS waiting for this file. Each effect sets its
     own start state right before animating. The one exception is the hero
     headline, hidden for a moment by the inline "fx-pending" guard in <head>,
     which removes itself after 3 s no matter what.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  function releaseGuard() { root.classList.remove("fx-pending"); }

  /* ------------------------------------------------------------------------
     1. Environment checks
     ------------------------------------------------------------------------ */
  var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointerQuery  = window.matchMedia("(hover: hover) and (pointer: fine)");
  var desktopQuery      = window.matchMedia("(min-width: 1024px)");

  var BF = (window.BF = window.BF || {});
  BF.prefersReducedMotion = reduceMotionQuery.matches;
  BF.hasFinePointer = finePointerQuery.matches;
  BF.isDesktop = function () { return desktopQuery.matches; };
  BF.lenis = null;
  BF.fx = BF.fx || {};

  // Libraries: js/vendor/. If one fails to load the site still works:
  // everything is visible by default, only smooth scroll and effects are skipped.
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var hasGSAP = typeof gsap !== "undefined";
  var hasST = hasGSAP && typeof ScrollTrigger !== "undefined";
  var hasLenis = typeof window.Lenis !== "undefined";

  // Scroll lock helpers used by main.js (menu, panels)
  BF.stopScroll = function () {
    root.classList.add("is-locked");
    if (BF.lenis) BF.lenis.stop();
  };
  BF.startScroll = function () {
    root.classList.remove("is-locked");
    if (BF.lenis) BF.lenis.start();
  };

  if (!hasGSAP) { releaseGuard(); return; }

  /* ------------------------------------------------------------------------
     2. GSAP + ScrollTrigger + Lenis
     ------------------------------------------------------------------------ */
  var EASE = "expo.out";                       // brand ease-out
  var toArray = gsap.utils.toArray;
  var clamp = gsap.utils.clamp;

  if (hasST) gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: EASE, duration: 0.7 });

  // Lenis smooth scroll: desktop mouse/trackpad only, never touch.
  if (hasLenis && !BF.prefersReducedMotion && BF.hasFinePointer) {
    BF.lenis = new window.Lenis({
      duration: 1.1,
      smoothWheel: true,
      syncTouch: false,
      autoRaf: false
    });
    // Drive Lenis from GSAP's ticker so Lenis and ScrollTrigger stay in sync
    gsap.ticker.add(function (time) { BF.lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    if (hasST) BF.lenis.on("scroll", ScrollTrigger.update);

    // In-page anchor links scroll through Lenis and stop below the header
    document.addEventListener("click", function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link || link.getAttribute("href").length < 2) return;
      var target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      BF.lenis.scrollTo(target, { offset: -96 });
    });
  }

  /* Small helper: wrap every word of an element's text in a span, keeping any
     child elements (like <span class="accent">) intact. Returns the spans. */
  function splitWords(el, className) {
    var words = [];
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var parts = node.nodeValue.split(/(\s+)/);
      if (parts.length < 2 && !node.nodeValue.trim()) return;
      var frag = document.createDocumentFragment();
      parts.forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var span = document.createElement("span");
        span.className = className;
        span.textContent = part;
        frag.appendChild(span);
        words.push(span);
      });
      node.parentNode.replaceChild(frag, node);
    });
    return words;
  }

  // Wait for web fonts (max 700 ms) so letters don't jump when Anton swaps in
  function whenFontsReady(callback) {
    var done = false;
    function go() { if (!done) { done = true; callback(); } }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    setTimeout(go, 700);
  }

  var ARROW = '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* ========================================================================
     3. EFFECTS
     Each init function returns a cleanup function (or nothing), which
     gsap.matchMedia() calls when the effect must be removed.
     ======================================================================== */

  /* ------------------------------------------------------------------------
     SPLIT TEXT — hero headline (and inner page h1s)
     Ref: React Bits "Split Text". Letters rise out of a mask one by one,
     once, on page load. The h1 keeps an aria-label, so screen readers read
     the sentence, not letters.
     Phone: same effect (about 25 letters is cheap to animate).
     ------------------------------------------------------------------------ */
  function initSplitText() {
    var heads = toArray('[data-fx="split-text"]');
    if (!heads.length) return;
    var originals = heads.map(function (h) { return h.innerHTML; });
    var chars = [];

    heads.forEach(function (h) {
      if (!h.getAttribute("aria-label")) {
        h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
      }
      var words = h.querySelectorAll(".word");
      // Inner pages have plain text: wrap the words first
      if (!words.length) {
        splitWords(h, "word").forEach(function (w) { w.setAttribute("aria-hidden", "true"); });
        words = h.querySelectorAll(".word");
      }
      words.forEach(function (word) {
        var text = word.textContent;
        word.textContent = "";
        word.classList.add("is-split");                 // CSS: clip mask
        Array.from(text).forEach(function (ch) {
          var c = document.createElement("span");
          c.className = "char";
          c.textContent = ch;
          word.appendChild(c);
          chars.push(c);
        });
      });
    });

    var enters = toArray("[data-fx-enter]");
    var logos = toArray("[data-fx-logo]");      // hero brand lockup
    var tl = gsap.timeline({
      paused: true,
      onComplete: function () {
        // drop the mask so nothing can ever be clipped afterwards
        heads.forEach(function (h) {
          h.querySelectorAll(".is-split").forEach(function (w) { w.classList.remove("is-split"); });
        });
      }
    });
    if (logos.length) tl.from(logos, { y: 20, opacity: 0, duration: 0.7, ease: EASE });
    tl.from(chars, { yPercent: 115, opacity: 0, duration: 0.9, ease: EASE, stagger: 0.028 }, logos.length ? "-=0.45" : 0)
      .from(enters, { y: 16, opacity: 0, duration: 0.8, ease: EASE, stagger: 0.08 }, "-=0.6");

    // Start state is applied (letters hidden) → safe to drop the guard now
    releaseGuard();
    whenFontsReady(function () { tl.play(); });

    return function () {
      tl.kill();
      heads.forEach(function (h, i) { h.innerHTML = originals[i]; });
    };
  }

  /* ------------------------------------------------------------------------
     SCROLL VELOCITY — marquee
     Ref: React Bits "Scroll Velocity". Drifts slowly on its own, speeds up
     when you scroll, and flips direction when you scroll back up. Paused
     while off screen. Phone: identical (touch scrolling reports velocity too).
     ------------------------------------------------------------------------ */
  function initScrollVelocity() {
    if (!hasST) return;
    var marquee = document.querySelector('[data-fx="scroll-velocity"]');
    if (!marquee) return;
    var track = marquee.querySelector(".marquee__track");
    marquee.classList.add("is-js");                    // CSS loop off, GSAP on

    var loop = gsap.to(track, { xPercent: -50, ease: "none", duration: 38, repeat: -1 });
    // Start far from time 0 so it can also run backwards without stopping
    loop.totalTime(loop.duration() * 1000);

    var direction = 1;
    var boost = 0;                                     // extra speed from scrolling

    function tick(time, deltaTime) {
      boost *= Math.pow(0.9, deltaTime / 16.7);        // ease back to base speed
      loop.timeScale(direction * (1 + boost));
    }

    var st = ScrollTrigger.create({
      trigger: marquee,
      start: "top bottom",
      end: "bottom top",
      onUpdate: function (self) {
        var v = self.getVelocity();                    // px per second
        if (v) direction = v < 0 ? -1 : 1;
        boost = Math.max(boost, Math.min(5, Math.abs(v) / 350));
      },
      onToggle: function (self) {
        if (self.isActive) { loop.resume(); gsap.ticker.add(tick); }
        else { loop.pause(); gsap.ticker.remove(tick); }
      }
    });
    if (!st.isActive) loop.pause(); else gsap.ticker.add(tick);

    return function () {
      gsap.ticker.remove(tick);
      st.kill();
      loop.kill();
      gsap.set(track, { clearProps: "transform" });
      marquee.classList.remove("is-js");
    };
  }

  /* ------------------------------------------------------------------------
     COUNT UP — stats numbers
     Ref: React Bits "Count Up" + Motion Primitives "Sliding Number".
     Each digit is a column 0–9 that rolls to its value like an odometer when
     the number scrolls into view (once). Placeholders (empty data-count-to)
     are skipped. aria-label keeps the real number for screen readers.
     ------------------------------------------------------------------------ */
  function initCountUp() {
    if (!hasST) return;
    // Google numbers come from js/config.js (js/google.js loads later, §27)
    var G = (window.BF_CONFIG || {}).GOOGLE || {};
    [["rating", 1], ["count", 0]].forEach(function (k) {
      var n = Number(G[k[0]]);
      if (!(isFinite(n) && n > 0)) return;
      toArray('[data-google="' + k[0] + '"]').forEach(function (el) {
        el.textContent = n.toFixed(k[1]);
        el.setAttribute("data-count-to", n.toFixed(k[1]));
      });
    });
    var els = toArray('[data-fx="count-up"]').filter(function (el) {
      return /^\d+(\.\d+)?$/.test((el.getAttribute("data-count-to") || "").trim());
    });
    var undo = [];

    els.forEach(function (el) {
      var to = el.getAttribute("data-count-to").trim();
      var from = (el.getAttribute("data-count-from") || "").padStart(to.length, "0").slice(-to.length);
      var original = el.innerHTML;

      // the number is read from visually hidden text (aria-label is not
      // allowed on a plain span); the rolling digits are aria-hidden
      var label = el.textContent.trim();
      el.textContent = "";
      el.classList.add("is-odometer");
      var sr = document.createElement("span");
      sr.className = "sr-only";
      sr.textContent = label;
      el.appendChild(sr);

      var cols = Array.from(to).map(function (digit, i) {
        if (digit === ".") {                        // decimal point stays put ("4.7")
          var dot = document.createElement("span");
          dot.className = "odo__dot";
          dot.setAttribute("aria-hidden", "true");
          dot.textContent = ".";
          el.appendChild(dot);
          return null;
        }
        var box = document.createElement("span");
        box.className = "odo";
        box.setAttribute("aria-hidden", "true");
        var col = document.createElement("span");
        col.className = "odo__col";
        for (var n = 0; n < 10; n++) {
          var cell = document.createElement("span");
          cell.className = "odo__cell";
          cell.textContent = n;
          col.appendChild(cell);
        }
        box.appendChild(col);
        el.appendChild(box);
        // each cell is 10% of the column: digit d sits at yPercent -d*10
        gsap.set(col, { yPercent: -(Number(from[i]) || 0) * 10 });
        return { col: col, to: Number(digit) };
      }).filter(Boolean);

      var tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      });
      tl.from(el, { y: 24, opacity: 0, duration: 0.8, ease: EASE }, 0)
        .to(cols.map(function (c) { return c.col; }), {
          yPercent: function (i) { return -cols[i].to * 10; },
          duration: 1.6,
          ease: "power3.out",
          stagger: 0.1
        }, 0.1);

      undo.push(function () {
        if (tl.scrollTrigger) tl.scrollTrigger.kill();
        tl.kill();
        el.innerHTML = original;
        el.classList.remove("is-odometer");
        el.removeAttribute("aria-label");
        gsap.set(el, { clearProps: "transform,opacity" });
      });
    });

    return function () { undo.forEach(function (fn) { fn(); }); };
  }

  /* ------------------------------------------------------------------------
     MAGIC BENTO — facilities grid
     Ref: React Bits "Magic Bento". A soft light and a thin red-light border
     glow follow the pointer. Tiles near the pointer glow too, fading with
     distance. Phone: the glow appears where you tap / drag your finger and
     fades out 0.7 s after you lift it.
     The position is written to CSS variables (--glow-x, --glow-y, --glow-o)
     at most once per frame; the CSS in components.css paints the glow.
     ------------------------------------------------------------------------ */
  function initMagicBento() {
    var grid = document.querySelector('[data-fx="magic-bento"]');
    if (!grid) return;
    var tiles = toArray(".bento__tile", grid);
    var ac = new AbortController();
    var on = { signal: ac.signal };
    var RADIUS = 340;                 // px around the pointer that still glows
    var px = 0, py = 0, frame = 0, fadeTimer = 0;

    grid.classList.add("is-glow");

    function paint() {
      frame = 0;
      tiles.forEach(function (t) {
        var r = t.getBoundingClientRect();
        var dx = Math.max(r.left - px, 0, px - r.right);
        var dy = Math.max(r.top - py, 0, py - r.bottom);
        var strength = Math.max(0, 1 - Math.hypot(dx, dy) / RADIUS);
        t.style.setProperty("--glow-x", (px - r.left).toFixed(0) + "px");
        t.style.setProperty("--glow-y", (py - r.top).toFixed(0) + "px");
        t.style.setProperty("--glow-o", strength.toFixed(3));
      });
    }
    function track(e) {
      px = e.clientX; py = e.clientY;
      clearTimeout(fadeTimer);
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function fadeOut() {
      tiles.forEach(function (t) { t.style.setProperty("--glow-o", "0"); });
    }
    function lift(e) {
      if (e.pointerType !== "mouse") fadeTimer = setTimeout(fadeOut, 700);
    }

    grid.addEventListener("pointermove", track, on);
    grid.addEventListener("pointerdown", track, on);
    grid.addEventListener("pointerup", lift, on);
    grid.addEventListener("pointercancel", lift, on);
    grid.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "mouse") fadeOut();
    }, on);

    return function () {
      ac.abort();
      cancelAnimationFrame(frame);
      clearTimeout(fadeTimer);
      grid.classList.remove("is-glow");
      tiles.forEach(function (t) {
        ["--glow-x", "--glow-y", "--glow-o"].forEach(function (p) { t.style.removeProperty(p); });
      });
    };
  }

  /* ------------------------------------------------------------------------
     PROGRAM ARC — programs, desktop only (≥1024px)
     All 4 cards are visible, so there is no carousel. CSS fans them into a
     gentle arc (outer cards lower and turned a few degrees, inner cards higher).
     On scroll into view the cards settle from flat into that arc, staggered.
     Hover (CSS): the card lifts and straightens a little. Click → morph panel.
     The arc is the CSS resting state, so if this never runs the arc is shown.
     Below 1024px: the plain scroll-snap row (.rail), no JS.
     ------------------------------------------------------------------------ */
  function initProgramArc() {
    if (!hasST) return;
    var list = document.querySelector('[data-fx="program-arc"]');
    if (!list) return;
    var items = toArray(":scope > li", list);
    // from: flat and level; to: the CSS arc (GSAP reads it from the stylesheet)
    var tween = gsap.from(items, {
      y: 0, rotation: 0,
      duration: 1, ease: EASE,
      stagger: { each: 0.08, from: "center" },
      clearProps: "transform",
      scrollTrigger: { trigger: list, start: "top 78%", once: true }
    });
    return function () {
      if (tween.scrollTrigger) tween.scrollTrigger.kill();
      tween.kill();
      gsap.set(items, { clearProps: "transform" });
    };
  }

  /* ------------------------------------------------------------------------
     RISE IN — membership plan cards
     Cards rise 32px into place with a short stagger, once, when the row
     scrolls into view. Animates the <li> (the card itself owns the hover lift).
     ------------------------------------------------------------------------ */
  function initRiseIn() {
    if (!hasST) return;
    var tweens = toArray('[data-fx="rise-in"]').map(function (list) {
      return gsap.from(toArray(":scope > li", list), {
        y: 32, opacity: 0, duration: 0.8, ease: EASE,
        stagger: 0.07,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: list, start: "top 85%", once: true }
      });
    });
    return function () {
      tweens.forEach(function (t) { if (t.scrollTrigger) t.scrollTrigger.kill(); t.kill(); });
    };
  }

  /* ------------------------------------------------------------------------
     MORPH DIALOG — program + coach cards → detail panel
     Ref: Motion Primitives "Morphing Dialog". The panel starts exactly on top
     of the card (same position, same size via clip-path, same corner radius)
     and grows into the full panel while its content fades in. Closing runs
     it backwards into the card. clip-path is used instead of scale, so text
     and corners are never stretched.
     main.js calls BF.morph.open / close / reset (see initPanels there).
     Phone: same morph into the bottom sheet.
     ------------------------------------------------------------------------ */
  function initMorphDialog() {
    var dialog = document.getElementById("detail-panel");
    if (!dialog) return;
    var inner = dialog.querySelector(".panel__inner");
    var active = null;

    dialog.classList.add("has-morph");    // CSS: turns off the Phase 1 keyframe

    // The panel's transform + clip that make it look exactly like the card
    function cardShape(card) {
      var from = card.getBoundingClientRect();
      var to = dialog.getBoundingClientRect();
      var radius = getComputedStyle(card).borderTopLeftRadius;
      return {
        x: from.left - to.left,
        y: from.top - to.top,
        clipPath: "inset(0px " + Math.max(0, to.width - from.width).toFixed(1) + "px " +
                  Math.max(0, to.height - from.height).toFixed(1) + "px 0px round " + radius + ")"
      };
    }
    function fullShape() {
      return {
        x: 0, y: 0,
        clipPath: "inset(0px 0px 0px 0px round " + getComputedStyle(dialog).borderTopLeftRadius + ")"
      };
    }

    BF.morph = {
      open: function (dlg, card) {
        if (active) active.kill();
        if (!card) return;
        // fade the backdrop in (CSS transition on ::backdrop)
        dialog.classList.add("is-backdrop-hidden");
        requestAnimationFrame(function () { dialog.classList.remove("is-backdrop-hidden"); });

        active = gsap.timeline({
          onComplete: function () { gsap.set(dialog, { clearProps: "transform,clipPath" }); }
        });
        active
          .fromTo(dialog, cardShape(card), Object.assign(fullShape(), { duration: 0.6, ease: EASE }), 0)
          .fromTo(inner, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" }, 0.14)
          .to(card, { opacity: 0, duration: 0.12, ease: "power1.out" }, 0);
      },

      close: function (dlg, card, done) {
        if (active) active.kill();
        if (!card || !card.isConnected) { done(); return; }
        gsap.set(dialog, { clearProps: "transform,clipPath" });   // measure from the resting panel
        dialog.classList.add("is-backdrop-hidden");
        // Exit is a little faster than the entrance (DESIGN.md §7)
        active = gsap.timeline({ onComplete: done });
        active
          .to(inner, { opacity: 0, duration: 0.15, ease: "power1.out" }, 0)
          .to(dialog, Object.assign(cardShape(card), { duration: 0.45, ease: "power3.inOut" }), 0)
          .to(card, { opacity: 1, duration: 0.2, ease: "power1.out" }, 0.28);
      },

      // Always called when the dialog finally closes (also on a forced close)
      reset: function (dlg, card) {
        if (active) { active.kill(); active = null; }
        gsap.set(dialog, { clearProps: "transform,clipPath" });
        gsap.set(inner, { clearProps: "opacity" });
        if (card) gsap.set(card, { clearProps: "opacity" });
        dialog.classList.remove("is-backdrop-hidden");
      }
    };

    return function () {
      if (active) active.kill();
      delete BF.morph;
      dialog.classList.remove("has-morph", "is-backdrop-hidden");
    };
  }

  /* ------------------------------------------------------------------------
     TILT — coach cards (mouse / trackpad only)
     Ref: React Bits "Tilted Card". The card tilts toward the pointer (max 8°)
     and grows 2%, easing back flat when the pointer leaves.
     Phone / tablet: not registered at all → cards stay flat.
     ------------------------------------------------------------------------ */
  function initTilt() {
    var cards = toArray('[data-fx~="tilt"]');
    if (!cards.length) return;
    var ac = new AbortController();
    var on = { signal: ac.signal };
    var MAX = 8;

    cards.forEach(function (card) {
      card.classList.add("is-tilt");     // CSS: hand transform over to GSAP
      gsap.set(card, { transformPerspective: 900 });
      var rx = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3.out" });
      var ry = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3.out" });
      var sc = gsap.quickTo(card, "scale", { duration: 0.5, ease: "power3.out" });

      card.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;   // -0.5 … 0.5
        var py = (e.clientY - r.top) / r.height - 0.5;
        ry(px * MAX * 2);
        rx(-py * MAX * 2);
        sc(1.02);
      }, on);
      card.addEventListener("pointerleave", function () { rx(0); ry(0); sc(1); }, on);
    });

    return function () {
      ac.abort();
      cards.forEach(function (c) {
        c.classList.remove("is-tilt");
        gsap.set(c, { clearProps: "transform" });
      });
    };
  }

  /* ------------------------------------------------------------------------
     SCROLL REVEAL — section headings
     Ref: React Bits "Scroll Reveal". Words brighten from 18% to full opacity
     one after another, tied to the scroll position (scrub), while the heading
     settles from a 2° lean. Desktop also un-blurs each word; phones skip the
     blur (expensive on mid-range GPUs).
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    if (!hasST) return;
    var heads = toArray('[data-fx="scroll-reveal"]');
    if (!heads.length) return;
    var useBlur = desktopQuery.matches && finePointerQuery.matches;
    var undo = [];

    heads.forEach(function (h) {
      var original = h.innerHTML;
      var words = splitWords(h, "reveal-word");
      if (!words.length) return;

      var fromVars = { opacity: 0.45 };   // ≥ 3:1 even mid-reveal (large text)
      var toVars = { opacity: 1, ease: "none", stagger: 0.12, duration: 1 };
      if (useBlur) { fromVars.filter = "blur(6px)"; toVars.filter = "blur(0px)"; }

      var tl = gsap.timeline({
        scrollTrigger: { trigger: h, start: "top 90%", end: "top 55%", scrub: true }
      });
      tl.fromTo(words, fromVars, toVars, 0)
        .fromTo(h, { rotation: 2, transformOrigin: "0% 50%" },
                   { rotation: 0, ease: "none", duration: tl.duration() }, 0);

      undo.push(function () {
        if (tl.scrollTrigger) tl.scrollTrigger.kill();
        tl.kill();
        h.innerHTML = original;
        gsap.set(h, { clearProps: "transform" });
      });
    });

    return function () { undo.forEach(function (fn) { fn(); }); };
  }

  /* ------------------------------------------------------------------------
     PHOTO REVEAL (final round) — facility, program, trainer and gallery photos
     wipe open with clip-path (bottom → top) as they enter, while the photo
     settles from 1.08 to 1. Once only. Photos already on screen at load (and
     data-eager ones, the LCP) are left alone, and nothing is hidden in CSS:
     the start state is set here, right before it animates.
     ------------------------------------------------------------------------ */
  function initPhotoReveal() {
    if (!hasST) return;
    var slots = toArray("main .media-ph[data-img]:not([data-eager])").filter(function (el) {
      return el.getBoundingClientRect().top > window.innerHeight;
    });
    if (!slots.length) return;
    gsap.set(slots, { clipPath: "inset(100% 0% 0% 0%)", "--reveal-scale": 1.08 });
    var triggers = ScrollTrigger.batch(slots, {
      start: "top 90%",
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.out", stagger: 0.08 });
        gsap.to(batch, { "--reveal-scale": 1, duration: 1.4, ease: "expo.out", stagger: 0.08 });
      }
    });
    return function () {
      triggers.forEach(function (t) { t.kill(); });
      gsap.set(slots, { clearProps: "clipPath,--reveal-scale" });
    };
  }

  /* ------------------------------------------------------------------------
     HERO EXIT (final round) — scrolling out of the hero, the video layer
     shrinks to 0.92 and darkens, handing over to the next section.
     ------------------------------------------------------------------------ */
  function initHeroExit() {
    if (!hasST) return;
    var hero = document.querySelector(".hero");
    var media = hero && hero.querySelector(".hero__media");
    if (!media) return;
    var dim = document.createElement("div");
    dim.className = "hero__dim";
    dim.setAttribute("aria-hidden", "true");
    media.appendChild(dim);
    var tl = gsap.timeline({
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.4 }
    });
    tl.fromTo(media, { scale: 1 }, { scale: 0.92, ease: "none", transformOrigin: "50% 40%" }, 0)
      .fromTo(dim, { opacity: 0 }, { opacity: 0.75, ease: "none" }, 0);
    return function () {
      if (tl.scrollTrigger) tl.scrollTrigger.kill();
      tl.kill();
      dim.remove();
      gsap.set(media, { clearProps: "transform" });
    };
  }

  /* ------------------------------------------------------------------------
     INFINITE SLIDER — "Life at BODYFID" reel strip
     Ref: Motion Primitives "Infinite Slider" + "Progressive Blur".
     The reels drift left forever: each reel is moved with its own transform
     and wrapped around when it leaves the strip, so there is no visible jump.
     One aria-hidden, non-focusable copy of the set is always added (more if
     the strip is still too short). Hover (mouse) or touch pauses it; you can also drag it.
     Off screen it stops completely.
     Edges: gradient fade on phones; on desktop, layered backdrop blur on top
     of the fade (progressive blur), see components.css.
     ------------------------------------------------------------------------ */
  function initInfiniteSlider() {
    if (!hasST) return;
    var track = document.querySelector('[data-fx="infinite-slider"]');
    if (!track) return;
    if (BF.reelsDone) return startSlider(track);
    // js/reels.js loads later: start once it has built the real cards (main.js
    // also sends this event if the file fails, so the plain cards loop instead)
    var stop = null;
    function go() { stop = startSlider(track); }
    document.addEventListener("bf:reels", go, { once: true });
    return function () {
      document.removeEventListener("bf:reels", go);
      if (stop) stop();
    };
  }

  function startSlider(track) {
    var reel = track.closest(".reel") || track.parentElement;
    var originals = toArray(":scope > li", track);
    if (originals.length < 2) return;

    var ac = new AbortController();
    var on = { signal: ac.signal };
    var items = originals.slice();
    var clones = [];
    var lefts = [], widths = [], total = 0;
    var state = { offset: 0, speed: 0 };
    var active = false, drag = null, resumeTween = null;

    function baseSpeed() { return desktopQuery.matches ? 42 : 30; }   // px per second

    reel.classList.add("is-looping");

    function measure() {
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      function sum() {
        total = 0;
        items.forEach(function (li, i) {
          lefts[i] = li.offsetLeft;
          widths[i] = li.offsetWidth;
          total += widths[i] + gap;
        });
      }
      sum();
      // The strip must be at least one screen + one reel wide to loop seamlessly
      var need = track.clientWidth + Math.max.apply(null, widths) + gap;
      var guard = 0;
      var added = false;
      // always at least one full duplicate set (aria-hidden, not focusable), so
      // the loop wraps the same way at every width; more only if still too short
      while ((total < need || !clones.length) && guard++ < 4) {
        originals.forEach(function (li) {
          var c = li.cloneNode(true);
          c.setAttribute("aria-hidden", "true");
          c.classList.add("is-clone");
          c.classList.remove("is-ready", "is-missing", "is-playing");
          c.removeAttribute("data-video-loaded");
          c.querySelectorAll("video").forEach(function (v) { v.remove(); });
          // copies are for looks only: keep them out of the Tab order
          c.querySelectorAll("a, button").forEach(function (el) { el.tabIndex = -1; });
          // reel poster missing on a copy → plain card, same as the original
          c.querySelectorAll(".reel-card__poster").forEach(function (img) {
            img.addEventListener("error", function () {
              img.closest(".reel-card").classList.remove("has-poster");
              img.remove();
            }, { once: true });
          });
          track.appendChild(c);
          clones.push(c);
          items.push(c);
        });
        added = true;
        sum();
      }
      if (added && BF.refreshVideos) BF.refreshVideos();
    }

    function render() {
      items.forEach(function (li, i) {
        var end = lefts[i] + widths[i];
        var x = gsap.utils.wrap(-end, total - end, -state.offset);
        li.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
      });
    }

    function tick(time, deltaTime) {
      if (!active) return;
      state.offset += state.speed * Math.min(deltaTime, 64) / 1000;
      render();
    }

    function setSpeed(value, delay) {
      if (resumeTween) resumeTween.kill();
      resumeTween = gsap.to(state, { speed: value, duration: 0.8, delay: delay || 0, ease: "power2.out" });
    }

    // Pause on hover (mouse)
    reel.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") setSpeed(0); }, on);
    reel.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") setSpeed(baseSpeed()); }, on);

    // Touch / drag: hold to pause, drag sideways to scrub through the reels
    track.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return;
      if (resumeTween) resumeTween.kill();
      state.speed = 0;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: state.offset, moved: false };
    }, on);
    track.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 6) return;
        if (Math.abs(e.clientY - drag.y) > Math.abs(dx)) { drag.moved = "scroll"; return; }
        drag.moved = true;
        track.setPointerCapture(e.pointerId);
      }
      if (drag.moved === true) { state.offset = drag.start - dx; render(); }
    }, on);
    // A drag must never count as a tap on a reel card (capture phase runs
    // before main.js opens the panel, which skips default-prevented clicks)
    var justDragged = false;
    track.addEventListener("click", function (e) {
      if (!justDragged) return;
      justDragged = false;
      e.preventDefault();
    }, { capture: true, signal: ac.signal });

    function release(e) {
      if (!drag || e.pointerId !== drag.id) return;
      justDragged = drag.moved === true;
      if (justDragged) setTimeout(function () { justDragged = false; }, 50);
      drag = null;
      // mouse still hovering → stay paused; touch → resume after a beat
      if (e.pointerType !== "mouse") setSpeed(baseSpeed(), 1.2);
    }
    track.addEventListener("pointerup", release, on);
    track.addEventListener("pointercancel", release, on);

    // Run only while the strip is on screen
    var st = ScrollTrigger.create({
      trigger: reel,
      start: "top bottom",
      end: "bottom top",
      onToggle: function (self) { active = self.isActive; }
    });
    active = st.isActive;

    var ro = new ResizeObserver(function () { measure(); render(); });
    ro.observe(track);

    measure();
    render();
    state.speed = baseSpeed();
    gsap.ticker.add(tick);

    // Covers are lazy; about 600px before the strip shows, fetch them all, so a
    // card never slides in from the side without its picture
    var near = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      near.disconnect();
      track.querySelectorAll("img").forEach(function (img) { img.loading = "eager"; });
    }, { rootMargin: "600px 0px" });
    near.observe(reel);

    return function () {
      ac.abort();
      ro.disconnect();
      near.disconnect();
      st.kill();
      gsap.ticker.remove(tick);
      if (resumeTween) resumeTween.kill();
      clones.forEach(function (c) { c.remove(); });
      originals.forEach(function (li) { li.style.transform = ""; });
      reel.classList.remove("is-looping");
    };
  }

  /* ------------------------------------------------------------------------
     MAGNET — key buttons (mouse / trackpad only)
     Ref: React Bits "Magnet". While the pointer is over the button, the button
     leans toward it (max 12px) and springs back when it leaves.
     Uses the separate CSS `translate` property, so the button's own
     :active press (transform: scale) still works.
     ------------------------------------------------------------------------ */
  function initMagnet() {
    var els = toArray('[data-fx="magnet"]');
    if (!els.length) return;
    var ac = new AbortController();
    var on = { signal: ac.signal };
    var MAX = 12;

    els.forEach(function (el) {
      var p = { x: 0, y: 0 };
      function apply() { el.style.translate = p.x.toFixed(2) + "px " + p.y.toFixed(2) + "px"; }
      var xTo = gsap.quickTo(p, "x", { duration: 0.6, ease: "power3.out", onUpdate: apply });
      var yTo = gsap.quickTo(p, "y", { duration: 0.6, ease: "power3.out", onUpdate: apply });

      el.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        var r = el.getBoundingClientRect();
        xTo(clamp(-MAX, MAX, (e.clientX - (r.left + r.width / 2)) * 0.3));
        yTo(clamp(-MAX, MAX, (e.clientY - (r.top + r.height / 2)) * 0.4));
      }, on);
      el.addEventListener("pointerleave", function () { xTo(0); yTo(0); }, on);
    });

    return function () {
      ac.abort();
      els.forEach(function (el) { el.style.translate = ""; });
    };
  }

  /* ------------------------------------------------------------------------
     STAGGER MENU — mobile full-screen menu
     Ref: React Bits "Staggered Menu". On open, the panel wipes down from the
     top (clip-path), then the links rise 24px and fade in one after another
     (60ms apart, whole sequence ≤ 0.4s), then the call buttons.
     Closing is a quick CSS fade (exits are faster than entrances).
     main.js fires the "bf:menu" event whenever the menu opens or closes.
     ------------------------------------------------------------------------ */
  function initStaggerMenu() {
    var menu = document.querySelector("[data-menu]");
    var list = menu && menu.querySelector('[data-fx="stagger-menu"]');
    if (!list) return;
    var links = toArray("a", list);
    var foot = menu.querySelector(".mobile-menu__footer");
    var targets = [menu, foot].concat(links).filter(Boolean);
    var tl = null;

    function onMenu(e) {
      if (tl) tl.kill();
      if (e.detail && e.detail.open) {
        var each = Math.min(0.06, 0.4 / links.length);
        tl = gsap.timeline()
          .fromTo(menu, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: EASE }, 0)
          .fromTo(links, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: EASE, stagger: each }, 0.1);
        if (foot) tl.fromTo(foot, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: EASE }, 0.3);
      } else {
        // let the CSS fade finish, then remove our inline styles
        tl = gsap.timeline({ delay: 0.32 }).set(targets, { clearProps: "clipPath,transform,opacity" });
      }
    }
    document.addEventListener("bf:menu", onMenu);

    return function () {
      document.removeEventListener("bf:menu", onMenu);
      if (tl) tl.kill();
      gsap.set(targets, { clearProps: "clipPath,transform,opacity" });
    };
  }

  /* ------------------------------------------------------------------------
     SCROLL PROGRESS — red bar at the very top
     Ref: Motion Primitives "Scroll Progress". ScrollTrigger maps page scroll
     0 → 100% to scaleX 0 → 1, with a 0.3s scrub so it glides.
     Reduced motion: main.js keeps its basic (instant) version instead.
     ------------------------------------------------------------------------ */
  function initScrollProgress() {
    if (!hasST) return;
    var bar = document.querySelector('[data-fx="scroll-progress"]');
    if (!bar) return;
    BF.fx.progress = true;      // tells main.js not to drive the bar too

    var tw = gsap.fromTo(bar, { scaleX: 0 }, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 }
    });

    return function () {
      BF.fx.progress = false;
      if (tw.scrollTrigger) tw.scrollTrigger.kill();
      tw.kill();
      gsap.set(bar, { clearProps: "transform" });
    };
  }

  /* ========================================================================
     4. REGISTRATION
     gsap.matchMedia() runs each group only while its media query matches and
     reverts everything (tweens, ScrollTriggers, our cleanup functions) when
     it stops matching, e.g. if reduced motion is switched on.
     Order follows the page top to bottom, as ScrollTrigger recommends.
     ======================================================================== */
  var mm = gsap.matchMedia();
  var MOTION = "(prefers-reduced-motion: no-preference)";
  var MOTION_MOUSE = MOTION + " and (hover: hover) and (pointer: fine)";

  function runAll(fns) {
    var cleanups = fns.map(function (fn) {
      try { return fn(); }
      catch (err) { if (window.console) console.warn("[BODYFID fx] " + fn.name + " failed:", err); }
    });
    return function () {
      cleanups.forEach(function (c) { if (typeof c === "function") c(); });
    };
  }

  // Everyone without reduced motion (phones included)
  mm.add(MOTION, function () {
    return runAll([
      initScrollProgress,
      initStaggerMenu,
      initSplitText,
      initHeroExit,
      initScrollVelocity,
      initCountUp,
      initMagicBento,
      initMorphDialog,
      initScrollReveal,
      initInfiniteSlider,
      initRiseIn,
      initPhotoReveal
    ]);
  });

  // Desktop layout only (the arc exists at ≥1024px)
  mm.add(MOTION + " and (min-width: 1024px)", function () {
    return runAll([initProgramArc]);
  });

  // Mouse / trackpad only (never on touch screens)
  mm.add(MOTION_MOUSE, function () {
    return runAll([initTilt, initMagnet]);
  });

  // Reduced motion, or an effect failed before releasing it: show the headline now
  releaseGuard();

  // Fonts and late images change heights → recalculate trigger positions
  if (hasST) {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  }
})();
