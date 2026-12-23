// Run this yourself:  node scripts/meta-key.mjs
// Turns the short key from Meta's Graph API Explorer into a lasting key for the
// Micknack Stacks Page only, and saves it in Cloudflare. Nothing is printed or
// written to disk.
import { spawnSync } from "node:child_process";
import readline from "node:readline";

const APP_ID = "2390974255057560";

function secret(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let hide = false;
    rl._writeToOutput = (text) => { if (!hide) process.stdout.write(text); };
    rl.question(question, (answer) => { rl.close(); process.stdout.write("\n"); resolve(answer.trim()); });
    hide = true;
  });
}

async function graph(path, params) {
  const res = await fetch(`https://graph.facebook.com/${path}?${new URLSearchParams(params)}`);
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data;
}

try {
  const appSecret = await secret("Paste the App secret, then press Enter (it stays hidden): ");
  const short = await secret("Paste the access token from the Explorer, then press Enter (hidden): ");
  const long = await graph("oauth/access_token", { grant_type: "fb_exchange_token", client_id: APP_ID, client_secret: appSecret, fb_exchange_token: short });
  const pages = (await graph("me/accounts", { access_token: long.access_token, fields: "name,access_token,instagram_business_account" })).data || [];
  const page = pages.find((p) => /micknack/i.test(p.name));
  if (!page) throw new Error("No Micknack Page was shared with the app. Generate the token again and tick the Micknack Stacks Page.");
  console.log(`Found the Page: ${page.name}. Instagram linked: ${page.instagram_business_account ? "yes" : "NO"}.`);
  const saved = spawnSync("npx wrangler@4 secret put META_PAGE_TOKEN", { input: page.access_token, stdio: ["pipe", "inherit", "inherit"], shell: true });
  console.log(saved.status === 0 ? "Saved. Reopen the HUB." : "Cloudflare did not save it.");
} catch (err) {
  console.error("That did not work: " + err.message);
  process.exitCode = 1;
}
