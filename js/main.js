/* ==========================================================================
   main.js — site behaviour (no animation effects; those are Phase 2)

   initHeader()      header turns solid after scrolling + progress bar
   initNavBlob()     liquid cursor in the glass nav capsule (tablet + desktop)
   initMenu()        full-screen mobile menu (open/close, Esc, focus)
   initVideoSlots()  hero <video>s: takes over the ones started in <head>
   initPanels()      program / coach cards open a detail panel (<dialog>)
   initYear()        footer year
   initLateScripts() google.js + reels.js, only when needed
   initPrice()       yearly price block (BF_CONFIG.PRICE) + strike-line draw

   Runs after animations.js (both use `defer`), so window.BF already exists.
   ========================================================================== */

(function () {
  "use strict";

  var BF = window.BF || {};
  var reduceMotion = BF.prefersReducedMotion ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var desktopQuery = window.matchMedia("(min-width: 1024px)");
  var root = document.documentElement;

  /* ------------------------------------------------------------------------
     1. Header state + scroll progress bar
     One passive scroll listener, throttled with requestAnimationFrame
     so it runs at most once per frame (cheap on phones).
     When animations.js drives the bar with ScrollTrigger (BF.fx.progress),
     this basic version only handles the header.
     ------------------------------------------------------------------------ */
  function initHeader() {
    var header = document.querySelector("[data-header]");
    var gsapOwnsBar = BF.fx && BF.fx.progress;
    var bar = gsapOwnsBar ? null : document.querySelector(".progress-bar");
    var root = document.documentElement;
    var footer = document.querySelector(".site-footer");
    var ticking = false;
    var lastY = window.scrollY;
    var hidden = false;
    var footerInView = false;

    /* Hide on scroll down, show on scroll up (300ms slide, CSS).
       Always shown: near the top, menu open, footer in view, keyboard focus in
       the header. A 6px dead zone stops it flickering on tiny scrolls. */
    function setHidden(h) {
      if (!header || h === hidden) return;
      hidden = h;
      header.classList.toggle("is-hidden", h);
      root.classList.toggle("is-header-hidden", h);
    }

    /* Only KEYBOARD focus keeps the header shown. On phones a tap on the menu
       button focuses it, and closing the menu hands focus back to it; with a
       plain "focus inside" test the header then never hid again on phones. */
    function keyFocusInHeader() {
      var a = document.activeElement;
      if (!header || !a || !header.contains(a)) return false;
      try { return a.matches(":focus-visible"); } catch (e) { return true; }
    }

    function update() {
      var y = window.scrollY;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var dy = y - lastY;
      if (header) header.classList.toggle("is-scrolled", y > 8);
      if (bar) bar.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : 0);

      var mustShow = y < (header ? header.offsetHeight * 2 : 128) ||
        document.body.classList.contains("menu-open") ||
        footerInView ||
        keyFocusInHeader();
      if (mustShow) setHidden(false);
      else if (Math.abs(dy) > 6) setHidden(dy > 0);
      if (Math.abs(dy) > 6 || mustShow) lastY = y;
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });

    if (footer && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        footerInView = entries[0].isIntersecting;
        if (footerInView) setHidden(false);
      }).observe(footer);
    }
    if (header) header.addEventListener("focusin", function () { if (keyFocusInHeader()) setHidden(false); });
    document.addEventListener("bf:menu", function () { setHidden(false); });
    update();
  }

  /* ------------------------------------------------------------------------
     1b. Liquid cursor in the nav capsule (tablet + desktop)
     One SVG pill behind the links. On hover / focus it moves to that link:
     the leading edge runs ahead (fast), the trailing edge follows with an
     elastic settle, so the pill stretches in the direction of travel and
     snaps back (~350ms). Pointer leaves the capsule → back to the current
     page's link, or fades out on Home. Reduced motion: it jumps, no stretch.
     Only SVG attributes change (x / width): no page layout is touched.
     ------------------------------------------------------------------------ */
  function initNavBlob() {
    var nav = document.querySelector(".site-nav");
    var svg = nav && nav.querySelector(".site-nav__blob");
    var rect = svg && svg.querySelector("rect");
    if (!rect) return;
    var links = [].slice.call(nav.querySelectorAll(".site-nav__link"));
    var current = nav.querySelector('.site-nav__link[aria-current="page"]');
    var mq = window.matchMedia("(min-width: 768px)");
    var edge = { l: 0, r: 0 }, on = false, at = null;
    var gsap = window.gsap;

    function apply() {
      var w = Math.max(0, edge.r - edge.l);
      rect.setAttribute("x", (edge.l + 0.5).toFixed(2));
      rect.setAttribute("width", Math.max(0, w - 1).toFixed(2));
    }
    function box(link) {
      // link position inside the svg (which starts at the capsule padding)
      var s = svg.getBoundingClientRect(), r = link.getBoundingClientRect();
      return { l: r.left - s.left, r: r.right - s.left };
    }
    function show(v) { on = v; svg.classList.toggle("is-on", v); }
    function moveTo(link, instant) {
      if (!mq.matches) return;
      if (!link) { show(false); at = null; return; }
      var b = box(link);
      var jump = instant || !on || reduceMotion || !gsap;
      at = link;
      if (gsap) gsap.killTweensOf(edge);
      if (jump) { edge.l = b.l; edge.r = b.r; apply(); show(true); return; }
      show(true);
      var right = b.l > edge.l;            // travelling right: the right edge leads
      var lead = right ? "r" : "l", trail = right ? "l" : "r";
      var lp = {}, tp = {};
      lp[lead] = b[lead]; tp[trail] = b[trail];
      gsap.to(edge, Object.assign(lp, { duration: 0.24, ease: "power3.out", onUpdate: apply }));
      gsap.to(edge, Object.assign(tp, { duration: 0.42, delay: 0.05, ease: "elastic.out(1, 0.75)", onUpdate: apply }));
    }
    function home(instant) { moveTo(current, instant); }

    nav.addEventListener("pointerover", function (e) {
      var a = e.target.closest && e.target.closest(".site-nav__link");
      if (a && a !== at) moveTo(a);
    });
    nav.addEventListener("pointerleave", function () {
      if (!nav.contains(document.activeElement) || !document.activeElement.matches(":focus-visible")) home();
    });
    links.forEach(function (a) { a.addEventListener("focus", function () { moveTo(a); }); });
    nav.addEventListener("focusout", function (e) {
      if (!e.relatedTarget || !nav.contains(e.relatedTarget)) home();
    });

    var rz = 0;
    function relayout() { clearTimeout(rz); rz = setTimeout(function () { if (mq.matches) moveTo(at || current, true); }, 120); }
    window.addEventListener("resize", relayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { home(true); });
    home(true);
  }

  /* ------------------------------------------------------------------------
     2. Mobile menu
     - The toggle button flips aria-expanded (CSS turns the lines into an X).
     - While open, everything behind the menu is `inert` (not focusable,
       not clickable), so keyboard focus stays inside the menu.
     ------------------------------------------------------------------------ */
  function initMenu() {
    var toggle = document.querySelector("[data-menu-toggle]");
    var menu = document.querySelector("[data-menu]");
    if (!toggle || !menu) return;

    // Elements to disable while the menu is open (everything except header + menu)
    var behind = Array.prototype.slice.call(
      document.querySelectorAll("main, footer, .bottom-bar, .skip-link")
    );

    function setOpen(open) {
      menu.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      behind.forEach(function (el) { el.inert = open; });

      // Tell animations.js (stagger-menu effect) the menu changed
      document.dispatchEvent(new CustomEvent("bf:menu", { detail: { open: open } }));

      if (open) {
        BF.stopScroll ? BF.stopScroll() : document.documentElement.classList.add("is-locked");
        var first = menu.querySelector("a");
        if (first) first.focus();
      } else {
        BF.startScroll ? BF.startScroll() : document.documentElement.classList.remove("is-locked");
      }
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Close when a link is chosen
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });

    // Esc closes and returns focus to the toggle
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Keep Tab inside [toggle + menu links] while open
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Tab" || !menu.classList.contains("is-open")) return;
      var items = [toggle].concat(Array.prototype.slice.call(menu.querySelectorAll("a, button")));
      var firstItem = items[0];
      var lastItem = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstItem) { e.preventDefault(); lastItem.focus(); }
      else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); firstItem.focus(); }
    });

    // Rotating a tablet to desktop width closes the menu
    desktopQuery.addEventListener("change", function (e) { if (e.matches) setOpen(false); });
  }

  /* ------------------------------------------------------------------------
     3. Video slots
     Markup:  <div class="video-slot"
                   data-video-src="assets/video/x.mp4"
                   data-video-poster="assets/img/posters/x.jpg"
                   data-video-mode="ambient | tap"
                   data-video-media="desktop | mobile">   (omit = all screens)

     - The <video> is only created when the slot's media matches, so phones
       never download the desktop hero clips (and vice versa).
     - File missing? The video errors, we remove it, the placeholder stays.
     - "ambient": muted, looping, autoplay; paused while off screen.
       With reduced motion it does NOT autoplay.
     - "tap": shows a play button; plays with sound and controls on tap.
     ------------------------------------------------------------------------ */
  function initVideoSlots() {
    var slots = Array.prototype.slice.call(document.querySelectorAll(".video-slot[data-video-src]"));

    // Pause ambient videos that are off screen (saves battery + data)
    var visibility = "IntersectionObserver" in window
      ? new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            var video = entry.target.querySelector("video");
            if (!video || reduceMotion) return;
            if (entry.isIntersecting) { var p = video.play(); if (p) p.catch(function () {}); }
            else video.pause();
          });
        }, { rootMargin: "200px" })
      : null;

    function mediaMatches(slot) {
      var media = slot.getAttribute("data-video-media");
      if (media === "desktop") return desktopQuery.matches;
      if (media === "mobile") return !desktopQuery.matches;
      return true;
    }

    function createVideo(slot) {
      // Hero files not uploaded yet → keep the placeholder, request nothing
      // Home: the <head> script already created and placed this video
      var early = (BF.heroVideos || {})[slot.getAttribute("data-video-src")];
      if (slot.closest(".hero") && !(window.BF_CONFIG && BF_CONFIG.HERO_VIDEOS)) {
        if (early) { early.removeAttribute("src"); early.load(); early.remove(); slot.classList.remove("is-ready"); }
        return;
      }
      var mode = slot.getAttribute("data-video-mode") || "ambient";
      var video = early || document.createElement("video");
      // iOS Safari autoplays only muted + playsinline videos, and checks the
      // attributes, so set both the properties and the attributes
      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute("muted", "");
      video.playsInline = true;
      video.setAttribute("playsinline", "");     // older iOS needs the attribute
      video.preload = mode === "ambient" && !reduceMotion ? "auto" : "metadata";
      var poster = slot.getAttribute("data-video-poster");
      if (poster) video.poster = poster;

      if (mode === "ambient") {
        video.loop = true;
        video.setAttribute("aria-hidden", "true"); // decorative
        video.tabIndex = -1;
        video.controls = false;
        video.disablePictureInPicture = true;
        video.setAttribute("disableremoteplayback", "");
        if (!reduceMotion) {
          video.autoplay = true;
          video.setAttribute("autoplay", "");
          // some iOS versions ignore autoplay on injected videos: nudge once
          video.addEventListener("canplay", function () {
            if (video.paused) { var p = video.play(); if (p) p.catch(function () {}); }
          }, { once: true });
        }
      }

      var ready = function () { slot.classList.add("is-ready"); };
      if (video.readyState >= 2) ready();
      else video.addEventListener(mode === "ambient" && !reduceMotion ? "loadeddata" : "loadedmetadata", ready, { once: true });

      // Missing file → keep the placeholder, disable the play button
      var missing = function () {
        slot.classList.remove("is-ready");
        slot.classList.add("is-missing");
        video.remove();
        var btn = slot.querySelector(".play-btn");
        if (btn) {
          btn.setAttribute("aria-disabled", "true");
          btn.setAttribute("aria-label", "Video coming soon");
        }
      };
      if (video.error) { missing(); return; }
      video.addEventListener("error", missing, { once: true });

      if (!early) video.src = slot.getAttribute("data-video-src");
      if (video.parentNode !== slot) slot.insertBefore(video, slot.firstChild);
      slot.setAttribute("data-video-loaded", "");

      if (mode === "ambient" && visibility) visibility.observe(slot);
      if (mode === "tap") wireTapToPlay(slot, video);
    }

    function wireTapToPlay(slot, video) {
      var btn = slot.querySelector(".play-btn");
      if (!btn) return;
      btn.addEventListener("click", function () {
        if (slot.classList.contains("is-missing")) return;
        // Only one story plays at a time
        document.querySelectorAll(".video-slot.is-playing video").forEach(function (v) { v.pause(); });
        video.muted = false;
        video.controls = true;
        slot.classList.add("is-playing");
        var p = video.play();
        if (p) p.catch(function () {});
        video.focus();
      });
    }

    function loadMatching() {
      slots.forEach(function (slot) {
        if (!slot.hasAttribute("data-video-loaded") && mediaMatches(slot)) createVideo(slot);
      });
    }

    loadMatching();
    // If the screen crosses 1024px (rotate / resize), load the other hero version
    desktopQuery.addEventListener("change", loadMatching);

    // animations.js clones reel slots for the infinite slider; it calls this
    // so the clones get their <video> too.
    BF.refreshVideos = function () {
      slots = Array.prototype.slice.call(document.querySelectorAll(".video-slot[data-video-src]"));
      loadMatching();
    };
  }

  /* ------------------------------------------------------------------------
     4. Detail panels (program + coach cards)
     Each card: <button data-panel-target="panel-id"> and a matching
     <template id="panel-id"> holding the panel content.
     One shared <dialog id="detail-panel"> shows it. Native <dialog> gives
     us focus trapping, Esc to close and a backdrop for free.
     Phase 2: if animations.js registered BF.morph, the card expands into the
     panel and shrinks back into it on close ("Morphing Dialog").
     ------------------------------------------------------------------------ */
  function initPanels() {
    var dialog = document.getElementById("detail-panel");
    if (!dialog || typeof dialog.showModal !== "function") return;
    var content = dialog.querySelector("[data-panel-content]");
    var scroller = dialog.querySelector(".panel__inner");
    var lastTrigger = null;

    document.addEventListener("click", function (e) {
      var trigger = e.target.closest("[data-panel-target]");
      if (!trigger) return;
      var tpl = document.getElementById(trigger.getAttribute("data-panel-target"));
      if (!tpl) return;                      // no template → a reel card just opens Instagram
      if (e.defaultPrevented) return;        // e.g. the reel strip was dragged, not tapped
      e.preventDefault();                    // reel cards are <a> links: open the panel instead

      content.replaceChildren(tpl.content.cloneNode(true));
      initImageSlots(content);      // panel photos (if the files exist)
      initConfigLinks(content);     // any call / WhatsApp links inside the panel
      var title = content.querySelector("h2");
      if (title) title.id = "detail-panel-title";
      if (scroller) scroller.scrollTop = 0;

      lastTrigger = trigger;
      dialog.showModal();
      BF.stopScroll && BF.stopScroll();
      if (BF.morph) BF.morph.open(dialog, trigger);
    });

    // Every close request goes through here so the morph can play first
    function requestClose() {
      if (!dialog.open) return;
      if (BF.morph) BF.morph.close(dialog, lastTrigger, function () { dialog.close(); });
      else dialog.close();
    }

    // Close button + click on the dark backdrop (outside the panel box)
    dialog.addEventListener("click", function (e) {
      if (e.target.closest("[data-panel-close]") || e.target === dialog) requestClose();
    });

    // Esc fires "cancel" first: hold the native close so the morph can play
    dialog.addEventListener("cancel", function (e) {
      if (BF.morph) { e.preventDefault(); requestClose(); }
    });

    // Runs for every way of closing (button, backdrop, Esc, forced close)
    dialog.addEventListener("close", function () {
      if (BF.morph) BF.morph.reset(dialog, lastTrigger);
      content.replaceChildren();             // removes a reel iframe, so its video stops
      BF.startScroll && BF.startScroll();
      if (lastTrigger) lastTrigger.focus();
    });
  }

  /* ------------------------------------------------------------------------
     5. Site config → links and text (values live in js/config.js)
     <a data-link="whatsapp | phone | instagram | map | directions" [data-wa-text="prefilled message"]>
     <… data-config="address | map | phone-display | hours-morning | hours-evening">
     Empty value → the link gets NO href (so it can't be a broken link),
     looks dimmed (.is-pending) and shows a small "soon" tag.
     ------------------------------------------------------------------------ */
  var CFG = window.BF_CONFIG || {};
  BF.config = CFG;

  // WhatsApp number as digits with country code, or "" if not set
  BF.waNumber = function () {
    var d = String(CFG.WHATSAPP_NUMBER || "").replace(/\D/g, "");
    if (d.length === 10) d = "91" + d;            // plain Indian number → add 91
    return d.length >= 11 ? d : "";
  };
  // https://wa.me link with an optional prefilled message, or ""
  BF.waLink = function (text) {
    var n = BF.waNumber();
    if (!n) return "";
    return "https://wa.me/" + n + (text ? "?text=" + encodeURIComponent(text) : "");
  };
  // tel: link, or ""
  BF.telLink = function () {
    var p = String(CFG.PHONE || "").replace(/[^\d+]/g, "");
    return p.replace(/\D/g, "").length >= 10 ? "tel:" + p : "";
  };

  function initConfigLinks(scope) {
    (scope || document).querySelectorAll("[data-link]").forEach(function (a) {
      var type = a.getAttribute("data-link");
      var href = "";
      if (type === "whatsapp") href = BF.waLink(a.getAttribute("data-wa-text") || "");
      else if (type === "phone") href = BF.telLink();
      else if (type === "instagram") href = CFG.INSTAGRAM_URL || "";
      else if (type === "map") href = CFG.MAP_URL || "";
      else if (type === "directions") href = CFG.MAP_DIRECTIONS || CFG.MAP_URL || "";

      if (href) {
        a.href = href;
        a.classList.remove("is-pending");
        a.removeAttribute("aria-disabled");
        a.removeAttribute("title");
        if (type !== "phone") { a.target = "_blank"; a.rel = "noopener noreferrer"; }
        return;
      }
      // No value yet: still a working link. WhatsApp / call fall back to the
      // join form (it ends on WhatsApp anyway); a small "soon" tag shows why.
      var fallback = a.getAttribute("data-fallback") || "join.html";
      a.href = fallback;
      a.removeAttribute("target");
      a.classList.add("is-pending");
      a.removeAttribute("aria-disabled");
      var what = type === "whatsapp" ? "WhatsApp number" : type === "phone" ? "Phone number" : "Link";
      a.title = what + " coming soon: opens the join form";
      if (a.hasAttribute("data-pending-done")) return; // already marked
      a.setAttribute("data-pending-done", "");
      if (!a.hasAttribute("data-no-tag")) {
        var tag = document.createElement("span");
        tag.className = "soon-tag";
        tag.textContent = "soon";
        tag.setAttribute("aria-hidden", "true");
        a.appendChild(tag);
      }
      // The name goes into visually hidden text (not aria-label), so it
      // never disagrees with the visible "soon" tag.
      var sr = document.createElement("span");
      sr.className = "sr-only";
      sr.textContent = (a.hasAttribute("aria-label") ? a.getAttribute("aria-label") : "") +
        " (number coming soon, opens the join form)";
      a.removeAttribute("aria-label");
      a.appendChild(sr);
    });

    // Plain text values
    (scope || document).querySelectorAll("[data-config]").forEach(function (el) {
      var key = el.getAttribute("data-config");
      var hours = CFG.HOURS || {};
      if (key === "address" && CFG.ADDRESS) {
        // "[area]" style parts become a visible placeholder until the owner fills them in
        el.replaceChildren();
        CFG.ADDRESS.split(/(\[[^\]]*\])/).forEach(function (part) {
          if (!part) return;
          if (/^\[.*\]$/.test(part)) {
            var ph = document.createElement("span");
            ph.className = "is-placeholder";
            ph.textContent = part.slice(1, -1) + " coming soon";
            el.appendChild(ph);
          } else el.appendChild(document.createTextNode(part));
        });
      }
      else if (key === "phone-display" && (CFG.PHONE_DISPLAY || CFG.PHONE)) el.textContent = CFG.PHONE_DISPLAY || CFG.PHONE;
      else if (key === "hours-morning" && hours.morning) el.textContent = hours.morning;
      else if (key === "hours-evening" && hours.evening) el.textContent = hours.evening;
      else if (key === "map") initMap(el);
    });
  }

  /* ------------------------------------------------------------------------
     5b. Map: loads by itself when the visitor scrolls within 400px of it
     (privacy.html says so). loading="lazy" alone is not enough: Chrome starts
     1250px+ early, so on desktop before any scroll. The box keeps its size.
     Without MAP_EMBED the Google Maps link in the HTML stays.
     ------------------------------------------------------------------------ */
  function initMap(el) {
    if (!/^https:\/\//.test(CFG.MAP_EMBED || "")) return;
    var frame = document.createElement("iframe");
    frame.title = "BODYFID Fitness Center on Google Maps";
    frame.loading = "lazy";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allowFullscreen = true;
    frame.src = CFG.MAP_EMBED;
    el.replaceChildren();                      // the link goes now, so it never flashes before the map
    el.classList.add("has-map");
    if (!("IntersectionObserver" in window)) { el.appendChild(frame); return; }
    var io = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      el.appendChild(frame);
    }, { rootMargin: "400px 0px" });
    io.observe(el);
  }

  /* ------------------------------------------------------------------------
     5c. Consent before sending (join form + free demo popup)
     The send link has no href until the box is ticked, so it can't be opened
     in any way (click, middle click, long press). It stays focusable: trying
     it shows a plain message and moves focus to the checkbox.
     opts: { box, send, error, href: function → the link to open }
     Returns sync(): call it when the link changes. Nothing is stored.
     ------------------------------------------------------------------------ */
  function wireConsent(opts) {
    var box = opts.box, send = opts.send, error = opts.error;

    function setError(msg) {
      error.textContent = msg;
      error.classList.toggle("is-shown", !!msg);
      if (msg) box.setAttribute("aria-invalid", "true");
      else box.removeAttribute("aria-invalid");
    }
    function sync() {
      if (box.checked) {
        send.href = opts.href();
        ["role", "tabindex", "aria-disabled"].forEach(function (n) { send.removeAttribute(n); });
        setError("");
      } else {
        send.removeAttribute("href");
        send.setAttribute("role", "link");
        send.setAttribute("tabindex", "0");
        send.setAttribute("aria-disabled", "true");
      }
    }
    function block(e) {
      if (box.checked) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setError("Please tick the box first, so we can contact you about your enquiry.");
      box.focus();
    }
    box.addEventListener("change", sync);
    send.addEventListener("click", block);
    send.addEventListener("keydown", function (e) { if (e.key === "Enter") block(e); });
    sync();
    return sync;
  }
  BF.wireConsent = wireConsent;

  /* ------------------------------------------------------------------------
     6. Image slots
     <div class="media-ph" data-img="assets/img/x.jpg" role="img" aria-label="…">
     An <img> is added (invisible) and only shown once it really loads.
     Missing file → the <img> is removed and the styled placeholder stays,
     so there is never a broken-image icon. Alt text = the aria-label
     without "Photo coming soon:" (or data-alt if given).
     ------------------------------------------------------------------------ */
  // Responsive copies made next to each photo: name-640/1024/1600 .webp + .jpg
  var IMG_WIDTHS = [640, 800, 1024, 1600];
  function srcset(base, ext) {
    return IMG_WIDTHS.map(function (w) { return base + "-" + w + "." + ext + " " + w + "w"; }).join(", ");
  }

  function initImageSlots(scope) {
    (scope || document).querySelectorAll(".media-ph[data-img]:not([data-img-ready])").forEach(function (slot) {
      slot.setAttribute("data-img-ready", "");
      var file = slot.getAttribute("data-img");
      var base = file.replace(/.(jpe?g|png)$/i, "");
      // sizes: how wide the photo shows (override per slot with data-sizes)
      var sizes = slot.getAttribute("data-sizes") || "(min-width: 1024px) 40vw, 92vw";

      // <picture>: WebP first, JPG fallback, three widths each
      var pic = document.createElement("picture");
      pic.className = "media-ph__pic";
      var webp = document.createElement("source");
      webp.type = "image/webp";
      webp.srcset = srcset(base, "webp");
      webp.sizes = sizes;
      pic.appendChild(webp);

      var img = document.createElement("img");
      img.className = "media-ph__img";
      img.decoding = "async";
      img.loading = slot.hasAttribute("data-eager") ? "eager" : "lazy";
      if (slot.hasAttribute("data-eager")) img.setAttribute("fetchpriority", "high");
      img.width = 1024;                       // ratio box is set by CSS, so no layout shift
      img.height = 1280;
      img.sizes = sizes;
      img.srcset = srcset(base, "jpg");
      img.alt = slot.getAttribute("data-alt") ||
        (slot.getAttribute("aria-label") || "").replace(/^Photo coming soon:\s*/i, "");
      img.addEventListener("load", function () {
        slot.classList.add("has-img");
        slot.removeAttribute("role");           // the <img> now carries the alt text
        slot.removeAttribute("aria-label");
      }, { once: true });
      // Missing file → drop the picture, keep the styled placeholder
      img.addEventListener("error", function () { pic.remove(); }, { once: true });
      img.src = base + "-1024.jpg";
      pic.appendChild(img);
      slot.appendChild(pic);
    });
  }

  /* ------------------------------------------------------------------------
     7. Free demo popup (every page except join.html and the legal pages)
     - Appears after the visitor has scrolled 50% of the page OR after 25 s,
       whichever comes first. Never on page load (scroll only counts after 2 s).
     - Once per browser session (sessionStorage), even if closed straight away.
     - Centred native <dialog> (showModal): browser top layer, focus moves in
       and is trapped, a soft graphite dim (60% + light blur) behind it.
     - Closes on ✕, Esc or a click on the dim; focus returns to where it was.
     - Waits if the menu or a detail panel is open at that moment.
     - Motion (CSS): scale 0.96 → 1 + fade, dim fades; reduced motion = fade.
     ------------------------------------------------------------------------ */
  function initDemoPopup() {
    if (document.querySelector("[data-stepper], [data-legal]")) return;   // not on join.html, privacy.html, terms.html
    var KEY = "bf-demo-popup-seen";
    function alreadySeen() { try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
    function markSeen() { try { sessionStorage.setItem(KEY, "1"); } catch (e) { /* private mode */ } }
    if (alreadySeen()) return;

    var shown = false, armed = false, ticking = false, timer = 0, pop = null, returnTo = null;

    function busy() {
      return document.body.classList.contains("menu-open") || document.querySelector("dialog[open]");
    }
    function onScroll() {
      if (!armed || ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        if (max > 0 && window.scrollY / max >= 0.5) trigger();
      });
    }
    function trigger() {
      if (shown) return;
      if (busy()) { clearTimeout(timer); timer = setTimeout(trigger, 4000); return; }
      show();
    }

    function show() {
      shown = true;
      markSeen();
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer);

      var demoText = "Hi BODYFID, I'd like to book a free demo.";
      var href = BF.waLink(demoText) || "join.html?extra=demo";   // no number yet → the form
      var external = href.indexOf("https://") === 0;

      // WhatsApp shares the visitor's number with the gym: ask first (same box as join.html)
      var CONSENT =
        '<div class="consent">' +
          '<label class="consent__label">' +
            '<input class="choice__input" type="checkbox" name="consent" autocomplete="off" required autofocus aria-describedby="demo-pop-err">' +
            '<span class="choice__mark" aria-hidden="true"><svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>' +
            '<span class="consent__text">I agree that BODYFID can contact me on WhatsApp or phone about my enquiry. Read our <a class="link" href="privacy.html" target="_blank" rel="noopener noreferrer">Privacy Policy<span class="sr-only"> (opens in a new tab)</span></a>.</span>' +
          "</label>" +
          '<p class="field-error" id="demo-pop-err" aria-live="polite"></p>' +
        "</div>";

      pop = document.createElement("dialog");
      pop.className = "demo-pop";
      pop.setAttribute("aria-labelledby", "demo-pop-title");
      pop.setAttribute("aria-describedby", "demo-pop-text");
      pop.innerHTML =
        '<div class="demo-pop__box">' +
          '<button class="demo-pop__close" type="button" aria-label="Close free demo offer">' +
            '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
          "</button>" +
          '<img class="emblem demo-pop__emblem" src="assets/img/brand/emblem-96.webp" alt="" width="192" height="192">' +
          '<h2 class="demo-pop__title" id="demo-pop-title">Your first workout’s on us</h2>' +
          '<p class="demo-pop__text" id="demo-pop-text">Come try BODYFID free. Meet a trainer, train, see if it fits.</p>' +
          (external ? CONSENT : "") +
          '<a class="btn btn--primary btn--block"' + (external ? "" : " autofocus") + ' href="' + href + '"' +
            (external ? ' target="_blank" rel="noopener noreferrer"' : "") + ">Book my free demo</a>" +
        "</div>";
      document.body.appendChild(pop);

      pop.querySelector(".demo-pop__close").addEventListener("click", hide);
      if (external) wireConsent({            // before the "close after sending" listener
        box: pop.querySelector(".choice__input"),
        send: pop.querySelector(".btn"),
        error: pop.querySelector(".field-error"),
        href: function () { return href; }
      });
      pop.querySelector(".btn").addEventListener("click", function () { setTimeout(hide, 150); });
      // Click on the dim (the <dialog> itself, outside the box) closes it
      pop.addEventListener("click", function (e) { if (e.target === pop) hide(); });
      // Esc: hold the instant native close so the fade-out can play
      pop.addEventListener("cancel", function (e) { e.preventDefault(); hide(); });

      returnTo = document.activeElement;
      pop.showModal();                      // focus moves to the checkbox (autofocus)
      BF.stopScroll && BF.stopScroll();
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { if (pop) pop.classList.add("is-visible"); });
      });
    }

    function hide() {
      if (!pop || pop.classList.contains("is-closing")) return;
      var el = pop;
      el.classList.add("is-closing");
      el.classList.remove("is-visible");
      setTimeout(function () {
        el.close();
        el.remove();
        pop = null;
        BF.startScroll && BF.startScroll();
        if (returnTo && returnTo.focus && document.contains(returnTo)) returnTo.focus({ preventScroll: true });
      }, 260);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    setTimeout(function () { armed = true; onScroll(); }, 2000);
    timer = setTimeout(trigger, 25000);
  }

  /* ------------------------------------------------------------------------
     7b. FAQ as a chat ([data-chat])
     Answers are in the HTML (visible without JS). Here they start collapsed.
     Tap a question → three typing dots (~600ms) beside the emblem → the
     reply bubble. Tap again → collapses. Several can be open at once.
     Reduced motion: no dots, the answer just appears.
     ------------------------------------------------------------------------ */
  function initFaqChat() {
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll("[data-chat]").forEach(function (chat) {
      chat.querySelectorAll(".chat__q").forEach(function (btn) {
        var answer = document.getElementById(btn.getAttribute("aria-controls"));
        if (!answer) return;
        var timer = 0;
        btn.setAttribute("aria-expanded", "false");
        answer.hidden = true;

        btn.addEventListener("click", function () {
          var open = btn.getAttribute("aria-expanded") === "true";
          clearTimeout(timer);
          answer.classList.remove("is-typing", "is-in");
          if (open) {
            btn.setAttribute("aria-expanded", "false");
            answer.hidden = true;
            return;
          }
          btn.setAttribute("aria-expanded", "true");
          answer.hidden = false;
          if (reduce) return;
          answer.classList.add("is-typing");
          timer = setTimeout(function () {
            answer.classList.remove("is-typing");
            answer.classList.add("is-in");
          }, 600);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Footer year
     ------------------------------------------------------------------------ */
  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ------------------------------------------------------------------------
     9. Preview strip + floating WhatsApp button (final round)
     Strip: in the HTML (no layout shift), removed when PREVIEW_MODE is false.
     It scrolls away with the page; the fixed header follows it up through
     --strip-top so they never overlap. "Hide" = gone for this session
     (the inline <head> script reads the same key before first paint).
     ------------------------------------------------------------------------ */
  function initPreviewStrip() {
    var strip = document.querySelector("[data-preview-strip]");
    if (!strip) return;
    function off() {
      root.classList.add("preview-off");
      root.style.removeProperty("--strip-top");
      window.removeEventListener("scroll", sync);
    }
    function sync() {
      var h = strip.offsetHeight;
      root.style.setProperty("--strip-top", Math.max(0, h - window.scrollY) + "px");
    }
    if (CFG.PREVIEW_MODE === false) { strip.remove(); off(); return; }
    if (root.classList.contains("preview-off")) return;
    strip.querySelector("[data-preview-close]").addEventListener("click", function () {
      try { sessionStorage.setItem("bf-preview-dismissed", "1"); } catch (e) { /* private mode */ }
      var focusTo = document.querySelector(".site-header .brand");
      off();
      if (focusTo) focusTo.focus({ preventScroll: true });
    });
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }

  function initWaFloat() {
    var btn = document.querySelector(".wa-float");
    if (!btn) return;
    if (document.querySelector("[data-stepper]")) { btn.remove(); return; }   // not on join.html
    btn.classList.add("is-ready");                                            // runs the one gentle pulse
  }

  /* ------------------------------------------------------------------------
     10. Yearly price block (final round): the numbers come from
     BF_CONFIG.PRICE, in Indian digit grouping (₹10,999). The strike line
     over the old price draws once when the row scrolls into view, then the
     "Save" badge settles in. Reduced motion or no observer: both just show.
     ------------------------------------------------------------------------ */
  function initPrice() {
    var blocks = document.querySelectorAll("[data-price]");
    if (!blocks.length) return;
    var P = (window.BF_CONFIG || {}).PRICE || {};
    var regular = Number(P.regular), offer = Number(P.offer);
    var fmt = function (n) {
      try { return n.toLocaleString("en-IN"); } catch (e) { return String(n); }
    };

    blocks.forEach(function (block) {
      var set = function (key, text) {
        var el = block.querySelector("[data-price-" + key + "]");
        if (el) el.textContent = text;
      };
      if (offer > 0) {
        set("offer", fmt(offer));
        if (P.period) set("period", P.period);
        if (regular > offer) {
          set("regular", "₹" + fmt(regular));
          set("save", "₹" + fmt(regular - offer));
        } else {
          // no discount: drop the struck price and the badge
          var old = block.querySelector(".price-block__old");
          var save = block.querySelector(".price-block__save");
          if (old) old.remove();
          if (save) save.remove();
        }
      }

      var row = block.querySelector(".price-block__row");
      if (reduceMotion || !row || !block.querySelector(".price-block__old") ||
          !("IntersectionObserver" in window)) return;
      block.classList.add("is-armed");
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        block.classList.add("is-drawn");
      }, { rootMargin: "0px 0px -12% 0px" });
      io.observe(row);
    });
  }

  /* ------------------------------------------------------------------------
     11. Late scripts
     <script type="text/late" data-src="…" data-near="#section" data-done="event">
     Loaded when the section is about 600px from the screen, or after the page
     has loaded and the browser is idle, whichever comes first. data-done: an
     event sent once the file has run (or failed).
     ------------------------------------------------------------------------ */
  function initLateScripts() {
    document.querySelectorAll('script[type="text/late"]').forEach(function (tag) {
      var started = false, io = null;
      function load() {
        if (started) return;
        started = true;
        if (io) io.disconnect();
        var s = document.createElement("script");
        s.src = tag.getAttribute("data-src");
        s.onload = s.onerror = function () {
          var done = tag.getAttribute("data-done");
          if (done === "bf:reels") BF.reelsDone = true;
          if (done) document.dispatchEvent(new CustomEvent(done));
        };
        document.body.appendChild(s);
      }
      if ("IntersectionObserver" in window) {
        io = new IntersectionObserver(function (entries) {
          if (entries.some(function (e) { return e.isIntersecting; })) load();
        }, { rootMargin: "600px 0px" });
        document.querySelectorAll(tag.getAttribute("data-near")).forEach(function (el) { io.observe(el); });
      }
      function idle() {
        if (window.requestIdleCallback) window.requestIdleCallback(load, { timeout: 2000 });
        else setTimeout(load, 300);
      }
      if (document.readyState === "complete") idle(); else window.addEventListener("load", idle);
    });
  }

  initConfigLinks();
  initPreviewStrip();
  initWaFloat();
  initImageSlots();
  initHeader();
  initNavBlob();
  initMenu();
  initVideoSlots();
  initPanels();
  initDemoPopup();
  initFaqChat();
  initYear();
  initPrice();
  initLateScripts();

  // form.js (join.html) uses these too
  BF.initConfigLinks = initConfigLinks;
})();
