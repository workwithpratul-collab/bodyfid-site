/* ==========================================================================
   tools/sync-shared.js — copy the shared header + footer from index.html
   into every other page. Run from the site folder:  node tools/sync-shared.js

   index.html is the source of truth for everything between
     <!-- SHARED:HEADER:START … --> … <!-- SHARED:HEADER:END -->
     <!-- SHARED:FOOTER:START … --> … <!-- SHARED:FOOTER:END -->
   Only aria-current="page" differs per page (desktop nav + mobile menu).
   Line endings of each page are kept as they are.
   Not part of the website (nothing links to it).
   ========================================================================== */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const PAGES = ["about.html", "join.html", "membership.html", "programs.html", "trainers.html", "404.html"];

const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
function block(s, name) {
  const a = s.indexOf("<!-- SHARED:" + name + ":START");
  const endTag = "<!-- SHARED:" + name + ":END -->";
  const b = s.indexOf(endTag, a);
  if (a < 0 || b < 0) throw new Error("markers missing: " + name);
  return [a, b + endTag.length];
}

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
  const f = footer.replace(new RegExp('(class="footer-badge__link" href="' + page.replace(".", "\\.") + '")', "g"), '$1 aria-current="page"');
  s = s.slice(0, a) + f + s.slice(b);
  fs.writeFileSync(file, crlf ? s.replace(/\n/g, "\r\n") : s);
  console.log("synced", page);
}
