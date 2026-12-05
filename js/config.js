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
  REELS: {
    life: [
      { id: "DdbmakpTDxF", label: "Leg day" },
      { id: "DVyXzYbE1q0", label: "Cardio + cables" },
      { id: "DFXMxf0Nmb6", label: "Gym tour" },
      { id: "DgfX5zDBesP", label: "Back to basics" }
    ],
    // first one = the large featured card
    results: [
      { id: "DV81p-FDJZD", label: "Member story: before and after" },
      { id: "DYFVuXstjgB", label: "Member story" },
      { id: "DbDtNS7h9tU", label: "Member story" }
    ]
  },

  // Hero videos: set to true once hero-1/2/3.mp4 + hero-mobile.mp4 and their
  // posters (assets/img/posters/) are uploaded. Until then the styled
  // placeholders show and no missing files are requested.
  HERO_VIDEOS: false,

  HOURS: {
    morning: "6–11 AM",
    evening: "5–10 PM"
  }
};
