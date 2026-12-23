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
      '<g class="bw-shades"></g>' +
      '<g class="bw-hat"></g></g><g class="bw-prop"></g><g class="bw-air"></g></svg>';
  }

  // Hats and tools are painted on canvas like his coat: shading first, then the
  // grain of the thing, fur, felt, straw, knit, steel, wax or card.
  var kept = {};
  function layer(key, draw) {
    if (!kept[key]) {
      var c = document.createElement("canvas");
      c.width = 528; c.height = 536;
      var x = c.getContext("2d");
      x.scale(4, 4); x.translate(6, 14); x.lineCap = "round";
      var seed = 5 + key.length;
      draw(x, function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; });
      kept[key] = '<image href="' + c.toDataURL() + '" x="-6" y="-14" width="132" height="134"/>';
    }
    return kept[key];
  }
  function ramp(x, x0, y0, x1, y1, colours) {
    var g = x.createLinearGradient(x0, y0, x1, y1);
    colours.forEach(function (c, i) { g.addColorStop(i / (colours.length - 1), c); });
    return g;
  }
  function ball(x, cx, cy, r, colours) {
    var g = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    colours.forEach(function (c, i) { g.addColorStop(i / (colours.length - 1), c); });
    return g;
  }
  function solid(x, path, fill) {
    x.save();
    x.shadowColor = "rgba(0,0,0,.55)"; x.shadowBlur = 8; x.shadowOffsetY = 4;
    x.fillStyle = fill; x.beginPath(); path(x); x.fill();
    x.restore();
  }
  // short strokes scattered inside a shape
  function grain(x, rnd, path, box, n, colours, len, width, angle) {
    x.save(); x.beginPath(); path(x); x.clip(); x.lineWidth = width;
    for (var i = 0; i < n; i++) {
      var px = box[0] + rnd() * box[2], py = box[1] + rnd() * box[3], a = angle == null ? rnd() * 7 : angle + (rnd() - 0.5) * 0.5;
      x.strokeStyle = colours[Math.floor(rnd() * colours.length)];
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); x.stroke();
    }
    x.restore();
  }
  // loose fibres around an ellipse, for fur trim and pompoms
  function fluff(x, rnd, cx, cy, rx, ry, n, len) {
    x.fillStyle = ball(x, cx, cy, Math.max(rx, ry) * 1.2, ["#ffffff", "#e9e3da", "#b9b0a6"]);
    x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill();
    x.lineWidth = 0.35;
    for (var i = 0; i < n; i++) {
      var t = rnd() * 7, d = Math.sqrt(rnd()), px = cx + Math.cos(t) * d * rx, py = cy + Math.sin(t) * d * ry, a = t + (rnd() - 0.5) * 1.6;
      var shade = Math.floor(205 + rnd() * 50 - Math.max(0, py - cy) * 5);
      x.strokeStyle = "rgba(" + shade + "," + (shade - 4) + "," + (shade - 10) + ",.85)";
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * len * rnd(), py + Math.sin(a) * len * rnd()); x.stroke();
    }
  }
  function oval(cx, cy, rx, ry) { return function (x) { x.ellipse(cx, cy, rx, ry, 0, 0, 7); }; }
  function box(a, b, w, h, r) { return function (x) { x.roundRect(a, b, w, h, r); }; }

  var HATS = {
    santa: function (x, rnd) {
      var cap = function (c) { c.moveTo(33, 27); c.bezierCurveTo(38, 2, 55, -9, 76, -5); c.bezierCurveTo(94, -1, 103, 10, 103, 27); c.lineTo(93, 24); c.bezierCurveTo(90, 12, 86, 10, 82, 10); c.bezierCurveTo(86, 16, 87, 22, 87, 27); c.closePath(); };
      solid(x, cap, ramp(x, 35, -5, 98, 28, ["#8e0a18", "#e0202f", "#a80f1e", "#5f0610"]));
      grain(x, rnd, cap, [30, -10, 76, 40], 2600, ["rgba(255,120,120,.35)", "rgba(40,0,0,.35)"], 1.1, 0.25);
      x.strokeStyle = "rgba(50,0,5,.45)"; x.lineWidth = 1.6;
      [[52, 22, 62, 2, 80, -2], [66, 24, 74, 10, 88, 6]].forEach(function (f) { x.beginPath(); x.moveTo(f[0], f[1]); x.quadraticCurveTo(f[2], f[3], f[4], f[5]); x.stroke(); });
      for (var i = 0; i < 13; i++) fluff(x, rnd, 33 + i * 4.6, 27 + Math.sin(i) * 0.6, 4.6, 4.8, 150, 2.4);
      fluff(x, rnd, 101, 30, 7, 7, 420, 3.4);
    },
    party: function (x, rnd) {
      var cone = function (c) { c.moveTo(45, 26); c.lineTo(61.5, -11); c.lineTo(77, 26); c.quadraticCurveTo(61, 32, 45, 26); };
      solid(x, cone, ramp(x, 45, 0, 77, 0, ["#4b2a86", "#d9b6ff", "#8a55d0", "#3d1f70"]));
      x.save(); x.beginPath(); cone(x); x.clip();
      for (var s = -8; s < 32; s += 9) { x.strokeStyle = ramp(x, 45, s, 77, s, ["#8a6420", "#ffe7a3", "#a67c2a"]); x.lineWidth = 3; x.beginPath(); x.moveTo(40, s + 8); x.lineTo(82, s - 6); x.stroke(); }
      x.restore();
      grain(x, rnd, cone, [44, -12, 34, 44], 500, ["rgba(255,255,255,.7)"], 0.5, 0.5);
      x.lineWidth = 0.5;
      for (var i = 0; i < 260; i++) { var a = rnd() * 7, l = 3 + rnd() * 4; x.strokeStyle = ["#ff9fc4", "#ffd1e3", "#d0487f"][Math.floor(rnd() * 3)]; x.beginPath(); x.moveTo(61.5, -11); x.lineTo(61.5 + Math.cos(a) * l, -11 + Math.sin(a) * l); x.stroke(); }
    },
    beanie: function (x, rnd) {
      var crown = function (c) { c.moveTo(31, 29); c.bezierCurveTo(31, 6, 45, -3, 60, -3); c.bezierCurveTo(76, -3, 89, 6, 89, 29); c.closePath(); };
      var cuff = box(28, 22, 64, 11, 5);
      function knit(path, top, bottom) {
        x.save(); x.beginPath(); path(x); x.clip(); x.lineWidth = 1.1;
        for (var row = top; row < bottom; row += 2.6) for (var col = 26; col < 96; col += 3.1) {
          var bend = (col - 60) * (col - 60) * 0.002;
          x.strokeStyle = rnd() < 0.5 ? "rgba(214,160,226,.55)" : "rgba(52,22,62,.55)";
          x.beginPath(); x.moveTo(col, row + bend); x.lineTo(col + 1.5, row + 2.4 + bend); x.lineTo(col + 3, row + bend); x.stroke();
        }
        x.restore();
      }
      solid(x, crown, ball(x, 60, 14, 34, ["#a870b8", "#7a4a8c", "#3f2249"])); knit(crown, -5, 30);
      solid(x, cuff, ramp(x, 28, 22, 28, 33, ["#b27cc2", "#6d3f7e"])); knit(cuff, 22, 34);
      fluff(x, rnd, 60, -3, 7, 6.5, 380, 3.2);
    },
    witch: function (x, rnd) {
      var cone = function (c) { c.moveTo(37, 26); c.bezierCurveTo(48, 16, 56, -2, 66, -13); c.quadraticCurveTo(64, -3, 72, 2); c.bezierCurveTo(74, 12, 78, 20, 83, 26); c.closePath(); };
      var brim = oval(60, 27, 42, 6.5);
      solid(x, brim, ramp(x, 18, 22, 100, 33, ["#120a1c", "#3d2a56", "#150c20"])); grain(x, rnd, brim, [18, 20, 84, 14], 1200, ["rgba(150,120,190,.25)", "rgba(0,0,0,.4)"], 1, 0.3);
      solid(x, cone, ramp(x, 40, 0, 80, 20, ["#150c20", "#4a3368", "#1a0f28"])); grain(x, rnd, cone, [36, -14, 48, 42], 1500, ["rgba(160,130,200,.25)", "rgba(0,0,0,.4)"], 1, 0.3);
      solid(x, function (c) { c.moveTo(43, 18); c.quadraticCurveTo(60, 23, 79, 18); c.lineTo(82, 24); c.quadraticCurveTo(60, 30, 39, 24); c.closePath(); }, ramp(x, 40, 0, 82, 0, ["#8a3d00", "#ffa13b", "#a84c00"]));
      x.strokeStyle = ramp(x, 54, 17, 66, 28, ["#fff0b0", "#b98a22", "#ffe38a"]); x.lineWidth = 1.8; x.strokeRect(55, 19, 10, 8);
    },
    straw: function (x, rnd) {
      var brim = oval(60, 26, 45, 8), crown = function (c) { c.moveTo(38, 26); c.bezierCurveTo(39, -2, 81, -2, 82, 26); c.quadraticCurveTo(60, 31, 38, 26); };
      function weave(path, b) {
        grain(x, rnd, path, b, 900, ["#f4d998", "#a77b32", "#d5ad60"], 3.6, 0.55, 0.45);
        grain(x, rnd, path, b, 900, ["#f8e4ae", "#8f682a", "#cfa557"], 3.6, 0.55, 2.7);
      }
      solid(x, brim, ramp(x, 20, 20, 100, 34, ["#8d6628", "#e2bc72", "#94692b"])); weave(brim, [13, 16, 94, 20]);
      grain(x, rnd, brim, [13, 16, 94, 20], 0, [], 0, 0);
      solid(x, crown, ball(x, 58, 10, 28, ["#f2d594", "#c89b50", "#7a561f"])); weave(crown, [36, -2, 48, 34]);
      var band = function (c) { c.moveTo(39, 19); c.quadraticCurveTo(60, 24, 81, 19); c.lineTo(82, 25); c.quadraticCurveTo(60, 31, 38, 25); c.closePath(); };
      solid(x, band, ramp(x, 38, 0, 82, 0, ["#6d1f40", "#d26890", "#7c2849"]));
    },
    flowers: function (x, rnd) {
      [28, 40, 53, 66, 80, 91].forEach(function (lx, i) {
        var leaf = function (c) { c.ellipse(lx, 26 - (i % 3) * 2, 7, 2.8, (i % 2 ? 0.6 : -0.6), 0, 7); };
        solid(x, leaf, ramp(x, lx - 7, 20, lx + 7, 30, ["#254d22", "#6fae52", "#2f5f29"]));
      });
      [34, 47, 60, 73, 86].forEach(function (cx, i) {
        var cy = 25 - (i === 2 ? 7 : i % 2 ? 4 : 0), pink = i % 2 === 0;
        for (var p = 0; p < 8; p++) {
          var a = p / 8 * 6.283 + i;
          solid(x, function (c) { c.ellipse(cx + Math.cos(a) * 4, cy + Math.sin(a) * 4, 4.2, 2.3, a, 0, 7); }, ball(x, cx, cy, 8, pink ? ["#c23a6c", "#ff8fb8", "#ffd9e6"] : ["#d8a82c", "#ffe9a0", "#fffaf0"]));
        }
        x.fillStyle = ball(x, cx, cy, 2.8, ["#ffe27a", "#d98e16", "#7a4a08"]); x.beginPath(); x.arc(cx, cy, 2.6, 0, 7); x.fill();
        grain(x, rnd, oval(cx, cy, 2.6, 2.6), [cx - 3, cy - 3, 6, 6], 40, ["#fff1a8", "#6d3f05"], 0.4, 0.5);
      });
    }
  };

  function hat(name) { return name ? layer("hat-" + name, HATS[name]) : ""; }

  function steel(x, a, b, c, d, w) {
    x.strokeStyle = ramp(x, a - 2, b - 2, a + 3, b + 3, ["#5d626b", "#f4f6fa", "#8b919c"]); x.lineWidth = w;
    x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke();
  }
  function moving(cls, key, draw) { return '<g class="' + cls + '">' + layer(key, draw) + "</g>"; }

  // Wraparound shades in the colours of the time of year. Frame, then lens.
  var SHADES = {
    christmas: [["#c1121f", "#ff4a55", "#8e0a18"], ["#0f5c34", "#3fbf73", "#f2c94c"], "candy"],
    newyear: [["#8a6420", "#ffe7a3", "#a67c2a"], ["#2b1b5e", "#9b6bff", "#ffd27a"]],
    valentine: [["#a3103a", "#ff5c8a", "#8c0d32"], ["#ff9fc4", "#ff3d77", "#7a1246"], "heart"],
    stpatrick: [["#1d6b34", "#7fe08a", "#155427"], ["#f7e27a", "#4fbf5a", "#0f5c34"]],
    july: [["#1f3fa8", "#f4f6ff", "#c1121f"], ["#1f3fa8", "#7b5ad6", "#ff4a55"]],
    halloween: [["#0c0a10", "#3a3344", "#0c0a10"], ["#ffb02e", "#ff6a00", "#5b1a8a"]],
    autumn: [["#3a1d0a", "#b06a2c", "#2a1406"], ["#ffd58a", "#c96a1a", "#5a2708"], "tortoise"],
    winter: [["#10131a", "#4a5262", "#10131a"], ["#ffe27a", "#ff6a3d", "#b02a8f", "#2b3fbf"], "goggles"],
    spring: [["#4fc4a8", "#c9fff0", "#2f9c84"], ["#fff0b8", "#ff9fc4", "#8ec5ff"]],
    summer: [["#d60f6f", "#ff5cab", "#c40a62"], ["#35f0e0", "#4a6bff", "#d63ad8", "#ffb02e"]]
  };
  function shades(name) {
    var p = SHADES[name], style = p[2];
    return layer("shades-" + name, function (x, rnd) {
      var frame = ramp(x, 20, 46, 100, 62, p[0]);
      if (style === "goggles") return snow(x, rnd, frame, p[1]);
      function lens(c) {
        if (style === "heart") {
          [43, 77].forEach(function (m) {
            c.moveTo(m, 72); c.bezierCurveTo(m - 20, 61, m - 14, 47, m, 55); c.bezierCurveTo(m + 14, 47, m + 20, 61, m, 72);
          });
        } else {
          c.moveTo(29, 53); c.quadraticCurveTo(60, 45, 91, 53); c.quadraticCurveTo(92, 66, 82, 70); c.quadraticCurveTo(72, 73, 66, 66);
          c.quadraticCurveTo(63, 61, 60, 61); c.quadraticCurveTo(57, 61, 54, 66); c.quadraticCurveTo(48, 73, 38, 70); c.quadraticCurveTo(28, 66, 29, 53);
        }
      }
      x.strokeStyle = frame; x.lineWidth = 3.4;
      x.beginPath(); x.moveTo(31, 55); x.lineTo(17, 50); x.moveTo(89, 55); x.lineTo(103, 50); x.stroke();
      solid(x, lens, ramp(x, 30, 50, 90, 72, p[1]));
      x.save(); x.beginPath(); lens(x); x.clip();
      x.fillStyle = ramp(x, 0, 48, 0, 72, ["rgba(0,0,0,.45)", "rgba(0,0,0,0)", "rgba(255,255,255,.18)"]); x.fillRect(20, 40, 80, 36);
      x.fillStyle = "rgba(255,255,255,.38)";
      [[38, 9], [49, 3]].forEach(function (g) { x.beginPath(); x.moveTo(g[0], 52); x.lineTo(g[0] + g[1], 52); x.lineTo(g[0] + g[1] - 13, 74); x.lineTo(g[0] - 13, 74); x.fill(); });
      x.restore();
      function rim() {
        x.beginPath();
        if (style === "heart") { lens(x); x.moveTo(52, 57); x.quadraticCurveTo(60, 52, 68, 57); }
        else { x.moveTo(28, 53); x.quadraticCurveTo(60, 43, 92, 53); }
        x.stroke();
      }
      x.save();
      x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 6; x.shadowOffsetY = 3;
      x.strokeStyle = frame; x.lineWidth = style === "heart" ? 3 : 5; rim();
      x.restore();
      if (style === "candy") { x.save(); x.strokeStyle = "#fff"; x.lineWidth = 5; x.setLineDash([3, 4]); x.lineCap = "butt"; rim(); x.restore(); }
      if (style === "tortoise") grain(x, rnd, function (c) { c.rect(16, 42, 88, 14); }, [28, 45, 64, 10], 0, [], 0, 0);
      if (style === "tortoise") for (var i = 0; i < 55; i++) {
        var t = rnd(), px = 28 + 64 * t, py = 53 - 20 * t * (1 - t);
        x.fillStyle = rnd() < 0.5 ? "rgba(25,10,2,.75)" : "rgba(226,160,80,.7)";
        x.beginPath(); x.ellipse(px, py + (rnd() - 0.5) * 3, 0.8 + rnd() * 1.4, 0.7 + rnd(), rnd() * 3, 0, 7); x.fill();
      }
      x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 0.8;
      x.beginPath(); x.moveTo(34, 50); x.quadraticCurveTo(46, 46.5, 57, 46.3); x.stroke();
      [31.5, 88.5].forEach(function (m) { x.fillStyle = ball(x, m, 53.5, 2.4, ["#fffbe0", "#e8b83a", "#7a5410"]); x.beginPath(); x.arc(m, 53.5, 2, 0, 7); x.fill(); });
    });
  }

  // Snow goggles: a wide woven strap, foam padding, one big mirrored lens.
  function snow(x, rnd, frame, colours) {
    [[9, 30, 52], [90, 111, 52]].forEach(function (side) {
      var strap = box(side[0], side[2], side[1] - side[0], 13, 2);
      solid(x, strap, ramp(x, 0, 52, 0, 65, ["#2f7fc4", "#1b4f86", "#10304f"]));
      grain(x, rnd, strap, [side[0], 52, side[1] - side[0], 13], 260, ["rgba(255,255,255,.3)", "rgba(0,0,0,.4)"], 1.6, 0.35, 0);
      x.strokeStyle = "rgba(255,255,255,.8)"; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(side[0], 58.5); x.lineTo(side[1], 58.5); x.stroke();
    });
    function shell(c) {
      c.moveTo(24, 52); c.quadraticCurveTo(26, 42, 40, 42); c.quadraticCurveTo(60, 39, 80, 42); c.quadraticCurveTo(94, 42, 96, 52);
      c.quadraticCurveTo(98, 70, 84, 74); c.quadraticCurveTo(72, 77, 66, 69); c.quadraticCurveTo(60, 63, 54, 69);
      c.quadraticCurveTo(48, 77, 36, 74); c.quadraticCurveTo(22, 70, 24, 52);
    }
    function lens(c) {
      c.moveTo(28, 52.500); c.quadraticCurveTo(30, 46, 41, 46); c.quadraticCurveTo(60, 43.500, 79, 46); c.quadraticCurveTo(90, 46, 92, 52.500);
      c.quadraticCurveTo(93, 67, 83, 70); c.quadraticCurveTo(73, 72, 67, 65); c.quadraticCurveTo(60, 58, 53, 65);
      c.quadraticCurveTo(47, 72, 37, 70); c.quadraticCurveTo(27, 67, 28, 52.500);
    }
    solid(x, shell, frame);
    grain(x, rnd, shell, [22, 39, 76, 38], 900, ["rgba(255,255,255,.12)", "rgba(0,0,0,.35)"], 0.6, 0.5);
    solid(x, lens, ramp(x, 30, 46, 90, 72, colours));
    x.save(); x.beginPath(); lens(x); x.clip();
    // snowy peaks reflected in the mirror
    x.fillStyle = "rgba(20,25,70,.45)"; x.beginPath(); x.moveTo(28, 68); x.lineTo(42, 56); x.lineTo(50, 63); x.lineTo(63, 52); x.lineTo(76, 64); x.lineTo(83, 58); x.lineTo(93, 68); x.lineTo(93, 74); x.lineTo(28, 74); x.fill();
    x.fillStyle = "rgba(240,250,255,.75)"; [[42, 56], [63, 52], [83, 58]].forEach(function (p) { x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0] + 4, p[1] + 3.5); x.lineTo(p[0] - 4, p[1] + 3.5); x.fill(); });
    x.fillStyle = "rgba(255,255,255,.35)";
    [[40, 10], [53, 3]].forEach(function (g) { x.beginPath(); x.moveTo(g[0], 43); x.lineTo(g[0] + g[1], 43); x.lineTo(g[0] + g[1] - 16, 74); x.lineTo(g[0] - 16, 74); x.fill(); });
    x.restore();
    x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 0.8; x.beginPath(); lens(x); x.stroke();
  }

  function season(now) {
    var md = (now.getMonth() + 1) * 100 + now.getDate();
    function drift(mark, colour, spots) {
      return (spots || [-2, 8, 104, 116, 20, 96]).map(function (p, i) {
        var at = 'class="bw-fall" style="animation-delay:-' + (i * 0.9) + 's" fill="' + colour + '"';
        return mark ? "<text " + at + ' x="' + p + '" y="0" font-size="7">' + mark + "</text>"
          : "<circle " + at + ' cx="' + p + '" cy="0" r="' + (1 + (i % 3) * 0.5) + '" opacity=".85" filter="blur(.6px)"/>';
      }).join("");
    }
    if (md >= 1227 || md <= 102) return { shades: "newyear", hat: hat("party"), air: drift("\u2726", "#ffd27a") };
    if (md >= 1201) return { shades: "christmas", hat: hat("santa"), air: drift("", "#eef5ff") };
    if (md >= 201 && md <= 214) return { shades: "valentine", hat: hat("flowers"), air: drift("\u2665", "#ff6fa5") };
    if (md >= 314 && md <= 317) return { shades: "stpatrick", hat: hat("flowers"), air: drift("\u2618", "#6fcf7c") };
    if (md >= 701 && md <= 704) return { shades: "july", hat: hat("straw"), air: drift("\u2605", "#ff6f6f") };
    if (md >= 1001 && md <= 1031) return { shades: "halloween", hat: hat("witch"), air: drift("", "#ff8a2b", [4, 110]) };
    if (md >= 1101 && md <= 1130) return { shades: "autumn", hat: hat("beanie"), air: drift("\u2767", "#e08a3c") };
    if (md >= 103 && md <= 319) return { shades: "winter", hat: hat("beanie"), air: drift("", "#eef5ff") };
    if (md <= 620) return { shades: "spring", hat: hat("flowers"), air: drift("\u273f", "#ffc3da", [4, 110]) };
    if (md <= 922) return { shades: "summer", hat: hat("straw"), air: "" };
    return { shades: "autumn", hat: "", air: drift("\u2767", "#e08a3c") };
  }

  // What he is busy with, from what Jamie says today is about.
  var PROPS = [
    [/cast|torch|burnout|melt|solder/i, function () {
      return layer("crucible", function (x, rnd) {
        var pot = function (c) { c.moveTo(87, 99); c.lineTo(113, 99); c.quadraticCurveTo(111, 116, 100, 117); c.quadraticCurveTo(89, 116, 87, 99); };
        solid(x, pot, ramp(x, 87, 0, 113, 0, ["#6e655c", "#e8e0d2", "#8d8276"])); grain(x, rnd, pot, [86, 98, 28, 20], 500, ["rgba(0,0,0,.3)", "rgba(255,255,255,.3)"], 0.4, 0.6);
        x.fillStyle = ball(x, 100, 99, 13, ["#fff3b0", "#ff9a1f", "#8a2a00"]); x.beginPath(); x.ellipse(100, 99, 12, 3.4, 0, 0, 7); x.fill();
      }) + moving("bw-flame", "flame", function (x) {
        x.filter = "blur(2.5px)";
        [[13, 26, "rgba(255,90,20,.75)"], [8, 18, "rgba(255,170,40,.9)"], [4, 10, "rgba(255,250,210,1)"]].forEach(function (f) {
          x.fillStyle = f[2]; x.beginPath(); x.moveTo(100, 99 - f[1]); x.bezierCurveTo(100 + f[0], 99 - f[1] * 0.45, 100 + f[0] * 0.7, 100, 100, 99); x.bezierCurveTo(100 - f[0] * 0.7, 100, 100 - f[0], 99 - f[1] * 0.45, 100, 99 - f[1]); x.fill();
        });
      });
    }],
    [/carv|wax|ring|sculpt/i, function () {
      return layer("wax", function (x, rnd) {
        var ring = function (c) { c.ellipse(97, 103, 15, 13, 0, 0, 7); c.moveTo(105, 102); c.ellipse(97, 102, 8, 6.5, 0, 0, 7, true); };
        solid(x, ring, ramp(x, 84, 90, 110, 118, ["#9fe0cf", "#3f9c88", "#175044"]));
        grain(x, rnd, ring, [81, 89, 33, 29], 260, ["rgba(255,255,255,.35)", "rgba(0,40,30,.35)"], 1.6, 0.3, 0.3);
        x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = 1.2; x.beginPath(); x.ellipse(97, 103, 12, 10, 0, 3.5, 4.7); x.stroke();
        for (var i = 0; i < 14; i++) { x.fillStyle = rnd() < 0.5 ? "#6cc3ad" : "#a5e4d4"; x.beginPath(); x.ellipse(82 + rnd() * 34, 116 + rnd() * 3, 1.4, 0.6, rnd() * 3, 0, 7); x.fill(); }
      }) + moving("bw-work", "graver", function (x, rnd) {
        steel(x, 103, 94, 113, 83, 2.2);
        solid(x, function (c) { c.moveTo(111, 81); c.bezierCurveTo(112, 72, 121, 66, 125, 71); c.bezierCurveTo(128, 75, 121, 84, 115, 85); c.closePath(); }, ramp(x, 111, 70, 124, 84, ["#c98d52", "#8a5527", "#4d2c10"]));
        grain(x, rnd, oval(119, 76, 8, 8), [110, 68, 18, 18], 50, ["rgba(50,25,5,.5)"], 4, 0.3, -0.8);
        steel(x, 112, 81, 115, 84.5, 3);
      });
    }],
    [/photo|film|video|reel|camera|picture/i, function () {
      return layer("camera", function (x, rnd) {
        solid(x, box(90, 86, 13, 9, 2), ramp(x, 90, 86, 90, 95, ["#d8dbe2", "#6e737d"]));
        var body = box(83, 92, 39, 25, 4);
        solid(x, body, ramp(x, 83, 92, 83, 117, ["#4a4a55", "#1b1b21"])); grain(x, rnd, body, [83, 98, 39, 19], 700, ["rgba(255,255,255,.14)", "rgba(0,0,0,.5)"], 0.5, 0.7);
        solid(x, box(83, 92, 39, 6, 3), ramp(x, 83, 92, 122, 98, ["#9aa0ab", "#f2f4f8", "#7b818c"]));
        [[11, ["#f0f2f6", "#5a5f69"]], [9, ["#15151a", "#33333c"]], [6.5, ["#8ec5ff", "#1b3f7a", "#050b18"]]].forEach(function (r) {
          x.fillStyle = ball(x, 101, 106, r[0], r[1]); x.beginPath(); x.arc(101, 106, r[0], 0, 7); x.fill();
        });
        x.fillStyle = "rgba(255,255,255,.75)"; x.beginPath(); x.ellipse(98.5, 103, 2.4, 1.3, -0.7, 0, 7); x.fill();
      }) + '<circle class="bw-flash" cx="116" cy="95" r="3" fill="#fff" filter="blur(1px)"/>';
    }],
    [/pack|ship|order|mail|label/i, function () {
      return moving("bw-bob", "parcel", function (x, rnd) {
        var front = box(85, 96, 30, 22, 1), top = function (c) { c.moveTo(85, 96); c.lineTo(94, 89); c.lineTo(123, 89); c.lineTo(115, 96); c.closePath(); }, side = function (c) { c.moveTo(115, 96); c.lineTo(123, 89); c.lineTo(123, 110); c.lineTo(115, 118); c.closePath(); };
        [[front, ["#c79a62", "#a2753f"]], [top, ["#e6c294", "#c99f69"]], [side, ["#8d6434", "#65451f"]]].forEach(function (f) {
          solid(x, f[0], ramp(x, 85, 89, 115, 118, f[1])); grain(x, rnd, f[0], [85, 89, 38, 29], 650, ["rgba(90,55,20,.3)", "rgba(255,235,200,.3)"], 1, 0.3, 0.05);
        });
        solid(x, box(97, 96, 6, 22, 0), ramp(x, 97, 0, 103, 0, ["#c2487a", "#ffb3d0", "#c2487a"]));
        solid(x, function (c) { c.moveTo(97, 96); c.lineTo(106, 89); c.lineTo(112, 89); c.lineTo(103, 96); c.closePath(); }, "#ff9fc4");
        solid(x, box(105, 107, 8, 7, 0.5), "#f6f2ea"); grain(x, rnd, box(105, 107, 8, 7, 0), [105, 108, 6, 5], 14, ["#333"], 2.4, 0.4, 0);
      });
    }],
    [/post|instagram|tiktok|facebook|pinterest|market|caption|sales/i, function () {
      return layer("phone", function (x) {
        solid(x, box(94, 86, 24, 33, 5), ramp(x, 94, 86, 118, 119, ["#e8eaf0", "#4c505a", "#c9ccd4"]));
        solid(x, box(95.5, 87.5, 21, 30, 4), "#0b0b10");
        x.fillStyle = ramp(x, 97, 90, 115, 116, ["#ffc3da", "#a06bff", "#35c9e0"]); x.beginPath(); x.roundRect(97, 90, 18, 26, 2); x.fill();
        x.fillStyle = "rgba(255,255,255,.28)"; x.beginPath(); x.moveTo(97, 90); x.lineTo(110, 90); x.lineTo(97, 112); x.fill();
      }) + '<text class="bw-rise" x="101" y="85" font-size="12" fill="#ff4f8f">\u2665</text>';
    }],
    [/design|sketch|draw|idea|plan/i, function () {
      return layer("pad", function (x, rnd) {
        var page = box(83, 90, 30, 28, 2);
        solid(x, page, ramp(x, 83, 90, 113, 118, ["#fffdf7", "#d9d3c6"])); grain(x, rnd, page, [83, 90, 30, 28], 300, ["rgba(120,110,90,.18)"], 0.6, 0.4);
        x.strokeStyle = "#55535a"; x.lineWidth = 0.6; [[96, 104, 7, 6], [96, 103, 4.5, 3.6]].forEach(function (r) { x.beginPath(); x.ellipse(r[0], r[1], r[2], r[3], -0.3, 0, 7); x.stroke(); });
        for (var i = 0; i < 9; i++) steel(x, 86 + i * 3, 89, 86 + i * 3, 93, 1);
      }) + moving("bw-work", "pencil", function (x) {
        x.strokeStyle = ramp(x, 108, 96, 114, 101, ["#b27708", "#ffd34d", "#9a6503"]); x.lineWidth = 5; x.beginPath(); x.moveTo(104, 106); x.lineTo(119, 89); x.stroke();
        solid(x, function (c) { c.moveTo(102, 103.500); c.lineTo(106.500, 108); c.lineTo(98, 113); c.closePath(); }, "#e0b98a");
        solid(x, function (c) { c.moveTo(99.800, 110); c.lineTo(101.500, 111.500); c.lineTo(98, 113); c.closePath(); }, "#222");
        steel(x, 119, 89, 121, 86.7, 5.4); x.strokeStyle = "#ff8fb0"; x.beginPath(); x.moveTo(121.5, 86); x.lineTo(123, 84.3); x.stroke();
      });
    }]
  ];
  function mug() {
    return layer("mug", function (x, rnd) {
      x.strokeStyle = ramp(x, 108, 100, 120, 114, ["#ffc3da", "#a93d68"]); x.lineWidth = 3.6; x.beginPath(); x.arc(108, 107, 7, -1.4, 1.4); x.stroke();
      var body = function (c) { c.moveTo(87, 97); c.lineTo(110, 97); c.quadraticCurveTo(110, 119, 103, 118); c.lineTo(94, 118); c.quadraticCurveTo(87, 119, 87, 97); };
      solid(x, body, ramp(x, 87, 0, 110, 0, ["#a93d68", "#ffb3d0", "#e0679a", "#8c2f55"]));
      grain(x, rnd, body, [87, 97, 23, 22], 120, ["rgba(255,255,255,.5)"], 0.4, 0.6);
      x.fillStyle = "#f7d9e5"; x.beginPath(); x.ellipse(98.5, 97, 11.5, 3.4, 0, 0, 7); x.fill();
      x.fillStyle = ball(x, 98.5, 97, 10, ["#9a5a2c", "#4a2410"]); x.beginPath(); x.ellipse(98.5, 97.3, 10, 2.6, 0, 0, 7); x.fill();
    }) + '<path class="bw-steam" d="M95 92q-5-6 0-12M102 92q-5-6 0-12" fill="none" stroke="#e8e8ee" stroke-width="2" stroke-linecap="round" filter="blur(1.2px)"/>';
  }
  function prop(focus) {
    for (var i = 0; i < PROPS.length; i++) if (PROPS[i][0].test(focus || "")) return PROPS[i][1]();
    return mug();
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
      q(".bw-shades").innerHTML = shades(s.shades);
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
