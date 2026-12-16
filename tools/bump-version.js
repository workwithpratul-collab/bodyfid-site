/* ==========================================================================
   tools/bump-version.js — cache-busting version for the site's own CSS + JS.
   Run from the site folder before each release:  node tools/bump-version.js

   Adds or replaces ?v=YYYYMMDDHHmm on every local stylesheet and script
   (css/*.css, js/*.js) in every page, so browsers and GitHub Pages' cache
   fetch the new files after a deploy. js/vendor/ (GSAP, Lenis) is left alone:
   those files only change with a library update.
   Hero videos + posters get ?v=<hash of the file> (index.html and
   css/sections.css), so they are only downloaded again when they change.
   Line endings of each page are kept. Not part of the website.
   ========================================================================== */
const fs = require("fs");
const crypto = require("crypto");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const PAGES = ["index.html", "about.html", "join.html", "membership.html", "programs.html", "trainers.html", "privacy.html", "terms.html", "404.html"];

const d = new Date();
const pad = n => String(n).padStart(2, "0");
const v = process.argv[2] || `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}`;

// (href|src)="css/x.css" or "js/x.js", optionally with an old ?v=…
const RE = /\b(href|src)="((?:css|js)\/[\w.-]+\.(?:css|js))(?:\?v=[\w.-]*)?"/g;

// assets/video/hero-*.mp4 and assets/img/posters/hero-*.(webp|jpg) inside "…"
const MEDIA = /"((?:\.\.\/)?(assets\/(?:video|img\/posters)\/hero-[\w-]+\.(?:mp4|webp|jpg)))(?:\?v=\w*)?"/g;
for (const f of ["index.html", "css/sections.css"]) {
  const file = path.join(ROOT, f);
  let n = 0;
  const out = fs.readFileSync(file, "utf8").replace(MEDIA, (m, url, asset) => {
    n++;
    const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join(ROOT, asset))).digest("hex").slice(0, 8);
    return `"${url}?v=${hash}"`;
  });
  fs.writeFileSync(file, out);
  console.log(`${f}: ${n} hero media links`);
}

for (const page of PAGES) {
  const file = path.join(ROOT, page);
  if (!fs.existsSync(file)) { console.log("skip (missing)", page); continue; }
  const s = fs.readFileSync(file, "utf8");
  let n = 0;
  const out = s.replace(RE, (m, attr, url) => { n++; return `${attr}="${url}?v=${v}"`; });
  fs.writeFileSync(file, out);
  console.log(`${page}: ${n} files -> ?v=${v}`);
}
