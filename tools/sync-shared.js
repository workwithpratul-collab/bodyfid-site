/* ==========================================================================
   tools/sync-shared.js — copy the shared header + footer from index.html
   into every other page. Run from the site folder:  node tools/sync-shared.js

   index.html is the source of truth for everything between
     <!-- SHARED:HEADER:START … --> … <!-- SHARED:HEADER:END -->
     <!-- SHARED:FOOTER:START … --> … <!-- SHARED:FOOTER:END -->
   Only aria-current="page" differs per page (desktop nav + mobile menu).
   Also writes the same security tags into every page, index.html included,
   between <!-- SHARED:SECURITY:START --> and END: the referrer policy and the
   Content-Security-Policy. The policy allows the inline <head> scripts by
   their hash, so run this again after changing one of them.
   Line endings of each page are kept as they are.
   Not part of the website (nothing links to it).
   ========================================================================== */
const fs = require("fs");
const crypto = require("crypto");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const PAGES = ["about.html", "join.html", "membership.html", "programs.html", "trainers.html", "privacy.html", "terms.html", "404.html"];

const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
function block(s, name) {
  const a = s.indexOf("<!-- SHARED:" + name + ":START");
  const endTag = "<!-- SHARED:" + name + ":END -->";
  const b = s.indexOf(endTag, a);
  if (a < 0 || b < 0) throw new Error("markers missing: " + name);
  return [a, b + endTag.length];
}

/* ---- Security tags -------------------------------------------------------
   Only what the site really uses. GitHub Pages can't send headers, so this is
   a <meta> (frame-ancestors and report-uri don't work there). Links to wa.me,
   tel: and Instagram are not limited by a CSP. */
const lf = f => read(f).replace(/\r\n/g, "\n");
const ALL = ["index.html"].concat(PAGES).filter(p => fs.existsSync(path.join(ROOT, p)));
const hashes = new Set();
for (const page of ALL) {
  // inline scripts without attributes (JSON-LD is data, it needs no hash)
  for (const m of lf(page).matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    hashes.add("'sha256-" + crypto.createHash("sha256").update(m[1]).digest("base64") + "'");
  }
}
const CSP = [
  "default-src 'self'",
  "script-src 'self' " + [...hashes].sort().join(" ") + " https://cdn.jsdelivr.net/npm/gsap@3.13.0/ https://cdn.jsdelivr.net/npm/lenis@1.3.4/",
  "style-src 'self' 'unsafe-inline'",          // a few style="" attributes + GSAP
  "img-src 'self' data:",                      // data: = the star shape in css/sections.css
  "frame-src https://www.instagram.com https://maps.google.com https://www.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'"
].join("; ");
const SECURITY = `<!-- SHARED:SECURITY:START — written by tools/sync-shared.js, edit it there -->
  <meta http-equiv="Content-Security-Policy" content="${CSP}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <!-- SHARED:SECURITY:END -->`;
for (const page of ALL) {
  const file = path.join(ROOT, page);
  const raw = fs.readFileSync(file, "utf8");
  const s = raw.replace(/\r\n/g, "\n");
  const [a, b] = block(s, "SECURITY");
  const out = s.slice(0, a) + SECURITY + s.slice(b);
  fs.writeFileSync(file, raw.includes("\r\n") ? out.replace(/\n/g, "\r\n") : out);
}
console.log("security tags:", ALL.length, "pages,", hashes.size, "inline script hashes");

const src = read("index.html").replace(/\r\n/g, "\n");
const [ha, hb] = block(src, "HEADER");
const [fa, fb] = block(src, "FOOTER");
const header = src.slice(ha, hb).replace(/ aria-current="page"/g, "");
const footer = src.slice(fa, fb);

for (const page of PAGES) {
  const file = path.join(ROOT, page);
  if (!fs.existsSync(file)) { console.log("skip (missing)", page); continue; }
  let s = fs.readFileSync(file, "utf8");
  const crlf = s.includes("\r\n");
  if (crlf) s = s.replace(/\r\n/g, "\n");
  // mark the current page in both navs (404 has none)
  const h = header.replace(new RegExp('(class="(?:site-nav__link|mobile-menu__link)" href="' + page.replace(".", "\\.") + '")', "g"), '$1 aria-current="page"');
  let [a, b] = block(s, "HEADER");
  s = s.slice(0, a) + h + s.slice(b);
  [a, b] = block(s, "FOOTER");
  // desktop footer links: mark the current page too
  const f = footer.replace(new RegExp('(class="footer-badge__(?:link|legal-link)" href="' + page.replace(".", "\\.") + '")', "g"), '$1 aria-current="page"');
  s = s.slice(0, a) + f + s.slice(b);
  fs.writeFileSync(file, crlf ? s.replace(/\n/g, "\r\n") : s);
  console.log("synced", page);
}
