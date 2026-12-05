// Pulls active listings from your Etsy shop via the Etsy Open API v3
// and writes them to ../data/products.json for the static site to render.
//
// Usage:
//   1. Copy ../.env.example to ../.env and fill in ETSY_API_KEY (and
//      ETSY_SHOP_NAME if your shop name isn't MicknackStacks).
//   2. From the Website folder: npm install && npm run sync
//
// Only public, read-only endpoints are used (findShops, active listings),
// so no OAuth login flow is needed — the API key alone is enough.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { getAccessToken, fetchVariations, renderVariationsFile } from "./etsy-variations.js";
import { categoryOf, CATEGORIES } from "./categorize.js";
import { fetchReviews, tidyReviews, renderReviewsFile } from "./etsy-reviews.js";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

// In CI (e.g. GitHub Actions), ETSY_API_KEY is injected as a real
// environment variable from a secret — no .env file involved. Locally, we
// fall back to reading ../.env so you don't have to export env vars by hand.
function loadEnv() {
  if (process.env.ETSY_API_KEY) {
    // The whole environment, not a hand-written list. Listing keys here meant
    // ETSY_REFRESH_TOKEN reached the runner but never the script, so every CI
    // run skipped the options and said the token was missing, while a local
    // run read the same token from .env and worked.
    return process.env;
  }

  const envPath = join(ROOT, ".env");
  if (!existsSync(envPath)) {
    console.error(
      "Missing .env file. Copy .env.example to .env and add your ETSY_API_KEY first."
    );
    process.exit(1);
  }
  const env = {};
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    env[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
  }
  return env;
}

const env = loadEnv();
const API_KEY = env.ETSY_API_KEY;
const SHOP_NAME = env.ETSY_SHOP_NAME || "MicknackStacks";

if (!API_KEY) {
  console.error("ETSY_API_KEY is not set in .env");
  process.exit(1);
}

const BASE = "https://openapi.etsy.com/v3/application";
const headers = { "x-api-key": API_KEY };

// Etsy caps this app at 5 requests/second. Space calls out and retry throttled
// or transient failures; otherwise the burst of per-listing image requests gets
// rejected and those listings silently lose their photos.
const MIN_INTERVAL_MS = 300;
const MAX_ATTEMPTS = 4;
let lastRequestAt = 0;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function etsyGet(path) {
  for (let attempt = 1; ; attempt++) {
    const wait = lastRequestAt + MIN_INTERVAL_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastRequestAt = Date.now();

    const res = await fetch(`${BASE}${path}`, { headers });
    if (res.ok) return res.json();

    const body = await res.text();
    const retryable = res.status === 429 || res.status >= 500;
    if (!retryable || attempt === MAX_ATTEMPTS) {
      throw new Error(`Etsy API ${res.status} on ${path}: ${body}`);
    }
    const retryAfter = Number(res.headers.get("retry-after"));
    const backoff = retryAfter > 0 ? retryAfter * 1000 : 1000 * 2 ** (attempt - 1);
    console.warn(
      `Etsy API ${res.status} on ${path}, retrying in ${backoff}ms (attempt ${attempt}/${MAX_ATTEMPTS})`
    );
    await sleep(backoff);
  }
}

async function findShopId(shopName) {
  const data = await etsyGet(`/shops?shop_name=${encodeURIComponent(shopName)}`);
  if (!data.results || data.results.length === 0) {
    throw new Error(`No Etsy shop found for name "${shopName}"`);
  }
  return data.results[0].shop_id;
}

// Two endpoints return the same thing, but not at the same time.
//
// The public /listings/active one reads from Etsy's search index, which can be
// an hour or more behind the shop. A piece posted minutes ago is live on Etsy
// and simply missing here, so a sync run right after listing something quietly
// did nothing. The owner endpoint reads the shop itself and has the piece
// immediately, so it's used whenever we managed to sign in, and the public one
// is only the fallback for a run without a token.
async function fetchAllActiveListings(shopId, signedIn) {
  const listings = [];
  const limit = 100;
  let offset = 0;
  while (true) {
    const page = await etsyGet(
      signedIn
        ? `/shops/${shopId}/listings?state=active&limit=${limit}&offset=${offset}`
        : `/shops/${shopId}/listings/active?limit=${limit}&offset=${offset}`
    );
    listings.push(...page.results);
    if (page.results.length < limit) break;
    offset += limit;
  }
  return listings;
}

// The bulk active-listings endpoint ignores `includes=Images`, so photos have
// to be fetched per listing. Returns null (not []) when the request fails, so
// the caller can tell "has no photos" apart from "couldn't fetch photos".
async function fetchListingImages(listingId) {
  try {
    const data = await etsyGet(`/listings/${listingId}/images`);
    return (data.results || [])
      .sort((a, b) => a.rank - b.rank)
      .map((img) => img.url_fullxfull || img.url_570xN)
      .filter(Boolean);
  } catch (err) {
    console.warn(`Could not fetch images for listing ${listingId}: ${err.message}`);
    return null;
  }
}

// Everything the last sync wrote, keyed by listing id.
function loadPreviousCatalog() {
  const previous = new Map();
  const path = join(ROOT, "data", "products.js");
  if (!existsSync(path)) return previous;
  try {
    const text = readFileSync(path, "utf8");
    const data = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    for (const listing of data.listings || []) {
      previous.set(String(listing.listing_id), listing);
    }
  } catch (err) {
    console.warn(`Could not read previous products.js: ${err.message}`);
  }
  return previous;
}

// Listing videos come from their own endpoint too. Returns the video's URL,
// "" when the listing has none, or null when the request failed.
async function fetchListingVideo(listingId) {
  try {
    const data = await etsyGet(`/listings/${listingId}/videos`);
    const video = (data.results || []).find(
      (item) => item.video_url && item.video_state !== "removed"
    );
    return video ? video.video_url : "";
  } catch (err) {
    console.warn(`Could not fetch video for listing ${listingId}: ${err.message}`);
    return null;
  }
}

// Photos from the last sync, keyed by listing id. Placeholders are dropped so a
// past failure is never carried forward as if it were real data.
function previousImagesFrom(previous) {
  const images = new Map();
  for (const [id, listing] of previous) {
    const real = (listing.images || []).filter((src) => !src.includes("placeholder"));
    if (real.length) images.set(id, real);
  }
  return images;
}

// Etsy hands back titles and descriptions with HTML character codes in them,
// so an apostrophe arrives as &#39; and lands on the page looking like that.
// The site prints these as plain text, never as markup, so turning them back
// into the characters they stand for is safe — and &amp; is done last, or
// "&amp;#39;" would decode twice and lose the ampersand.
function fromHtml(text) {
  if (typeof text !== "string") return text;
  return text
    .replace(/&#(\d+);/g, (whole, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (whole, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

// When a piece went up, for listings where Etsy's date is the wrong answer —
// an old listing reused for something new. Keys starting with _ are notes.
function loadListedOverrides() {
  const path = join(ROOT, "data", "listed-overrides.json");
  if (!existsSync(path)) return {};
  try {
    const raw = JSON.parse(readFileSync(path, "utf8"));
    const dates = {};
    for (const [id, when] of Object.entries(raw)) {
      if (id.startsWith("_") || typeof when !== "string") continue;
      if (isNaN(new Date(when).getTime())) {
        console.log(`::warning::listed-overrides.json: ${id} has an unreadable date; ignoring it.`);
        continue;
      }
      dates[String(id)] = new Date(when).toISOString();
    }
    return dates;
  } catch (err) {
    console.log("::warning::listed-overrides.json could not be read; ignoring it.");
    return {};
  }
}

// ----------------------------------------------------------------------------
// Claims the shop does not want to make.
// ----------------------------------------------------------------------------
//
// Jamie's Etsy listings say "non tarnish", which is an absolute promise about
// plated metal that nothing can actually keep. "Tarnish resistant" is what is
// true. This rewrites it as the listing comes in, so the website is accurate
// whatever the Etsy copy says, and stays accurate after the next sync.
//
// It is NOT applied to reviews: a buyer's own words are theirs.
//
// The Etsy listings themselves are untouched, and Etsy is where most people
// read these words — that side is Jamie's to edit.
const CLAIM_FIXES = [
  [/\bnon[-\s]?tarnish(?:ing|able)?\b/gi, "tarnish resistant"],
  [/\btarnish[-\s]?free\b/gi, "tarnish resistant"],
];

// Keeps the shape of the original: TITLE CASE, Title Case or lower case.
function fixClaims(text) {
  if (!text) return text;
  let out = String(text);
  for (const [pattern, replacement] of CLAIM_FIXES) {
    out = out.replace(pattern, (match) => {
      if (match === match.toUpperCase() && /[A-Z]/.test(match)) return replacement.toUpperCase();
      if (/^[A-Z]/.test(match)) {
        return replacement.replace(/\b\w/g, (c) => c.toUpperCase());
      }
      return replacement;
    });
  }
  return out;
}

function normalizeListing(listing, images, video) {
  return {
    listing_id: String(listing.listing_id),
    title: fixClaims(fromHtml(listing.title)),
    price: (listing.price.amount / listing.price.divisor).toFixed(2),
    currency_code: listing.price.currency_code,
    url: listing.url,
    description: fixClaims(fromHtml(listing.description)),
    images: images.length ? images : ["assets/products/placeholder.svg"],
    video: video || "",
    tags: (listing.tags || []).map(fixClaims),
    // Etsy's own stock count, so the private dashboard can start from it
    // instead of you counting everything by hand.
    quantity: typeof listing.quantity === "number" ? listing.quantity : null,
    // What Etsy reports for this piece. Only populated when the sync runs with
    // the shop owner token; an API key alone reads every listing as zero.
    // When Etsy first published it, so the site can call a piece new.
    created: listing.original_creation_timestamp
      ? new Date(listing.original_creation_timestamp * 1000).toISOString()
      : null,
    views: typeof listing.views === "number" ? listing.views : 0,
    num_favorers: typeof listing.num_favorers === "number" ? listing.num_favorers : 0,
  };
}

async function main() {
  // Signed in before anything else: Etsy returns a listing's view count only
  // to the shop owner, so without this every piece reads as zero views.
  let accessToken = null;
  if (env.ETSY_REFRESH_TOKEN) {
    try {
      accessToken = await getAccessToken({
        clientId: API_KEY.split(":")[0],
        refreshToken: env.ETSY_REFRESH_TOKEN,
      });
      headers.Authorization = `Bearer ${accessToken}`;
      console.log("Signed in to Etsy as the shop owner.");
    } catch (err) {
      console.log(`::warning::Could not sign in to Etsy: ${err.message}`);
      console.log("Carrying on with the API key alone: no options, no view counts.");
    }
  } else {
    console.log(
      "::warning::ETSY_REFRESH_TOKEN is not set, so option drop-downs and view " +
        "counts were not read."
    );
  }

  console.log(`Looking up shop "${SHOP_NAME}"...`);
  const shopId = await findShopId(SHOP_NAME);

  console.log(`Fetching active listings for shop_id ${shopId}...`);
  const rawListings = await fetchAllActiveListings(shopId, Boolean(accessToken));
  console.log(`Found ${rawListings.length} active listing(s).`);

  console.log("Fetching listing photos and videos...");
  const previous = loadPreviousCatalog();
  const previousImages = previousImagesFrom(previous);
  const listings = [];
  let failed = 0;
  let withVideo = 0;
  for (const listing of rawListings) {
    const id = String(listing.listing_id);

    let images = await fetchListingImages(listing.listing_id);
    if (images === null) {
      failed++;
      // Keep the last sync's photos rather than downgrading to the placeholder.
      images = previousImages.get(id) || [];
    }

    let video = await fetchListingVideo(listing.listing_id);
    if (video === null) {
      // Same idea for video: a failed call shouldn't drop one we already have.
      video = (previous.get(id) || {}).video || "";
    }
    if (video) withVideo++;

    listings.push(normalizeListing(listing, images, video));
  }
  console.log(`${withVideo} of ${rawListings.length} listing(s) have a video.`);
  if (failed) {
    console.warn(
      `Image fetch failed for ${failed} listing(s); reused previous photos where available.`
    );
  }

  // The site is the permanent record, not a mirror of Etsy. Pieces that leave
  // Etsy (sold out, expired, retired) stay in the catalog and are simply
  // marked etsy_active: false, so nothing ever disappears from the site.
  const now = new Date().toISOString();
  const listedOverrides = loadListedOverrides();
  const merged = [];
  const seen = new Set();

  for (const listing of listings) {
    const prior = previous.get(listing.listing_id);
    const listedOn = listedOverrides[listing.listing_id];
    merged.push({
      ...listing,
      // Etsy never changes a listing's creation date, so a listing reused for
      // a different piece carries the old piece's date and the new one lands
      // at the bottom of the shop. data/listed-overrides.json says otherwise
      // for those few.
      ...(listedOn ? { created: listedOn } : {}),
      etsy_active: true,
      added_at: (prior && prior.added_at) || now,
    });
    seen.add(listing.listing_id);
  }
  const usedOverrides = listings.filter((l) => listedOverrides[l.listing_id]).length;
  if (usedOverrides) {
    console.log(
      `${usedOverrides} listing(s) dated from data/listed-overrides.json rather than Etsy.`
    );
  }

  // A piece that sells its last one on Etsy does not appear in the active
  // list at all: it simply vanishes, taking its real count with it, and the
  // site carries on selling something there is none of. So anything that has
  // dropped out gets asked after by name.
  let retired = 0;
  let soldOut = 0;
  let back = 0;
  for (const [id, prior] of previous) {
    if (seen.has(id)) continue;

    let state = prior.etsy_state || "";
    let quantity = prior.quantity;
    try {
      const listing = await etsyGet(`/listings/${id}`);
      state = listing.state || state;
      if (typeof listing.quantity === "number") quantity = listing.quantity;
    } catch (err) {
      // A deleted listing answers 404 and there is nothing more to learn.
      state = /404/.test(err.message) ? "gone" : state;
    }

    // Etsy's bulk listing endpoint lags behind the listing itself, so a piece
    // restocked a minute ago is missing from the active list while its own
    // page says active. Asking by name is the better answer of the two: take
    // it, or the shop goes on showing Sold Out over stock Jamie has.
    if (state === "active") {
      merged.push({
        ...prior,
        quantity,
        etsy_active: true,
        etsy_state: "active",
        added_at: prior.added_at || now,
        left_etsy_at: undefined,
      });
      back++;
      continue;
    }

    if (state === "sold_out") soldOut++;

    merged.push({
      ...prior,
      quantity,
      etsy_active: false,
      etsy_state: state,
      added_at: prior.added_at || now,
      left_etsy_at: prior.left_etsy_at || now,
    });
    retired++;
  }

  if (soldOut) {
    console.log(`${soldOut} piece(s) sold out on Etsy and are now counted as none left.`);
  }
  if (back) {
    console.log(`${back} piece(s) are back on Etsy and for sale here again.`);
  }

  if (retired) {
    console.log(`${retired} piece(s) are no longer active on Etsy; kept on the site.`);
  }

  // How much each piece's Etsy stock moved since the last sync. The site's own
  // counts live in the checkout worker and are adjusted by this much, rather
  // than overwritten, so a sale made here isn't undone by Etsy's older number.
  const deltas = {};
  for (const listing of merged) {
    if (!listing.etsy_active || typeof listing.quantity !== "number") continue;
    const prior = previous.get(listing.listing_id);
    if (!prior || typeof prior.quantity !== "number") continue;
    const change = listing.quantity - prior.quantity;
    if (change !== 0) deltas[listing.listing_id] = change;
  }

  const deltaPath = join(ROOT, "data", "etsy-stock-deltas.json");
  writeFileSync(deltaPath, JSON.stringify({ deltas, computed_at: now }, null, 2));
  const changedCount = Object.keys(deltas).length;
  console.log(
    changedCount
      ? `${changedCount} piece(s) changed stock on Etsy since the last sync.`
      : "No Etsy stock changes since the last sync."
  );

  const output = {
    shop_name: SHOP_NAME,
    shop_url: `https://www.etsy.com/shop/${SHOP_NAME}`,
    synced_at: now,
    listings: merged,
  };

  await syncVariations(merged, now, accessToken);

  // Etsy counts views per listing; the shop total is just their sum. Written
  // out so push-stock.js can hand it to the worker without calling Etsy again.
  const etsyViews = merged
    .filter((listing) => listing.etsy_active)
    .reduce((sum, listing) => sum + (listing.views || 0), 0);
  const etsyFavourites = merged
    .filter((listing) => listing.etsy_active)
    .reduce((sum, listing) => sum + (listing.num_favorers || 0), 0);
  writeFileSync(
    join(ROOT, "data", "etsy-stats.json"),
    JSON.stringify({ views: etsyViews, favourites: etsyFavourites, computed_at: now }, null, 2)
  );
  console.log(`Etsy reports ${etsyViews} view(s) and ${etsyFavourites} favorite(s).`);

  writeFavouriteHistory(merged, previous, now);

  await syncReviews(shopId, merged, now);

  writeCategories(merged, now);

  const outPath = join(ROOT, "data", "products.js");
  const banner =
    "// Auto-generated by scripts/sync-etsy.js — do not hand-edit, it will be overwritten.\n";
  writeFileSync(outPath, `${banner}window.MICKNACK_PRODUCTS = ${JSON.stringify(output, null, 2)};\n`);
  console.log(`Wrote ${output.listings.length} listing(s) to ${outPath}`);
}

// What buyers said on Etsy, for the kind words on the shop's own pages.
//
// This needs only the API key, not the OAuth token, so it keeps working even
// if the Etsy connection lapses. A failure never fails the sync: the site
// simply keeps the reviews it already had.
async function syncReviews(shopId, listings, now) {
  try {
    const titles = Object.fromEntries(
      listings.map((listing) => [
        String(listing.listing_id),
        (listing.title || "").split("|")[0].trim(),
      ])
    );
    const reviews = tidyReviews(await fetchReviews(shopId, API_KEY), titles);
    writeFileSync(join(ROOT, "data", "reviews.js"), renderReviewsFile(reviews, { syncedAt: now }));
    const five = reviews.filter((review) => review.rating === 5).length;
    console.log(`${reviews.length} review(s) on Etsy, ${five} of them five star.`);
  } catch (err) {
    console.log(`::warning::Could not read Etsy reviews: ${err.message}`);
  }
}

// Which shelf each piece sits on, for the filters above the collection. The
// titles decide it, and data/category-overrides.json settles what they cannot.
// Etsy keeps no record of a piece being favourited — only a running total per
// listing. So the shop keeps its own: every sync compares this hour's count
// with last hour's and writes down what moved. That is the nearest thing to
// "someone just liked this" that Etsy makes possible, and it is honest about
// being hourly rather than instant.
//
// Only increases are recorded. A count going down means someone un-favourited
// it, which is nobody's business and makes a miserable feed.
function writeFavouriteHistory(listings, previous, now) {
  const path = join(ROOT, "data", "favorites-feed.js");
  let events = [];
  if (existsSync(path)) {
    try {
      const context = createContext({ window: {} });
      runInContext(readFileSync(path, "utf8"), context);
      events = (context.window.MICKNACK_FAVORITES || {}).events || [];
    } catch (err) {
      events = [];
    }
  }

  let added = 0;
  for (const listing of listings) {
    if (!listing.etsy_active) continue;
    const before = previous.get(listing.listing_id);
    if (!before) continue; // first time we have seen it: no change to report
    const gained = (listing.num_favorers || 0) - (before.num_favorers || 0);
    if (gained <= 0) continue;
    events.push({
      id: String(listing.listing_id),
      title: listing.title,
      image: (listing.images && listing.images[0]) || "",
      gained,
      total: listing.num_favorers || 0,
      at: now,
    });
    added += gained;
  }

  // A feed nobody scrolls needs no more than the last few weeks of it.
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
  events = events
    .filter((event) => Date.parse(event.at) >= cutoff)
    .slice(-200);

  writeFileSync(
    path,
    "// Written by scripts/sync-etsy.js. Which pieces gained favourites on Etsy,\n" +
      "// and roughly when. Etsy gives no event and no names, so this is built by\n" +
      "// comparing each sync's counts with the one before.\n" +
      `window.MICKNACK_FAVORITES = ${JSON.stringify({ events, updated_at: now }, null, 1)};\n`
  );

  if (added) console.log(`${added} new favorite(s) on Etsy since the last sync.`);
}

function writeCategories(listings, now) {
  const overridePath = join(ROOT, "data", "category-overrides.json");
  let overrides = {};
  if (existsSync(overridePath)) {
    try {
      overrides = JSON.parse(readFileSync(overridePath, "utf8"));
    } catch (err) {
      console.log("::warning::category-overrides.json could not be read; ignoring it.");
    }
  }

  // Pieces sold only here live in their own file and belong on a shelf too.
  const extrasPath = join(ROOT, "data", "extra-products.js");
  let extras = [];
  if (existsSync(extrasPath)) {
    try {
      const scope = { window: {} };
      new Function("window", readFileSync(extrasPath, "utf8"))(scope.window);
      extras = scope.window.MICKNACK_EXTRA_PRODUCTS || [];
    } catch (err) {
      extras = [];
    }
  }

  const shelf = {};
  for (const piece of [...listings, ...extras]) {
    shelf[String(piece.listing_id || piece.id)] = categoryOf(piece, { overrides });
  }

  const counts = {};
  Object.values(shelf).forEach((id) => (counts[id] = (counts[id] || 0) + 1));

  const banner =
    "// ============================================================================\n" +
    "// CATEGORIES — the shelves the collection can be filtered by.\n" +
    "// ============================================================================\n" +
    "//\n" +
    "// Auto-generated by scripts/sync-etsy.js from each title. Do not hand-edit:\n" +
    "// put corrections in data/category-overrides.json, which wins over the\n" +
    "// titles and survives the next sync.\n" +
    "//\n" +
    `// Last worked out: ${now}\n\n`;

  writeFileSync(
    join(ROOT, "data", "categories.js"),
    banner +
      `window.MICKNACK_CATEGORIES = ${JSON.stringify(CATEGORIES, null, 2)};\n` +
      `window.MICKNACK_CATEGORY_OF = ${JSON.stringify(shelf, null, 2)};\n`
  );

  console.log(
    "Shelves: " + CATEGORIES.map((c) => `${counts[c.id] || 0} ${c.label.toLowerCase()}`).join(", ")
  );
}

// Etsy option drop-downs, when the shop owner has connected the app. Without a
// refresh token this does nothing at all and data/variations.js is left as it
// is, so the rest of the sync never depends on it.
//
// A failure here is reported but not fatal: losing tonight.s options is a far
// smaller problem than losing tonight.s listings and photos.
async function syncVariations(listings, now, accessToken) {
  // Changes in how many of each size Etsy has, for push-stock.js to hand to
  // the worker. Emptied first, so a run that cannot read Etsy's options never
  // leaves last time's changes lying about to be applied a second time.
  const variantDeltaPath = join(ROOT, "data", "etsy-variant-deltas.json");
  writeFileSync(variantDeltaPath, JSON.stringify({ deltas: {}, computed_at: now }, null, 2));

  if (!accessToken) {
    // Already warned about at sign-in; say what it costs and move on.
    console.log("Not signed in to Etsy, so data/variations.js is unchanged.");
    return;
  }

  const clientId = API_KEY.split(":")[0];
  const active = listings.filter((listing) => listing.etsy_active);

  try {
    const variantStock = {};
    const variations = await fetchVariations(
      active.map((listing) => listing.listing_id),
      { clientId, apiKey: API_KEY, accessToken, log: (message) => console.log(message), variantStock }
    );

    const titles = Object.fromEntries(active.map((listing) => [listing.listing_id, listing.title]));
    const path = join(ROOT, "data", "variations.js");
    writeFileSync(path, renderVariationsFile(variations, titles, { syncedAt: now }));
    console.log(`Wrote options for ${Object.keys(variations).length} piece(s) to ${path}`);

    // How far each size's Etsy count moved since the last sync. A size seen
    // for the first time has no change to describe; push-stock.js gives the
    // worker its first count instead.
    const stockPath = join(ROOT, "data", "variant-stock.json");
    let before = {};
    try {
      before = existsSync(stockPath) ? JSON.parse(readFileSync(stockPath, "utf8")).stock || {} : {};
    } catch (err) {
      before = {};
    }
    const variantDeltas = {};
    for (const [pieceId, sizes] of Object.entries(variantStock)) {
      for (const [key, qty] of Object.entries(sizes)) {
        const prior = before[pieceId] && before[pieceId][key];
        if (typeof prior !== "number" || prior === qty) continue;
        (variantDeltas[pieceId] = variantDeltas[pieceId] || {})[key] = qty - prior;
      }
    }
    writeFileSync(stockPath, JSON.stringify({ stock: variantStock, synced_at: now }, null, 2));
    writeFileSync(variantDeltaPath, JSON.stringify({ deltas: variantDeltas, computed_at: now }, null, 2));
    const counted = Object.keys(variantStock).length;
    if (counted) console.log(`${counted} piece(s) have a separate count for each size on Etsy.`);
  } catch (err) {
    console.log(`::warning::Could not read Etsy options: ${err.message}`);
    console.log("data/variations.js was left as it is.");
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
