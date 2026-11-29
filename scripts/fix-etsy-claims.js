// ============================================================================
// Correct claims on the Etsy listings themselves.
// ============================================================================
//
// scripts/sync-etsy.js already rewrites "non tarnish" to "tarnish resistant"
// as listings come in, so the website is accurate whatever Etsy says. This is
// the other half: fixing the words on Etsy, where most people read them.
//
//   node scripts/fix-etsy-claims.js           show what would change
//   node scripts/fix-etsy-claims.js --apply   actually change it
//
// It only ever edits three fields — title, description and tags — and only on
// listings that need it. It reads each listing first and sends back only the
// fields it means to change. It never deactivates or deletes anything.
//
// A note on the tag: "non tarnish jewelry" cannot simply become "tarnish
// resistant jewelry", because Etsy caps a tag at 20 characters and that is 25.
// It becomes "tarnish resistant" (17) and loses the word "jewelry".

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SHOP_ID = "67609393";
const API = "https://openapi.etsy.com/v3/application";
const TAG_LIMIT = 20;
const APPLY = process.argv.includes("--apply");
// Jamie is happy for the tags to keep saying "non tarnish": they are search
// keywords rather than a promise a shopper reads. Only the words on the
// listing itself are corrected unless --tags is asked for.
const TAGS_TOO = process.argv.includes("--tags");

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

const RX = /non[-\s]?tarnish(?:ing|able)?|tarnish[-\s]?free/gi;

// Keeps the shape of the original: TITLE CASE, Title Case or lower case.
function fix(text) {
  return String(text ?? "").replace(RX, (match) => {
    if (match === match.toUpperCase() && /[A-Z]/.test(match)) return "TARNISH RESISTANT";
    if (/^[A-Z]/.test(match)) return "Tarnish Resistant";
    return "tarnish resistant";
  });
}

// A tag has to survive Etsy's 20-character cap. "tarnish resistant jewelry"
// does not, so the trailing noun is dropped rather than the claim mangled.
function fixTag(tag) {
  let next = fix(tag);
  if (next.length <= TAG_LIMIT) return next;
  const trimmed = next.replace(/\s+\S+$/, "");
  return trimmed.length && trimmed.length <= TAG_LIMIT ? trimmed : next.slice(0, TAG_LIMIT).trim();
}

async function accessToken(e) {
  // Form-encoded, not JSON. Etsy answers "client_id is invalid" to a JSON
  // body, which reads like a wrong key and is nothing of the sort.
  const res = await fetch("https://api.etsy.com/v3/public/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      // ETSY_API_KEY is "keystring:shared-secret"; only the keystring is the
      // OAuth client_id. Passing the whole thing gets "client_id is invalid",
      // which reads like a wrong key and is really a parsing mistake.
      client_id: e.ETSY_API_KEY.split(":")[0],
      refresh_token: e.ETSY_REFRESH_TOKEN,
    }).toString(),
  });
  const body = await res.json();
  if (!body.access_token) {
    throw new Error("Could not refresh the Etsy token: " + JSON.stringify(body).slice(0, 200));
  }
  return body.access_token;
}

async function main() {
  const e = env();
  if (!e.ETSY_API_KEY || !e.ETSY_REFRESH_TOKEN) throw new Error("Etsy keys missing from .env");
  const token = await accessToken(e);
  const headers = { "x-api-key": e.ETSY_API_KEY, Authorization: `Bearer ${token}` };

  // The owner endpoint, so the list is the shop's own and current.
  const listRes = await fetch(`${API}/shops/${SHOP_ID}/listings?state=active&limit=100`, { headers });
  if (!listRes.ok) throw new Error(`Etsy answered ${listRes.status} listing the shop`);
  const listings = (await listRes.json()).results || [];

  console.log(APPLY ? "APPLYING changes to Etsy.\n" : "DRY RUN — nothing will be changed. Add --apply to do it.\n");

  let touched = 0;
  let failed = 0;

  for (const listing of listings) {
    const changes = {};
    const notes = [];

    RX.lastIndex = 0;
    if (RX.test(listing.title || "")) {
      changes.title = fix(listing.title);
      notes.push("title");
    }
    RX.lastIndex = 0;
    if (RX.test(listing.description || "")) {
      changes.description = fix(listing.description);
      notes.push("description");
    }
    const tags = listing.tags || [];
    RX.lastIndex = 0;
    if (TAGS_TOO && tags.some((t) => { RX.lastIndex = 0; return RX.test(t); })) {
      const next = tags.map(fixTag);
      // Etsy rejects duplicate tags, which trimming can create.
      const seen = new Set();
      changes.tags = next.filter((t) => {
        const key = t.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }).join(",");
      notes.push("tags");
    }

    if (!notes.length) continue;
    touched++;

    const name = (listing.title || "").split("|")[0].trim().slice(0, 44);
    console.log(`${listing.listing_id}  ${name}`);
    console.log(`   changing: ${notes.join(", ")}`);
    if (changes.title) console.log(`   title -> ${changes.title}`);
    if (changes.tags) console.log(`   tags  -> ${changes.tags}`);
    if (changes.description) {
      const before = (listing.description || "").split("\n").filter((l) => { RX.lastIndex = 0; return RX.test(l); });
      for (const line of before) console.log(`   desc  -> ${fix(line.trim())}`);
    }

    if (!APPLY) {
      console.log("");
      continue;
    }

    const res = await fetch(`${API}/shops/${SHOP_ID}/listings/${listing.listing_id}`, {
      method: "PATCH",
      headers: { ...headers, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(changes),
    });
    if (res.ok) {
      console.log("   done\n");
    } else {
      failed++;
      console.log(`   FAILED ${res.status}: ${(await res.text()).slice(0, 200)}\n`);
    }
    // Etsy rate-limits; this is a handful of listings, so just be polite.
    await new Promise((r) => setTimeout(r, 600));
  }

  console.log(`${touched} listing(s) need changes${APPLY ? `, ${touched - failed} updated, ${failed} failed` : ""}.`);
  if (!APPLY && touched) console.log("Run again with --apply to make these changes.");
}

main().catch((err) => {
  console.error(String(err.message || err));
  process.exit(1);
});
