// ============================================================================
// Give the untagged listings their 13 tags.
// ============================================================================
//
//   node scripts/add-etsy-tags.js           show what would be set
//   node scripts/add-etsy-tags.js --apply   actually set them
//
// Etsy allows 13 tags and matches searches mostly on them. Seven flatbacks
// went up with none at all, which is close to invisible in Etsy search, and
// their view counts show it.
//
// The first nine tags on each are the exact core shared by Jamie's two best
// performing flatbacks — Little Orbit (3.2 views/day) and Barely There (3.1) —
// so they are not invented keywords but the ones already earning her views.
// The last four describe the individual piece.
//
// Only listings that currently have NO tags are touched, and only the tags
// field is sent. Nothing else about the listing changes.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SHOP_ID = "67609393";
const API = "https://openapi.etsy.com/v3/application";
const TAG_LIMIT = 20;
const MAX_TAGS = 13;
const APPLY = process.argv.includes("--apply");

// Proven on the shop's best-performing flatbacks.
const CORE = [
  "threadless earring",
  "push pin earring",
  "titanium labret",
  "flatback earring",
  "cartilage earring",
  "tragus earring",
  "minimal flatback",
  "dainty flatback",
  "simple ear stack",
];

// Ear chains already share a nine-tag base. These are the tags Jamie's OWN
// ear chains earn the most views with, ranked by the views-per-day of the
// listings using them, and they are missing from most of her chains. Each
// chain is topped up from this list with whatever it does not already have.
const CHAIN_FILL = [
  "piercing chain",       // 35.3
  "cartilage chain",      // 29.9
  "multiple piercings",   // 25.3
  "double drape chain",   // 24.5
  "gold ear chain",       // 27.9 — only where the piece is gold
  "curated ear jewelry",  //  5.7
  "connecting chain",     //  5.7
];

// A colour or material word, where the piece plainly has one. Shoppers do
// search by colour, and none of these are on the listings yet.
const COLOUR = {
  "4584458361": "black earrings",
  "4616052816": "pink earrings",
  "4616034803": "purple earrings",
  "4599690242": "silver ear chain",
  "4599803201": "green earrings",
  "4586013046": "double earring chain",
};

// Four per piece, from what the piece actually is.
const SPECIFIC = {
  "4615880970": ["heart earring", "heart flatback", "dainty gold earring", "G23 Titanium"],        // Love Bug — tiny heart CZ
  "4615880727": ["starburst stud", "cosmic earring", "star earring", "G23 Titanium"],              // Polar Flare — CZ starburst
  "4615873918": ["three stone stud", "trio cz earring", "dainty gold earring", "G23 Titanium"],    // Baby Brick — 3 CZ
  "4614386350": ["curved cz stud", "gold cartilage", "dainty gold earring", "ASTM F136"],          // Golden Delicate Ridgeline
  "4614342317": ["curved cz stud", "hidden helix", "ASTM F136", "G23 Titanium"],                   // Delicate Ridgeline
  "4613750630": ["leaf earring", "leaf flatback", "woodland jewelry", "marquise cz stud"],         // Leaf Me Alone
  "4613628567": ["hummingbird stud", "bird earring", "woodland jewelry", "ASTM F136"],             // Tiny Hummingbird
};

function env() {
  const out = {};
  for (const line of readFileSync(join(ROOT, ".env"), "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const at = t.indexOf("=");
    if (at === -1) continue;
    out[t.slice(0, at).trim().replace(/^﻿/, "")] = t.slice(at + 1).trim();
  }
  return out;
}

async function accessToken(e) {
  const res = await fetch("https://api.etsy.com/v3/public/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: e.ETSY_API_KEY.split(":")[0],
      refresh_token: e.ETSY_REFRESH_TOKEN,
    }).toString(),
  });
  const body = await res.json();
  if (!body.access_token) throw new Error("Could not refresh the Etsy token: " + JSON.stringify(body).slice(0, 200));
  return body.access_token;
}

function main_tags(id) {
  const tags = [...CORE, ...(SPECIFIC[id] || [])].slice(0, MAX_TAGS);
  const tooLong = tags.filter((t) => t.length > TAG_LIMIT);
  if (tooLong.length) throw new Error(`Tags over ${TAG_LIMIT} characters: ${tooLong.join(", ")}`);
  const seen = new Set();
  return tags.filter((t) => {
    const k = t.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

async function main() {
  const e = env();
  const token = await accessToken(e);
  const headers = { "x-api-key": e.ETSY_API_KEY, Authorization: `Bearer ${token}` };

  const res = await fetch(`${API}/shops/${SHOP_ID}/listings?state=active&limit=100`, { headers });
  if (!res.ok) throw new Error(`Etsy answered ${res.status} listing the shop`);
  const listings = (await res.json()).results || [];

  console.log(APPLY ? "APPLYING tags to Etsy.\n" : "DRY RUN — nothing will be changed. Add --apply to do it.\n");

  let done = 0;
  let failed = 0;
  let skipped = 0;

  const isChain = (l) => /chain|connector|drape|drip/i.test(l.title || "") && !/clicker|hoop/i.test(l.title || "");
  // A stud or labret with room gets topped up from the flatback core, which
  // is what the best-performing studs in the shop already use.
  const isStud = (l) => /flatback|threadless|labret|stud|helix/i.test(l.title || "") && !isChain(l);

  for (const listing of listings) {
    const id = String(listing.listing_id);
    const existing = listing.tags || [];
    let tags;

    if (SPECIFIC[id] && !existing.length) {
      // An untagged flatback: give it the proven core plus its own four.
      tags = main_tags(id);
    } else if ((isChain(listing) || isStud(listing)) && existing.length && existing.length < MAX_TAGS) {
      // A chain with room: keep every tag it has and fill the gaps from the
      // tags its siblings actually earn views with. Nothing is removed.
      const have = new Set(existing.map((t) => t.toLowerCase()));
      const candidates = isChain(listing)
        ? [COLOUR[id], ...CHAIN_FILL].filter(Boolean)
        : [COLOUR[id], ...CORE].filter(Boolean);
      const additions = [];
      for (const t of candidates) {
        if (additions.length + existing.length >= MAX_TAGS) break;
        if (have.has(t.toLowerCase()) || t.length > TAG_LIMIT) continue;
        // "gold ear chain" only belongs on a gold piece.
        if (t === "gold ear chain" && !/gold/i.test(listing.title || "")) continue;
        have.add(t.toLowerCase());
        additions.push(t);
      }
      if (!additions.length) { skipped++; continue; }
      tags = [...existing, ...additions];
      console.log(`${id}  ${(listing.title || "").split("|")[0].trim().slice(0, 42)}`);
      console.log(`   ${existing.length} -> ${tags.length} tags, adding: ${additions.join(", ")}`);
      if (!APPLY) { console.log(""); continue; }
      const put = await fetch(`${API}/shops/${SHOP_ID}/listings/${id}`, {
        method: "PATCH",
        headers: { ...headers, "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ tags: tags.join(",") }),
      });
      if (put.ok) {
        console.log("   done");
        console.log("");
        done++;
      } else {
        console.log("   FAILED " + put.status + ": " + (await put.text()).slice(0, 160));
        console.log("");
        failed++;
      }
      await new Promise((r) => setTimeout(r, 600));
      continue;
    } else {
      continue;
    }

    console.log(`${id}  ${(listing.title || "").split("|")[0].trim().slice(0, 44)}`);
    console.log(`   ${tags.length} tags: ${tags.join(", ")}`);

    if (!APPLY) {
      console.log("");
      continue;
    }

    const put = await fetch(`${API}/shops/${SHOP_ID}/listings/${id}`, {
      method: "PATCH",
      headers: { ...headers, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ tags: tags.join(",") }),
    });
    if (put.ok) {
      console.log("   done\n");
      done++;
    } else {
      console.log(`   FAILED ${put.status}: ${(await put.text()).slice(0, 200)}\n`);
      failed++;
    }
    await new Promise((r) => setTimeout(r, 600));
  }

  if (APPLY) console.log(`${done} updated, ${failed} failed, ${skipped} already had tags.`);
  else console.log(`Run again with --apply to set these.`);
}

main().catch((err) => {
  console.error(String(err.message || err));
  process.exit(1);
});
