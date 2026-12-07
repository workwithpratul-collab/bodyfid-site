/* ==========================================================================
   page-art.js — inner-page background artworks (DESIGN.md §20)

   Each [data-art-run] holds a sticky sketch-on-black artwork behind a run of
   sections. When the run comes into view the artwork is revealed ONCE from
   the cropped screen edge inward, like it is being painted:
     - a soft brush-shaped mask (assets/img/brand/brush-mask-lead-*.png, made
       from brush-stroke-maroon.png: ragged bristle edge feathering into
       solid) slides across the artwork, ~1.2s;
     - the image settles from scale 1.04 to 1.
   It never un-reveals on scroll-up. After that, tablet + desktop get a gentle
   parallax (~6% of the image height, scrubbed over the run). Phones: a
   simpler fade + the same wipe (0.9s), no parallax.
   Only mask-position, opacity and transform change (no filter, no canvas).
   Reduced motion or no GSAP: the artwork is simply shown (CSS default).
   ========================================================================== */
(function () {
  "use strict";

  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MASK = "assets/img/brand/brush-mask-lead-";        // + "left.png" / "right.png"
  var S = 2.2;                                           // mask width in artwork widths
  var FEATHER = 0.375 * S;                               // ragged + feathered part of the mask

  function setMask(art, x, w) {
    var pos = x.toFixed(1) + "px 0", size = (S * w).toFixed(1) + "px 100%";
    art.style.webkitMaskPosition = pos; art.style.maskPosition = pos;
    art.style.webkitMaskSize = size; art.style.maskSize = size;
  }
  function clearMask(art) {
    ["webkitMaskImage", "maskImage", "webkitMaskPosition", "maskPosition", "webkitMaskSize", "maskSize"]
      .forEach(function (p) { art.style[p] = ""; });
  }

  function init() {
    var runs = [].slice.call(document.querySelectorAll("[data-art-run]"));
    var gs = window.gsap, ST = window.ScrollTrigger;
    if (!runs.length || reduce || !gs || !ST) return;
    gs.registerPlugin(ST);
    var phoneMq = matchMedia("(max-width: 767px)");

    runs.forEach(function (run) {
      var art = run.querySelector(".art-run__art"), img = run.querySelector(".art-run__img");
      if (!art || !img) return;
      var left = run.classList.contains("art-run--left");
      // The mask's ragged edge leads into the image: for an artwork on the
      // right it travels right → left (edge on the mask's left), and mirrored.
      var url = "url(" + MASK + (left ? "right" : "left") + ".png)";
      var phone = phoneMq.matches;
      // visible part of the artwork box, in box widths (1/4 is off screen on tablet + desktop)
      var v0 = phone || !left ? 0 : 0.25, v1 = phone || left ? 1 : 0.75;
      // mask left edge (in box widths): start = nothing shown, end = solid part covers the box
      var from = left ? v0 - S : v1, to = left ? -0.2 : -(FEATHER + 0.03);
      var w = art.getBoundingClientRect().width || 1;

      // arm: hidden behind the mask until revealed
      art.style.webkitMaskImage = url; art.style.maskImage = url;
      setMask(art, from * w, w);
      var op = parseFloat(getComputedStyle(art).opacity) || 0.3;
      if (phone) gs.set(art, { autoAlpha: 0 });
      gs.set(img, { scale: 1.04, transformOrigin: left ? "0% 50%" : "100% 50%" });

      var state = { p: 0 }, done = false;
      function onResize() { if (!done) { w = art.getBoundingClientRect().width || 1; setMask(art, (from + (to - from) * state.p) * w, w); } }
      window.addEventListener("resize", onResize);

      function play() {
        var dur = phone ? 0.9 : 1.2;
        var tl = gs.timeline({
          onComplete: function () {
            done = true; clearMask(art);
            window.removeEventListener("resize", onResize);
            if (phone) gs.set(art, { clearProps: "opacity,visibility" });
          }
        });
        tl.to(state, {
          p: 1, duration: dur, ease: "power2.inOut",
          onUpdate: function () { setMask(art, (from + (to - from) * state.p) * w, w); }
        }, 0);
        tl.to(img, { scale: 1, duration: dur + 0.4, ease: "power2.out" }, 0);
        if (phone) tl.to(art, { autoAlpha: op, duration: dur * 0.6, ease: "power1.out" }, 0);
      }
      function whenLoaded(fn) {
        if (img.complete && img.naturalWidth) return fn();
        img.loading = "eager";
        var go = function () { fn(); };
        img.addEventListener("load", go, { once: true });
        img.addEventListener("error", function () { clearMask(art); gs.set([art, img], { clearProps: "all" }); }, { once: true });
      }

      // once: scrolling back up never hides it again
      ST.create({ trigger: run, start: "top 78%", once: true, onEnter: function () { whenLoaded(play); } });

      // gentle parallax on tablet + desktop (~6% of the image height over the run)
      if (!phone) {
        gs.fromTo(img, { yPercent: 2.8 }, {
          yPercent: -2.8, ease: "none",
          scrollTrigger: { trigger: run, start: "top bottom", end: "bottom top", scrub: 0.6 }
        });
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
