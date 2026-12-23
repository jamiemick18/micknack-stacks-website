// Writes one RSS feed per Pinterest board from the pins approved in the HUB.
// Pinterest's auto-publish reads them and posts what is new.
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const WORKER = "https://micknack-checkout.jamie-mick18.workers.dev/pins-due";

const x = (s) => String(s || "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c]));
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

(async () => {
  const res = await fetch(WORKER);
  const answer = await res.json();
  if (!res.ok || !answer.ok) throw new Error("The pin list did not load; the feeds are left as they were.");
  const boards = {};
  // Every board that already has a feed keeps one, even when nothing is due.
  for (const f of fs.readdirSync(ROOT)) {
    const m = f.match(/^pins-([a-z0-9-]+)\.xml$/);
    if (m) boards[m[1]] = [];
  }
  for (const p of answer.pins) {
    if (!/^https:\/\/micknackstacks\.com\//.test(p.link) || !/^https:\/\//.test(p.image)) continue;
    (boards[slug(p.board)] = boards[slug(p.board)] || []).push(p);
  }
  for (const [name, pins] of Object.entries(boards)) {
    const items = pins.sort((a, b) => a.id.localeCompare(b.id)).slice(-200).map((p) => {
      // Each pin needs its own address, or a second pin of one piece is skipped.
      const link = `${p.link}${p.link.includes("?") ? "&" : "?"}pin=${encodeURIComponent(p.id)}`;
      return `<item><title>${x(p.title)}</title><link>${x(link)}</link><guid isPermaLink="false">${x(p.id)}</guid>` +
        `<pubDate>${new Date(p.date + "T15:00:00Z").toUTCString()}</pubDate><description>${x(p.description)}</description>` +
        `<enclosure url="${x(p.image)}" type="image/jpeg" length="0"/></item>`;
    });
    fs.writeFileSync(path.join(ROOT, `pins-${name}.xml`), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Micknack Stacks: ${name}</title><link>https://micknackstacks.com/</link><description>Pins approved in the HUB</description>\n${items.join("\n")}\n</channel></rss>\n`);
    console.log(`pins-${name}.xml: ${items.length}`);
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
