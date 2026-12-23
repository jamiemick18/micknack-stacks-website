// Walter, the grandpa bear on the HUB home page. Both HUBs use this file;
// each passes in its own way of asking the worker.
(function () {
  var FACE =
    '<svg viewBox="0 0 120 120" role="img" aria-label="Walter the bear">' +
    '<circle cx="30" cy="34" r="19" fill="#8a5a44"/><circle cx="90" cy="34" r="19" fill="#8a5a44"/>' +
    '<circle cx="30" cy="34" r="10" fill="#ff9fc4"/><circle cx="90" cy="34" r="10" fill="#ff9fc4"/>' +
    '<circle cx="60" cy="66" r="42" fill="#a06b50"/>' +
    '<ellipse cx="60" cy="82" rx="24" ry="19" fill="#f3d7c2"/>' +
    '<circle cx="43" cy="60" r="6" fill="#1c0f1a"/><circle cx="77" cy="60" r="6" fill="#1c0f1a"/>' +
    '<circle cx="45" cy="58" r="2" fill="#fff"/><circle cx="79" cy="58" r="2" fill="#fff"/>' +
    '<circle cx="31" cy="75" r="6" fill="#ff9fc4" opacity=".55"/><circle cx="89" cy="75" r="6" fill="#ff9fc4" opacity=".55"/>' +
    '<path d="M52 72q8-5 16 0-2 8-8 8t-8-8z" fill="#3a2119"/>' +
    '<path d="M60 80v6M60 86q-6 6-11 1M60 86q6 6 11 1" stroke="#3a2119" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<path d="M34 48q9-7 18-1M68 47q9-6 18 1" stroke="#f4eee9" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<g stroke="#f3c56b" stroke-width="2.5" fill="none"><circle cx="43" cy="62" r="11"/><circle cx="77" cy="62" r="11"/><path d="M54 60q6-4 12 0"/></g></svg>';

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
