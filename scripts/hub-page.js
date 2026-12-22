// ============================================================================
// The HUB's own page: markup, styling and the small amount of script it needs.
// ============================================================================
//
// Kept apart from the server so that neither file is too big to follow, and
// built here rather than stored as an .html file because every file in this
// folder is published to the open web, and this page is nobody's business
// but Jamie's.
//
// The client script below deliberately uses plain string joining rather than
// template literals: the whole thing is itself inside a template literal, and
// a stray backtick would be a bad afternoon.

export function page() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Micknack Stacks HUB</title>
<link rel="icon" href="/icon.ico" />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,400&family=Jost:wght@300;400;500&display=swap" />
<style>
  :root {
    --ink: #0f0d0b; --paper: #faf6ef; --card: #fffaf4;
    --gold: #b78436; --line: rgba(15,13,11,.13); --muted: #6b6259;
    --bad: #9a3412;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; background: var(--paper); color: var(--ink);
    font: 15px/1.55 "Jost", "Helvetica Neue", Arial, sans-serif;
  }
  a { color: var(--gold); }

  /* ---- chrome ---- */
  header {
    position: sticky; top: 0; z-index: 10; background: var(--paper);
    border-bottom: 1px solid var(--line);
  }
  .bar {
    display: flex; align-items: center; gap: 18px;
    padding: 14px 22px 0; flex-wrap: wrap;
  }
  .brand {
    font: 500 1.05rem/1 "Cormorant Garamond", Georgia, serif;
    letter-spacing: .2em; text-transform: uppercase; margin: 0;
    display: flex; align-items: center; gap: 10px;
  }
  .brand img { width: 26px; height: 26px; border-radius: 3px; }
  .bar .spacer { flex: 1; }
  nav { display: flex; gap: 4px; padding: 10px 22px 0; flex-wrap: wrap; }
  nav a {
    text-decoration: none; color: var(--muted); font-size: .76rem;
    letter-spacing: .14em; text-transform: uppercase;
    padding: 9px 14px; border-bottom: 2px solid transparent;
  }
  nav a:hover { color: var(--ink); }
  nav a.on { color: var(--ink); border-bottom-color: var(--gold); }

  button {
    font: inherit; font-size: .82rem; border-radius: 999px; padding: 9px 18px;
    cursor: pointer; border: 1px solid var(--ink);
    background: var(--ink); color: var(--paper);
  }
  button.ghost { background: none; color: var(--ink); }
  button:disabled { opacity: .4; cursor: default; }

  /* The link Jamie reaches for most, checking how a change actually looks.
     Gold rather than ink, so it never reads as one more Save button. */
  .view-site {
    font-size: .82rem; border-radius: 999px; padding: 9px 18px;
    text-decoration: none; white-space: nowrap;
    background: var(--gold); color: var(--paper);
    border: 1px solid var(--gold);
  }
  .view-site:hover { background: #a1732c; border-color: #a1732c; color: var(--paper); }

  #note { padding: 10px 22px 0; color: var(--muted); font-size: .85rem; min-height: 20px; }
  #note.bad { color: var(--bad); }
  main { padding: 16px 22px 70px; }
  .view { display: none; }
  .view.on { display: block; }

  h2 {
    font: 500 1.3rem/1.2 "Cormorant Garamond", Georgia, serif;
    margin: 0 0 4px;
  }
  .sub { color: var(--muted); font-size: .85rem; margin: 0 0 22px; }

  /* ---- welcome ---- */
  .hello {
    font: 400 1.9rem/1.25 "Cormorant Garamond", Georgia, serif;
    margin: 10px 0 2px;
  }
  .hello em { font-style: italic; color: var(--gold); }
  .tiles {
    display: grid; gap: 12px; margin: 22px 0 10px;
    grid-template-columns: repeat(auto-fit, minmax(165px, 1fr));
  }
  .tile {
    background: var(--card); border: 1px solid var(--line);
    border-radius: 4px; padding: 16px 18px;
  }
  .tile .n {
    font: 500 1.75rem/1 "Cormorant Garamond", Georgia, serif;
    display: block; margin-bottom: 4px;
  }
  .tile .k {
    font-size: .68rem; letter-spacing: .13em; text-transform: uppercase;
    color: var(--muted);
  }
  .tile.warn { border-color: var(--gold); }
  .tile.warn .n { color: var(--gold); }
  a.tile { text-decoration: none; color: inherit; display: block; }
  a.tile.go:hover { border-color: var(--gold); }
  a.tile.go:hover .chev { opacity: 1; transform: translateX(2px); }
  .chev { opacity: .45; display: inline-block; transition: transform .12s ease; }
  .showing {
    font-size: .8rem; color: var(--muted);
  }
  .showing a { color: var(--gold); }
  .doors { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); margin-top: 8px; }
  .door {
    display: block; text-decoration: none; color: inherit;
    background: var(--card); border: 1px solid var(--line);
    border-radius: 4px; padding: 18px 20px;
  }
  .door:hover { border-color: var(--gold); }
  .door b { display: block; font-weight: 500; margin-bottom: 3px; }
  .door span { color: var(--muted); font-size: .82rem; }
  .door.out { background: none; border-style: dashed; }

  /* ---- money ---- */
  .money { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
  .purse {
    background: var(--card); border: 1px solid var(--line);
    border-radius: 4px; padding: 18px 20px;
  }
  .purse h4 {
    margin: 0 0 12px; font: 400 .68rem/1 inherit;
    letter-spacing: .14em; text-transform: uppercase; color: var(--muted);
  }
  .purse .big {
    font: 500 1.8rem/1 "Cormorant Garamond", Georgia, serif;
    display: block; margin-bottom: 2px;
  }
  .purse .bigk {
    font-size: .68rem; letter-spacing: .13em; text-transform: uppercase;
    color: var(--muted); display: block; margin-bottom: 14px;
  }
  .purse dl { margin: 0; display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; }
  .purse dt { color: var(--muted); font-size: .82rem; }
  .purse dd { margin: 0; font-size: .82rem; text-align: right; font-variant-numeric: tabular-nums; }
  .purse dd.minus { color: var(--bad); }
  .purse .quiet { color: var(--muted); font-size: .82rem; margin: 0; }

  /* ---- orders waiting ---- */
  .orders { display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
  .order {
    background: var(--card); border: 1px solid var(--line);
    border-radius: 4px; padding: 14px 16px;
  }
  /* Three days is about when a shopper starts wondering where it is. */
  .order.late { border-left: 3px solid var(--gold); }
  .ohead { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; align-items: baseline; }
  .owhen { color: var(--muted); font-size: .74rem; }
  .owhere { color: var(--muted); font-size: .78rem; margin-top: 2px; }
  .oitems { margin: 10px 0 0; padding-left: 18px; font-size: .86rem; }
  .oitems li { margin-bottom: 3px; }
  .oitems .quiet { color: var(--muted); }
  .ofoot {
    display: flex; justify-content: space-between; align-items: center;
    gap: 10px; margin-top: 12px; font-size: .86rem; flex-wrap: wrap;
  }
  .ofoot a { color: var(--gold); text-decoration: none; font-size: .78rem; }
  .pirate-row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin: 0 0 14px; }
  .ofoot button { padding: 6px 14px; font-size: .78rem; }
  .away {
    font-size: .68rem; letter-spacing: .14em; text-transform: uppercase;
    color: var(--muted); font-weight: 400; margin: 28px 0 10px;
  }

  /* ---- reviews ---- */
  .rv {
    background: var(--card); border: 1px solid var(--line); border-radius: 4px;
    padding: 14px 16px; margin-bottom: 10px;
  }
  .rv.live { border-left: 3px solid var(--gold); }
  .rv .who { font-size: .9rem; }
  .rv .stars { color: var(--gold); letter-spacing: .14em; font-size: .8rem; }
  .rv blockquote {
    margin: 8px 0; font-family: "Cormorant Garamond", Georgia, serif;
    font-size: 1.05rem; line-height: 1.55;
  }
  .rv .rvmeta { color: var(--muted); font-size: .74rem; }
  .rv .rvdo { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
  .rv .rvdo button { padding: 6px 14px; font-size: .78rem; }
  .danger { border-color: var(--bad); color: var(--bad); background: none; }
  .btn-mail {
    display: inline-block; text-decoration: none; border-radius: 999px;
    padding: 6px 14px; font-size: .78rem; border: 1px solid var(--ink);
    background: var(--ink); color: var(--paper);
  }
  .rv .who a { color: var(--gold); }

  /* ---- inventory ---- */
  .tools { display: flex; gap: 10px; align-items: center; margin-bottom: 14px; flex-wrap: wrap; }
  .tools input[type=search] {
    flex: 1; min-width: 180px; padding: 9px 12px; font: inherit; font-size: .88rem;
    border: 1px solid var(--line); border-radius: 999px; background: #fff;
  }
  .rows { display: grid; gap: 9px; }
  .row {
    background: var(--card); border: 1px solid var(--line); border-radius: 4px;
    padding: 10px 12px; display: grid;
    grid-template-columns: 50px 1fr auto auto auto auto; gap: 10px; align-items: center;
  }
  .row.off { opacity: .5; }
  .spec {
    display: grid; grid-template-columns: auto 1fr; gap: 3px 12px;
    margin: 10px 0 0; font-size: .78rem;
  }
  .spec dt { color: var(--muted); }
  .spec dd { margin: 0; }
  .stone-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; margin-top: 22px; }
  .stone {
    background: var(--card); border: 1px solid var(--line); border-radius: 4px;
    padding: 10px; text-align: center;
  }
  .stone.off { opacity: .45; }
  .stone { position: relative; }
  .stone .gemwrap { width: 58px; margin: 2px auto 8px; line-height: 0; }
  .shotlink { position: absolute; top: 6px; right: 6px; font-size: .58rem;
    letter-spacing: .06em; text-transform: uppercase; padding: 2px 6px;
    border-radius: 999px; background: rgba(0,0,0,.6); color: #fff; text-decoration: none; }
  .stone .gemwrap svg { display: block; }
  .gem .facet { fill: none; stroke: rgba(255,255,255,.55); stroke-width: .7; }
  .stone .bead {
    width: 64px; height: 64px; border-radius: 50%; margin: 2px auto 8px;
    background-size: cover; background-position: center;
    border: 1px solid rgba(0,0,0,.12);
  }
  .stone b { display: block; font-size: .82rem; font-weight: 500; }
  .stone small { display: block; color: var(--muted); font-size: .7rem; margin-top: 3px; }
  .stone .acts { margin-top: 9px; display: flex; gap: 6px; justify-content: center; }
  .stone .acts button { font-size: .68rem; padding: 4px 9px; }
  .stone-form input[type=color] { height: 38px; padding: 3px; }
  #s-finish { margin-top: 6px; }
  .cuts { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 4px 10px; }
  .cuts label { display: flex; align-items: center; gap: 6px; font-size: .8rem;
    letter-spacing: 0; text-transform: none; color: inherit; margin: 0; }
  .cuts input { width: auto; }
  .from-form { margin-top: 18px; }
  .from-form input { max-width: 120px; display: inline-block; margin-right: 8px; }
  .tick { display: flex; align-items: center; gap: 8px; font-size: .82rem; }
  .tick input { width: auto; }
  #s-preview { display: none; max-width: 140px; border-radius: 4px; margin-top: 4px; }
  .row a.ghost { text-decoration: none; display: inline-block; }
  .row img { width: 50px; height: 50px; object-fit: cover; border-radius: 3px; background: #eee; }
  .title { font-size: .9rem; }
  .title a { color: inherit; text-decoration: none; border-bottom: 1px solid transparent; }
  .title a:hover { border-bottom-color: var(--line); }
  .row a.shot { display: block; line-height: 0; }
  .row a.shot:hover img { outline: 2px solid var(--line); outline-offset: 1px; }
  .meta { color: var(--muted); font-size: .74rem; margin-top: 2px; }
  .note {
    display: none; margin-top: 6px; width: 100%; max-width: 440px;
    font: inherit; font-size: .8rem; padding: 5px 8px; background: #fff;
    border: 1px solid var(--line); border-radius: 3px;
  }
  input[type=number] {
    width: 66px; padding: 7px 8px; font: inherit; text-align: center;
    border: 1px solid var(--line); border-radius: 3px; background: #fff;
  }
  .pill {
    font-size: .66rem; letter-spacing: .1em; text-transform: uppercase;
    border: 1px solid var(--line); border-radius: 999px; padding: 4px 10px;
    color: var(--muted); white-space: nowrap;
  }
  .pill.sold { color: var(--bad); border-color: var(--bad); }

  /* ---- add a piece ---- */
  form.add { max-width: 560px; display: grid; gap: 14px; }
  label { display: block; font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin-bottom: 5px; }
  input[type=text], input[type=file], textarea, input[type=number].wide {
    width: 100%; padding: 9px 11px; font: inherit; font-size: .9rem;
    border: 1px solid var(--line); border-radius: 3px; background: #fff;
  }
  textarea { min-height: 84px; resize: vertical; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .hint { color: var(--muted); font-size: .78rem; margin-top: 5px; }
  #preview { max-width: 180px; border-radius: 3px; display: none; margin-top: 8px; }

  /* ---- traffic ---- */
  table { width: 100%; border-collapse: collapse; margin-top: 6px; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--line); font-size: .86rem; }
  th { font-size: .68rem; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); font-weight: 400; }
  td.n, th.n { text-align: right; }
  .panel { background: var(--card); border: 1px solid var(--line); border-radius: 4px; padding: 16px 18px; margin-bottom: 16px; }
  .panel h3 { margin: 0 0 2px; font: 500 1.05rem/1.2 "Cormorant Garamond", Georgia, serif; }
  .panel .sub { margin-bottom: 10px; }

  @media (max-width: 720px) {
    .row { grid-template-columns: 40px 1fr auto auto; }
    .row img { width: 40px; height: 40px; }
    .pill { display: none; }
    .two { grid-template-columns: 1fr; }
  }
</style>
<script src="/gems.js"></script>
</head>
<body>
<header>
  <div class="bar">
    <h1 class="brand"><img src="/icon.png" alt="" />Micknack Stacks HUB</h1>
    <span class="spacer"></span>
    <a class="view-site" href="https://micknackstacks.com" target="_blank" rel="noopener">View site &#8599;</a>
    <button class="ghost" id="revert">Undo</button>
    <button id="save">Save</button>
    <button id="publish">Save &amp; publish</button>
  </div>
  <nav>
    <a href="#/" data-view="home">Welcome</a>
    <a href="#/inventory" data-view="inventory">Inventory</a>
    <a href="#/add" data-view="add">Add a piece</a>
    <a href="#/stones" data-view="stones">Stones</a>
    <a href="#/requests" data-view="requests">Custom requests</a>
    <a href="#/reviews" data-view="reviews">Reviews</a>
    <a href="#/traffic" data-view="traffic">Traffic</a>
  </nav>
</header>
<p id="note"></p>

<main>
  <section class="view" id="view-home">
    <p class="hello" id="hello">Hello, <em>Jamie</em>.</p>
    <p class="sub" id="home-sub">Loading…</p>
    <div class="tiles" id="home-tiles"></div>

    <h3 class="away">To send out</h3>
    <p class="pirate-row"><button type="button" id="pirate-btn">Open Pirate Ship</button>
      <span class="quiet" id="pirate-note"></span></p>
    <div id="home-orders">Checking Etsy and Stripe…</div>

    <h3 class="away">Money</h3>
    <div class="money" id="home-money">Asking Etsy and Stripe…</div>
    <div class="doors">
      <a class="door" href="#/inventory"><b>Inventory</b><span>Counts, sold out, hidden</span></a>
      <a class="door" href="#/add"><b>Add a piece</b><span>Something sold only here</span></a>
      <a class="door" href="#/stones"><b>Stones</b><span>What people can choose from</span></a>
      <a class="door" href="#/requests"><b>Custom requests</b><span>Someone wants a piece made</span></a>
      <a class="door" href="#/reviews"><b>Reviews</b><span>Read them before they go up</span></a>
      <a class="door" href="#/traffic"><b>Traffic &amp; sales</b><span>Who is looking, who is buying</span></a>
    </div>

    <h3 class="away">Everything else</h3>
    <div class="doors">
      <a class="door out" href="https://www.etsy.com/your/account/payments?ref=seller-platform-mcnav" target="_blank" rel="noopener">
        <b>Etsy payments &#8599;</b><span>What Etsy owes you, and when</span>
      </a>
      <a class="door out" href="https://dashboard.stripe.com/payments" target="_blank" rel="noopener">
        <b>Stripe payments &#8599;</b><span>Orders taken on your own site</span>
      </a>
      <a class="door out" href="https://github.com/jamiemick18/micknack-stacks-website" target="_blank" rel="noopener">
        <b>GitHub &#8599;</b><span>The website itself, and its history</span>
      </a>
      <a class="door out" href="https://dash.cloudflare.com/?to=/:account/workers/services/view/micknack-checkout" target="_blank" rel="noopener">
        <b>Cloudflare &#8599;</b><span>The checkout worker and its logs</span>
      </a>
      <a class="door out" href="https://dashboard.mailerlite.com/subscribers" target="_blank" rel="noopener">
        <b>MailerLite &#8599;</b><span>The subscriber list and the welcome email</span>
      </a>
      <a class="door out" href="https://micknackstacks.com" target="_blank" rel="noopener">
        <b>Your shop &#8599;</b><span>See it the way a customer does</span>
      </a>
      <a class="door out" href="https://linktr.ee/micknackstacks" target="_blank" rel="noopener">
        <b>Linktree &#8599;</b><span>The link in your bio</span>
      </a>
      <a class="door out" href="https://business.facebook.com/latest/posts/scheduled_posts?asset_id=1374105775794535&amp;business_id=187398142455939" target="_blank" rel="noopener">
        <b>Facebook &amp; Instagram posts &#8599;</b><span>Business Suite: what is scheduled, and the composer</span>
      </a>
      <a class="door out" href="https://seller-us.tiktok.com/homepage" target="_blank" rel="noopener">
        <b>TikTok Shop &#8599;</b><span>Seller Center: orders, listings and payouts</span>
      </a>
      <a class="door out" href="https://www.tiktok.com/@micknack.stacks" target="_blank" rel="noopener">
        <b>TikTok profile &#8599;</b><span>Your videos the way a viewer sees them</span>
      </a>
    </div>
  </section>

  <section class="view" id="view-stones">
    <h2>Stones</h2>
    <p class="sub">What someone sees when they click <em>Custom pieces are welcome</em>.
      Nobody can ask for a stone they do not know you keep. A photo always beats a colour.</p>

    <form class="add stone-form" id="stone-form">
      <input type="hidden" id="s-id" />
      <div class="two">
        <div>
          <label for="s-name">Name</label>
          <input type="text" id="s-name" required placeholder="Lavender CZ" />
        </div>
        <div>
          <label for="s-swatch">Colour <em>until there is a photo</em></label>
          <input type="color" id="s-swatch" value="#cccccc" class="wide" />
          <select id="s-finish">
            <option value="">Plain</option>
            <option value="ab">Iridescent (AB)</option>
            <option value="opal">Opal / moonstone glow</option>
          </select>
        </div>
      </div>
      <div class="two">
        <div>
          <label>Shape <em>tick every cut you have it in</em></label>
          <div class="cuts" id="s-shape">
            <label><input type="checkbox" value="Round" /> <span>Round</span></label>
            <label><input type="checkbox" value="Oval" /> <span>Oval</span></label>
            <label><input type="checkbox" value="Marquise" /> <span>Marquise</span></label>
            <label><input type="checkbox" value="Pear" /> <span>Pear</span></label>
            <label><input type="checkbox" value="Diamond" /> <span>Diamond</span></label>
            <label><input type="checkbox" value="Kite" /> <span>Kite</span></label>
            <label><input type="checkbox" value="Trillion" /> <span>Trillion</span></label>
            <label><input type="checkbox" value="Baguette" /> <span>Baguette</span></label>
            <label><input type="checkbox" value="Heart" /> <span>Heart</span></label>
            <label><input type="checkbox" value="Star" /> <span>Star</span></label>
          </div>
          <label for="s-size" style="margin-top:8px">Size</label>
          <input type="text" id="s-size" placeholder="4mm" />
        </div>
        <div>
          <label for="s-note">One line about it <em>optional</em></label>
          <input type="text" id="s-note" maxlength="90" placeholder="Soft, almost grey in low light" />
        </div>
      </div>
      <div class="two">
        <div>
          <label for="s-photo">Photo</label>
          <input type="file" id="s-photo" accept="image/*" />
        </div>
        <div></div>
      </div>
      <label class="tick"><input type="checkbox" id="s-available" checked /> <span>On the shelf</span></label>
      <label class="tick" id="s-drop-wrap" hidden><input type="checkbox" id="s-drop" /> <span>Remove its photo</span></label>
      <img id="s-preview" alt="" />
      <div>
        <button type="submit" id="s-go">Add the stone</button>
        <button type="button" class="ghost" id="s-cancel" hidden>Never mind</button>
        <span class="hint" id="s-hint">It goes on the website straight away.</span>
      </div>
    </form>

    <h3 class="away">Chains</h3>
    <form class="add chain-form" id="chain-form">
      <div class="two">
        <div>
          <label for="c-name">Name</label>
          <input type="text" id="c-name" placeholder="1.5mm cable chain" />
        </div>
        <div>
          <label for="c-mm">Width in mm</label>
          <input type="text" id="c-mm" placeholder="1.5" />
        </div>
      </div>
      <div>
        <input type="hidden" id="c-id" />
        <button type="submit" id="c-go">Add the chain</button>
        <button type="button" class="ghost" id="c-cancel" hidden>Never mind</button>
      </div>
    </form>
    <div class="rows" id="chain-list"></div>

    <form class="add from-form" id="from-form">
      <div>
        <label for="s-from">Custom pieces start at</label>
        <input type="text" id="s-from" class="wide" placeholder="30.00" inputmode="decimal" />
        <label for="s-rings" style="display:inline-block;margin:0 6px 0 14px">End rings</label>
        <input type="text" id="s-rings" class="wide" placeholder="3mm" />
        <button type="submit" class="ghost">Save</button>
        <span class="hint">Shown on the Custom Ear Chain card at the front of your shop.</span>
      </div>
    </form>

    <div class="stone-grid" id="stone-grid">Loading…</div>
  </section>

  <section class="view" id="view-requests">
    <h2>Custom requests</h2>
    <p class="sub">Sent from the band at the top of your website. Kept here whether or not the email reached you.</p>
    <div id="requests-body">Loading…</div>
  </section>

  <section class="view" id="view-reviews">
    <h2>Reviews</h2>
    <p class="sub">Written by people who bought here rather than on Etsy. Nothing appears on your site until you approve it.</p>
    <div id="reviews-body">Loading…</div>
  </section>

  <section class="view" id="view-inventory">
    <h2>Inventory</h2>
    <p class="sub">Set a count, or hide a piece. Nothing reaches the website until you publish.</p>
    <div class="tools">
      <input type="search" id="find" placeholder="Find a piece…" />
      <button class="ghost" id="only-off">Only off sale</button>
      <span class="showing" id="showing" hidden></span>
      <button class="ghost" id="match-etsy" title="Bring your counts in line with what Etsy has">Match Etsy</button>
    </div>
    <div class="rows" id="rows"></div>
  </section>

  <section class="view" id="view-add">
    <h2 id="a-head">Add a piece</h2>
    <p class="sub" id="a-sub">For something sold only here, never listed on Etsy. The Etsy sync never touches these.</p>
    <p class="sub" id="a-editing" hidden></p>
    <form class="add" id="add-form">
      <div>
        <label for="a-title">Name</label>
        <input type="text" id="a-title" required placeholder="Midnight Fox Ear Chain" />
      </div>
      <div class="two">
        <div>
          <label for="a-price">Price</label>
          <input type="text" id="a-price" required placeholder="19.99" inputmode="decimal" />
        </div>
        <div>
          <label for="a-qty">How many you have</label>
          <input type="number" id="a-qty" class="wide" min="0" value="1" />
          <span class="hint" id="a-qty-hint" hidden>Change the count on the Inventory page.</span>
        </div>
      </div>
      <div>
        <label for="a-desc">Description</label>
        <textarea id="a-desc" placeholder="The first line or so shows on the card."></textarea>
      </div>
      <div class="two">
        <div>
          <label for="a-badge">Badge</label>
          <input type="text" id="a-badge" placeholder="Only here" />
        </div>
        <div>
          <label for="a-photo">Photo</label>
          <input type="file" id="a-photo" accept="image/*" />
        </div>
      </div>
      <img id="preview" alt="" />
      <div>
        <button type="submit" id="a-go">Add the piece</button>
        <button type="button" class="ghost" id="a-cancel" hidden>Never mind</button>
        <span class="hint" id="a-hint">It goes on the website straight away, with a Buy button.</span>
      </div>
    </form>
  </section>

  <section class="view" id="view-traffic">
    <h2>Traffic &amp; sales</h2>
    <p class="sub">Etsy and your own site, counted apart.</p>
    <div id="traffic-body">Loading…</div>
    <div class="panel">
      <h3>Where the orders go</h3>
      <p class="sub">Asks Stripe and Etsy directly, so it takes a few seconds.</p>
      <button class="ghost" id="load-sales">Count the orders</button>
      <div id="sales-body"></div>
    </div>
  </section>
</main>

<script>
var pieces = [], original = "", salesLoaded = false;

/* What the inventory list is narrowed to: "" everything, "off" anything not
   for sale, "sold" sold out only, "hidden" hidden only. The Welcome tiles
   set it, which is the whole point of a number you can click. */
var filter = "";

function note(text, bad) {
  var el = document.getElementById("note");
  el.textContent = text || "";
  el.className = bad ? "bad" : "";
}
function money(cents) { return "$" + (cents / 100).toFixed(2); }
function esc(s) { var d = document.createElement("div"); d.textContent = s == null ? "" : s; return d.innerHTML; }

/* ---------- routing ---------- */
function show(name) {
  var views = document.querySelectorAll(".view");
  for (var i = 0; i < views.length; i++) views[i].classList.remove("on");
  var el = document.getElementById("view-" + name);
  if (el) el.classList.add("on");
  var links = document.querySelectorAll("nav a");
  for (var j = 0; j < links.length; j++) links[j].classList.toggle("on", links[j].dataset.view === name);
  // The list has to be drawn again on arrival: a Welcome tile sets the
  // filter on its way here, and the view would otherwise still show whatever
  // it showed last time.
  if (name === "inventory") renderRows();
  // Reached from the menu rather than from an Edit button: this is a new
  // piece. startEdit sets the hash itself and clears the flag below.
  if (name === "add" && editing && !justEdited) addMode();
  justEdited = false;
  if (name === "traffic" && !salesLoaded) loadTraffic();
  if (name === "stones") loadStones();
  if (name === "requests") loadRequests();
  if (name === "reviews") loadReviews();
  if (name === "home") { paintHome(); loadOrders(); loadMoney(); }
}
function route() {
  var hash = location.hash.replace(/^#\\//, "");
  show(hash === "" ? "home" : hash);
}
window.addEventListener("hashchange", route);

/* ---------- inventory ---------- */
var justEdited = false;
function summary() {
  var sold = 0, hidden = 0;
  for (var i = 0; i < pieces.length; i++) {
    if (pieces[i].hidden) hidden++;
    else if (Number(pieces[i].qty) <= 0) sold++;
  }
  return { total: pieces.length, sold: sold, hidden: hidden,
           stock: pieces.reduce(function (n, p) { return n + (p.hidden ? 0 : Number(p.qty) || 0); }, 0) };
}

function paint(row, p) {
  var pill = row.querySelector(".pill");
  var hide = row.querySelector("button.hide");
  hide.textContent = p.hidden ? "Show" : "Hide";
  var off = p.hidden || Number(p.qty) <= 0;
  row.querySelector(".note").style.display = off ? "block" : "none";
  row.className = "row" + (p.hidden ? " off" : "");
  if (p.hidden) { pill.textContent = "hidden"; pill.className = "pill"; }
  else if (Number(p.qty) <= 0) { pill.textContent = "sold out"; pill.className = "pill sold"; }
  else { pill.textContent = "on sale"; pill.className = "pill"; }
}

function renderRows() {
  var host = document.getElementById("rows");
  host.innerHTML = "";

  // Say what is being left out, and offer the way back. A filtered list that
  // does not announce itself reads as a shop that has lost most of its stock.
  var names = { off: "not for sale", sold: "sold out", hidden: "hidden" };
  var tag = document.getElementById("showing");
  tag.hidden = !filter;
  if (filter) tag.innerHTML = "Showing <b>" + names[filter] + "</b> only &nbsp;<a href='#' id='clear-filter'>show all</a>";
  document.getElementById("only-off").textContent = filter === "off" ? "Show everything" : "Only off sale";
  var clear = document.getElementById("clear-filter");
  if (clear) clear.addEventListener("click", function (e) { e.preventDefault(); filter = ""; renderRows(); });

  var q = document.getElementById("find").value.trim().toLowerCase();
  for (var i = 0; i < pieces.length; i++) {
    var p = pieces[i];
    if (q && p.title.toLowerCase().indexOf(q) === -1) continue;
    var soldOut = !p.hidden && Number(p.qty) <= 0;
    if (filter === "off" && !(p.hidden || soldOut)) continue;
    if (filter === "sold" && !soldOut) continue;
    if (filter === "hidden" && !p.hidden) continue;

    var row = document.createElement("div");
    var img = document.createElement("img");
    img.src = p.image; img.alt = "";
    img.onerror = (function (el) { return function () { el.style.visibility = "hidden"; }; })(img);

    // A fifty pixel square is not enough to tell two chains apart, so the
    // photo and the name both open the piece on the website, where it is
    // shown properly. A hidden piece has no page out there, so it stays a
    // plain thumbnail rather than a link to nothing.
    var live = "https://micknackstacks.com/p/" + encodeURIComponent(p.id) + ".html";
    var shot = img;
    if (!p.hidden) {
      shot = document.createElement("a");
      shot.className = "shot";
      shot.href = live; shot.target = "_blank"; shot.rel = "noopener";
      shot.title = "See it on your website";
      shot.appendChild(img);
    }

    var cell = document.createElement("div");
    var t = document.createElement("div");
    t.className = "title";
    if (p.hidden) {
      t.textContent = p.title.split("|")[0].trim();
    } else {
      var link = document.createElement("a");
      link.href = live; link.target = "_blank"; link.rel = "noopener";
      link.textContent = p.title.split("|")[0].trim();
      link.title = "See it on your website";
      t.appendChild(link);
    }
    var m = document.createElement("div");
    m.className = "meta";
    var bits = ["$" + p.price];
    if (p.source === "here") bits.push("only here");
    else if (!p.on_etsy) {
      // Why it left Etsy matters: sold out is a fact about your stock,
      // the others are decisions you made.
      bits.push(p.etsy_state === "sold_out" ? "SOLD OUT on Etsy"
        : p.etsy_state === "gone" ? "deleted from Etsy"
        : p.etsy_state === "inactive" ? "switched off on Etsy"
        : p.etsy_state === "expired" ? "expired on Etsy"
        : "not on Etsy");
    }
    else if (p.etsy_qty !== p.qty) bits.push("Etsy says " + p.etsy_qty);
    if (!p.buyable) bits.push("no Buy button yet");
    m.textContent = bits.join(" · ");
    cell.appendChild(t); cell.appendChild(m);

    var note = document.createElement("input");
    note.type = "text"; note.className = "note";
    note.placeholder = "why? (optional — kept with the piece)";
    note.value = p.note || "";
    note.addEventListener("input", (function (piece, el) {
      return function () { piece.note = el.value; };
    })(p, note));
    cell.appendChild(note);

    var qty = document.createElement("input");
    qty.type = "number"; qty.min = "0"; qty.value = p.qty;
    qty.addEventListener("input", (function (piece, el, r) {
      return function () { piece.qty = Number(el.value); paint(r, piece); };
    })(p, qty, row));

    var pill = document.createElement("span");
    pill.className = "pill";

    var hide = document.createElement("button");
    hide.className = "ghost hide";
    hide.addEventListener("click", (function (piece, r) {
      return function (e) { e.preventDefault(); piece.hidden = !piece.hidden; paint(r, piece); };
    })(p, row));

    // Pieces added here can be changed here. Pieces from Etsy cannot: the
    // hourly sync rewrites them from Etsy, so the honest thing is to send
    // you to Etsy rather than let an edit look like it stuck.
    var edit = document.createElement(p.source === "here" ? "button" : "a");
    edit.className = "ghost";
    edit.textContent = "Edit";
    if (p.source === "here") {
      edit.addEventListener("click", (function (piece) {
        return function (e) { e.preventDefault(); startEdit(piece); };
      })(p));
    } else {
      edit.href = "https://www.etsy.com/your/shops/me/tools/listings/" + encodeURIComponent(p.id);
      edit.target = "_blank"; edit.rel = "noopener";
      edit.title = "Edit on Etsy — the sync brings the change back here";
      edit.textContent = "Edit on Etsy ↗";
    }

    row.appendChild(shot); row.appendChild(cell); row.appendChild(qty);
    row.appendChild(pill); row.appendChild(edit); row.appendChild(hide);
    host.appendChild(row);
    paint(row, p);
  }
}

function paintHome() {
  // The HUB said "Morning" at eleven at night, which is the sort of small
  // wrongness that makes a thing feel unattended.
  var hour = new Date().getHours();
  var greeting =
    hour < 5 ? "Still up" :
    hour < 12 ? "Morning" :
    hour < 17 ? "Afternoon" :
    hour < 22 ? "Evening" : "Late one";
  document.getElementById("hello").innerHTML = greeting + ", <em>Jamie</em>.";

  var s = summary();
  var tiles = [
    { n: s.total, k: "pieces", to: "all" },
    { n: s.stock, k: "in stock" },
    { n: s.sold, k: "sold out", warn: s.sold > 0, to: "sold" },
    { n: s.hidden, k: "hidden", to: "hidden" }
  ];
  var host = document.getElementById("home-tiles");
  host.innerHTML = "";
  for (var i = 0; i < tiles.length; i++) {
    var t = tiles[i];
    // A number worth reacting to should take you to the thing it counts.
    // A zero takes you nowhere, because there is nothing to look at.
    var clickable = t.to && t.n > 0;
    var d = document.createElement(clickable ? "a" : "div");
    d.className = "tile" + (t.warn ? " warn" : "") + (clickable ? " go" : "");
    if (clickable) {
      d.href = "#/inventory";
      d.title = "Show " + t.k;
      d.addEventListener("click", (function (to) {
        return function () { filter = to === "all" ? "" : to; };
      })(t.to));
    }
    d.innerHTML = "<span class='n'>" + t.n + "</span><span class='k'>" + t.k +
      (clickable ? " <span class='chev'>&rsaquo;</span>" : "") + "</span>";
    host.appendChild(d);
  }
  var dirty = JSON.stringify(pieces) !== original;
  document.getElementById("home-sub").textContent = dirty
    ? "You have changes that are not on the website yet. Press Save & publish when you are ready."
    : "Everything here matches the website.";
}

/* ---------- orders to send ---------- */
// The button under "To send out". Pirate Ship cannot be opened with an
// address already in it, so it copies the address of the next website order
// waiting and opens Pirate Ship to paste it into. Each press moves on to the
// next order, so several can be done one after another. With nothing waiting
// it just opens Pirate Ship.
var pirateNext = 0;
function setupPirateButton(siteOrders) {
  var btn = document.getElementById("pirate-btn");
  var note = document.getElementById("pirate-note");
  if (!btn) return;
  if (pirateNext >= siteOrders.length) pirateNext = 0;

  if (!siteOrders.length) {
    btn.textContent = "Open Pirate Ship";
    note.textContent = "No website orders waiting right now.";
  } else {
    var who = siteOrders[pirateNext].name || "next order";
    btn.textContent = "Copy " + who + "’s address & open Pirate Ship";
    note.textContent = siteOrders.length > 1
      ? "Order " + (pirateNext + 1) + " of " + siteOrders.length + " — each press moves to the next."
      : "Paste it into Pirate Ship’s address box.";
  }

  btn.onclick = function () {
    // Open first, straight from the click, or the browser blocks the tab.
    window.open("https://ship.pirateship.com/", "_blank", "noopener");
    if (!siteOrders.length) return;
    var order = siteOrders[pirateNext];
    var text = order.address_text || "";
    var done = function () {
      note.textContent = "Copied " + (order.name || "the address") + " — paste it into Pirate Ship.";
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { note.textContent = "Could not copy — use the button on the order below."; });
    } else {
      note.textContent = "Could not copy — use the button on the order below.";
    }
    pirateNext = (pirateNext + 1) % siteOrders.length;
    if (siteOrders.length > 1) {
      var upcoming = siteOrders[pirateNext].name || "next order";
      btn.textContent = "Copy " + upcoming + "’s address & open Pirate Ship";
    }
  };
}

var ordersLoaded = false;
function loadOrders() {
  if (ordersLoaded) return;
  ordersLoaded = true;
  var host = document.getElementById("home-orders");

  fetch("/api/orders").then(function (r) { return r.json(); }).then(function (d) {
    var all = []
      .concat((d.etsy.open || []).map(function (o) { o.from = "Etsy"; return o; }))
      .concat((d.site.open || []).map(function (o) { o.from = "Your site"; return o; }))
      .sort(function (a, b) { return a.at.localeCompare(b.at); });

    if (!all.length) {
      var quiet = "<div class='purse'><span class='big'>Nothing waiting</span>" +
        "<span class='bigk'>every order has gone out</span>";
      if (!d.etsy.ok) quiet += "<p class='quiet'>Etsy could not be asked — " + esc(d.etsy.why) + "</p>";
      if (!d.site.ok) quiet += "<p class='quiet'>Stripe could not be asked — " + esc(d.site.why) + "</p>";
      host.innerHTML = quiet + "</div>";
      return;
    }

    var today = new Date();
    var h = "";
    var siteOrders = all.filter(function (o) { return o.from === "Your site"; });
    setupPirateButton(siteOrders);
    if (siteOrders.length) {
      h += "<p class='sub'><b>" + siteOrders.length + "</b> website order" + (siteOrders.length === 1 ? "" : "s") +
        " to post. <a href='/api/pirateship.csv'>Download them all for Pirate Ship</a> " +
        "(a spreadsheet you drag into Pirate Ship).</p>";
    }
    h += "<div class='orders'>";
    for (var i = 0; i < all.length; i++) {
      var o = all[i];
      var days = Math.round((today - new Date(o.at + "T12:00:00Z")) / 86400000);
      // Three days is when a shopper starts wondering. Say so plainly.
      var late = days >= 3;
      h += "<div class='order" + (late ? " late" : "") + "'>";
      h += "<div class='ohead'><b>" + esc(o.name || "No name given") + "</b>";
      h += "<span class='owhen'>" + esc(o.from) + " &middot; " + esc(o.at) +
        " &middot; " + (days <= 0 ? "today" : days + " day" + (days === 1 ? "" : "s") + " ago") + "</span></div>";
      if (o.where) h += "<div class='owhere'>" + esc(o.where) + "</div>";
      h += "<ul class='oitems'>";
      for (var k = 0; k < o.items.length; k++) {
        h += "<li>" + (o.items[k].qty > 1 ? "<b>&times;" + o.items[k].qty + "</b> " : "") +
          esc(o.items[k].title) + (o.items[k].variation ? " <span class='quiet'>" + esc(o.items[k].variation) + "</span>" : "") + "</li>";
      }
      h += "</ul>";
      h += "<div class='ofoot'><span>" + money(o.cents) + "</span>";
      if (o.from === "Etsy") {
        h += "<a href='https://www.etsy.com/your/orders/sold' target='_blank' rel='noopener'>Open in Etsy &#8599;</a>";
      } else {
        // Pirate Ship cannot be opened with an address filled in, so this
        // copies it and opens the page: paste it into the address box.
        h += "<button data-copyship='" + esc(o.id) + "'>Copy address &amp; open Pirate Ship</button>";
        h += "<button class='ghost' data-ship='" + esc(o.id) + "'>Mark as sent</button>";
      }
      h += "</div></div>";
    }
    h += "</div>";
    host.innerHTML = h;

    var copies = host.querySelectorAll("button[data-copyship]");
    for (var c = 0; c < copies.length; c++) {
      copies[c].addEventListener("click", function () {
        var btn = this, id = btn.dataset.copyship, text = "";
        for (var j = 0; j < all.length; j++) if (all[j].id === id) text = all[j].address_text || "";
        // Open first, straight from the click, or the browser blocks the tab.
        window.open("https://ship.pirateship.com/", "_blank", "noopener");
        var done = function () { btn.textContent = "Copied: paste it in"; };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { btn.textContent = "Copy failed"; });
        } else {
          btn.textContent = "Copy failed";
        }
      });
    }

    var marks = host.querySelectorAll("button[data-ship]");
    for (var m = 0; m < marks.length; m++) {
      marks[m].addEventListener("click", function () {
        var id = this.dataset.ship;
        this.disabled = true;
        fetch("/api/shipped", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: id, shipped: true }) })
          .then(function () { ordersLoaded = false; loadOrders(); });
      });
    }
  }).catch(function (err) {
    ordersLoaded = false;
    host.innerHTML = "<p class='quiet'>Could not check those: " + esc(err.message) + "</p>";
  });
}

/* ---------- money ---------- */
var moneyLoaded = false, moneyData = null;
function loadMoney() {
  if (moneyLoaded) return;
  moneyLoaded = true;
  var host = document.getElementById("home-money");
  fetch("/api/money").then(function (r) { return r.json(); }).then(function (d) {
    moneyData = d;
    drawMoney();
  }).catch(function (err) {
    moneyLoaded = false;
    host.innerHTML = "<p class='quiet'>Could not reach them: " + esc(err.message) + "</p>";
  });
}
function etsyPurse(d, p, label) {
  var h = "<div class='purse'><h4>Etsy &middot; " + label + "</h4>";
  if (!d.etsy.ok) return h + "<p class='quiet'>Not available — " + esc(d.etsy.why) + "</p></div>";
  var e = d.etsy[p];
  h += "<span class='big'>" + money(e.net) + "</span><span class='bigk'>kept " + label + "</span><dl>";
  h += "<dt>Sales</dt><dd>" + money(e.gross) + "</dd>";
  h += "<dt>Etsy's cut, postage, ads</dt><dd class='minus'>" + money(e.fees) + "</dd>";
  h += "<dt>Paid out to you</dt><dd>" + money(e.paid_out) + "</dd>";
  if (p === "all") h += "<dt>In your Etsy account now</dt><dd>" + money(d.etsy.balance) + "</dd>";
  return h + "</dl></div>";
}
function sitePurse(d, p, label) {
  var h = "<div class='purse'><h4>My site &middot; " + label + "</h4>";
  if (!d.stripe.ok) return h + "<p class='quiet'>Not available — " + esc(d.stripe.why) + "</p></div>";
  var s = d.stripe[p];
  h += "<span class='big'>" + money(s.gross) + "</span><span class='bigk'>taken " + label + "</span><dl>";
  h += "<dt>Orders</dt><dd>" + s.orders + "</dd>";
  if (p === "all") {
    h += "<dt>Ready to pay out</dt><dd>" + money(d.stripe.available) + "</dd>";
    h += "<dt>Still clearing</dt><dd>" + money(d.stripe.pending) + "</dd>";
    if (d.stripe.last_payout)
      h += "<dt>Last payout</dt><dd>" + money(d.stripe.last_payout.amount) + " &middot; " + esc(d.stripe.last_payout.on) + "</dd>";
  }
  return h + "</dl></div>";
}
function drawMoney() {
  var d = moneyData;
  document.getElementById("home-money").innerHTML =
    etsyPurse(d, "all", "all time") + etsyPurse(d, "month", "this month") +
    sitePurse(d, "all", "all time") + sitePurse(d, "month", "this month");
}

/* ---------- traffic ---------- */
function loadTraffic() {
  fetch("/api/traffic").then(function (r) { return r.json(); }).then(function (d) {
    salesLoaded = true;
    var h = "";
    h += "<div class='tiles'>";
    h += "<div class='tile'><span class='n'>" + d.etsy_views + "</span><span class='k'>Etsy views</span></div>";
    h += "<div class='tile'><span class='n'>" + d.site_views + "</span><span class='k'>site visits</span></div>";
    h += "<div class='tile'><span class='n'>" + d.etsy_favourites + "</span><span class='k'>Etsy favorites</span></div>";
    h += "<div class='tile'><span class='n'>" + d.site_hearts + "</span><span class='k'>hearts here</span></div>";
    h += "</div>";

    if (d.hearted && d.hearted.length) {
      h += "<div class='panel'><h3>Favorited on your own site</h3>";
      h += "<p class='sub'>Anonymous. Nobody's identity is kept.</p><table><tr><th>Piece</th><th class='n'>Hearts</th></tr>";
      for (var i = 0; i < d.hearted.length; i++)
        h += "<tr><td>" + esc(d.hearted[i].title) + "</td><td class='n'>" + d.hearted[i].hearts + "</td></tr>";
      h += "</table></div>";
    }

    if (d.top && d.top.length) {
      h += "<div class='panel'><h3>Most looked at on Etsy</h3><table><tr><th>Piece</th><th class='n'>Views</th><th class='n'>Favorites</th></tr>";
      for (var k = 0; k < d.top.length; k++)
        h += "<tr><td>" + esc(d.top[k].title) + "</td><td class='n'>" + d.top[k].views + "</td><td class='n'>" + d.top[k].favourites + "</td></tr>";
      h += "</table></div>";
    }
    if (d.worker_error) h += "<p class='hint'>The checkout worker did not answer, so hearts and site visits may be out of date.</p>";
    document.getElementById("traffic-body").innerHTML = h;
  }).catch(function (err) {
    document.getElementById("traffic-body").textContent = "Could not load that: " + err.message;
  });
}

document.getElementById("load-sales").addEventListener("click", function () {
  var btn = this, body = document.getElementById("sales-body");
  btn.disabled = true; body.textContent = "Asking Stripe and Etsy…";
  fetch("/api/sales").then(function (r) { return r.json(); }).then(function (d) {
    btn.disabled = false;
    if (!d.ok) { body.textContent = d.message; return; }
    var h = "";
    var channels = [["site", "Your own site"], ["etsy", "Etsy"]];
    for (var c = 0; c < channels.length; c++) {
      var key = channels[c][0], data = d.report[key];
      h += "<h3 style='margin-top:14px'>" + channels[c][1] + "</h3>";
      if (!data.counted) { h += "<p class='sub'>Not counted — " + esc(data.why || "no access") + "</p>"; continue; }
      if (!data.orders) { h += "<p class='sub'>No orders yet.</p>"; continue; }
      h += "<table><tr><th>Where</th><th class='n'>Orders</th><th class='n'>Total</th></tr>";
      var places = Object.keys(data.by_place).sort(function (a, b) { return data.by_place[b].orders - data.by_place[a].orders; });
      for (var i = 0; i < places.length; i++) {
        var r2 = data.by_place[places[i]];
        h += "<tr><td>" + esc(places[i]) + "</td><td class='n'>" + r2.orders + "</td><td class='n'>" + money(r2.cents) + "</td></tr>";
      }
      h += "</table>";
    }
    h += "<h3 style='margin-top:16px'>Sales tax</h3>";
    if (!d.report.flags.length) h += "<p class='sub'>Nothing to do. " + esc(d.aside || "") + "</p>";
    else for (var f = 0; f < d.report.flags.length; f++)
      h += "<p class='sub' style='color:var(--bad)'>" + esc(d.report.flags[f].why) + "</p>";
    body.innerHTML = h;
  }).catch(function (err) { btn.disabled = false; body.textContent = "That did not work: " + err.message; });
});

/* ---------- custom requests ---------- */
function loadRequests() {
  var host = document.getElementById("requests-body");
  host.textContent = "Loading…";
  fetch("/api/customs").then(function (r) { return r.json(); }).then(function (d) {
    if (!d.ok) { host.textContent = d.message; return; }
    var list = d.customs || [];
    if (!list.length) {
      host.innerHTML = "<p class='sub'>Nothing yet. The band is live on your site — the first one lands here.</p>";
      return;
    }
    var waiting = list.filter(function (c) { return c.status !== "done"; }).length;
    var h = waiting ? "<p class='sub'><b>" + waiting + "</b> waiting for a reply.</p>"
                    : "<p class='sub'>All answered.</p>";

    for (var i = 0; i < list.length; i++) {
      var c = list[i], open = c.status !== "done";
      h += "<div class='rv" + (open ? "" : " live") + "'>";
      h += "<div class='who'><b>" + esc(c.name || "No name given") + "</b> &middot; " +
        "<a href='mailto:" + esc(c.email) + "'>" + esc(c.email) + "</a></div>";
      h += "<blockquote>" + esc(c.idea) + "</blockquote>";

      // What they picked off the shelf, set out as a spec rather than buried
      // in the paragraph. Only the parts they actually chose are shown.
      var spec = [];
      if (c.stones) spec.push(["Stones", c.stones]);
      if (c.chain) spec.push(["Chain", c.chain]);
      if (c.length) spec.push(["Length", c.length]);
      if (c.rings) spec.push(["End rings", c.rings]);
      if (spec.length) {
        h += "<dl class='spec'>";
        for (var q = 0; q < spec.length; q++) {
          h += "<dt>" + esc(spec[q][0]) + "</dt><dd>" + esc(spec[q][1]) + "</dd>";
        }
        h += "</dl>";
      }

      var bits = [];
      if (c.budget) bits.push("Budget: " + esc(c.budget));
      if (c.when) bits.push("Needed by: " + esc(c.when));
      bits.push(esc(String(c.at || "").slice(0, 10)));
      // Whether the email actually went is worth saying: if it never does,
      // this page is the only place the request exists.
      if (c.emailed && c.emailed !== "sent") bits.push("email " + esc(c.emailed));
      h += "<div class='rvmeta'>" + bits.join(" &middot; ") + "</div>";
      h += "<div class='rvdo'>";
      h += "<a class='btn-mail' href='mailto:" + esc(c.email) +
        "?subject=" + encodeURIComponent("About your custom piece") + "'>Reply</a>";
      h += open
        ? "<button data-cx='" + esc(c.id) + "' data-do='done'>Mark answered</button>"
        : "<button class='ghost' data-cx='" + esc(c.id) + "' data-do='new'>Still open</button>";
      h += "<button class='ghost danger' data-cx='" + esc(c.id) + "' data-do='delete'>Delete</button>";
      h += "</div></div>";
    }
    host.innerHTML = h;

    var buttons = host.querySelectorAll("button[data-cx]");
    for (var b = 0; b < buttons.length; b++) {
      buttons[b].addEventListener("click", function () {
        var id = this.dataset.cx, action = this.dataset.do;
        if (action === "delete" && !confirm("Delete this request for good?")) return;
        note("Working…");
        fetch("/api/customs", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: id, action: action }) })
          .then(function (r) { return r.json(); })
          .then(function (d2) { note(d2.ok ? "Done." : d2.message, !d2.ok); loadRequests(); })
          .catch(function (err) { note("That did not work: " + err.message, true); });
      });
    }
  }).catch(function (err) { host.textContent = "Could not load those: " + err.message; });
}

/* ---------- reviews ---------- */
function loadReviews() {
  var host = document.getElementById("reviews-body");
  host.textContent = "Loading…";
  fetch("/api/reviews").then(function (r) { return r.json(); }).then(function (d) {
    if (!d.ok) { host.textContent = d.message; return; }
    var list = d.reviews || [];
    if (!list.length) {
      host.innerHTML = "<p class='sub'>No reviews yet. The form is live on your site — the first one will land here.</p>";
      return;
    }
    var waiting = 0;
    for (var i = 0; i < list.length; i++) if (list[i].status !== "approved") waiting++;
    var h = waiting
      ? "<p class='sub'><b>" + waiting + "</b> waiting for you.</p>"
      : "<p class='sub'>Nothing waiting. All of these are on your site.</p>";

    for (var k = 0; k < list.length; k++) {
      var r2 = list[k], live = r2.status === "approved";
      h += "<div class='rv" + (live ? " live" : "") + "'>";
      h += "<span class='stars'>" + "★".repeat(r2.rating) + "☆".repeat(5 - r2.rating) + "</span>";
      h += "<div class='who'>" + esc(r2.name) + (r2.piece ? " · " + esc(r2.piece) : "") + "</div>";
      h += "<blockquote>" + esc(r2.text) + "</blockquote>";
      h += "<div class='rvmeta'>" + esc(r2.date) + (r2.email ? " · " + esc(r2.email) : " · no email given");
      h += " · " + (live ? "on your site" : "not shown yet") + "</div>";
      h += "<div class='rvdo'>";
      if (!live) h += "<button data-rv='" + esc(r2.id) + "' data-do='approve'>Put it on the site</button>";
      else h += "<button class='ghost' data-rv='" + esc(r2.id) + "' data-do='hide'>Take it down</button>";
      h += "<button class='ghost danger' data-rv='" + esc(r2.id) + "' data-do='delete'>Delete</button>";
      h += "</div></div>";
    }
    host.innerHTML = h;

    var buttons = host.querySelectorAll("button[data-rv]");
    for (var b = 0; b < buttons.length; b++) {
      buttons[b].addEventListener("click", function () {
        var id = this.dataset.rv, action = this.dataset.do;
        if (action === "delete" && !confirm("Delete this review for good?")) return;
        note("Working…");
        fetch("/api/reviews", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: id, action: action })
        }).then(function (r) { return r.json(); }).then(function (d2) {
          note(d2.ok ? "Done." : d2.message, !d2.ok);
          loadReviews();
        }).catch(function (err) { note("That did not work: " + err.message, true); });
      });
    }
  }).catch(function (err) { host.textContent = "Could not load those: " + err.message; });
}

/* ---------- stones ---------- */
var stonePhoto = null;

document.getElementById("s-photo").addEventListener("change", function () {
  var file = this.files && this.files[0];
  var preview = document.getElementById("s-preview");
  if (!file) { stonePhoto = null; preview.style.display = "none"; return; }
  var reader = new FileReader();
  reader.onload = function () {
    stonePhoto = { name: file.name, data: String(reader.result).split(",")[1] };
    preview.src = reader.result; preview.style.display = "block";
  };
  reader.readAsDataURL(file);
});

// The shape is stored as a comma separated list because a stone really can
// be cut several ways, and a shopper choosing between a round and a marquise
// of the same colour is choosing between two different pieces.
function cutBoxes() {
  return document.querySelectorAll("#s-shape input[type=checkbox]");
}

function setCuts(value) {
  var want = String(value || "")
    .toLowerCase()
    .split(",")
    .map(function (bit) { return bit.trim(); })
    .filter(Boolean);
  var boxes = cutBoxes();
  for (var i = 0; i < boxes.length; i++) {
    boxes[i].checked = want.indexOf(boxes[i].value.toLowerCase()) > -1;
  }
}

function getCuts() {
  var out = [];
  var boxes = cutBoxes();
  for (var i = 0; i < boxes.length; i++) if (boxes[i].checked) out.push(boxes[i].value);
  return out.join(", ");
}

function stoneAddMode() {
  stonePhoto = null;
  document.getElementById("stone-form").reset();
  document.getElementById("s-id").value = "";
  document.getElementById("s-swatch").value = "#cccccc";
  setCuts("");
  document.getElementById("s-finish").value = "";
  document.getElementById("s-size").value = "4mm";
  document.getElementById("s-available").checked = true;
  document.getElementById("s-preview").style.display = "none";
  document.getElementById("s-drop").checked = false;
  document.getElementById("s-drop-wrap").hidden = true;
  document.getElementById("s-go").textContent = "Add the stone";
  document.getElementById("s-cancel").hidden = true;
}

function stoneEdit(stone) {
  stonePhoto = null;
  document.getElementById("s-id").value = stone.id;
  document.getElementById("s-name").value = stone.name || "";
  document.getElementById("s-swatch").value = /^#[0-9a-f]{6}$/i.test(stone.swatch || "") ? stone.swatch : "#cccccc";
  setCuts(stone.shape || "");
  document.getElementById("s-finish").value = stone.finish || "";
  document.getElementById("s-size").value = stone.size || "";
  document.getElementById("s-note").value = stone.note || "";
  document.getElementById("s-available").checked = stone.available !== false;
  document.getElementById("s-photo").value = "";
  var preview = document.getElementById("s-preview");
  if (stone.image) { preview.src = "/" + stone.image; preview.style.display = "block"; }
  else preview.style.display = "none";
  document.getElementById("s-drop").checked = false;
  document.getElementById("s-drop-wrap").hidden = !stone.image;
  document.getElementById("s-go").textContent = "Save the change";
  document.getElementById("s-cancel").hidden = false;
  document.getElementById("stone-form").scrollIntoView({ block: "start", behavior: "smooth" });
}

document.getElementById("s-cancel").addEventListener("click", stoneAddMode);

// A photo is the stone itself. Failing that it is drawn as its actual cut,
// by the same code the website uses — see js/gems.js, served at /gems.js.
function stoneFace(card, stone) {
  var holder = document.createElement("div");
  holder.className = "gemwrap";
  holder.innerHTML = window.MICKNACK_GEM ? window.MICKNACK_GEM.one(stone, null, 58) : "";
  card.appendChild(holder);

  // The drawing is the standard view here too, so this page matches the
  // shelf a customer sees. The photograph itself is in the edit form.
  if (stone.image) {
    var tag = document.createElement("a");
    tag.className = "shotlink";
    tag.href = "/" + stone.image;
    tag.target = "_blank";
    tag.rel = "noopener";
    tag.textContent = "photo";
    tag.title = "Open the photo";
    card.appendChild(tag);
  }
}

function chainAddMode() {
  document.getElementById("chain-form").reset();
  document.getElementById("c-id").value = "";
  document.getElementById("c-go").textContent = "Add the chain";
  document.getElementById("c-cancel").hidden = true;
}

function paintChains(list) {
  var host = document.getElementById("chain-list");
  host.innerHTML = "";
  if (!list.length) {
    host.innerHTML = "<p class='quiet'>No chains yet. Someone building a piece has nothing to put the stones on.</p>";
    return;
  }
  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    var row = document.createElement("div");
    row.className = "row";
    var cell = document.createElement("div");
    var t = document.createElement("div");
    t.className = "title"; t.textContent = c.name;
    var m = document.createElement("div");
    m.className = "meta"; m.textContent = (c.mm ? c.mm + "mm wide" : "no width set");
    cell.appendChild(t); cell.appendChild(m);
    var ed = document.createElement("button");
    ed.className = "ghost"; ed.textContent = "Edit";
    ed.addEventListener("click", (function (one) {
      return function () {
        document.getElementById("c-id").value = one.id;
        document.getElementById("c-name").value = one.name || "";
        document.getElementById("c-mm").value = one.mm || "";
        document.getElementById("c-go").textContent = "Save the change";
        document.getElementById("c-cancel").hidden = false;
      };
    })(c));
    var rm = document.createElement("button");
    rm.className = "ghost"; rm.textContent = "Remove";
    rm.addEventListener("click", (function (one) {
      return function () {
        if (!confirm("Remove " + one.name + "?")) return;
        note("Removing…");
        fetch("/api/stones", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "chain-remove", id: one.id }) })
          .then(function (r) { return r.json(); })
          .then(function (d) { note(d.message, !d.ok); loadStones(); });
      };
    })(c));
    row.appendChild(document.createElement("span"));
    row.appendChild(cell);
    row.appendChild(document.createElement("span"));
    row.appendChild(document.createElement("span"));
    row.appendChild(ed); row.appendChild(rm);
    host.appendChild(row);
  }
}

function loadStones() {
  var host = document.getElementById("stone-grid");
  fetch("/api/stones").then(function (r) { return r.json(); }).then(function (d) {
    document.getElementById("s-from").value = d.from || "";
    document.getElementById("s-rings").value = d.rings || "";
    paintChains(d.chains || []);
    var list = d.stones || [];
    if (!list.length) { host.innerHTML = "<p class='quiet'>No stones on the shelf yet.</p>"; return; }
    host.innerHTML = "";
    for (var i = 0; i < list.length; i++) {
      var st = list[i];
      var card = document.createElement("div");
      card.className = "stone" + (st.available === false ? " off" : "");
      stoneFace(card, st);
      var nm = document.createElement("b");
      nm.textContent = st.name;
      card.appendChild(nm);
      var spec = [st.shape, st.size].filter(Boolean).join(" · ");
      if (spec) { var shp = document.createElement("small"); shp.textContent = spec; card.appendChild(shp); }
      if (st.note) { var note = document.createElement("small"); note.textContent = st.note; card.appendChild(note); }
      if (!st.image) { var warn = document.createElement("small"); warn.textContent = "no photo yet"; card.appendChild(warn); }
      if (st.available === false) { var offk = document.createElement("small"); offk.textContent = "off the shelf"; card.appendChild(offk); }

      var acts = document.createElement("div");
      acts.className = "acts";
      var ed = document.createElement("button");
      ed.className = "ghost"; ed.textContent = "Edit";
      ed.addEventListener("click", (function (one) { return function () { stoneEdit(one); }; })(st));
      var rm = document.createElement("button");
      rm.className = "ghost"; rm.textContent = "Remove";
      rm.addEventListener("click", (function (one) {
        return function () {
          if (!confirm("Remove " + one.name + " from the shelf for good? If you have just run out, untick On the shelf instead.")) return;
          note("Removing…");
          fetch("/api/stones", { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "remove", id: one.id }) })
            .then(function (r) { return r.json(); })
            .then(function (d2) { note(d2.message, !d2.ok); loadStones(); });
        };
      })(st));
      acts.appendChild(ed); acts.appendChild(rm);
      card.appendChild(acts);
      host.appendChild(card);
    }
  }).catch(function (err) { host.textContent = "Could not load those: " + err.message; });
}

document.getElementById("c-cancel").addEventListener("click", chainAddMode);

document.getElementById("chain-form").addEventListener("submit", function (e) {
  e.preventDefault();
  note("Saving…");
  fetch("/api/stones", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "chain",
      id: document.getElementById("c-id").value,
      name: document.getElementById("c-name").value,
      mm: document.getElementById("c-mm").value
    })
  }).then(function (r) { return r.json(); }).then(function (d) {
    note(d.message, !d.ok);
    if (d.ok) { chainAddMode(); loadStones(); }
  }).catch(function (err) { note("That did not work: " + err.message, true); });
});

document.getElementById("from-form").addEventListener("submit", function (e) {
  e.preventDefault();
  note("Saving…");
  fetch("/api/stones", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "from",
      from: document.getElementById("s-from").value,
      rings: document.getElementById("s-rings").value
    })
  }).then(function (r) { return r.json(); }).then(function (d) {
    note(d.ok ? "Saved — the card out front says so in a minute or two." : d.message, !d.ok);
  }).catch(function (err) { note("That did not work: " + err.message, true); });
});

document.getElementById("stone-form").addEventListener("submit", function (e) {
  e.preventDefault();
  var btn = document.getElementById("s-go");
  btn.disabled = true;
  note("Saving…");
  fetch("/api/stones", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: document.getElementById("s-id").value,
      name: document.getElementById("s-name").value,
      swatch: document.getElementById("s-swatch").value,
      shape: getCuts(),
      finish: document.getElementById("s-finish").value,
      size: document.getElementById("s-size").value,
      note: document.getElementById("s-note").value,
      available: document.getElementById("s-available").checked,
      photo: stonePhoto,
      clearPhoto: document.getElementById("s-drop").checked
    })
  }).then(function (r) { return r.json(); }).then(function (d) {
    btn.disabled = false;
    note(d.message, !d.ok);
    if (d.ok) { stoneAddMode(); loadStones(); }
  }).catch(function (err) { btn.disabled = false; note("That did not work: " + err.message, true); });
});

/* ---------- add a piece, and changing one ---------- */
var photoData = null;
var editing = null;

// The add form doubles as the edit form. One form means one place where the
// fields, the validation and the look of it all live, so they cannot drift.
function addMode() {
  editing = null;
  photoData = null;
  document.getElementById("add-form").reset();
  document.getElementById("preview").style.display = "none";
  document.getElementById("a-head").textContent = "Add a piece";
  document.getElementById("a-sub").hidden = false;
  document.getElementById("a-editing").hidden = true;
  document.getElementById("a-go").textContent = "Add the piece";
  document.getElementById("a-cancel").hidden = true;
  document.getElementById("a-qty").disabled = false;
  document.getElementById("a-qty-hint").hidden = true;
  document.getElementById("a-hint").textContent =
    "It goes on the website straight away, with a Buy button.";
}

function startEdit(p) {
  editing = p.id;
  photoData = null;
  document.getElementById("a-title").value = p.title || "";
  document.getElementById("a-price").value = p.price || "";
  document.getElementById("a-desc").value = p.description || "";
  document.getElementById("a-badge").value = p.badge || "";
  document.getElementById("a-photo").value = "";

  var preview = document.getElementById("preview");
  if (p.image) { preview.src = "/" + p.image; preview.style.display = "block"; }
  else preview.style.display = "none";

  document.getElementById("a-head").textContent = "Edit a piece";
  document.getElementById("a-sub").hidden = true;
  var where = document.getElementById("a-editing");
  where.hidden = false;
  where.textContent = "Changing “" + p.title.split("|")[0].trim() +
    "”. Leave the photo empty to keep the one it has.";
  document.getElementById("a-go").textContent = "Save the change";
  document.getElementById("a-cancel").hidden = false;
  // The count is the Inventory page's job, and it reaches the shop the
  // moment it is saved there. Having two places to set it is how the two
  // ended up disagreeing before.
  document.getElementById("a-qty").value = p.qty;
  document.getElementById("a-qty").disabled = true;
  document.getElementById("a-qty-hint").hidden = false;
  document.getElementById("a-hint").textContent =
    "Changing the price remakes its Buy button. Publish when you are ready.";
  justEdited = true;
  location.hash = "#/add";
}

document.getElementById("a-cancel").addEventListener("click", function () {
  addMode();
  location.hash = "#/inventory";
});
document.getElementById("a-photo").addEventListener("change", function () {
  var file = this.files && this.files[0];
  var preview = document.getElementById("preview");
  if (!file) { photoData = null; preview.style.display = "none"; return; }
  var reader = new FileReader();
  reader.onload = function () {
    photoData = { name: file.name, data: String(reader.result).split(",")[1] };
    preview.src = reader.result; preview.style.display = "block";
  };
  reader.readAsDataURL(file);
});

document.getElementById("add-form").addEventListener("submit", function (e) {
  e.preventDefault();
  var btn = document.getElementById("a-go");
  var was = editing;
  btn.disabled = true;
  note(was ? "Saving…" : "Adding it and putting it on the website…");
  fetch(was ? "/api/edit" : "/api/add", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: was || undefined,
      title: document.getElementById("a-title").value,
      price: document.getElementById("a-price").value,
      qty: Number(document.getElementById("a-qty").value),
      description: document.getElementById("a-desc").value,
      badge: document.getElementById("a-badge").value,
      photo: photoData
    })
  }).then(function (r) { return r.json(); }).then(function (d) {
    btn.disabled = false;
    note(d.message, !d.ok);
    if (d.ok) {
      addMode();
      load();
      if (was) location.hash = "#/inventory";
    }
  }).catch(function (err) { btn.disabled = false; note("That did not work: " + err.message, true); });
});

/* ---------- saving ---------- */
function body() {
  var items = {};
  for (var i = 0; i < pieces.length; i++) {
    var p = pieces[i];
    items[p.id] = { qty: Number(p.qty), hidden: Boolean(p.hidden) };
    if (p.note) items[p.id].note = p.note;
  }
  return JSON.stringify({ items: items });
}

function send(path, label) {
  var buttons = document.querySelectorAll("header button");
  for (var i = 0; i < buttons.length; i++) buttons[i].disabled = true;
  note(label + "…");
  return fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: body() })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      note(d.message, !d.ok);
      if (d.ok) { original = JSON.stringify(pieces); paintHome(); }
    })
    .catch(function (err) { note("That did not work: " + err.message, true); })
    .then(function () {
      for (var j = 0; j < buttons.length; j++) buttons[j].disabled = false;
    });
}

function load() {
  return fetch("/api/state").then(function (r) { return r.json(); }).then(function (d) {
    pieces = d.pieces;
    original = JSON.stringify(pieces);
    renderRows();
    paintHome();
  });
}

document.getElementById("save").addEventListener("click", function () { send("/api/save", "Saving"); });
document.getElementById("publish").addEventListener("click", function () { send("/api/publish", "Publishing"); });
document.getElementById("revert").addEventListener("click", function () {
  pieces = JSON.parse(original); renderRows(); paintHome(); note("Back to the last saved version.");
});
document.getElementById("match-etsy").addEventListener("click", function () {
  var btn = this;
  btn.disabled = true;
  note("Asking Etsy what it has…");
  fetch("/api/match-etsy", { method: "POST" })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      btn.disabled = false;
      note(d.message + (d.moved && d.moved.length ? "  (" + d.moved.join("; ") + ")" : ""));
      return load();
    })
    .catch(function (err) { btn.disabled = false; note("That did not work: " + err.message, true); });
});

document.getElementById("find").addEventListener("input", renderRows);
document.getElementById("only-off").addEventListener("click", function () {
  filter = filter === "off" ? "" : "off";
  renderRows();
});

window.addEventListener("beforeunload", function (e) {
  if (JSON.stringify(pieces) !== original) { e.preventDefault(); e.returnValue = ""; }
});

load().then(route);
</script>
</body>
</html>`;
}
