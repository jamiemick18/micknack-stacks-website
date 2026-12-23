// A few headings in the same bubble lettering as the HUB. The words stay in the
// page for search and screen readers; only the drawing changes. Kept to a soft
// handful on purpose: add a title here to include it.
(function () {
  var TITLES = ["The Collection", "Kind words", "Alpenglow", "Favorited items", "How does it wear?", "Thank you"];
  if (!window.puff || !document.fonts) return;
  document.fonts.load('130px "Bagel Fat One"').then(function () {
    function paint() {
      document.querySelectorAll(".section-heading:not([data-puffed])").forEach(function (el) {
        var text = el.textContent.trim();
        if (TITLES.indexOf(text) < 0) return;
        el.setAttribute("data-puffed", "");
        var art = window.puff(text, 130, 1400, 1);
        // The Collection leads; the others sit a size down.
        var width = Math.round(art.width * (text === "The Collection" ? 0.56 : 0.42));
        var left = el.style.textAlign === "left";
        art.setAttribute("aria-hidden", "true");
        art.style.cssText = "display:block;width:min(100%," + width + "px);height:auto;margin:0 " + (left ? "0" : "auto");
        var words = document.createElement("span");
        words.textContent = text;
        words.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)";
        el.textContent = "";
        el.append(words, art);
      });
    }
    paint();
    // Reviews are drawn after the page loads.
    new MutationObserver(paint).observe(document.body, { childList: true, subtree: true });
  });
})();
