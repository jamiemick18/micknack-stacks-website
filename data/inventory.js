// ============================================================================
// INVENTORY — what's sold out or hidden on the site.
// ============================================================================
//
// Written by the Micknack Stacks HUB (npm run shop). Hand edits here are fine
// but will be overwritten the next time it saves.
//
// The Etsy sync NEVER touches this file.
//
// Stock counts are NOT here, on purpose. They live in data/stock-counts.json,
// which is private and never published. This file carries only what the
// public site needs:
//
//   sold_out: true   Shows a Sold Out label. No Buy button.
//   hidden: true     Not shown on the site at all.
//   back_at: "..."   The day it was restocked. The Collection sorts by it
//                    instead of the listing date, and the card says
//                    "Back in stock".
//
// A piece with no entry is treated as in stock.

window.MICKNACK_INVENTORY = {
  "4573422828": { sold_out: true },
  "4573443638": { sold_out: true },
  "4573452050": { sold_out: true },
  "4573481130": { sold_out: true },
  "4573613361": { sold_out: true },
  "4573651300": { sold_out: true },
  "midnight-amethyst-ear-chain-connector": { sold_out: true },
  "pear-cz-ear-connector-chain-33mm": { sold_out: true },
  "periodt-green-cz-ear-connector-chain": { sold_out: true },
  "sweet-little-thing-pink-cz-ear-chain": { sold_out: true },
  "test-purchase": { hidden: true },
  // Snow Bunnies, the original: sold out, and replaced by the gold snowflake
  // version (4628487769). Hidden rather than left as Sold Out, so the shop
  // isn't showing two pieces of almost the same name with one unbuyable.
  "4573638523": { hidden: true },
  // Summit Ride Huggie Earrings: retired, left Etsy 2 October 2026 and no longer sold here either.
  "4573433368": { hidden: true },
};
