/* ==========================================================================
   tools/set-domain.js — move the site to a new address.
   Run from the site folder:  node tools/set-domain.js https://www.yourdomain.in

   tools/site.json holds the current base URL (the ONE place it is kept).
   This script swaps it for the new one in every page (canonical, og:url,
   og:image, twitter:image, JSON-LD), sitemap.xml and robots.txt, writes the
   CNAME file GitHub Pages needs, then saves the new base URL in site.json.
   Running it again with another address works. A *.github.io address removes
   CNAME (back to the preview address). Not part of the website.
   ========================================================================== */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const CONFIG = path.join(__dirname, "site.json");

function fail(msg) {
  console.error(msg + "\nUsage: node tools/set-domain.js https://www.yourdomain.in");
  process.exit(1);
}

let url;
try { url = new URL(process.argv[2]); } catch (e) { fail("Please give the full address, starting with https://"); }
if (url.protocol !== "https:") fail("The address must start with https://");
if (url.search || url.hash || url.port || url.username) fail("Only the plain address, please.");
const preview = /\.github\.io$/.test(url.hostname);
if (!preview && url.pathname !== "/") fail("A custom domain has no folder after it.");
if (!url.hostname.includes(".")) fail("That does not look like a domain.");

const newBase = url.origin + url.pathname.replace(/\/*$/, "/");   // always ends in one "/"
const oldBase = JSON.parse(fs.readFileSync(CONFIG, "utf8")).baseUrl;
if (newBase === oldBase) { console.log("Already set to " + newBase); process.exit(0); }

const files = fs.readdirSync(ROOT).filter(f => f.endsWith(".html")).concat("sitemap.xml", "robots.txt");
let total = 0;
for (const f of files) {
  const file = path.join(ROOT, f);
  const parts = fs.readFileSync(file, "utf8").split(oldBase);
  if (parts.length > 1) fs.writeFileSync(file, parts.join(newBase));
  total += parts.length - 1;
  console.log(`${f}: ${parts.length - 1} links updated`);
}
if (!total) fail("Nothing matched " + oldBase + " (tools/site.json). Nothing was changed.");

const cname = path.join(ROOT, "CNAME");
if (preview) fs.rmSync(cname, { force: true });
else fs.writeFileSync(cname, url.hostname + "\n");

fs.writeFileSync(CONFIG, JSON.stringify({ baseUrl: newBase }, null, 2) + "\n");
console.log(`Done: ${oldBase} -> ${newBase}${preview ? " (CNAME removed)" : `, CNAME = ${url.hostname}`}`);
