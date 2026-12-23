// Walter, the grandpa bear on the HUB home page. Both HUBs use this file;
// each passes in its own way of asking the worker.
(function () {
  // A grizzly, painted once on a canvas: soft shapes first, then thousands of
  // hairs that take their colour from what is under them. The seed is fixed so
  // Walter looks the same every time.
  var coat = null;
  function paintCoat() {
    var S = 480, seed = 11;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function canvas() { var c = document.createElement("canvas"); c.width = c.height = S; var x = c.getContext("2d"); x.scale(4, 4); return x; }
    var base = canvas();
    function blob(x, y, rx, ry, colour, soft) {
      base.save();
      base.filter = "blur(" + (soft || 4) + "px)";
      base.fillStyle = colour;
      base.beginPath(); base.ellipse(x, y, rx, ry, 0, 0, 7); base.fill();
      base.restore();
    }
    // ears, shoulders, then the wide ruff and the skull
    blob(27, 30, 13, 13, "#4a2f1c", 3); blob(93, 30, 13, 13, "#4a2f1c", 3);
    blob(28, 33, 6, 7, "#1f120a", 6); blob(92, 33, 6, 7, "#1f120a", 6);
    blob(60, 116, 52, 22, "#2e1d11");
    blob(60, 70, 44, 38, "#5a3b23"); blob(60, 52, 33, 30, "#76512f");
    blob(60, 38, 22, 14, "#94703f", 12);
    blob(30, 82, 15, 18, "#3a2515", 14); blob(90, 82, 15, 18, "#3a2515", 14);
    // the dished face: dark round the eyes, a long pale muzzle
    blob(43, 57, 11, 8, "#2d1b0f", 9); blob(77, 57, 11, 8, "#2d1b0f", 9);
    blob(60, 57, 7, 16, "#8a6540", 10);
    blob(60, 82, 20, 20, "#a98559", 10); blob(60, 90, 15, 13, "#c4a67c", 9);
    blob(43, 49, 11, 4, "#a5845a", 7); blob(77, 49, 11, 4, "#a5845a", 7);
    blob(60, 104, 14, 6, "#6b4a2d", 8);
    var pix = base.getImageData(0, 0, S, S).data;
    var out = canvas();
    out.drawImage(base.canvas, 0, 0, 120, 120);
    out.lineCap = "round";
    for (var i = 0; i < 26000; i++) {
      var x = rnd() * 120, y = rnd() * 120, at = (Math.floor(y * 4) * S + Math.floor(x * 4)) * 4;
      if (pix[at + 3] < 40) continue;
      var onMuzzle = Math.pow((x - 60) / 21, 2) + Math.pow((y - 83) / 22, 2) < 1;
      var len = (onMuzzle ? 1.3 : 3.4) * (0.6 + rnd()) * (y > 92 ? 1.5 : 1);
      var a = Math.atan2(y - 74, x - 60) + (rnd() - 0.5) * 0.55;
      var light = 0.6 + rnd() * 0.8;
      // silver tips are what make a grizzly grizzled
      var silver = !onMuzzle && rnd() < 0.13 ? 70 : 0;
      out.strokeStyle = "rgba(" + Math.min(255, pix[at] * light + silver) + "," + Math.min(255, pix[at + 1] * light + silver) + "," +
        Math.min(255, pix[at + 2] * light + silver * 0.9) + "," + (0.55 + rnd() * 0.4) + ")";
      out.lineWidth = 0.22 + rnd() * 0.28;
      out.beginPath(); out.moveTo(x, y);
      out.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5, x + Math.cos(a + 0.25) * len, y + Math.sin(a + 0.25) * len);
      out.stroke();
    }
    // wet leather nose
    var n = out.createRadialGradient(57, 73, 1, 60, 77, 13);
    n.addColorStop(0, "#5a4a44"); n.addColorStop(0.45, "#1d1412"); n.addColorStop(1, "#070403");
    out.fillStyle = n;
    out.beginPath(); out.moveTo(50, 76);
    out.bezierCurveTo(50, 70, 70, 70, 70, 76); out.bezierCurveTo(70, 82, 64, 85, 60, 85); out.bezierCurveTo(56, 85, 50, 82, 50, 76); out.fill();
    for (var j = 0; j < 240; j++) {
      out.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,.13)" : "rgba(0,0,0,.35)";
      out.fillRect(51 + rnd() * 18, 72 + rnd() * 11, 0.5, 0.5);
    }
    out.fillStyle = "#000";
    [[54.5, -0.5], [65.5, 0.5]].forEach(function (h) { out.beginPath(); out.ellipse(h[0], 78.5, 2.4, 1.5, h[1], 0, 7); out.fill(); });
    out.strokeStyle = "#1a0e08"; out.lineWidth = 1.2;
    out.beginPath(); out.moveTo(60, 85); out.lineTo(60, 92);
    out.moveTo(48, 95); out.quadraticCurveTo(54, 97, 60, 92); out.quadraticCurveTo(66, 97, 72, 95); out.stroke();
    return out.canvas.toDataURL();
  }

  function face() {
    coat = coat || paintCoat();
    return '<svg viewBox="-6 -14 132 134" role="img" aria-label="Walter the grizzly bear"><g class="bw-bear">' +
      '<image href="' + coat + '" width="120" height="120"/>' +
      [43, 77].map(function (x) {
        return '<g><ellipse cx="' + x + '" cy="58.5" rx="3.7" ry="2.8" fill="#0d0603"/><circle cx="' + x + '" cy="58.6" r="2.2" fill="#3d1d0b"/>' +
          '<circle cx="' + x + '" cy="58.6" r="1.2" fill="#050201"/><circle cx="' + (x + 1.1) + '" cy="57.4" r=".7" fill="#fff" opacity=".9"/>' +
          '<ellipse class="bw-lid" cx="' + x + '" cy="58.5" rx="4.1" ry="3.2" fill="#3a2414"/>' +
          '<path d="M' + (x - 5) + " 57Q" + x + " 53 " + (x + 5) + ' 57" stroke="#1d1008" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>';
      }).join("") +
      // wraparound mirror shades, loud on purpose
      '<defs><linearGradient id="bw-lens" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#35f0e0"/><stop offset=".35" stop-color="#4a6bff"/>' +
      '<stop offset=".65" stop-color="#d63ad8"/><stop offset="1" stop-color="#ffb02e"/></linearGradient></defs>' +
      '<path d="M31 55L17 50M89 55L103 50" stroke="#ff2e93" stroke-width="3.500" stroke-linecap="round"/>' +
      '<path d="M29 53Q60 45 91 53Q92 66 82 70Q72 73 66 66Q63 61 60 61Q57 61 54 66Q48 73 38 70Q28 66 29 53Z" fill="url(#bw-lens)" fill-opacity=".93" stroke="#141018" stroke-width="1.6"/>' +
      '<path d="M28 53Q60 43 92 53" fill="none" stroke="#ff2e93" stroke-width="4.500" stroke-linecap="round"/>' +
      '<path d="M37 56l9-1.500-8 12zM47 54.500l3-.400-8 12z" fill="#fff" opacity=".45"/>' +
      '<circle cx="31.500" cy="53.500" r="2" fill="#f8e53a"/><circle cx="88.500" cy="53.500" r="2" fill="#f8e53a"/>' +
      '<g class="bw-hat"></g></g><g class="bw-prop"></g><g class="bw-air"></g></svg>';
  }

  // What he wears and what drifts past him, by the calendar.
  function flakes(mark, colour, spots) {
    return spots.map(function (p, i) {
      return '<text class="bw-fall" style="animation-delay:-' + (i * 0.9) + 's" x="' + p + '" y="0" font-size="7" fill="' + colour + '">' + mark + "</text>";
    }).join("");
  }
  var EDGES = [-2, 8, 104, 116, 20, 96];
  function season(now) {
    var md = (now.getMonth() + 1) * 100 + now.getDate();
    var santa = '<path d="M34 27Q46-10 78-4Q96 1 101 26L90 19Q86 8 80 12Q84 18 84 27Z" fill="#c1121f"/><rect x="30" y="22" width="60" height="9" rx="4.500" fill="#f5f1ec"/><circle cx="101" cy="28" r="6" fill="#f5f1ec"/>';
    var party = '<path d="M46 25L62-11L76 25Z" fill="#c9a0ff"/><path d="M52 12l17 4M56 3l10 2" stroke="#ffd27a" stroke-width="3"/><circle cx="62" cy="-11" r="4" fill="#ff9fc4"/>';
    var beanie = '<path d="M31 29Q33 2 60 1Q87 2 89 29Z" fill="#7a4a8c"/><rect x="29" y="24" width="62" height="8" rx="4" fill="#9b66ad"/><circle cx="60" cy="0" r="6" fill="#f2e7f5"/>';
    var witch = '<path d="M38 26L66-13L70 4L82 26Z" fill="#2b1b3d"/><ellipse cx="60" cy="27" rx="40" ry="5" fill="#2b1b3d"/><path d="M43 19h34" stroke="#ff8a2b" stroke-width="4"/>';
    var straw = '<ellipse cx="60" cy="26" rx="44" ry="7" fill="#c99a52"/><path d="M38 26Q40 4 60 4Q80 4 82 26Z" fill="#dcb46c"/><path d="M39 22h42" stroke="#b04a6e" stroke-width="5"/>';
    var flowers = [34, 47, 60, 73, 86].map(function (x, i) {
      var y = 26 - (i === 2 ? 6 : i % 2 ? 4 : 0);
      return '<circle cx="' + x + '" cy="' + y + '" r="5.500" fill="' + (i % 2 ? "#fff0b8" : "#ff9fc4") + '"/><circle cx="' + x + '" cy="' + y + '" r="2" fill="#f3b23c"/>';
    }).join("");
    if (md >= 1227 || md <= 102) return { hat: party, air: flakes("\u2726", "#ffd27a", EDGES) };
    if (md >= 1201) return { hat: santa, air: flakes("\u2744", "#dceaff", EDGES) };
    if (md >= 201 && md <= 214) return { hat: flowers, air: flakes("\u2665", "#ff6fa5", EDGES) };
    if (md >= 314 && md <= 317) return { hat: flowers, air: flakes("\u2618", "#6fcf7c", EDGES) };
    if (md >= 701 && md <= 704) return { hat: straw, air: flakes("\u2605", "#ff6f6f", EDGES) };
    if (md >= 1001 && md <= 1031) return { hat: witch, air: flakes("\u25cf", "#ff8a2b", [4, 110]) };
    if (md >= 1101 && md <= 1130) return { hat: beanie, air: flakes("\u2767", "#e08a3c", EDGES) };
    if (md >= 103 && md <= 319) return { hat: beanie, air: flakes("\u2744", "#dceaff", EDGES) };
    if (md <= 620) return { hat: flowers, air: flakes("\u273f", "#ffc3da", [4, 110]) };
    if (md <= 922) return { hat: straw, air: "" };
    return { hat: "", air: flakes("\u2767", "#e08a3c", EDGES) };
  }

  // What he is busy with, from what Jamie says today is about.
  var PROPS = [
    [/cast|torch|burnout|melt|solder/i, '<rect x="88" y="100" width="22" height="14" rx="3" fill="#6b6f78"/><path class="bw-flame" d="M99 76q11 12 5 21q-6 7-11 0q-5-8 6-21z" fill="#ff8a2b"/><path class="bw-flame" d="M99 86q5 6 2 11q-3 3-5 0q-2-4 3-11z" fill="#ffe27a"/>'],
    [/carv|wax|ring|sculpt/i, '<circle cx="98" cy="103" r="11" fill="none" stroke="#5fb8a5" stroke-width="7"/><g class="bw-work"><path d="M104 92l16-18" stroke="#c9ccd4" stroke-width="3" stroke-linecap="round"/><path d="M114 81l8-9" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/></g>'],
    [/photo|film|video|reel|camera|picture/i, '<rect x="86" y="92" width="32" height="22" rx="4" fill="#2a2a33"/><rect x="92" y="87" width="11" height="7" rx="2" fill="#2a2a33"/><circle cx="102" cy="103" r="7" fill="#9fd4ff" stroke="#ddd" stroke-width="2"/><circle class="bw-flash" cx="113" cy="96" r="3" fill="#fff"/>'],
    [/pack|ship|order|mail|label/i, '<g class="bw-bob"><rect x="88" y="94" width="30" height="22" rx="2" fill="#b8884f"/><path d="M103 94v22M88 101h30" stroke="#ff9fc4" stroke-width="4"/></g>'],
    [/post|instagram|tiktok|facebook|pinterest|market|caption|sales/i, '<rect x="94" y="88" width="20" height="30" rx="4" fill="#23232c"/><rect x="97" y="92" width="14" height="20" fill="#c9a0ff"/><text class="bw-rise" x="100" y="86" font-size="11" fill="#ff6fa5">\u2665</text>'],
    [/design|sketch|draw|idea|plan/i, '<rect x="88" y="94" width="26" height="22" rx="2" fill="#f5f1ec"/><path class="bw-work" d="M98 108l20-20" stroke="#f3b23c" stroke-width="5" stroke-linecap="round"/>']
  ];
  var MUG = '<rect x="92" y="98" width="18" height="18" rx="3" fill="#ff9fc4"/><path d="M110 102q9 1 0 10" fill="none" stroke="#ff9fc4" stroke-width="3"/><path class="bw-steam" d="M97 94q-4-5 0-9M105 94q-4-5 0-9" fill="none" stroke="#ddd" stroke-width="1.6" stroke-linecap="round"/>';
  function prop(focus) {
    for (var i = 0; i < PROPS.length; i++) if (PROPS[i][0].test(focus || "")) return PROPS[i][1];
    return MUG;
  }

  var IDEAS = ["I\u2019m carving wax ring designs", "What should I do first today?", "Help me write a post", "How do I get more sales?"];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  window.Bear = function (host, ask) {
    host.className = "bear";
    host.innerHTML =
      '<div class="bear-head">' + face() + '<div><b>Walter</b><span class="bear-date"></span><p class="bear-tip">Waking up\u2026</p></div></div>' +
      '<p class="bear-focus" hidden></p>' +
      '<div class="bear-chat" aria-live="polite"></div>' +
      '<div class="bear-ideas"></div>' +
      '<form class="bear-form"><textarea rows="2" maxlength="1200" aria-label="Talk to Walter" placeholder="What are you working on today?"></textarea><button type="submit">Send</button></form>' +
      '<p class="bear-small"><button type="button" class="bear-forget">Start a fresh chat</button></p>' +
      '<h3>What people are saying</h3><div class="bear-said"></div>';
    var q = function (s) { return host.querySelector(s); };
    var box = q("textarea"), log = q(".bear-chat"), send = q(".bear-form button");
    var state = null, busy = false;

    function dress(focus) {
      var s = season(window.BearDate || new Date());
      q(".bw-hat").innerHTML = s.hat;
      q(".bw-air").innerHTML = s.air;
      q(".bw-prop").innerHTML = prop(focus);
    }
    dress("");

    function paint(d) {
      state = d;
      dress(d.focus);
      q(".bear-date").textContent = d.today;
      q(".bear-tip").textContent = d.tip || "Tell me what you are making and I will keep you company.";
      var f = q(".bear-focus");
      f.hidden = !d.focus;
      f.textContent = "Today: " + d.focus;
      box.placeholder = d.focus ? "Tell Walter how it is going\u2026" : "What are you working on today?";
      log.textContent = "";
      d.chat.forEach(function (m) { log.appendChild(el("p", m.role === "user" ? "me" : "her", m.content)); });
      log.scrollTop = log.scrollHeight;
      var said = q(".bear-said");
      said.textContent = "";
      var social = d.shop.social || { connected: false, comments: [] };
      social.comments.forEach(function (c) {
        var card = el("blockquote");
        var by = el("a", "bear-who", c.who + " \u00b7 " + c.where + " \u2197");
        if (/^https:/.test(c.link)) by.href = c.link;
        by.target = "_blank";
        by.rel = "noopener";
        card.appendChild(by);
        card.appendChild(el("p", "", c.text));
        said.appendChild(card);
      });
      d.shop.reviews.latest.slice(0, 3).forEach(function (r) {
        var card = el("blockquote");
        card.appendChild(el("span", "stars", "\u2605\u2605\u2605\u2605\u2605".slice(0, r.rating || 5)));
        card.appendChild(el("p", "", r.text));
        said.appendChild(card);
      });
      said.appendChild(el("p", "bear-small", d.shop.reviews.count + " Etsy reviews, " + d.shop.reviews.average + " average \u00b7 " +
        d.shop.hearts + " hearts \u00b7 " + d.shop.visits + " site visits. " +
        (social.trouble || (!social.connected ? "Facebook and Instagram comments are not connected yet." : social.comments.length ? "" : "No new social comments."))));
      var links = el("p", "bear-links");
      [["Instagram", "https://www.instagram.com/micknackstacks/"], ["TikTok", "https://www.tiktok.com/@micknack.stacks"],
       ["Facebook", "https://www.facebook.com/" + (social.pageId || "")], ["Pinterest", "https://www.pinterest.com/micknackstacks/"]].forEach(function (l) {
        var a = el("a", "", l[0]);
        a.href = l[1];
        a.target = "_blank";
        a.rel = "noopener";
        links.appendChild(a);
      });
      said.appendChild(links);
    }

    function call(extra, text) {
      if (busy) return;
      busy = true;
      send.disabled = true;
      host.classList.toggle("thinking", Boolean(text));
      var waiting = null;
      if (text) {
        log.appendChild(el("p", "me", text));
        waiting = log.appendChild(el("p", "her", "Walter is thinking\u2026"));
        log.scrollTop = log.scrollHeight;
      }
      ask(extra).then(paint).catch(function (err) {
        if (waiting) { waiting.textContent = err.message; box.value = text; }
        else q(".bear-tip").textContent = err.message;
      }).then(function () { busy = false; send.disabled = false; host.classList.remove("thinking"); });
    }

    function say(text) {
      text = text.trim();
      if (!text || busy) return;
      box.value = "";
      // The first thing said in a day is what the day is about.
      call({ what: "say", text: text, focus: Boolean(state && !state.focus && /\b(i\u2019m|i'm|im|i am|today|working|carving|making)\b/i.test(text)) }, text);
    }

    IDEAS.forEach(function (idea) {
      var b = el("button", "", idea);
      b.type = "button";
      b.addEventListener("click", function () { say(idea); });
      q(".bear-ideas").appendChild(b);
    });
    q("form").addEventListener("submit", function (e) { e.preventDefault(); say(box.value); });
    box.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); say(box.value); }
    });
    q(".bear-forget").addEventListener("click", function () {
      if (confirm("Clear the chat with Walter?")) call({ what: "forget" });
    });

    call({ what: "load" });
    return { refresh: function () { call({ what: "load" }); } };
  };
})();
