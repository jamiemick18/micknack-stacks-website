// ============================================================================
// A real page per piece, so a shared link shows the piece.
// ============================================================================
//
// The shop renders a piece with JavaScript from product.html?id=..., which is
// fine for a person and useless to everything else: Instagram, TikTok, Facebook
// and iMessage fetch a link and read the HTML as it arrives, without running a
// line of script. They would all find the same generic title, no photo and no
// price, whichever piece was being shared.
//
// So each piece gets its own file at /p/<id>.html: the same page, with its own
// title, description and Open Graph tags already in the HTML, and the piece's
// id set before the scripts run. Nothing is duplicated by hand; this is built
// from product.html on every sync.
//
//   node scripts/build-share-pages.js

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createContext, runInContext } from "node:vm";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SITE = "https://micknackstacks.com";
const OUT = join(ROOT, "p");

function dataFile(name, key) {
  const path = join(ROOT, "data", name);
  if (!existsSync(path)) return null;
  const context = createContext({ window: {} });
  runInContext(readFileSync(path, "utf8"), context);
  return context.window[key];
}

function escapeAttr(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// One line of plain prose for the share card and the search result, out of
// the listing's own words.
//
// Whole sentences, taken in order until there is no room for another. Google
// shows around 155 characters, and the first sentence alone was under 70 on
// half the pieces — a correct description that wastes most of the space it is
// given, and often too little to say what the thing is.
const FALLBACK_BLURB =
  "Your ear stack's bad influence. Dainty ear chains, comfortable flatbacks and a bit of sparkly chaos, with love from Colorado.";

function blurb(piece) {
  const text = String(piece.description || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return FALLBACK_BLURB;

  const LIMIT = 155;
  let out = "";
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    // The shop's web address is a sentence of its own in most listings, and
    // reads as noise in a search result.
    if (/^(www\.|https?:)/i.test(sentence)) continue;
    const next = out ? `${out} ${sentence}` : sentence;
    if (next.length > LIMIT) break;
    out = next;
  }

  // One very long opening sentence, so there was never anything to add to.
  if (!out) {
    const first = text.split(/(?<=[.!?])\s+/)[0] || text;
    out = first.slice(0, LIMIT - 1).replace(/\s+\S*$/, "") + "…";
  }

  return out || FALLBACK_BLURB;
}

// The share page lives in /p/, so every relative path in the template has to
// become absolute or it would look for /p/css/style.css.
function absolutePaths(html) {
  return html.replace(/\b(src|href)="(?!https?:|\/\/|\/|#|mailto:|data:)([^"]+)"/g, '$1="/$2"');
}

// ----------------------------------------------------------------------------
// What Google Shopping reads.
// ----------------------------------------------------------------------------
//
// The price, the photo and whether a piece is in stock are all drawn on the
// page by JavaScript, which Google can run but will not always wait for. This
// states the same facts in the HTML itself, in the vocabulary Google's
// merchant listings actually look for.
//
// Only what the shop's own data can say truthfully: no invented return
// window, no made-up shipping zone, no rating on a piece nobody has reviewed.
// An offer claiming something a shopper cannot find on the page is worse than
// no offer at all.
function productSchema(piece, id, { soldOut, rating }) {
  const title = piece.title || "Micknack Stacks";

  // Etsy's photos are already absolute; a site-only piece keeps its photos in
  // the repo, and Google will not take a relative path here.
  const images = (piece.images || []).map((image) =>
    /^https?:/i.test(image) ? image : SITE + "/" + String(image).replace(/^\/+/, "")
  );

  const url = `${SITE}/p/${id}.html`;
  const description = String(piece.description || "").replace(/\s+/g, " ").trim();

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: title,
    description: description.slice(0, 5000) || blurb(piece),
    sku: String(id),
    brand: { "@type": "Brand", name: "Micknack Stacks" },
    url,
  };

  if (images.length) schema.image = images;

  if (piece.price) {
    schema.offers = {
      "@type": "Offer",
      url,
      priceCurrency: piece.currency_code || "USD",
      price: String(piece.price),
      itemCondition: "https://schema.org/NewCondition",
      availability: soldOut
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
      seller: { "@type": "Organization", name: "Micknack Stacks" },
    };
  }

  // Etsy hands back no buyer name, and Google will not show a single review
  // without an author — but an aggregate needs none, so an aggregate is what
  // this is, and only for pieces that genuinely have one.
  if (rating && rating.count > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: String(rating.value),
      reviewCount: String(rating.count),
      bestRating: "5",
      worstRating: "1",
    };
  }

  return schema;
}

// Etsy titles are built for Etsy's search box: "Name | 4mm CZ | G23 Titanium
// Threadless Labret | 6mm or 8mm Post", around 138 characters here. Google
// shows about 60 and rewrites the rest itself, so this keeps the piece's name
// and as many of the following clauses as fit, and lets the shop name close
// it. og:title still carries the full thing — a share card has the room.
function pageTitle(title) {
  const SUFFIX = " | Micknack Stacks";
  const LIMIT = 60;
  const parts = String(title || "")
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);

  if (!parts.length) return "Micknack Stacks";

  let out = parts[0];
  for (const part of parts.slice(1)) {
    const next = `${out} | ${part}`;
    if (next.length + SUFFIX.length > LIMIT) break;
    out = next;
  }

  // A first clause longer than the whole budget: cut it on a word.
  if (out.length + SUFFIX.length > LIMIT) {
    out = out.slice(0, LIMIT - SUFFIX.length - 1).replace(/\s+\S*$/, "") + "…";
  }

  return out + SUFFIX;
}

function pageFor(template, piece, id, { soldOut = false, rating = null } = {}) {
  const title = piece.title || "Micknack Stacks";
  const image = (piece.images || [])[0] || "/assets/hero-banner.webp";
  const absoluteImage = /^https?:/i.test(image) ? image : SITE + "/" + image.replace(/^\/+/, "");
  const url = `${SITE}/p/${id}.html`;
  const description = blurb(piece);
  const price = piece.price ? String(piece.price) : "";

  const head = [
    `  <title>${escapeAttr(pageTitle(title))}</title>`,
    `  <meta name="description" content="${escapeAttr(description)}" />`,
    `  <link rel="canonical" href="${escapeAttr(url)}" />`,
    "",
    "  <!-- What Instagram, TikTok, Facebook and iMessage read when this is shared. -->",
    `  <meta property="og:type" content="product" />`,
    `  <meta property="og:site_name" content="Micknack Stacks" />`,
    `  <meta property="og:title" content="${escapeAttr(title)}" />`,
    `  <meta property="og:description" content="${escapeAttr(description)}" />`,
    `  <meta property="og:image" content="${escapeAttr(absoluteImage)}" />`,
    `  <meta property="og:image:alt" content="${escapeAttr(title)}" />`,
    `  <meta property="og:url" content="${escapeAttr(url)}" />`,
    price ? `  <meta property="product:price:amount" content="${escapeAttr(price)}" />` : "",
    price ? `  <meta property="product:price:currency" content="USD" />` : "",
    `  <meta name="twitter:card" content="summary_large_image" />`,
    `  <meta name="twitter:title" content="${escapeAttr(title)}" />`,
    `  <meta name="twitter:description" content="${escapeAttr(description)}" />`,
    `  <meta name="twitter:image" content="${escapeAttr(absoluteImage)}" />`,
  ]
    .filter(Boolean)
    .join("\n");

  let html = absolutePaths(template);

  // The template carries a noindex tag so that the bare product.html is not a
  // duplicate of all of these. The pages built from it are the real thing, so
  // the tag — and any canonical the template ever grows — comes out before
  // this page's own head goes in.
  html = html
    .replace(/^[ \t]*<!-- This file is the template[\s\S]*?-->\n/m, "")
    .replace(/^[ \t]*<meta name="robots"[^>]*>\n/gm, "")
    .replace(/^[ \t]*<link rel="canonical"[^>]*>\n/gm, "");

  // Swap the template's generic title and description for this piece's.
  html = html.replace(
    /  <title>[\s\S]*?<\/title>\n  <meta name="description"[^>]*\/>/,
    head
  );

  // The scripts read this instead of the query string. The product schema
  // rides along in the same insert so that it is in the HTML as delivered,
  // rather than added later by a script Google may not have waited for.
  const schema = JSON.stringify(productSchema(piece, id, { soldOut, rating }), null, 2)
    // A literal </script> inside the JSON would close the tag early. It
    // cannot happen with these fields today, and costs nothing to rule out.
    .replace(/</g, "\u003c");

  html = html.replace(
    "<body>",
    `<body>\n  <script>window.MICKNACK_PRODUCT_ID = ${JSON.stringify(String(id))};</script>\n` +
      `  <script type="application/ld+json">\n${schema}\n  </script>`
  );

  return html;
}

function main() {
  // Line endings normalized first: the template is stored with Windows ones,
  // and the patterns below are written with plain newlines, so without this
  // they quietly match nothing and every page keeps the generic title.
  const template = readFileSync(join(ROOT, "product.html"), "utf8").replace(/\r\n/g, "\n");
  const products = dataFile("products.js", "MICKNACK_PRODUCTS") || { listings: [] };
  const extras = dataFile("extra-products.js", "MICKNACK_EXTRA_PRODUCTS") || [];

  // A hidden piece is off the site, so it should have nothing to share either:
  // a link to one would show a page that then refuses to render it.
  const inventory = dataFile("inventory.js", "MICKNACK_INVENTORY") || {};
  const hidden = (id) => Boolean((inventory[String(id)] || {}).hidden);
  const soldOut = (id) => Boolean((inventory[String(id)] || {}).sold_out);

  // Buyers' ratings, gathered per piece, for the star rating Google can show
  // beside a search result. Most pieces have none and simply get no rating.
  const reviews = dataFile("reviews.js", "MICKNACK_REVIEWS") || { reviews: [] };
  const ratings = new Map();
  for (const review of reviews.reviews || []) {
    const key = String(review.listing_id || "");
    if (!key || typeof review.rating !== "number") continue;
    const seen = ratings.get(key) || { sum: 0, count: 0 };
    ratings.set(key, { sum: seen.sum + review.rating, count: seen.count + 1 });
  }
  const ratingFor = (id) => {
    const seen = ratings.get(String(id));
    if (!seen || !seen.count) return null;
    return { value: Number((seen.sum / seen.count).toFixed(1)), count: seen.count };
  };

  const pieces = [
    ...(products.listings || []).map((listing) => [String(listing.listing_id), listing]),
    ...extras.map((extra) => [String(extra.id), extra]),
  ].filter(([id]) => !hidden(id));

  if (!pieces.length) {
    console.log("::warning::No pieces found; share pages left alone.");
    return;
  }

  // Rebuilt from scratch each time, so a piece that goes stops having a page.
  if (existsSync(OUT)) {
    for (const file of readdirSync(OUT)) {
      if (file.endsWith(".html")) rmSync(join(OUT, file));
    }
  }
  mkdirSync(OUT, { recursive: true });

  for (const [id, piece] of pieces) {
    writeFileSync(
      join(OUT, `${id}.html`),
      pageFor(template, piece, id, { soldOut: soldOut(id), rating: ratingFor(id) })
    );
  }

  console.log(`Wrote ${pieces.length} share page(s) to p/`);
}

main();
