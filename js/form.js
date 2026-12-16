/* ==========================================================================
   form.js — "Find your plan" guided form (join.html, [data-stepper])

   Look: React Bits "Stepper" (numbered dots + progress bar), Origin UI style
   radio cards / segmented control. Vanilla JS, recreated, no React.

   Steps: goal → experience → time → extras (optional) → details → review.
   - The HTML holds every step, fully visible. This script turns it into a
     one-question-at-a-time stepper (so without JS nothing is hidden).
   - Next looks dimmed until the step is answered, but stays clickable:
     clicking it explains in plain words what is missing.
   - Review: answers with "Edit" links. Edit → that step → Next goes straight
     back to Review.
   - Send: opens wa.me with the answers, using WHATSAPP_NUMBER from
     js/config.js, once the consent box is ticked. No number yet → "coming soon" note + call button.
   - ?goal=weight-loss (etc.) pre-selects a goal; ?goal=diet / ?extra=demo
     pre-tick an extra.
   - Nothing is stored or sent anywhere except the WhatsApp link.
   Depends on js/main.js (BF.waLink, BF.initConfigLinks); loads after it.
   ========================================================================== */

(function () {
  "use strict";

  var form = document.querySelector("[data-stepper]");
  if (!form) return;

  var BF = window.BF || {};
  var panels = Array.prototype.slice.call(form.querySelectorAll(".step-panel"));
  var dots = Array.prototype.slice.call(form.querySelectorAll("[data-dot]"));
  var progress = form.querySelector("[data-stepper-progress]");
  var fill = form.querySelector("[data-progress-fill]");
  var status = form.querySelector("[data-step-status]");
  var nav = form.querySelector("[data-stepper-nav]");
  var backBtn = form.querySelector("[data-back]");
  var nextBtn = form.querySelector("[data-next]");
  var review = form.querySelector("[data-review]");
  var sendBtn = form.querySelector("[data-send]");
  var sendSoon = form.querySelector("[data-send-soon]");
  var consent = form.querySelector("[data-consent]");
  var sendHref = "", syncConsent = null;   // the wa.me link, opened only with consent
  var REVIEW = panels.length - 1;
  var LABELS = ["Your goal", "Your experience", "Preferred time", "Extras", "Your details", "Review"];

  var current = 0;
  var returnToReview = false;   // set by an "Edit" link on the review step
  var busy = false;             // a step transition is playing

  var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined";

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function field(name) { return form.elements[name]; }
  function checked(name) {
    return Array.prototype.slice.call(form.querySelectorAll('input[name="' + name + '"]:checked'))
      .map(function (i) { return i.value; });
  }

  // Indian mobile: accepts "98765 43210", "+91 98765 43210", "098765 43210".
  // Returns the 10 digits, or "" if it isn't a valid number.
  function cleanPhone(raw) {
    var d = String(raw || "").replace(/\D/g, "");
    if (d.length === 12 && d.indexOf("91") === 0) d = d.slice(2);
    else if (d.length === 11 && d.charAt(0) === "0") d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d) ? d : "";
  }
  function prettyPhone(d) { return "+91 " + d.slice(0, 5) + " " + d.slice(5); }

  function setError(id, msg, input) {
    var el = document.getElementById(id);
    if (el) {
      el.textContent = msg || "";
      el.classList.toggle("is-shown", !!msg);
    }
    if (input) {
      if (msg) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
  }

  /* ------------------------------------------------------------------------
     Validation. quiet = only report (for the dimmed Next look), no messages.
     Returns the first element to focus when something is missing, or null.
     ------------------------------------------------------------------------ */
  function validate(i, quiet) {
    var key = panels[i].getAttribute("data-step");
    var firstBad = null;

    if (key === "goal" || key === "experience" || key === "time") {
      var ok = checked(key).length > 0;
      var msgs = {
        goal: "Pick the goal that matters most to you right now.",
        experience: "Pick the option closest to you. There is no wrong answer.",
        time: "Pick morning or evening. You can change it later."
      };
      if (!quiet) setError("err-" + key, ok ? "" : msgs[key]);
      if (!ok) firstBad = panels[i].querySelector("input");
    }

    if (key === "details") {
      var name = field("name"), phone = field("phone");
      var nameOk = name.value.trim().length >= 2;
      var phoneVal = phone.value.trim();
      var phoneOk = !!cleanPhone(phoneVal);
      if (!quiet) {
        setError("err-name", nameOk ? "" : "Please add your name so we know who we’re talking to.", name);
        setError("err-phone", phoneOk ? "" :
          (phoneVal ? "That doesn’t look like a 10-digit mobile number. Check it and try again."
                    : "Please add your phone number so a trainer can reach you."), phone);
      }
      if (!nameOk) firstBad = name;
      else if (!phoneOk) firstBad = phone;
    }
    return firstBad;
  }

  // Next looks dimmed (but still works) while the step is unanswered
  function refreshNext() {
    var incomplete = !!validate(current, true);
    nextBtn.classList.toggle("is-incomplete", incomplete);
  }

  /* ------------------------------------------------------------------------
     Progress + nav
     ------------------------------------------------------------------------ */
  function paintProgress() {
    if (fill) fill.style.transform = "scaleX(" + (current / REVIEW) + ")";
    dots.forEach(function (d, n) {
      d.classList.toggle("is-done", n < current);
      d.classList.toggle("is-current", n === current);
      if (n === current) d.setAttribute("aria-current", "step");
      else d.removeAttribute("aria-current");
    });
    if (status) status.textContent = "Step " + (current + 1) + " of " + panels.length + ": " + LABELS[current];
    backBtn.hidden = current === 0;
    nextBtn.hidden = current === REVIEW;
    nextBtn.innerHTML = returnToReview && current !== REVIEW
      ? "Back to review"
      : nextBtn.getAttribute("data-label");
    refreshNext();
  }

  /* ------------------------------------------------------------------------
     Step change: outgoing slides/fades out, incoming slides/fades in.
     Reduced motion or no GSAP → instant swap. Focus moves to the question.
     ------------------------------------------------------------------------ */
  function show(i) {
    if (i === current || busy) return;
    var from = panels[current], to = panels[i];
    var dir = i > current ? 1 : -1;
    current = i;
    if (i === REVIEW) buildReview();

    function swap() {
      from.classList.remove("is-active");
      to.classList.add("is-active");
      paintProgress();
      var q = to.querySelector(".step-panel__q");
      if (q) q.focus({ preventScroll: true });
      // keep the top of the form in view on phones
      var top = form.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.4) {
        form.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
      }
    }

    if (!hasGsap || reduceMotion) { swap(); return; }

    busy = true;
    gsap.to(from, {
      autoAlpha: 0, x: -24 * dir, duration: 0.18, ease: "power2.in",
      onComplete: function () {
        gsap.set(from, { clearProps: "all" });
        swap();
        gsap.fromTo(to, { autoAlpha: 0, x: 24 * dir }, {
          autoAlpha: 1, x: 0, duration: 0.42, ease: "expo.out",
          clearProps: "all",
          onComplete: function () { busy = false; }
        });
      }
    });
  }

  function next() {
    var bad = validate(current, false);
    if (bad) {
      bad.focus();
      // tiny shake on the Next button = "not yet" (transform only)
      if (hasGsap && !reduceMotion) {
        gsap.to(nextBtn, { keyframes: { x: [-5, 5, -3, 3, 0] }, duration: 0.32, ease: "none", overwrite: true });
      }
      return;
    }
    if (returnToReview) { returnToReview = false; show(REVIEW); return; }
    if (current < REVIEW) show(current + 1);
  }

  function back() {
    returnToReview = false;
    if (current > 0) show(current - 1);
  }

  /* ------------------------------------------------------------------------
     Review + WhatsApp message
     ------------------------------------------------------------------------ */
  function answers() {
    var extras = checked("extras");
    return {
      goal: checked("goal")[0] || "",
      experience: checked("experience")[0] || "",
      time: checked("time")[0] || "",
      extras: extras.length ? extras.join(", ") : "None",
      name: field("name").value.trim(),
      phone: prettyPhone(cleanPhone(field("phone").value) || "0000000000"),
      note: field("note").value.trim()
    };
  }

  function message(a) {
    var lines = [
      "Hi BODYFID! I’d like help finding my plan.",
      "",
      "Goal: " + a.goal,
      "Experience: " + a.experience,
      "Preferred time: " + a.time,
      "Extras: " + a.extras,
      "",
      "Name: " + a.name,
      "Phone: " + a.phone
    ];
    if (a.note) lines.push("Note: " + a.note);
    lines.push("", "Thank you!");
    return lines.join("\n");
  }

  function buildReview() {
    var a = answers();
    var rows = [
      ["Goal", a.goal, 0],
      ["Experience", a.experience, 1],
      ["Preferred time", a.time, 2],
      ["Extras", a.extras, 3],
      ["Name", a.name, 4],
      ["Phone", a.phone, 4]
    ];
    if (a.note) rows.push(["Note", a.note, 4]);

    review.replaceChildren();
    rows.forEach(function (r) {
      var row = document.createElement("div");
      row.className = "review__row";
      var dt = document.createElement("dt");
      dt.textContent = r[0];
      var dd = document.createElement("dd");
      var val = document.createElement("span");
      val.textContent = r[1];
      var edit = document.createElement("button");
      edit.type = "button";
      edit.className = "review__edit";
      edit.setAttribute("data-edit", r[2]);
      edit.innerHTML = 'Edit<span class="sr-only"> ' + r[0].toLowerCase() + "</span>";
      dd.append(val, edit);
      row.append(dt, dd);
      review.appendChild(row);
    });

    var link = BF.waLink ? BF.waLink(message(a)) : "";
    if (link) {
      sendHref = link;
      syncConsent();                 // the link gets its href only while the box is ticked
      consent.hidden = false;
      sendBtn.hidden = false;
      if (sendSoon) sendSoon.hidden = true;
    } else {
      sendBtn.removeAttribute("href");
      sendBtn.hidden = true;
      consent.hidden = true;
      if (sendSoon) sendSoon.hidden = false;
    }
  }

  /* ------------------------------------------------------------------------
     Pre-selection from the URL: ?goal=… and ?extra=…
     ------------------------------------------------------------------------ */
  var GOAL_ALIASES = {
    "weight-loss": "weight-loss", "weightloss": "weight-loss", "lose-weight": "weight-loss", "fat-loss": "weight-loss",
    "build-muscle": "build-muscle", "muscle": "build-muscle",
    "strength": "strength", "get-stronger": "strength",
    "fitness": "fitness", "fit": "fitness", "general": "fitness",
    "personal-training": "personal-training", "personal": "personal-training", "pt": "personal-training"
  };
  function preselect() {
    var params = new URLSearchParams(window.location.search);
    var goal = (params.get("goal") || "").toLowerCase();
    var extra = (params.get("extra") || "").toLowerCase();
    var slug = GOAL_ALIASES[goal];
    if (slug) {
      var g = form.querySelector('input[name="goal"][data-slug="' + slug + '"]');
      if (g) g.checked = true;
    }
    if (goal === "diet") tick("Diet plan");          // diet is an extra, not a goal
    if (extra === "demo") tick("Free demo session");
    if (extra === "diet") tick("Diet plan");
  }
  function tick(value) {
    var box = form.querySelector('input[name="extras"][value="' + value + '"]');
    if (box) box.checked = true;
  }

  /* ------------------------------------------------------------------------
     Wire up
     ------------------------------------------------------------------------ */
  nextBtn.setAttribute("data-label", nextBtn.innerHTML);
  form.classList.add("is-stepper");
  progress.hidden = false;
  nav.hidden = false;
  panels[0].classList.add("is-active");
  preselect();
  paintProgress();

  // Submit (Next button or Enter in a text field) → next step
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (current < REVIEW) next();
  });
  backBtn.addEventListener("click", back);

  form.addEventListener("change", function (e) {
    var t = e.target;
    // "Not sure yet" and the other extras exclude each other
    if (t.name === "extras" && t.checked) {
      var exclusive = t.hasAttribute("data-exclusive");
      form.querySelectorAll('input[name="extras"]').forEach(function (box) {
        if (box !== t && (exclusive || box.hasAttribute("data-exclusive"))) box.checked = false;
      });
    }
    // clear a radio step's error as soon as it is answered
    if (t.type === "radio") setError("err-" + t.name, "");
    refreshNext();
  });

  form.addEventListener("input", function (e) {
    var t = e.target;
    if (t.name === "name" && t.value.trim().length >= 2) setError("err-name", "", t);
    if (t.name === "phone" && cleanPhone(t.value)) setError("err-phone", "", t);
    refreshNext();
  });
  // Check the phone when leaving the field, not while typing
  field("phone").addEventListener("blur", function () {
    var v = this.value.trim();
    if (v && !cleanPhone(v)) setError("err-phone", "That doesn’t look like a 10-digit mobile number. Check it and try again.", this);
  });

  // Radio cards: picking an answer on a single-choice step moves on by itself
  // after a short beat (feels quick on phones). Keyboard arrow keys change the
  // selection without advancing, so keyboard users are never rushed.
  var pointerPick = false;
  form.addEventListener("pointerdown", function (e) {
    pointerPick = !!e.target.closest(".choice");
  });
  form.addEventListener("click", function (e) {
    var edit = e.target.closest("[data-edit]");
    if (edit) {
      returnToReview = true;
      show(parseInt(edit.getAttribute("data-edit"), 10));
      return;
    }
    var input = e.target.closest(".choice") && e.target.closest(".choice").querySelector("input[type=radio]");
    if (input && pointerPick) {
      pointerPick = false;
      setTimeout(function () { if (input.checked && !validate(current, true)) next(); }, 260);
    }
  });

  // Consent: wired before the listener below, so a blocked click never counts as sent
  syncConsent = BF.wireConsent({
    box: consent.querySelector("input"),
    send: sendBtn,
    error: document.getElementById("err-consent"),
    href: function () { return sendHref; }
  });

  // Send: the link is a normal <a target=_blank>; close the loop afterwards
  sendBtn.addEventListener("click", function () {
    sendBtn.classList.add("is-sent");
  });

  if (BF.initConfigLinks) BF.initConfigLinks(form);
})();
