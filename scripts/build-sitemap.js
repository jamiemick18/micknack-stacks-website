// ============================================================================
// sitemap.xml — the list of pages Google should know about.
// ============================================================================
//
// Search engines find pages by following links, which works badly for a shop
// whose grid is drawn by JavaScript: the pieces are real pages at /p/<id>.html,
// but nothing in the delivered HTML links to them. A sitemap says so directly.
//
// The product URLs are taken from the p/ folder rather than worked out again
// from the data files. build-share-pages.js already rebuilds that folder from
// scratch on every sync — a new piece gets a page, a piece that goes loses
// one — so reading the folder means the sitemap cannot list a URL that 404s,
// and cannot miss a piece either. Deciding "which pieces are published" twice,
// in two scripts, is how the two quietly drift apart.
//
// So this must run AFTER build-share-pages.js. Both run in sync-etsy.yml.
//
//   node scripts/build-sitemap.js

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createContext, runInContext } from "node:vm";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

// The apex, with no www. www.micknackstacks.com 301s here, so this is the
// only host that should ever appear in a sitemap: listing the redirecting
// one tells Google to crawl a page that immediately sends it somewhere else.
const SITE = "https://micknackstacks.com";

// Pages worth indexing that aren't pieces. Everything else at the top level
// is either private (hub, oauth) or a step in buying something (cart, saved,
// thanks) and already carries a noindex tag.
const STATIC_PAGES = [
  { path: "/", file: "index.html", priority: "1.0", changefreq: "daily" },
  { path: "/about.html", file: "about.html", priority: "0.5", changefreq: "monthly" },
  { path: "/returns.html", file: "returns.html", priority: "0.4", changefreq: "yearly" },
  { path: "/review.html", file: "review.html", priority: "0.3", changefreq: "monthly" },
];

function dataFile(name, key) {
  const path = join(ROOT, "data", name);
  if (!existsSync(path)) return null;
  const context = createContext({ window: {} });
  runInContext(readFileSync(path, "utf8"), context);
  return context.window[key];
}

function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function day(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

// When this piece last actually changed, as far as the site knows: the day it
// was restocked if it was, otherwise the day it went up. An invented lastmod
// is worse than none — Google learns to ignore the field if every page claims
// to have changed this morning.
function pieceLastmod(id, byId, inventory) {
  const piece = byId.get(String(id));
  const entry = inventory[String(id)] || {};
  return day(entry.back_at) || day(piece && (piece.created || piece.added_at)) || "";
}

function urlEntry({ loc, lastmod, changefreq, priority }) {
  return [
    "  <url>",
    `    <loc>${escapeXml(loc)}</loc>`,
    lastmod ? `    <lastmod>${lastmod}</lastmod>` : "",
    changefreq ? `    <changefreq>${changefreq}</changefreq>` : "",
    priority ? `    <priority>${priority}</priority>` : "",
    "  </url>",
  ]
    .filter(Boolean)
    .join("\n");
}

function main() {
  const products = dataFile("products.js", "MICKNACK_PRODUCTS") || { listings: [] };
  const extras = dataFile("extra-products.js", "MICKNACK_EXTRA_PRODUCTS") || [];
  const inventory = dataFile("inventory.js", "MICKNACK_INVENTORY") || {};

  const byId = new Map();
  for (const listing of products.listings || []) byId.set(String(listing.listing_id), listing);
  for (const extra of extras) byId.set(String(extra.id), extra);

  const entries = [];

  for (const page of STATIC_PAGES) {
    const file = join(ROOT, page.file);
    if (!existsSync(file)) continue;
    entries.push(
      urlEntry({
        loc: SITE + page.path,
        lastmod: day(statSync(file).mtime),
        changefreq: page.changefreq,
        priority: page.priority,
      })
    );
  }

  const shareDir = join(ROOT, "p");
  const pages = existsSync(shareDir)
    ? readdirSync(shareDir)
        .filter((file) => file.endsWith(".html"))
        .sort()
    : [];

  if (!pages.length) {
    // Without this the sitemap would publish as three URLs and silently drop
    // every piece, which looks like a working sitemap in Search Console.
    console.log("::warning::No pages in p/ — run build-share-pages.js first. sitemap.xml left alone.");
    return;
  }

  for (const file of pages) {
    const id = file.replace(/\.html$/, "");
    entries.push(
      urlEntry({
        loc: `${SITE}/p/${id}.html`,
        lastmod: pieceLastmod(id, byId, inventory),
        changefreq: "weekly",
        priority: "0.8",
      })
    );
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    "<!-- Generated by scripts/build-sitemap.js. Do not hand-edit. -->",
    `<!-- ${entries.length} URLs, written ${new Date().toISOString()} -->`,
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");

  writeFileSync(join(ROOT, "sitemap.xml"), xml);
  console.log(`Wrote sitemap.xml — ${entries.length} URL(s): ${pages.length} piece(s) and ${entries.length - pages.length} other page(s).`);
}

main();
