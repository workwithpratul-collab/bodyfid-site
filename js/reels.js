/* ==========================================================================
   reels.js — Instagram reels as our own cards (no Instagram script on load)

   Reads BF_CONFIG.REELS (js/config.js) and fills every list with
   data-reels="life" or data-reels="results":
   - Each card is an <a> to the real reel on instagram.com, so with no JS
     (or if this file fails) a tap simply opens Instagram in a new tab.
   - With JS, the card is also a panel trigger (data-panel-target). A tap
     morphs it into the shared detail panel (main.js + animations.js), and
     only then is the iframe https://www.instagram.com/reel/<ID>/embed created
     from a <template>. Closing the panel removes the iframe again.
   - A reel with `video` (our own mp4 of one of our reels, e.g. "Machines tour")
     is the identical card;
     its link is the mp4 and its panel holds a muted, playsinline <video>
     instead of the Instagram iframe. The <video> only exists once the panel
     opens, so nothing downloads before a tap.
   Loaded late by main.js (near the section, or on idle). main.js then sends
   "bf:reels", and the infinite slider in animations.js measures the real cards.
   ========================================================================== */

(function () {
  "use strict";

  var cfg = (window.BF_CONFIG && window.BF_CONFIG.REELS) || {};
  var EMBLEM = "assets/img/brand/emblem-96.webp";
  var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z"/></svg>';
  var IG = '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';

  // IDs are letters, digits, - and _ only (keeps the URLs safe)
  function safeId(id) { return String(id || "").replace(/[^A-Za-z0-9_-]/g, ""); }
  function esc(t) {
    return String(t || "").replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  // Poster paths are local files only (no protocol, no "..")
  function safePath(p) {
    p = String(p || "");
    return /^[A-Za-z0-9_/.-]+$/.test(p) && p.indexOf("..") === -1 ? p : "";
  }
  function reelUrl(id) { return "https://www.instagram.com/reel/" + id + "/"; }

  // loading="lazy" comes before src on purpose: the infinite slider clones the
  // cards, and a clone with src first downloads its image straight away
  function card(reel, extraClass) {
    var id = safeId(reel.id), label = esc(reel.label || "Reel");
    var poster = safePath(reel.poster), video = safePath(reel.video);
    return '<a class="reel-card' + (poster ? " has-poster" : "") + (extraClass || "") + '" draggable="false" href="' + (video || reelUrl(id)) + '" target="_blank" rel="noopener noreferrer"' +
      ' data-panel-target="reel-' + id + '" data-reel="' + id + '">' +
        (poster ? '<img class="reel-card__poster" loading="lazy" decoding="async" src="' + poster + '" alt="" width="540" height="960" draggable="false">' : "") +
        '<img class="emblem reel-card__emblem" loading="lazy" decoding="async" src="' + EMBLEM + '" alt="" width="192" height="192">' +
        '<span class="reel-card__play" aria-hidden="true">' + PLAY + "</span>" +
        '<span class="reel-card__foot">' +
          '<span class="reel-card__label"><span class="sr-only">Watch reel: </span>' + label + "</span>" +
          '<span class="reel-card__meta">' + IG + " Instagram reel" + "</span>" +
        "</span>" +
      "</a>";
  }

  // Panel content, created only when the card is tapped (template → dialog)
  function template(reel) {
    var id = safeId(reel.id), label = esc(reel.label || "Reel");
    var tpl = document.createElement("template");
    tpl.id = "reel-" + id;
    var video = safePath(reel.video), poster = safePath(reel.poster);
    if (video) {
      // our own clip: created when the panel opens, then plays muted inline
      tpl.innerHTML =
        "<h2>" + label + "</h2>" +
        '<div class="reel-embed">' +
          '<video src="' + video + '"' + (poster ? ' poster="' + poster + '"' : "") +
          ' muted playsinline autoplay loop controls preload="none" aria-label="BODYFID reel: ' + label + '"></video>' +
        "</div>";
      return tpl;
    }
    tpl.innerHTML =
      "<h2>" + label + "</h2>" +
      '<div class="reel-embed">' +
        '<iframe src="https://www.instagram.com/reel/' + id + '/embed" title="Instagram reel: ' + label + '"' +
        ' loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture; clipboard-write; fullscreen"></iframe>' +
      "</div>" +
      '<div class="panel__actions"><a class="btn btn--ghost" href="' + reelUrl(id) + '" target="_blank" rel="noopener noreferrer">' +
        IG + " Watch on Instagram</a></div>";
    return tpl;
  }

  document.querySelectorAll("[data-reels]").forEach(function (list) {
    var reels = cfg[list.getAttribute("data-reels")];
    if (!reels || !reels.length) return;          // keep the HTML fallback cards
    var featured = list.hasAttribute("data-reels-featured");
    list.innerHTML = reels.map(function (r, i) {
      var cls = featured && i === 0 ? " reel-card--featured" : "";
      return '<li class="' + (list.getAttribute("data-reel-item") || "") + '">' + card(r, cls) + "</li>";
    }).join("");
    // Poster missing? Drop it and fall back to the plain card.
    list.querySelectorAll(".reel-card__poster").forEach(function (img) {
      img.addEventListener("error", function () {
        img.closest(".reel-card").classList.remove("has-poster");
        img.remove();
      }, { once: true });
    });
    reels.forEach(function (r) {
      var id = "reel-" + safeId(r.id);
      if (!document.getElementById(id)) document.body.appendChild(template(r));
    });
  });
})();
