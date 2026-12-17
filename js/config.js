/* ==========================================================================
   config.js — BODYFID site settings. EDIT THIS FILE, not the HTML.

   Every WhatsApp, call and Instagram link on every page reads from here
   (js/main.js → initConfigLinks). Leave a value "" and the site shows a
   clear "coming soon" state instead of a broken link.
   The HTML also carries the same links written out (so they work without
   JavaScript): after changing a number here, search the .html files for
   the old one and replace it too.
   ========================================================================== */

window.BF_CONFIG = {
  // WhatsApp number WITH country code, digits only. Example: "919876543210"
  // (a 10-digit Indian number is also accepted; 91 is added automatically)
  WHATSAPP_NUMBER: "917999877069",

  // Phone number for "Call" buttons (tel: link) and how it is written on the page
  PHONE: "+917999877069",
  PHONE_DISPLAY: "079998 77069",

  INSTAGRAM_URL: "https://www.instagram.com/bodyfid_fitness__center/",

  // Street address shown in the footer and on About. Example: "Street name, Area, Raipur"
  // [square brackets] show as a visible placeholder on the page until replaced
  ADDRESS: "Anurag Tower, Krishna Nagar, Santoshi Nagar, Mathpurena, Raipur, Chhattisgarh 492015",

  // Google Maps (free, no API key):
  //   MAP_URL        the gym's Google listing (reviews, photos)
  //   MAP_DIRECTIONS "Get directions" buttons (opens Google Maps directions)
  //   MAP_EMBED      the map on About (loads by itself when scrolled near)
  MAP_URL: "https://www.google.com/maps?cid=8505108859074839149",
  MAP_DIRECTIONS: "https://www.google.com/maps/dir/?api=1&destination=21.2099786,81.6433198",
  MAP_EMBED: "https://maps.google.com/maps?q=21.2099786,81.6433198&z=16&output=embed",

  // Google rating + reviews shown on Home (stats row + "4.7 on Google" section).
  // Copied by hand from the Google listing: update rating/count when they change.
  // Reviews are real Google reviews, word for word. Never edit their wording,
  // never add made-up ones. Shown as first name + initial, no dates.
  GOOGLE: {
    rating: 4.7,
    count: 301,
    url: "https://www.google.com/maps?cid=8505108859074839149",
    reviews: [
      { name: "Mayank D.", stars: 5, text: "Joined here two months ago, trainers are very friendly and supportive here, all the essential equipments are there and the crowd is also nice. Overall a affordable and good choice." },
      { name: "Parker", badge: "Local Guide", stars: 5, text: "Joined this month! Wonderful experience as of now and sufficient number of equipments while plenty of space expanding to 2 floors. Trainers are nice and well behaved while being professional." },
      { name: "Bibhuti M.", stars: 5, text: "Clean and beautiful gym it is. Can access steam bath and trainers are well too." }
    ],
    // short highlight quotes Google shows on the listing
    highlights: [
      "Nice atmosphere to workout with trainers",
      "One thing I really appreciate is the disciplined environment.",
      "Best place for workout and Top quality equipments."
    ]
  },

  // Instagram reels shown as cards (js/reels.js). Only the ID is needed:
  // instagram.com/reel/<ID>/ . The embed loads only when a card is tapped.
  // Our own clip instead of Instagram: add video: "assets/video/<file>.mp4"
  // (720x1280, muted) and any short local id; it plays in the same panel.
  // poster = 540x960 cover image for the card (leave it out for the plain card).
  REELS: {
    life: [
      { id: "DdbmakpTDxF", poster: "assets/img/posters/reels/reel-DdbmakpTDxF.jpg", label: "Leg day" },
      // self-hosted: id is a local name, video = our own mp4 (plays in the panel, not Instagram)
      { id: "machines", video: "assets/video/reel-machines.mp4", poster: "assets/img/posters/reels/reel-machines.jpg", label: "Machines tour" },
      { id: "DFXMxf0Nmb6", poster: "assets/img/posters/reels/reel-DFXMxf0Nmb6.jpg", label: "Gym tour" },
      { id: "DgfX5zDBesP", poster: "assets/img/posters/reels/reel-DgfX5zDBesP.jpg", label: "Back to basics" }
    ],
    // first one = the large featured card
    results: [
      { id: "DV81p-FDJZD", poster: "assets/img/posters/reels/reel-DV81p-FDJZD.jpg", label: "Member story: before and after" },
      { id: "DYFVuXstjgB", poster: "assets/img/posters/reels/reel-DYFVuXstjgB.jpg", label: "Member story" },
      { id: "DbDtNS7h9tU", poster: "assets/img/posters/reels/reel-DbDtNS7h9tU.jpg", label: "Member story" }
    ]
  },

  // Hero videos (assets/video/hero-1/2/3.mp4 desktop, hero-mobile.mp4 phones)
  // and their posters (assets/img/posters/) are uploaded. Set false to show
  // the styled placeholders (also remove the "Hero videos first" script in the
  // <head> of index.html then, so no video file is requested).
  HERO_VIDEOS: true,

  // Slim "Preview: final details coming from BODYFID" strip at the top of
  // every page. Set to false for the real launch (it disappears everywhere).
  PREVIEW_MODE: false,

  HOURS: {
    morning: "6–11 AM",
    evening: "5–10 PM"
  },

  // Yearly plan price (Home membership band + Membership page), in rupees,
  // digits only. Shown as ₹10,999 struck through, ₹7,999 / year and
  // "Save ₹3,000" (worked out here). The HTML carries the same numbers for
  // visitors without JavaScript: update them too when this changes.
  PRICE: { regular: 10999, offer: 7999, period: "year" }
};
