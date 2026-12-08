/* ==========================================================================
   google.js — Google rating + real Google reviews on Home (no API, no widget).
   Values come from BF_CONFIG.GOOGLE in js/config.js, so a new rating, count
   or review needs an edit there only. index.html carries the same content as
   plain HTML (the no-JavaScript copy); this file rewrites it from config.

   Loads after config.js and BEFORE animations.js (defer keeps the order), so
   the odometer reads the final numbers. Reviews are shown word for word:
   never edit their wording here or in config.js.
   ========================================================================== */
(function () {
  "use strict";
  var G = (window.BF_CONFIG || {}).GOOGLE;
  if (!G) return;
  var rating = Number(G.rating), count = Number(G.count);
  var hasRating = isFinite(rating) && rating > 0, hasCount = isFinite(count) && count > 0;
  var ratingText = hasRating ? rating.toFixed(1) : "";

  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  // fill width for the .stars mask: whole stars are 1.25em tiles, a star is 1em wide
  function fill(value) {
    var v = Math.max(0, Math.min(5, Number(value) || 0)), whole = Math.floor(v);
    return (whole * 1.25 + (v - whole)).toFixed(3) + "em";
  }
  function stars(value, small) {
    var s = el("span", "stars" + (small ? " stars--sm" : ""));
    s.style.setProperty("--fill", fill(value));
    s.setAttribute("role", "img");
    s.setAttribute("aria-label", value + " out of 5 stars");
    return s;
  }

  // links to the Google listing
  if (G.url && /^https:\/\//.test(G.url)) all("[data-google-link]").forEach(function (a) { a.href = G.url; });

  // stats row: odometer targets + the star row
  all('[data-google="rating"]').forEach(function (n) {
    if (!hasRating) return;
    n.setAttribute("data-count-to", ratingText);
    n.textContent = ratingText;
  });
  all('[data-google="count"]').forEach(function (n) {
    if (!hasCount) return;
    n.setAttribute("data-count-to", String(count));
    n.textContent = String(count);
  });
  all('[data-google="stars"]').forEach(function (n) { if (hasRating) n.style.setProperty("--fill", fill(rating)); });

  // testimonials heading, sub-line and button
  all('[data-google="heading"]').forEach(function (n) { if (hasRating) n.textContent = ratingText + " on Google"; });
  all('[data-google="sub"]').forEach(function (n) { if (hasCount) n.textContent = count + " reviews from people who train here."; });
  all('[data-google="more"]').forEach(function (a) {
    if (!hasCount) return;
    var t = a.firstChild;                       // the leading text node
    if (t && t.nodeType === 3) t.nodeValue = "See all " + count + " reviews on Google ";
  });

  // review cards
  var list = document.querySelector('[data-google="reviews"]');
  if (list && G.reviews && G.reviews.length) {
    list.replaceChildren();
    G.reviews.forEach(function (r) {
      if (!r || !r.text || !r.name) return;
      var li = el("li", "g-review"), fig = el("figure", "g-review__fig");
      var top = el("div", "g-review__top");
      top.append(stars(r.stars || 5, true), el("span", "g-review__tag", "Google review"));
      var q = el("blockquote", "g-review__text");
      q.appendChild(el("p", null, r.text));
      var by = el("figcaption", "g-review__by", r.name);
      if (r.badge) { by.append(" "); by.appendChild(el("span", "g-review__badge", r.badge)); }
      fig.append(top, q, by);
      li.appendChild(fig);
      list.appendChild(li);
    });
  }

  // highlight quotes
  var hl = document.querySelector('[data-google="highlights"]');
  if (hl && G.highlights && G.highlights.length) {
    hl.replaceChildren();
    G.highlights.forEach(function (h) {
      var li = el("li");
      li.appendChild(el("q", null, h));
      hl.appendChild(li);
    });
  }
})();
