// Walter, the grandpa bear on the HUB home page. Both HUBs use this file;
// each passes in its own way of asking the worker.
(function () {
  // A grizzled old bear: shaded shapes with fur drawn strand by strand. The
  // strands come from a fixed seed, so Walter looks the same every time.
  function face() {
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function fur(cx, cy, rx, ry, n, colors, len, flow) {
      var paths = colors.map(function () { return ""; });
      for (var i = 0; i < n; i++) {
        var t = rnd() * Math.PI * 2, d = Math.sqrt(rnd());
        var x = cx + Math.cos(t) * d * rx, y = cy + Math.sin(t) * d * ry;
        var a = Math.atan2(y - flow[1], x - flow[0]) + (rnd() - 0.5) * 0.7, l = len * (0.6 + rnd());
        paths[Math.floor(rnd() * colors.length)] += "M" + x.toFixed(1) + " " + y.toFixed(1) +
          "l" + (Math.cos(a) * l).toFixed(1) + " " + (Math.sin(a) * l).toFixed(1);
      }
      return paths.map(function (p, i) {
        return '<path d="' + p + '" stroke="' + colors[i] + '" stroke-width=".5" stroke-opacity=".65" stroke-linecap="round" fill="none"/>';
      }).join("");
    }
    function shade(id, inner, outer) {
      return '<radialGradient id="' + id + '" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="' + inner +
        '"/><stop offset="1" stop-color="' + outer + '"/></radialGradient>';
    }
    var coat = ["#3b2417", "#6e4a31", "#9a7354", "#c2a58a"], muzzle = ["#8a6a4e", "#b89672", "#d8c3a4"];
    var head = "M60 20C83 20 98 35 101 55C104 68 108 75 103 85C97 101 82 112 60 113C38 112 23 101 17 85C12 75 16 68 19 55C22 35 37 20 60 20Z";
    return '<svg viewBox="0 0 120 120" role="img" aria-label="Walter the bear"><defs>' +
      shade("wcoat", "#8b6243", "#3f271a") + shade("wmuz", "#cbb08c", "#8d6b4c") + shade("wear", "#5d3d2c", "#2a170f") +
      "</defs>" +
      [27, 93].map(function (x) {
        return '<circle cx="' + x + '" cy="30" r="16" fill="url(#wcoat)"/>' + fur(x, 30, 17, 17, 170, coat, 2.4, [x, 38]) +
          '<ellipse cx="' + x + '" cy="31" rx="8" ry="9" fill="url(#wear)"/>' + fur(x, 33, 7, 7, 28, ["#8a6a4e", "#b89672"], 2.6, [x, 40]);
      }).join("") +
      '<path d="' + head + '" fill="url(#wcoat)"/>' + fur(60, 66, 43, 46, 900, coat, 2.9, [60, 72]) + fur(60, 66, 42, 45, 900, coat, 2.4, [60, 72]) +
      // brow ridge and eye sockets
      '<g fill="#2c1a10" opacity=".45"><ellipse cx="42" cy="58" rx="10" ry="7"/><ellipse cx="78" cy="58" rx="10" ry="7"/></g>' +
      fur(42, 48, 12, 4, 60, ["#b7a089", "#d9ccbc", "#8d7058"], 3.6, [56, 62]) +
      fur(78, 48, 12, 4, 60, ["#b7a089", "#d9ccbc", "#8d7058"], 3.6, [64, 62]) +
      // long muzzle
      '<path d="M60 56C69 57 70 68 76 76C86 88 77 104 60 104C43 104 34 88 44 76C50 68 51 57 60 56Z" fill="url(#wmuz)"/>' +
      fur(60, 86, 19, 17, 260, muzzle, 2.6, [60, 76]) + fur(60, 101, 16, 7, 90, ["#d8d0c4", "#b9ac9c"], 2.8, [60, 82]) +
      [43, 77].map(function (x) {
        return '<ellipse cx="' + x + '" cy="59" rx="4" ry="3.1" fill="#140a05"/><ellipse cx="' + x + '" cy="59.4" rx="2.4" ry="2.1" fill="#4a2410"/>' +
          '<circle cx="' + x + '" cy="59.4" r="1.4" fill="#0b0503"/><circle cx="' + (x + 1.2) + '" cy="58.1" r=".8" fill="#fff" opacity=".9"/>' +
          '<path d="M' + (x - 5) + " 57.4Q" + x + " 53.4 " + (x + 5) + ' 57.4" stroke="#2a170d" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
      }).join("") +
      // nose and mouth
      '<path d="M49 77C51 71 69 71 71 77C70 83 64 87 60 87C56 87 50 83 49 77Z" fill="#1b100c"/>' +
      '<ellipse cx="60" cy="75.5" rx="7" ry="1.9" fill="#fff" opacity=".18"/>' +
      '<g fill="#000"><ellipse cx="54" cy="79" rx="2.3" ry="1.6"/><ellipse cx="66" cy="79" rx="2.3" ry="1.6"/></g>' +
      '<path d="M60 87v6M50 96q5 0 10-3q5 3 10 3" stroke="#2a170f" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      // gold spectacles
      '<g stroke="#e0b45c" stroke-width="1.7" fill="none"><g fill="#fff" fill-opacity=".07"><circle cx="43" cy="61" r="10.5"/><circle cx="77" cy="61" r="10.5"/></g>' +
      '<path d="M53.5 59q6.500-4.500 13 0M32.500 60L19 53M87.500 60L101 53"/></g></svg>';
  }
  var FACE = face();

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
      '<div class="bear-head">' + FACE + '<div><b>Walter</b><span class="bear-date"></span><p class="bear-tip">Waking up\u2026</p></div></div>' +
      '<p class="bear-focus" hidden></p>' +
      '<div class="bear-chat" aria-live="polite"></div>' +
      '<div class="bear-ideas"></div>' +
      '<form class="bear-form"><textarea rows="2" maxlength="1200" aria-label="Talk to Walter" placeholder="What are you working on today?"></textarea><button type="submit">Send</button></form>' +
      '<p class="bear-small"><button type="button" class="bear-forget">Start a fresh chat</button></p>' +
      '<h3>What people are saying</h3><div class="bear-said"></div>';
    var q = function (s) { return host.querySelector(s); };
    var box = q("textarea"), log = q(".bear-chat"), send = q(".bear-form button");
    var state = null, busy = false;

    function paint(d) {
      state = d;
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
      var waiting = null;
      if (text) {
        log.appendChild(el("p", "me", text));
        waiting = log.appendChild(el("p", "her", "Walter is thinking\u2026"));
        log.scrollTop = log.scrollHeight;
      }
      ask(extra).then(paint).catch(function (err) {
        if (waiting) { waiting.textContent = err.message; box.value = text; }
        else q(".bear-tip").textContent = err.message;
      }).then(function () { busy = false; send.disabled = false; });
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
