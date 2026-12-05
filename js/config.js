/* ==========================================================================
   config.js — BODYFID site settings. EDIT THIS FILE, not the HTML.

   Every WhatsApp, call and Instagram link on every page reads from here
   (js/main.js → initConfigLinks). Leave a value "" and the site shows a
   clear "coming soon" state instead of a broken link.
   ========================================================================== */

window.BF_CONFIG = {
  // WhatsApp number WITH country code, digits only. Example: "919876543210"
  // (a 10-digit Indian number is also accepted; 91 is added automatically)
  WHATSAPP_NUMBER: "",

  // Phone number for "Call" buttons. Example: "+91 98765 43210"
  PHONE: "",

  INSTAGRAM_URL: "https://www.instagram.com/bodyfid_fitness__center/",

  // Street address shown in the footer and on About. Example: "Street name, Area, Raipur"
  // [square brackets] show as a visible placeholder on the page until replaced
  ADDRESS: "Anurag Tower, [area], Raipur, Chhattisgarh",

  // Google Maps EMBED link: Google Maps → Share → Embed a map → copy only the src="…" URL
  MAP_EMBED: "",

  // Instagram reels shown as cards (js/reels.js). Only the ID is needed:
  // instagram.com/reel/<ID>/ . The embed loads only when a card is tapped.
  // poster = 540x960 cover image for the card (leave it out for the plain card).
  REELS: {
    life: [
      { id: "DdbmakpTDxF", poster: "assets/img/posters/reels/reel-DdbmakpTDxF.jpg", label: "Leg day" },
      { id: "DVyXzYbE1q0", poster: "assets/img/posters/reels/reel-DVyXzYbE1q0.jpg", label: "Cardio + cables" },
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
  // the styled placeholders and request no video files.
  HERO_VIDEOS: true,

  // Slim "Preview: final details coming from BODYFID" strip at the top of
  // every page. Set to false for the real launch (it disappears everywhere).
  PREVIEW_MODE: true,

  HOURS: {
    morning: "6–11 AM",
    evening: "5–10 PM"
  }
};
