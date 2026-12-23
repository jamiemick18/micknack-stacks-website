// Balloon lettering for the HUB: the name across the top, and a title for
// whichever tab is open. puff.js does the drawing.
(function () {
  var draw = function () {
    var names = document.querySelectorAll("[data-balloon]");
    for (var i = 0; i < names.length; i++) {
      var el = names[i];
      var art = window.puff(el.getAttribute("data-balloon"), 130, 900, i);
      art.className = "balloon-art";
      art.style.width = Math.min(art.width * 0.45, window.innerWidth - 40) + "px";
      el.setAttribute("aria-label", el.getAttribute("data-balloon"));
      el.replaceChildren(art);
    }

    var host = document.getElementById("page-title");
    var nav = document.querySelector("nav");
    var shown = "";
    var title = function () {
      var on = nav.querySelector(".on");
      if (!on) return;
      // The first piece of text only, so a tab's waiting count stays out of it.
      var word = on.firstChild.textContent.trim().toUpperCase();
      if (word === shown) return;
      shown = word;
      var art = window.puff(word, 120, 900, word.length);
      art.style.width = Math.min(art.width * 0.4, window.innerWidth - 40) + "px";
      host.setAttribute("aria-label", word);
      host.replaceChildren(art);
    };
    new MutationObserver(title).observe(nav, { subtree: true, attributes: true, attributeFilter: ["class"] });
    title();
  };
  // Every tab names its group. The bar shows the few groups; the row of tabs
  // shows only the pages inside the one you are in.
  var group = function () {
    var nav = document.querySelector("nav");
    var tabs = [].slice.call(nav.children);
    var bar = document.createElement("div");
    bar.className = "groups";
    var buttons = {};
    tabs.forEach(function (tab) {
      var name = tab.getAttribute("data-group");
      if (buttons[name]) return;
      var b = document.createElement("button");
      b.type = "button";
      b.appendChild(document.createTextNode(name));
      b.appendChild(document.createElement("span"));
      b.addEventListener("click", function () { tab.click(); window.scrollTo(0, 0); });
      bar.appendChild(b);
      buttons[name] = b;
    });
    nav.parentNode.insertBefore(bar, nav);

    var paint = function () {
      var on = nav.querySelector(".on");
      var here = (on || tabs[0]).getAttribute("data-group");
      var inside = 0;
      var waiting = {};
      tabs.forEach(function (tab) {
        var name = tab.getAttribute("data-group");
        tab.style.display = name === here ? "" : "none";
        if (name === here) inside++;
        var dot = tab.querySelector(".dot");
        if (dot && !dot.hidden) waiting[name] = (waiting[name] || 0) + Number(dot.textContent);
      });
      nav.style.display = inside > 1 ? "" : "none";
      for (var name in buttons) {
        buttons[name].classList.toggle("on", name === here);
        var count = buttons[name].lastChild;
        count.className = waiting[name] ? "dot" : "";
        count.textContent = waiting[name] || "";
      }
    };
    new MutationObserver(paint).observe(nav, {
      subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden"],
    });
    paint();
  };
  group();

  var fonts = document.fonts ? document.fonts.load('120px "Bagel Fat One"') : Promise.resolve();
  fonts.then(draw, draw);
})();
