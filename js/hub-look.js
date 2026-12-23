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
  var fonts = document.fonts ? document.fonts.load('120px "Bagel Fat One"') : Promise.resolve();
  fonts.then(draw, draw);
})();
