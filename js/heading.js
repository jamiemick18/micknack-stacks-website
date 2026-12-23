// "The Collection" in the same bubble lettering as the HUB. The words stay in
// the page for search and screen readers; only the drawing changes.
(function () {
  var el = document.querySelector("[data-balloon]");
  if (!el || !window.puff || !document.fonts) return;
  document.fonts.load('130px "Bagel Fat One"').then(function () {
    var art = window.puff(el.getAttribute("data-balloon"), 130, 1100, 1);
    art.setAttribute("aria-hidden", "true");
    art.style.cssText = "display:block;width:min(100%,520px);height:auto;margin:0 auto";
    var words = document.createElement("span");
    words.textContent = el.textContent;
    words.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)";
    el.textContent = "";
    el.append(words, art);
  });
})();
