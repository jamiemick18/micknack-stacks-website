// ============================================================================
// pinterest-feed.csv — every piece, in the format Pinterest's catalog reads.
// ============================================================================
//
// Pinterest can build a Product Pin for each item in a shop automatically, and
// keep them right afterwards: the price on the pin follows the price here, and
// a piece that sells out is marked out of stock rather than sending someone to
// a page that cannot sell them anything. It re-reads this file on its own
// schedule, so the pins stay in step with the shop without anyone pinning by
// hand.
//
// Every link points at micknackstacks.com, not Etsy. That is the whole point:
// traffic earned on Pinterest should land where there are no seller fees.
//
//   node scripts/build-pinterest-feed.js
//
// Which pieces are in it is decided the same way as the share pages and the
// sitemap — products.js plus extra-products.js, minus anything hidden — so the
// three cannot drift apart. It must run AFTER build-share-pages.js, because a
// feed row is only honest if /p/<id>.html actually exists to receive the click.
//
// The format is Pinterest's CSV catalog spec. The column names are theirs and
// are not free to rename: id, title, description, link, image_link, price,
// availability are required, the rest are optional but all improve the pin.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createContext, runInContext } from "node:vm";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SITE = "https://micknackstacks.com";
const OUT = join(ROOT, "pinterest-feed.csv");
const BRAND = "Micknack Stacks";

// Pinterest truncates a pin title in the grid at roughly this, and the Etsy
// titles are keyword stuffed well past it. The first segment before a pipe is
// the piece's actual name, which is what a person reads.
const TITLE_LIMIT = 100;
const DESCRIPTION_LIMIT = 500;

const COLUMNS = [
  "id",
  "title",
  "description",
  "link",
  "image_link",
  "price",
  "availability",
  "condition",
  "brand",
  "product_type",
  "google_product_category",
  "additional_image_link",
];

function dataFile(name, key) {
  const path = join(ROOT, "data", name);
  if (!existsSync(path)) return null;
  const context = createContext({ window: {} });
  runInContext(readFileSync(path, "utf8"), context);
  return context.window[key];
}

// RFC 4180: quote everything, double any quote inside. Doing it to every field
// rather than only the ones that look risky means a comma or a line break
// appearing in a description later cannot silently shift every column along.
function csv(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function absolute(image) {
  if (!image) return `${SITE}/assets/hero-banner.webp`;
  return /^https?:/i.test(image) ? image : `${SITE}/${String(image).replace(/^\/+/, "")}`;
}

// The name a person would use, not the search-engine title. "December 32mm
// Blue Ear Chain | Gold Earring Connector | Blue Stone..." becomes "December
// 32mm Blue Ear Chain", with later segments added only while they fit.
function pinTitle(title) {
  const parts = String(title || "")
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);
  if (!parts.length) return BRAND;
  let out = parts[0];
  for (const part of parts.slice(1)) {
    const next = `${out} | ${part}`;
    if (next.length > TITLE_LIMIT) break;
    out = next;
  }
  return out.length > TITLE_LIMIT ? out.slice(0, TITLE_LIMIT - 1).replace(/\s+\S*$/, "") + "…" : out;
}

// Whole sentences up to the limit, skipping the bare web address that most of
// the Etsy descriptions carry as a line of its own — on a pin that already
// links to the site, it reads as noise.
function pinDescription(piece) {
  const text = String(piece.description || "").replace(/\s+/g, " ").trim();
  if (!text) return `${pinTitle(piece.title)} from ${BRAND}, with love from Colorado.`;

  let out = "";
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    if (/^(www\.|https?:)/i.test(sentence)) continue;
    const next = out ? `${out} ${sentence}` : sentence;
    if (next.length > DESCRIPTION_LIMIT) break;
    out = next;
  }
  if (out) return out;

  const first = text.split(/(?<=[.!?])\s+/)[0] || text;
  return first.slice(0, DESCRIPTION_LIMIT - 1).replace(/\s+\S*$/, "") + "…";
}

// Pinterest's own taxonomy. Every piece in the shop is worn in an ear, and
// that taxonomy has no finer category for body jewelry, so this is one value
// rather than a choice. product_type below carries the shop's own grouping.
const CATEGORY = "Apparel & Accessories > Jewelry > Earrings";

function productType(title) {
  const name = String(title || "");
  if (/chain|connector|drape|drip/i.test(name) && !/clicker|hoop/i.test(name)) return "Ear Chains";
  if (/hoop|clicker|huggie/i.test(name)) return "Hoops";
  return "Flatback Earrings";
}

function main() {
  const products = dataFile("products.js", "MICKNACK_PRODUCTS") || { listings: [] };
  const extras = dataFile("extra-products.js", "MICKNACK_EXTRA_PRODUCTS") || [];
  const inventory = dataFile("inventory.js", "MICKNACK_INVENTORY") || {};

  const entry = (id) => inventory[String(id)] || {};

  const pieces = [
    ...(products.listings || []).map((listing) => [String(listing.listing_id), listing]),
    ...extras.map((extra) => [String(extra.id), extra]),
  ].filter(([id]) => !entry(id).hidden);

  const rows = [];
  let skipped = 0;
  let outOfStock = 0;

  for (const [id, piece] of pieces) {
    // No price means no Buy button on the site either, so there is nothing for
    // a shopper to do at the other end of the pin. Pinterest also rejects a
    // catalog row without one.
    if (!piece.price) {
      skipped++;
      continue;
    }

    // A piece that is only on the site because it is still in the share pages
    // but has no page would send every click to a 404.
    if (!existsSync(join(ROOT, "p", `${id}.html`))) {
      skipped++;
      continue;
    }

    const images = (piece.images || []).map(absolute);
    const sold = Boolean(entry(id).sold_out) || Number(piece.quantity) === 0;
    if (sold) outOfStock++;

    rows.push([
      id,
      pinTitle(piece.title),
      pinDescription(piece),
      `${SITE}/p/${id}.html`,
      images[0] || absolute(null),
      `${Number(piece.price).toFixed(2)} USD`,
      sold ? "out of stock" : "in stock",
      "new",
      BRAND,
      productType(piece.title),
      CATEGORY,
      // Pinterest takes up to ten more photos, separated by commas, and shows
      // them on the pin. The first is already the main image.
      images.slice(1, 11).join(","),
    ]);
  }

  const lines = [COLUMNS.join(","), ...rows.map((row) => row.map(csv).join(","))];
  writeFileSync(OUT, lines.join("\n") + "\n", "utf8");

  console.log(
    `Wrote pinterest-feed.csv — ${rows.length} piece(s), ${outOfStock} marked out of stock` +
      (skipped ? `, ${skipped} skipped (no price or no page)` : "")
  );
}

main();
