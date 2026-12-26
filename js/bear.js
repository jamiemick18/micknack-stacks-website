// Mable, the sweet grandma bear on the HUB home page. Both HUBs use this file;
// each passes in its own way of asking the worker.
(function () {
  // A grizzly, painted once on a canvas: soft shapes first, then thousands of
  // hairs that take their colour from what is under them. The seed is fixed so
  // Mable looks the same every time.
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

  function flannel() {
    return layer("flannel", function (x, rnd) {
      var shirt = function (c) { c.moveTo(8, 120); c.quadraticCurveTo(18, 103, 40, 101); c.quadraticCurveTo(60, 116, 80, 101); c.quadraticCurveTo(102, 103, 112, 120); c.closePath(); };
      solid(x, shirt, "#8f1420");
      x.save(); x.beginPath(); shirt(x); x.clip();
      for (var i = 6; i < 116; i += 11) { x.fillStyle = "rgba(12,8,10,.5)"; x.fillRect(i, 96, 5, 28); x.fillStyle = "rgba(255,226,200,.35)"; x.fillRect(i + 7.5, 96, 0.8, 28); }
      for (var j = 101; j < 122; j += 9) { x.fillStyle = "rgba(12,8,10,.5)"; x.fillRect(0, j, 120, 4); x.fillStyle = "rgba(255,226,200,.3)"; x.fillRect(0, j + 6, 120, 0.8); }
      x.restore();
      grain(x, rnd, shirt, [8, 100, 104, 20], 1400, ["rgba(255,255,255,.13)", "rgba(0,0,0,.22)"], 1, 0.3, 0.8);
      [[9, 40, 1], [111, 80, -1]].forEach(function (side) {
        var vest = function (c) { c.moveTo(side[0], 120); c.quadraticCurveTo(side[0] + side[2] * 9, 104, side[1] - side[2] * 6, 103); c.lineTo(side[1] + side[2] * 6, 120); c.closePath(); };
        solid(x, vest, ramp(x, 0, 102, 0, 120, ["#2f6f8f", "#163a4f"]));
        x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 0.9;
        [110, 116].forEach(function (q) { x.beginPath(); x.moveTo(Math.min(side[0], side[1]), q); x.quadraticCurveTo(60 - side[2] * 34, q - 3, side[1] + side[2] * 8, q); x.stroke(); });
      });
      [[40, 101, 50, 113, 58, 110], [80, 101, 70, 113, 62, 110]].forEach(function (c) {
        solid(x, function (k) { k.moveTo(c[0], c[1]); k.lineTo(c[2], c[3]); k.lineTo(c[4], c[5]); k.closePath(); }, ramp(x, c[0], 101, c[4], 113, ["#b81f2c", "#6d0c15"]));
      });
    });
  }

  // Her Pearly Palomino ear chain: a fine gold chain between two studs, with
  // six clear AB stones dangling from it.
  function earChain() {
    var a = [17, 30], c = [9, 60], b = [33, 45];
    function at(t) { return [0, 1].map(function (i) { return ((1 - t) * (1 - t) * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i]).toFixed(1); }); }
    var line = "M" + a + "Q" + c + " " + b;
    var colours = ["#ffd6f2", "#cfe6ff", "#e6d2ff", "#f6c8ff", "#d4fff0", "#ffe9c4"];
    return '<g class="bw-chain"><path d="' + line + '" fill="none" stroke="#8a6420" stroke-width="1.9"/>' +
      '<path d="' + line + '" fill="none" stroke="#ffd97a" stroke-width="1.2" stroke-dasharray="1.6 .5"/>' +
      colours.map(function (colour, i) {
        var p = at((i + 1) / 7), x = +p[0], y = +p[1];
        return '<path d="M' + x + " " + y + 'v2.4" stroke="#ffd97a" stroke-width=".8"/>' +
          '<circle cx="' + x + '" cy="' + (y + 4.6).toFixed(1) + '" r="2.5" fill="' + colour + '" stroke="#e8b94f" stroke-width=".55"/>' +
          '<circle cx="' + (x - .8).toFixed(1) + '" cy="' + (y + 3.8).toFixed(1) + '" r=".8" fill="#fff"/>';
      }).join("") +
      [a, b].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.8" fill="#ffd97a" stroke="#8a6420" stroke-width=".6"/>'; }).join("") + "</g>";
  }

  function face() {
    coat = coat || paintCoat();
    return '<svg viewBox="-6 -14 132 134" role="img" aria-label="Mable the grizzly bear"><g class="bw-bear">' +
      '<image href="' + coat + '" width="120" height="120"/>' + flannel() +
      [43, 77].map(function (x) {
        return '<g><ellipse cx="' + x + '" cy="58.5" rx="3.7" ry="2.8" fill="#0d0603"/><circle cx="' + x + '" cy="58.6" r="2.2" fill="#3d1d0b"/>' +
          '<circle cx="' + x + '" cy="58.6" r="1.2" fill="#050201"/><circle cx="' + (x + 1.1) + '" cy="57.4" r=".7" fill="#fff" opacity=".9"/>' +
          '<ellipse class="bw-lid" cx="' + x + '" cy="58.5" rx="4.1" ry="3.2" fill="#3a2414"/>' +
          '<path d="M' + (x - 5) + " 57Q" + x + " 53 " + (x + 5) + ' 57" stroke="#1d1008" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
          '<path d="' + (x < 60 ? "M39.5 56.5L36 53.5M38.8 58.3L34.8 57M41.5 55.4L39.6 51.8" : "M80.5 56.5L84 53.5M81.2 58.3L85.2 57M78.5 55.4L80.4 51.8") + '" stroke="#120804" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="' + (x < 60 ? 37 : 83) + '" cy="69" rx="6" ry="3.6" fill="#ff7b9c" opacity=".38"/></g>';
      }).join("") +
      '<g class="bw-shades"></g>' +
      '<g class="bw-hat"></g>' + earChain() +
      '<g transform="translate(46 108) rotate(-6)" stroke="#9c2457" stroke-width=".8" stroke-linejoin="round"><path d="M0 0C-6 -10 -15 -8 -13 0C-15 8 -6 10 0 0Z" fill="#ff8fbd"/><path d="M0 0C6 -10 15 -8 13 0C15 8 6 10 0 0Z" fill="#ff8fbd"/><circle r="3.4" fill="#ffc1da"/></g>' +
      '</g><g class="bw-prop"></g><g class="bw-air"></g></svg>';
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

  function santaHat(x, rnd, cloth, plaid) {
      var cap = function (c) { c.moveTo(33, 27); c.bezierCurveTo(38, 2, 55, -9, 76, -5); c.bezierCurveTo(94, -1, 103, 10, 103, 27); c.lineTo(93, 24); c.bezierCurveTo(90, 12, 86, 10, 82, 10); c.bezierCurveTo(86, 16, 87, 22, 87, 27); c.closePath(); };
      solid(x, cap, ramp(x, 35, -5, 98, 28, cloth));
      grain(x, rnd, cap, [30, -10, 76, 40], 2600, ["rgba(255,120,120,.35)", "rgba(40,0,0,.35)"], 1.1, 0.25);
      if (plaid) {
        x.save(); x.beginPath(); cap(x); x.clip();
        for (var p = 30; p < 108; p += 11) { x.fillStyle = "rgba(10,6,8,.55)"; x.fillRect(p, -12, 5, 42); }
        for (var r = -8; r < 30; r += 10) { x.fillStyle = "rgba(10,6,8,.55)"; x.fillRect(30, r, 76, 4.5); }
        x.restore();
      }
      x.strokeStyle = "rgba(0,0,0,.4)"; x.lineWidth = 1.6;
      [[52, 22, 62, 2, 80, -2], [66, 24, 74, 10, 88, 6]].forEach(function (f) { x.beginPath(); x.moveTo(f[0], f[1]); x.quadraticCurveTo(f[2], f[3], f[4], f[5]); x.stroke(); });
      for (var i = 0; i < 13; i++) fluff(x, rnd, 33 + i * 4.6, 27 + Math.sin(i) * 0.6, 4.6, 4.8, 150, 2.4);
      fluff(x, rnd, 101, 30, 7, 7, 420, 3.4);
    }
  var HATS = {
    santa: function (x, rnd) { santaHat(x, rnd, ["#8e0a18", "#e0202f", "#a80f1e", "#5f0610"]); },
    santagreen: function (x, rnd) { santaHat(x, rnd, ["#0d4a2a", "#23a05a", "#11673a", "#07301b"]); },
    santapink: function (x, rnd) { santaHat(x, rnd, ["#a82a66", "#ff6fae", "#cf3f85", "#7a1548"]); },
    santaplaid: function (x, rnd) { santaHat(x, rnd, ["#8e0a18", "#d81f2c", "#a80f1e", "#5f0610"], true); },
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
  function shades(name, cut) {
    var p = SHADES[name], style = p[2];
    if (style === "heart" || style === "goggles") cut = "own";
    return layer("shades-" + name + "-" + cut, function (x, rnd) {
      var frame = ramp(x, 20, 46, 100, 62, p[0]);
      if (style === "goggles") return snow(x, rnd, frame, p[1]);
      function lens(c) {
        if (style === "heart") {
          [43, 77].forEach(function (m) {
            c.moveTo(m, 72); c.bezierCurveTo(m - 20, 61, m - 14, 47, m, 55); c.bezierCurveTo(m + 14, 47, m + 20, 61, m, 72);
          });
        } else if (cut === "round") {
          [43, 77].forEach(function (m) { c.moveTo(m + 12, 60); c.arc(m, 60, 12, 0, 7); });
        } else if (cut === "aviator") {
          [[43, -1], [77, 1]].forEach(function (e) {
            var m = e[0], o = e[1];
            c.moveTo(m - 13, 52); c.quadraticCurveTo(m, 49, m + 13, 52); c.bezierCurveTo(m + 14 + o * 2, 66, m + o * 6, 76, m - o * 2, 73); c.bezierCurveTo(m - o * 12, 70, m - 14 + o * 2, 62, m - 13, 52);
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
        else if (cut === "round") { lens(x); x.moveTo(55, 57); x.quadraticCurveTo(60, 53, 65, 57); }
        else if (cut === "aviator") { lens(x); x.moveTo(56, 52); x.quadraticCurveTo(60, 50, 64, 52); x.moveTo(55, 57); x.quadraticCurveTo(60, 54, 65, 57); }
        else { x.moveTo(28, 53); x.quadraticCurveTo(60, 43, 92, 53); }
        x.stroke();
      }
      x.save();
      x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 6; x.shadowOffsetY = 3;
      x.strokeStyle = frame; x.lineWidth = style === "heart" || cut !== "wrap" ? 3 : 5; rim();
      x.restore();
      if (style === "candy") { x.save(); x.strokeStyle = "#fff"; x.lineWidth = cut === "wrap" ? 5 : 3; x.setLineDash([3, 4]); x.lineCap = "butt"; rim(); x.restore(); }
      if (style === "tortoise") grain(x, rnd, function (c) { c.rect(16, 42, 88, 14); }, [28, 45, 64, 10], 0, [], 0, 0);
      if (style === "tortoise") for (var i = 0; i < 55; i++) {
        var t = rnd(), px = 28 + 64 * t, py = 53 - 20 * t * (1 - t);
        x.fillStyle = rnd() < 0.5 ? "rgba(25,10,2,.75)" : "rgba(226,160,80,.7)";
        x.beginPath(); x.ellipse(px, py + (rnd() - 0.5) * 3, 0.8 + rnd() * 1.4, 0.7 + rnd(), rnd() * 3, 0, 7); x.fill();
      }
      x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 0.8;
      if (cut === "wrap") { x.beginPath(); x.moveTo(34, 50); x.quadraticCurveTo(46, 46.5, 57, 46.3); x.stroke(); }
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

  // Sporty headwear for ordinary days.
  function shell(x, rnd, path, colours, box4) {
    solid(x, path, ramp(x, 30, -6, 92, 32, colours));
    grain(x, rnd, path, box4, 260, ["rgba(255,255,255,.16)", "rgba(0,0,0,.2)"], 0.6, 0.5);
  }
  function gloss(x, a, b, c, d, e, f) {
    x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = 2.2; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(c, d, e, f); x.stroke();
  }
  function blocks(x, path, colours) {
    x.save(); x.beginPath(); path(x); x.clip();
    colours.forEach(function (c, i) {
      [-1, 1].forEach(function (side) {
        var a = 60 + side * (7 + i * 9);
        x.fillStyle = c; x.beginPath();
        x.moveTo(a, -14); x.lineTo(a + side * 6, -14); x.lineTo(a + side * 22, 12); x.lineTo(a + side * 14, 14); x.lineTo(a + side * 24, 40); x.lineTo(a + side * 16, 40);
        x.lineTo(a + side * 7, 12); x.lineTo(a + side * 14, 10); x.closePath(); x.fill();
      });
    });
    x.fillStyle = ramp(x, 0, -10, 0, 34, ["rgba(255,255,255,.25)", "rgba(0,0,0,0)", "rgba(0,0,0,.4)"]); x.fillRect(0, -14, 120, 52);
    x.restore();
  }
  HATS.mtb = function (x, rnd) {
    var dome = function (c) { c.moveTo(29, 29); c.bezierCurveTo(27, 2, 45, -8, 62, -7); c.bezierCurveTo(82, -6, 94, 8, 92, 29); c.quadraticCurveTo(60, 20, 29, 29); };
    shell(x, rnd, dome, ["#2b3350", "#151a2e", "#080a14"], [28, -9, 66, 40]);
    blocks(x, dome, ["#ffd21f", "#ff4f2e", "#f4f6fa"]);
    [[40, 8, -0.7], [50, 1, -0.3], [61, -1, 0], [72, 1, 0.3], [82, 8, 0.7]].forEach(function (v) {
      x.fillStyle = "#160c08"; x.beginPath(); x.ellipse(v[0], v[1] + 4, 2.3, 8, v[2], 0, 7); x.fill();
    });
    solid(x, function (c) { c.moveTo(30, 22); c.quadraticCurveTo(60, 8, 91, 22); c.quadraticCurveTo(60, 18, 30, 28); c.closePath(); }, ramp(x, 30, 12, 30, 28, ["#4a4f5a", "#14161b"]));
    gloss(x, 36, 8, 45, -4, 60, -5);
  };
  HATS.moto = function (x, rnd) {
    var dome = function (c) { c.moveTo(24, 36); c.bezierCurveTo(18, 2, 40, -10, 60, -10); c.bezierCurveTo(82, -10, 102, 2, 96, 36); c.lineTo(88, 30); c.quadraticCurveTo(60, 18, 32, 30); c.closePath(); };
    shell(x, rnd, dome, ["#f4f6fa", "#d9dde6", "#8c93a3"], [20, -11, 82, 48]);
    blocks(x, dome, ["#12b9c9", "#14182b", "#ff3d6e"]);
    solid(x, function (c) { c.moveTo(52, -10); c.lineTo(68, -10); c.lineTo(64, 18); c.lineTo(56, 18); c.closePath(); }, ramp(x, 52, 0, 68, 0, ["#a10d1c", "#ff4a55", "#a10d1c"]));
    var peak = function (c) { c.moveTo(27, 24); c.quadraticCurveTo(60, -2, 93, 24); c.lineTo(99, 17); c.quadraticCurveTo(60, -20, 21, 17); c.closePath(); };
    shell(x, rnd, peak, ["#2b2f38", "#0d0f14"], [20, -14, 80, 40]);
    gloss(x, 30, 16, 60, -8, 90, 16);
    [29, 91].forEach(function (m) { x.fillStyle = ball(x, m, 27, 2.6, ["#f4f6fa", "#6e737d"]); x.beginPath(); x.arc(m, 27, 2.4, 0, 7); x.fill(); });
  };
  HATS.snow = function (x, rnd) {
    var dome = function (c) { c.moveTo(27, 34); c.bezierCurveTo(23, 2, 42, -8, 60, -8); c.bezierCurveTo(78, -8, 97, 2, 93, 34); c.quadraticCurveTo(84, 26, 82, 22); c.quadraticCurveTo(60, 15, 38, 22); c.quadraticCurveTo(36, 26, 27, 34); };
    shell(x, rnd, dome, ["#7d8696", "#323845", "#12151c"], [24, -9, 72, 44]);
    for (var i = 0; i < 5; i++) { x.fillStyle = "#0a0b0f"; x.beginPath(); x.roundRect(45 + i * 6.4, 0 + Math.abs(i - 2), 3.4, 9, 1.6); x.fill(); }
    x.strokeStyle = "#35c9e0"; x.lineWidth = 2.4; x.beginPath(); x.moveTo(32, 19); x.quadraticCurveTo(60, 8, 88, 19); x.stroke();
    gloss(x, 34, 12, 42, -5, 60, -5);
  };
  HATS.cap = function (x, rnd) {
    var mesh = function (c) { c.moveTo(34, 27); c.bezierCurveTo(33, 2, 48, -5, 60, -5); c.bezierCurveTo(74, -5, 87, 2, 86, 27); c.closePath(); };
    solid(x, mesh, ramp(x, 34, 0, 86, 27, ["#4c5560", "#23282f"]));
    grain(x, rnd, mesh, [33, -5, 54, 33], 900, ["rgba(0,0,0,.55)", "rgba(255,255,255,.18)"], 1.2, 0.4, 0.8);
    var front = function (c) { c.moveTo(45, 27); c.bezierCurveTo(43, 2, 52, -4, 60, -4); c.bezierCurveTo(68, -4, 77, 2, 75, 27); c.closePath(); };
    solid(x, front, ramp(x, 45, 0, 75, 0, ["#cdb48a", "#f2e2c0", "#b99c6e"]));
    // a mountain patch
    x.fillStyle = "#2e5c46"; x.beginPath(); x.moveTo(49, 20); x.lineTo(56, 8); x.lineTo(60, 14); x.lineTo(64, 6); x.lineTo(71, 20); x.fill();
    x.fillStyle = "#fff"; x.beginPath(); x.moveTo(64, 6); x.lineTo(66.5, 11); x.lineTo(61.8, 10.5); x.fill();
    var bill = function (c) { c.moveTo(31, 27); c.quadraticCurveTo(60, 17, 89, 27); c.quadraticCurveTo(60, 38, 31, 27); };
    shell(x, rnd, bill, ["#c2661f", "#7a3a0d"], [30, 20, 60, 18]);
  };

  // What is beside him on a day with nothing set: the things Jamie loves.
  function tyre(x, cx, cy, r, knobby) {
    x.strokeStyle = "#0e0e11"; x.lineWidth = r * 0.34; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
    if (knobby) { x.strokeStyle = "#2b2b31"; x.lineWidth = 1.2; for (var i = 0; i < 18; i++) { var a = i / 18 * 6.283; x.beginPath(); x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.lineTo(cx + Math.cos(a) * r * 1.25, cy + Math.sin(a) * r * 1.25); x.stroke(); } }
    x.fillStyle = ball(x, cx, cy, r * 0.6, ["#f4f6fa", "#868c97", "#33363d"]); x.beginPath(); x.arc(cx, cy, r * (knobby ? 0.22 : 0.6), 0, 7); x.fill();
    x.strokeStyle = "#b9bec8"; x.lineWidth = 0.4;
    for (var j = 0; j < 8; j++) { var b = j / 8 * 6.283; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(b) * r * 0.82, cy + Math.sin(b) * r * 0.82); x.stroke(); }
  }
  function tube(x, points, colours, width) {
    x.save(); x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 5; x.shadowOffsetY = 2;
    x.strokeStyle = ramp(x, points[0][0], points[0][1] - 4, points[0][0], points[0][1] + 5, colours); x.lineWidth = width; x.lineJoin = "round";
    x.beginPath(); points.forEach(function (p, i) { x[i ? "lineTo" : "moveTo"](p[0], p[1]); }); x.stroke(); x.restore();
  }
  function poly(points) { return function (c) { points.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); }; }
  var TOYS = {
    mtb: function (x) {
      tyre(x, 80, 108, 9, true); tyre(x, 112, 108, 9, true);
      tube(x, [[80, 108], [93, 108], [88, 95], [104, 95], [93, 108]], ["#6ff0d0", "#12997c"], 2.6);
      tube(x, [[88, 95], [80, 108]], ["#6ff0d0", "#12997c"], 2);
      tube(x, [[112, 108], [103, 90], [108, 88]], ["#f4f6fa", "#777d88"], 2.4);
      tube(x, [[84, 92], [92, 92]], ["#444", "#0c0c0f"], 3); tube(x, [[88, 93], [89, 97]], ["#ccc", "#555"], 1.6);
      x.fillStyle = "#1a1a20"; x.beginPath(); x.arc(93, 108, 3, 0, 7); x.fill();
    },
    moto: function (x, rnd) {
      tyre(x, 81, 109, 9, true); tyre(x, 114, 109, 9, true);
      tube(x, [[81, 109], [94, 104], [103, 108]], ["#999", "#333"], 3);
      tube(x, [[114, 109], [105, 90], [103, 86]], ["#f4f6fa", "#6e737d"], 2.8);
      var body = poly([[76, 92], [92, 94], [99, 91], [108, 93], [104, 103], [92, 106], [88, 99]]);
      solid(x, body, ramp(x, 0, 90, 0, 107, ["#ff7a6e", "#ee1622", "#a3000c"]));
      solid(x, poly([[92, 96], [101, 95], [99, 101], [91, 100]]), "#f6f4ef");
      solid(x, poly([[84, 92], [99, 90], [98, 94], [86, 95]]), "#15151a");
      solid(x, poly([[105, 94], [120, 96], [118, 98], [105, 98]]), ramp(x, 105, 94, 105, 98, ["#ff5a50", "#a80010"]));
      tube(x, [[101, 87], [108, 84]], ["#555", "#111"], 2.4);
      solid(x, box(93, 101, 11, 7, 3), ramp(x, 93, 101, 93, 108, ["#c9ccd4", "#474b54"]));
    },
    corvette: function (x, rnd) {
      var body = function (c) { c.moveTo(70, 110); c.quadraticCurveTo(70, 103, 78, 101); c.lineTo(91, 99); c.quadraticCurveTo(98, 90, 108, 91); c.lineTo(117, 98); c.quadraticCurveTo(126, 99, 126, 105); c.lineTo(125, 111); c.lineTo(72, 112); c.closePath(); };
      solid(x, body, ramp(x, 0, 90, 0, 113, ["#ff6a6a", "#d60b1c", "#6d0009"]));
      solid(x, poly([[94, 99], [100, 93], [108, 93], [114, 99]]), ramp(x, 94, 92, 114, 100, ["#bfe6ff", "#1d3a55"]));
      x.strokeStyle = "rgba(60,0,0,.7)"; x.lineWidth = 1; x.beginPath(); x.moveTo(84, 107); x.quadraticCurveTo(102, 103, 122, 104); x.stroke();
      gloss(x, 76, 103, 92, 100, 122, 101);
      solid(x, box(71, 104, 6, 2.4, 1), "#fff3b0"); solid(x, box(121, 101.5, 5, 2.4, 1), "#ff9a3d");
      tyre(x, 83, 112, 6.5); tyre(x, 114, 112, 6.5);
    },
    jeep: function (x, rnd) {
      var body = poly([[76, 108], [76, 98], [88, 97], [92, 85], [118, 85], [121, 97], [122, 108]]);
      solid(x, body, ramp(x, 0, 85, 0, 108, ["#8fae6a", "#55733a", "#2d401e"]));
      grain(x, rnd, body, [76, 85, 46, 24], 200, ["rgba(120,90,50,.45)"], 0.8, 0.8);
      solid(x, poly([[91, 96], [94, 88], [104, 88], [104, 96]]), ramp(x, 91, 88, 104, 96, ["#bfe6ff", "#1d3a55"]));
      solid(x, poly([[107, 88], [116, 88], [118, 96], [107, 96]]), ramp(x, 107, 88, 118, 96, ["#bfe6ff", "#1d3a55"]));
      tube(x, [[92, 82], [119, 82]], ["#555", "#111"], 1.6); solid(x, box(95, 79, 20, 3, 1), "#1b1b1f");
      for (var i = 0; i < 4; i++) solid(x, box(97 + i * 4.5, 79.6, 2.6, 1.8, 0.5), "#fff6c2");
      solid(x, box(73, 103, 7, 4, 1), "#22242a");
      tyre(x, 86, 110, 8.5, true); tyre(x, 113, 110, 8.5, true);
    },
    board: function (x, rnd) {
      x.save(); x.translate(108, 100); x.rotate(0.3);
      var deck = box(-8, -27, 16, 50, 8);
      solid(x, deck, ramp(x, -8, -27, 8, 23, ["#23283a", "#0b0d14"]));
      x.save(); x.beginPath(); deck(x); x.clip();
      // sunset over a ridge line
      x.fillStyle = ramp(x, 0, -27, 0, 2, ["#ffb02e", "#ff4f2e", "#c4206e"]); x.fillRect(-9, -28, 18, 30);
      x.fillStyle = "#0f1b33"; x.beginPath(); x.moveTo(-9, 3); x.lineTo(-3, -12); x.lineTo(0, -6); x.lineTo(3, -15); x.lineTo(9, 1); x.lineTo(9, 6); x.lineTo(-9, 6); x.fill();
      x.fillStyle = "#f4f6fa"; x.beginPath(); x.moveTo(3, -15); x.lineTo(5.4, -9); x.lineTo(1.4, -9.5); x.fill();
      ["#12b9c9", "#f4f6fa", "#ffd21f"].forEach(function (c, i) { x.fillStyle = c; x.beginPath(); x.moveTo(-9, 11 + i * 4); x.lineTo(9, 3 + i * 4); x.lineTo(9, 5.6 + i * 4); x.lineTo(-9, 13.6 + i * 4); x.fill(); });
      x.restore();
      [-13, 9].forEach(function (m) { solid(x, box(-9, m, 18, 6, 2), ramp(x, -9, m, -9, m + 6, ["#444a55", "#0e1014"])); solid(x, box(-5, m + 2, 10, 2, 1), "#c9ccd4"); });
      gloss(x, -5, -20, -7, -2, -5, 16);
      x.restore();
    },
    camp: function (x, rnd) {
      var tent = poly([[72, 116], [91, 90], [110, 116]]);
      solid(x, tent, ramp(x, 72, 90, 110, 116, ["#ffb347", "#e06a14", "#8a3a06"]));
      solid(x, poly([[83, 116], [91, 99], [99, 116]]), "#2a1408");
      tube(x, [[91, 90], [91, 99]], ["#5a2a08", "#3a1a04"], 0.8);
      grain(x, rnd, tent, [72, 90, 38, 26], 200, ["rgba(0,0,0,.18)", "rgba(255,255,255,.2)"], 3, 0.3, 1);
      var boot = function (c) { c.moveTo(108, 95); c.lineTo(117, 95); c.lineTo(117, 105); c.quadraticCurveTo(126, 107, 126, 114); c.lineTo(108, 114); c.closePath(); };
      shell(x, rnd, boot, ["#b9824a", "#7a4a20", "#452608"], [108, 95, 18, 19]);
      solid(x, box(107, 113, 20, 4, 1.5), "#1d1a18");
      x.strokeStyle = "#e8452f"; x.lineWidth = 0.9; [98, 101.500, 105].forEach(function (m) { x.beginPath(); x.moveTo(109, m); x.lineTo(115, m + 2.500); x.moveTo(115, m); x.lineTo(109, m + 2.500); x.stroke(); });
    }
  };
  function toy(name) {
    return '<g transform="translate(108 118) scale(1.25) translate(-108 -118)">' + moving(name === "board" || name === "camp" ? "" : "bw-bob", "toy-" + name, TOYS[name]) + "</g>";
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
    var day = Math.floor(now.getTime() / 864e5);
    function pick(list) { return list[day % list.length]; }
    var cold = ["snow", "beanie"], warm = ["mtb", "moto", "cap", "straw"];
    if (md >= 1227 || md <= 102) return { shades: "newyear", hat: hat("party"), air: drift("\u2726", "#ffd27a") };
    if (md >= 1201) return { shades: "christmas", hat: hat(pick(["santa", "santagreen", "santaplaid", "santapink"])), air: drift("", "#eef5ff") };
    if (md >= 201 && md <= 214) return { shades: "valentine", hat: hat("flowers"), air: drift("\u2665", "#ff6fa5") };
    if (md >= 314 && md <= 317) return { shades: "stpatrick", hat: hat("flowers"), air: drift("\u2618", "#6fcf7c") };
    if (md >= 701 && md <= 704) return { shades: "july", hat: hat("straw"), air: drift("\u2605", "#ff6f6f") };
    if (md >= 1001 && md <= 1031) return { shades: "halloween", hat: hat("witch"), air: drift("", "#ff8a2b", [4, 110]) };
    if (md >= 1120 && md <= 1130) return { shades: "autumn", hat: hat("beanie"), air: drift("\u2767", "#e08a3c") };
    if (md >= 103 && md <= 319) return { shades: "winter", hat: hat(pick(cold)), air: drift("", "#eef5ff"), winter: true };
    if (md <= 620) return { shades: "spring", hat: hat(pick(warm)), air: drift("\u273f", "#ffc3da", [4, 110]) };
    if (md <= 922) return { shades: "summer", hat: hat(pick(warm)), air: "" };
    return { shades: "autumn", hat: hat(pick(warm)), air: drift("\u2767", "#e08a3c") };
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
    [/dirt ?bik|moto/i, function () { return toy("moto"); }],
    [/\bbik|mtb|trail ride/i, function () { return toy("mtb"); }],
    [/snowboard|\bpowder\b|slopes/i, function () { return toy("board"); }],
    [/corvette|\bvette\b|\bcars?\b/i, function () { return toy("corvette"); }],
    [/off-?road|jeep|4x4|overland/i, function () { return toy("jeep"); }],
    [/hik|camp|outdoor|adventur/i, function () { return toy("camp"); }],
    [/coffee|emails?\b|morning/i, function () { return mug(); }],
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
  function prop(focus, now) {
    for (var i = 0; i < PROPS.length; i++) if (PROPS[i][0].test(focus || "")) return PROPS[i][1]();
    // December counts as snow season for what is beside him.
    var month = now.getMonth() + 1, day = Math.floor(now.getTime() / 864e5);
    var list = month === 12 || month <= 3 ? ["board", "mug", "jeep", "corvette", "board", "mug", "camp"] : ["mtb", "mug", "moto", "jeep", "mug", "corvette", "camp"];
    var item = list[day % list.length];
    return item === "mug" ? mug() : toy(item);
  }

  // Mable's own sayings and jokes.
  var SAYINGS = [
    "You’re doing better than you think, sweet pea.",
    "One little ring at a time. That’s how a whole stack happens.",
    "A posted photo beats a perfect one hiding in your camera roll.",
    "Your hands are learning, honey. Be patient with them.",
    "Every loyal customer started out as a stranger you were kind to.",
    "Show folks the making. They love knowing who made their sparkle.",
    "Slow and gentle, especially around the torch.",
    "A quiet sales day is a lovely day to make something pretty.",
    "Price it like your time matters, because it surely does.",
    "Ask a buyer what they loved, then make more of that.",
    "A wax carve that breaks is just practice wearing a costume.",
    "Thank every order like it’s your first one.",
    "Nobody can copy your story, sweetheart. Tell it.",
    "A little marketing every day keeps the porch light on.",
    "Catch the photo while the light’s good. The inbox can wait.",
    "Pack it pretty and tuck in a note.",
    "Small and steady still gets you up the mountain.",
    "Jot that idea down before it wanders off.",
    "I’m proud of you for showing up today.",
    "Rest counts too. Go get some fresh air and bring me back an idea.",
    "Count your wins, honey. There are more than you think.",
    "Drink some water. Sparkle needs hydration."
  ];

  var JOKES = [
    "Why did the ring go to school? It wanted to be a little more polished.",
    "I tried to write a joke about ear chains, but it just kept dangling.",
    "What do you call a bear with no teeth? A gummy bear. I have all mine, thank you.",
    "Why don’t jewelers ever panic? They stay composed under pressure. So do diamonds.",
    "What did one stud say to the other? We make a great pair.",
    "Why was the snowboard so calm? It knew how to chill.",
    "I told my torch a secret. It got all fired up.",
    "What’s a bear’s favorite accessory? Fur-ever jewelry.",
    "Why did the charm get invited everywhere? Well, it was charming.",
    "How do mountains stay warm? Snow caps.",
    "Why did the mountain bike lie down? It was two tired.",
    "What did the wax carving say to the kiln? You make me melt.",
    "I’d tell you a chain joke, but you’d just link it to the last one.",
    "Why are bears so good at small business? They know how to bear the load.",
    "What do you call a sleeping bull? A bulldozer. I call it Tuesday nap.",
    "Why did the earring file a complaint? Its partner went missing in the dryer.",
    "What’s a jeweler’s favorite weather? A little drizzle of sterling.",
    "Why don’t campfires ever get lonely? They always find a match.",
    "My diet is going great. I only eat honey on days ending in Y.",
    "Why did the Corvette blush? It saw the dipstick."
  ];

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
      '<div class="bear-cheer" hidden></div><nav class="bear-jump" aria-label="Jump to"></nav><div class="bear-orders"></div><div class="bear-tracked"></div>' +
      '<div class="bear-head">' + face() + '<div><b>Mable</b><span class="bear-date"></span><p class="bear-tip">Just waking up, honey\u2026</p></div></div>' +
      '<p class="bear-saying"></p>' +
      '<p class="bear-focus" hidden></p>' +
      '<div class="bear-chat" aria-live="polite"></div>' +
      '<div class="bear-ideas"></div>' +
      '<form class="bear-form"><textarea rows="2" maxlength="1200" aria-label="Talk to Mable" placeholder="What are you working on today, sweetie?"></textarea><button type="submit">Send</button></form>' +
      '<p class="bear-small"><button type="button" class="bear-forget">Start a fresh chat</button></p>' +
      '<div class="bear-plan"></div>' +
      '<div class="bear-mail"></div>' +
      '<h3>What people are saying</h3><div class="bear-said"></div>';
    var q = function (s) { return host.querySelector(s); };
    var box = q("textarea"), log = q(".bear-chat"), send = q(".bear-form button");
    var state = null, busy = false;

    function dress(focus) {
      var now = window.BearDate || new Date(), s = season(now);
      q(".bw-hat").innerHTML = s.hat;
      // a different pair on different days
      q(".bw-shades").innerHTML = shades(s.shades, ["wrap", "aviator", "round"][Math.floor(now.getTime() / 864e5) % 3]);
      // Just her and her outfit: nothing beside her or floating around.
      
    }
    dress("");
    var today = window.BearDate || new Date();
    q(".bear-saying").textContent = "\u201c" + SAYINGS[Math.floor((today.getTime() - today.getTimezoneOffset() * 6e4) / 864e5) % SAYINGS.length] + "\u201d";

    // A new sale gets a party, and every order a checklist until it has shipped.
    var STEPS = [["make", "Make or pull the piece"], ["check", "Check it over"], ["slip", "Print the packing slip"], ["pack", "Pack it with card and sticker"],
      ["label", "Buy the shipping label"], ["tracking", "Send the tracking number"], ["shipped", "Drop it off and mark shipped"]];
    var ticked = {};
    function remembered() { try { return JSON.parse(localStorage.getItem("walterCheered")) || []; } catch (e) { return []; } }
    function money(cents) { return "$" + (cents / 100).toFixed(2); }
    function cheer(words) {
      var c = q(".bear-cheer");
      c.hidden = false;
      c.textContent = "";
      c.appendChild(el("b", "", words));
      for (var i = 0; i < 36; i++) {
        var bit = el("i");
        bit.style.left = (i * 37 % 100) + "%";
        bit.style.background = ["#ff9fc4", "#c7a6ff", "#ffd9a8", "#8fe0b0"][i % 4];
        bit.style.animationDelay = (i % 9) * 0.12 + "s";
        c.appendChild(bit);
      }
    }
    var numbers = {};
    function uspsLink(n) { return "https://tools.usps.com/go/TrackConfirmAction?tLabels=" + encodeURIComponent(n); }
    function link(words, href) {
      var a = el("a", "", words);
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener";
      return a;
    }
    // Buy the label at Pirate Ship, then keep its number here.
    function trackingBox(o) {
      var box = el("div", "track-box");
      box.appendChild(link("\ud83c\udff4\u200d\u2620\ufe0f Buy label on Pirate Ship", "https://ship.pirateship.com/ship"));
      var row = el("div", "track-row");
      var input = el("input");
      input.type = "text";
      input.autocomplete = "off";
      input.placeholder = "USPS tracking number";
      input.setAttribute("aria-label", "USPS tracking number for " + o.name);
      input.value = numbers[o.id] !== undefined ? numbers[o.id] : o.tracking || "";
      var save = el("button", "", "Save");
      save.type = "button";
      row.appendChild(input);
      row.appendChild(save);
      box.appendChild(row);
      var said = el("p", "bear-small");
      var after = el("div", "track-row");
      function links(n) {
        after.textContent = "";
        if (!n) return;
        after.appendChild(link("Track it on USPS", uspsLink(n)));
        if (o.email) after.appendChild(link("Email it to the buyer", "mailto:" + o.email + "?subject=" + encodeURIComponent("Your Micknack Stacks order is on its way") +
          "&body=" + encodeURIComponent("Hi! Your order has shipped.\n\nUSPS tracking number: " + n + "\n" + uspsLink(n) + "\n\nThank you so much!\nMicknack Stacks")));
      }
      save.addEventListener("click", function () {
        var n = input.value.replace(/\s+/g, "").toUpperCase();
        if (n && !/^[0-9A-Z]{8,34}$/.test(n)) { said.textContent = "That doesn\u2019t look like a tracking number. Check it, honey."; return; }
        save.disabled = true;
        said.textContent = "Saving\u2026";
        ask({ what: "tracking", id: o.id, number: n, name: o.name }).then(function () {
          numbers[o.id] = n;
          input.value = n;
          links(n);
          said.textContent = n ? "Saved." : "Cleared.";
        }).catch(function () { said.textContent = "That didn\u2019t save. Tap Save again."; }).then(function () { save.disabled = false; });
      });
      links(input.value);
      box.appendChild(said);
      box.appendChild(after);
      return box;
    }

    // Every number saved, so it can be found after the order has gone.
    function paintTracked(list, open) {
      var box = q(".bear-tracked");
      box.textContent = "";
      var waiting = (open || []).map(function (o) { return o.id; });
      var gone = (list || []).filter(function (t) { return waiting.indexOf(t.id) < 0; });
      if (!gone.length) return;
      var card = el("section", "mail-card");
      card.appendChild(el("h3", "", "\ud83d\udcee Shipped, with tracking"));
      gone.forEach(function (t) {
        var line = el("p", "bear-small", t.at + " \u00b7 " + t.name + " \u00b7 ");
        line.appendChild(link(t.number, uspsLink(t.number)));
        card.appendChild(line);
      });
      box.appendChild(card);
    }

    // Listing photos, looked up by title in the site's own product list.
    var listings = null;
    function photo(title) {
      listings = listings || fetch("data/products.js").then(function (r) { return r.ok ? r.text() : ""; }).catch(function () { return ""; });
      return listings.then(function (text) {
        var at = text.indexOf('"title": ' + JSON.stringify(title).slice(0, -1));
        var hit = at < 0 ? null : text.slice(at, at + 6000).match(/https:\/\/i\.etsystatic\.com\/[^"]+/);
        return hit ? hit[0] : "";
      });
    }

    // A packing slip in the same layout as the Etsy one, with the shop's own site.
    var sender = [];
    function packingSlip(o) {
      var old = document.querySelector(".slip-layer");
      if (old) old.remove();
      var layer = el("div", "slip-layer"), bar = el("div", "slip-bar"), page = el("div", "slip-page");
      var print = el("button", "", "Print"), close = el("button", "", "Close");
      print.type = close.type = "button";
      print.addEventListener("click", function () { window.print(); });
      close.addEventListener("click", function () { layer.remove(); });
      bar.appendChild(print);
      bar.appendChild(close);
      function add(parent, tag, cls, words) { return parent.appendChild(el(tag, cls, words)); }
      function picture(parent, cls, src) {
        var img = add(parent, "img", cls);
        img.alt = "";
        img.src = src;
        return img;
      }
      function day(d) { return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }
      var ordered = new Date(o.at + "T12:00:00"), shipBy = new Date(ordered);
      // Three working days to send it out.
      for (var left = 3; left > 0; ) {
        shipBy.setDate(shipBy.getDate() + 1);
        if (shipBy.getDay() % 6) left--;
      }

      picture(page, "slip-banner", "assets/slip-banner.jpg");
      var brand = add(page, "div", "slip-brand");
      picture(brand, "", "assets/slip-logo.jpg");
      var named = add(brand, "div");
      add(named, "h1", "", "MicknackStacks");
      add(named, "p", "", "micknackstacks.com");

      var cols = add(page, "div", "slip-cols");
      var side = add(cols, "div", "slip-side"), main = add(cols, "div", "slip-main");
      function part(title, lines) {
        var block = add(side, "div", "slip-part");
        add(block, "b", "", title);
        lines.forEach(function (line) { if (line) add(block, "p", "", line); });
        return block;
      }
      part("Ship to", [o.name].concat(o.address || [], ["United States"]));
      part("Scheduled to ship by", [day(shipBy)]).className += " slip-ruled";
      if (sender.length) part("From", sender);
      part("Order", ["#" + (o.from === "Etsy" ? o.id : String(o.id).slice(-10).toUpperCase())]);
      part("Order date", [day(ordered)]);
      part("Buyer", [o.name]);
      part("Payment method", [o.from === "Etsy" ? "Paid via Etsy Payments" : "Paid by card on micknackstacks.com"]);
      var t = o.totals || {};
      part("Shipping method", [(t.shipping ? "Standard shipping" : "Free shipping") + " (USPS)"]);
      var tracking = numbers[o.id] !== undefined ? numbers[o.id] : o.tracking;
      if (tracking) part("Tracking", [tracking, "via USPS"]);

      var count = o.items.reduce(function (sum, i) { return sum + i.qty; }, 0);
      add(main, "b", "slip-count", count + (count === 1 ? " item" : " items"));
      var list = add(main, "div", "slip-items");
      o.items.forEach(function (i) {
        var row = add(list, "div", "slip-item");
        var pic = picture(row, "", "");
        pic.hidden = true;
        photo(i.title).then(function (src) { if (src) { pic.src = src; pic.hidden = false; } });
        add(row, "div", "slip-what", i.full || i.title);
        add(row, "span", "slip-price", i.cents ? i.qty + " x " + money(Math.round(i.cents / i.qty)) : "Qty " + i.qty);
      });
      (o.choices || []).forEach(function (c) { add(main, "p", "slip-choice", "Buyer chose: " + c); });
      var sums = add(main, "div", "slip-sums");
      function total(words, value, cls) {
        var line = add(sums, "p", cls || "");
        add(line, "span", "", words);
        add(line, "span", "", value);
      }
      if (t.items) {
        total("Item total", money(t.items));
        if (t.discount) {
          total("Shop discount", "- " + money(t.discount));
          total("Subtotal", money(t.items - t.discount));
        }
        total("Tax", money(t.tax || 0));
        total("Shipping total", money(t.shipping || 0));
      }
      total("Order total", money(o.cents), "slip-total");

      var foot = add(page, "div", "slip-foot");
      add(foot, "div", "slip-mark", "MicknackStacks");
      var love = add(foot, "div");
      add(love, "b", "", "Love what you bought?");
      add(love, "p", "", "Add a photo and review at micknackstacks.com/review.html");
      var more = add(foot, "div");
      add(more, "b", "", "Handmade in Colorado");
      add(more, "p", "", "See what is new at micknackstacks.com");

      // Shrunk to fit a small screen. Paper always gets the full size.
      page.style.zoom = Math.min(1, (window.innerWidth - 28) / 800);
      layer.appendChild(bar);
      layer.appendChild(page);
      document.body.appendChild(layer);
    }

    function paintOrders(orders) {
      var box = q(".bear-orders");
      box.textContent = "";
      if (!orders) return;
      var seen = remembered(), fresh = orders.filter(function (o) { return seen.indexOf(o.id) < 0; });
      if (fresh.length) {
        var sum = fresh.reduce(function (t, o) { return t + o.cents; }, 0);
        cheer("\ud83c\udf89 Cha-ching! " + (fresh.length > 1 ? fresh.length + " new sales" : "You made a sale") + ", " + money(sum) + "! Oh, honey, I\u2019m so proud of you!");
        try { localStorage.setItem("walterCheered", JSON.stringify(seen.concat(fresh.map(function (o) { return o.id; })).slice(-300))); } catch (e) {}
      }
      orders.forEach(function (o) {
        var done = ticked[o.id] || (ticked[o.id] = o.done.slice());
        var card = el("section", "mail-card order-card");
        var h = el("h3", "", "\ud83d\udecd\ufe0f To ship: " + o.name);
        var count = el("span", "mail-count");
        h.appendChild(count);
        card.appendChild(h);
        card.appendChild(el("p", "mail-what", o.items.map(function (i) { return i.qty + " \u00d7 " + i.title; }).join(", ")));
        card.appendChild(el("p", "bear-small", o.from + " \u00b7 " + o.at + " \u00b7 " + money(o.cents) + " \u00b7 " + o.where));
        // Who it goes to, ready to copy onto a label.
        var to = el("div", "ship-to");
        to.appendChild(el("b", "", "\ud83d\udce6 Ship to"));
        var label = [o.name].concat(o.address || []);
        label.forEach(function (line) { to.appendChild(el("span", "", line)); });
        if (o.email) {
          var mailto = el("a", "", "\u2709\ufe0f " + o.email);
          mailto.href = "mailto:" + o.email;
          to.appendChild(mailto);
        }
        if ((o.address || []).length && navigator.clipboard) {
          var copy = el("button", "", "Copy address");
          copy.type = "button";
          copy.addEventListener("click", function () {
            navigator.clipboard.writeText(label.join("\n")).then(function () { copy.textContent = "Copied"; }, function () { copy.textContent = "Press and hold the address to copy"; });
          });
          to.appendChild(copy);
        }
        card.insertBefore(to, card.children[2]);
        (o.choices || []).forEach(function (c) { card.insertBefore(el("p", "bear-small", "Buyer chose: " + c), to); });
        card.insertBefore(trackingBox(o), to.nextSibling);
        var slip = el("button", "slip-open", "\ud83d\udda8\ufe0f Packing slip");
        slip.type = "button";
        slip.addEventListener("click", function () { packingSlip(o); });
        card.insertBefore(slip, to.nextSibling);
        var note = el("p", "mail-status");
        function show() {
          count.textContent = done.length + "/" + STEPS.length;
          note.textContent = done.length < STEPS.length ? "" : o.from === "Etsy" ? "All ticked. It stays here until Etsy shows it shipped." : "All done. Beautifully packed, sweetie!";
        }
        STEPS.forEach(function (s) {
          var line = el("label", "order-step");
          var tick = el("input");
          tick.type = "checkbox";
          tick.checked = done.indexOf(s[0]) >= 0;
          tick.addEventListener("change", function () {
            var at = done.indexOf(s[0]);
            if (tick.checked && at < 0) done.push(s[0]);
            if (!tick.checked && at >= 0) done.splice(at, 1);
            show();
            if (done.length === STEPS.length) cheer("\ud83d\ude4c Order packed and gone. " + o.name + " is gonna love it!");
            ask({ what: "steps", id: o.id, done: done }).catch(function () { note.textContent = "That tick didn\u2019t save. Tap it again."; });
          });
          line.appendChild(tick);
          line.appendChild(el("span", "", s[1]));
          card.appendChild(line);
        });
        card.appendChild(note);
        show();
        box.appendChild(card);
      });
    }

    // The week's videos, ready to film. All of it on show.
    var posted = {};
    function paintPlan(videos) {
      var box = q(".bear-plan");
      box.textContent = "";
      if (!videos) return;
      videos = videos.filter(function (v) { return !posted[v.id]; });
      var card = el("section", "mail-card");
      var h = el("h3", "", "\ud83c\udfac Film this next");
      if (videos.length) h.appendChild(el("span", "mail-count", String(videos.length)));
      card.appendChild(h);
      videos.forEach(function (v) {
        var item = el("div", "mail-row plan-item");
        var when = new Date(v.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
        item.appendChild(el("p", "mail-status", when + (v.format ? " \u00b7 " + v.format : "")));
        item.appendChild(el("p", "mail-what", v.piece));
        item.appendChild(el("p", "plan-hook", "\u201c" + v.onscreen + "\u201d"));
        var shots = el("ol");
        (v.shots || []).forEach(function (s) { shots.appendChild(el("li", "", s)); });
        item.appendChild(shots);
        var words = v.caption + "\n" + String(v.hashtags || "").split(/\s+/).slice(0, 5).join(" ");
        item.appendChild(el("p", "plan-caption", words));
        var bar = el("p", "mail-bar");
        var copy = el("button", "", "\ud83d\udccb Caption");
        copy.type = "button";
        copy.addEventListener("click", function () {
          navigator.clipboard.writeText(words).then(function () { copy.textContent = "Copied"; }, function () { copy.textContent = "Hold the text to copy"; });
        });
        var done = el("button", "", "\u2705 Posted");
        done.type = "button";
        done.addEventListener("click", function () {
          if (busy) return;
          posted[v.id] = true;
          item.remove();
          cheer("\ud83c\udfac Posted! Look at you go, superstar.");
          call({ what: "posted", id: v.id });
        });
        bar.appendChild(copy);
        bar.appendChild(done);
        item.appendChild(bar);
        card.appendChild(item);
      });
      if (!videos.length) card.appendChild(el("p", "bear-small", "Nothing planned. Let\u2019s line up a week."));
      var more = el("button", "plan-more", "\u2795 Plan more videos");
      more.type = "button";
      more.addEventListener("click", function () {
        more.textContent = "Plannin\u2019\u2026";
        call({ what: "plan" });
      });
      card.appendChild(more);
      box.appendChild(card);
    }

    // Email to-dos, packages and business receipts.
    var ICONS = {
      check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
      cross: '<path d="M7 7l10 10M17 7L7 17"/>',
      mail: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M4 7.5l8 6 8-6"/>',
      truck: '<path d="M2.5 7h11v9h-11zM13.5 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/>'
    };
    function row(m, list) {
      var card = el("div", "mail-row");
      // For a package, what was ordered leads and its progress follows.
      if (m.what) card.appendChild(el("p", "mail-what", m.what));
      card.appendChild(el("p", m.what ? "mail-status" : "", m.action));
      if (list === "ships") {
        if (!m.what) card.appendChild(el("p", "bear-small", "The email doesn\u2019t list the items."));
        card.appendChild(el("p", "mail-carrier", (m.carrier || "Carrier not stated") + " \u00b7 " + (m.number || "no tracking number yet")));
      }
      var small = el("p", "bear-small", m.from + " \u00b7 " + new Date(m.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) + " \u00b7 " + m.account);
      card.appendChild(small);
      var bar = el("p", "mail-bar");
      function icon(node, name, label) {
        node.className = "mail-icon";
        node.title = label;
        node.setAttribute("aria-label", label);
        node.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + "</svg>";
        bar.appendChild(node);
        return node;
      }
      [[m.track, "truck", "Track package " + (m.number || "")], [m.link, "mail", "Open email"]].forEach(function (l) {
        if (!l[0] || !/^https:/.test(l[0])) return;
        var link = icon(el("a"), l[1], l[2]);
        link.href = l[0];
        link.target = "_blank";
        link.rel = "noopener";
      });
      var done = el("button");
      done.type = "button";
      icon(done, list === "items" ? "check" : "cross", list === "items" ? "Done" : "Remove");
      done.addEventListener("click", function () {
        gone[list + m.id] = true;
        card.remove();
        call({ what: "done", id: m.id, account: m.account, list: list });
      });
      card.appendChild(bar);

      // Business or personal. Personal is grayed and left out of the money.
      var pick = el("p", "mail-use");
      [["business", "\ud83d\udcbc Business"], ["personal", "\ud83c\udfe0 Personal"]].forEach(function (u) {
        var btn = el("button", "", u[1]);
        btn.type = "button";
        btn.setAttribute("aria-pressed", String((m.use || "business") === u[0]));
        btn.addEventListener("click", function () {
          if ((m.use || "business") === u[0] || busy) return;
          marked[m.id] = u[0];
          m.guessed = false;
          m.use = u[0];
          paintMail(state.shop.mail);
          call({ what: "mark", id: m.id, account: m.account, use: u[0] });
        });
        pick.appendChild(btn);
      });
      card.appendChild(pick);
      if (m.guessed) card.appendChild(el("p", "bear-small", "Mable\u2019s guess. Tap the other one if she got it wrong."));
      // One receipt, partly personal: type what was for the business.
      if (list === "receipts" && m.use !== "personal") {
        var split = el("label", "mail-split", "Business part $");
        var input = el("input");
        input.type = "number";
        input.min = "0";
        input.step = "0.01";
        input.inputMode = "decimal";
        input.value = m.business !== undefined ? m.business : amount(m.action) || "";
        input.addEventListener("change", function () {
          if (input.value === "" || busy) return;
          parts[m.id] = Number(input.value);
          m.business = Number(input.value);
          paintMail(state.shop.mail);
          call({ what: "part", id: m.id, account: m.account, amount: m.business });
        });
        split.appendChild(input);
        card.appendChild(split);
      }
      if (m.use === "personal") {
        card.classList.add("personal");
        card.appendChild(el("p", "bear-small", "Personal: not counted in your business finances."));
      }
      return card;
    }
    // Everything is on show: one card each, nothing to open.
    function card(icon, title, count) {
      var c = el("section", "mail-card");
      var h = el("h3", "", icon + " " + title);
      if (count) h.appendChild(el("span", "mail-count", String(count)));
      c.appendChild(h);
      return c;
    }
    function filled(icon, title, entries, list, empty) {
      entries.forEach(function (m) {
        if (marked[m.id]) m.use = marked[m.id];
        if (parts[m.id] !== undefined) m.business = parts[m.id];
      });
      var c = card(icon, title, entries.filter(mine).length);
      var scroll = el("div", "mail-list");
      entries = entries.filter(function (m) { return !gone[list + m.id]; });
      c = card(icon, title, entries.filter(mine).length);
      scroll = el("div", "mail-list");
      entries.forEach(function (m) { scroll.appendChild(row(m, list)); });
      if (!entries.length) scroll.appendChild(el("p", "bear-small", empty));
      c.appendChild(scroll);
      return c;
    }
    var setupCard = null, gone = {}, marked = {}, parts = {};

    function business(m) { return m.business !== undefined ? m.business : amount(m.action); }

    function amount(text) {
      var found = String(text).match(/\$\s?(\d[\d,]*(\.\d{2})?)/);
      return found ? Number(found[1].replace(/,/g, "")) : 0;
    }
    function mine(m) { return m.use !== "personal"; }
    function download(receipts) {
      function cell(v) {
        var t = String(v);
        if (/^[=+\-@]/.test(t)) t = "'" + t;
        return '"' + t.replace(/"/g, '""') + '"';
      }
      var rows = [["Date", "Seller", "What", "Amount in email", "Business amount", "Email account", "Email"]].concat(receipts.filter(mine).map(function (m) {
        return [new Date(m.date).toLocaleDateString("en-CA"), m.from, m.action, amount(m.action) || "", business(m) || "", m.account, m.link];
      }));
      var a = el("a");
      a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(function (r) { return r.map(cell).join(","); }).join("\r\n")], { type: "text/csv" }));
      a.download = "micknack-business-receipts.csv";
      a.click();
      URL.revokeObjectURL(a.href);
    }
    function paintMail(mail) {
      var box = q(".bear-mail");
      box.textContent = "";
      if (!mail) return;
      if (mail.accounts.length) {
        var mailCard = filled("\u2709\ufe0f", "From your email", mail.items, "items", "Nothing needs you right now. Go have a snack.");
        mailCard.setAttribute("data-part", "items");
        box.appendChild(mailCard);
        var shipCard = filled("\ud83d\udce6", "On the way", mail.ships, "ships", "No business packages spotted.");
        shipCard.setAttribute("data-part", "ships");
        box.appendChild(shipCard);
        var receipts = filled("\ud83e\uddfe", "Business receipts", mail.receipts, "receipts", "No receipts yet.");
        var kept = mail.receipts.filter(function (m) { return mine(m) && !gone["receipts" + m.id]; });
        if (kept.length) {
          var total = kept.reduce(function (sum, m) { return sum + business(m); }, 0);
          var line = el("div", "mail-total");
          line.appendChild(el("span", "", "Business total: $" + total.toFixed(2) + " (from the emails and what you type)"));
          var save = el("button", "", "\u2b07\ufe0f For finances");
          save.type = "button";
          save.addEventListener("click", function () { download(kept); });
          line.appendChild(save);
          receipts.insertBefore(line, receipts.querySelector(".mail-list"));
        }
        receipts.setAttribute("data-part", "receipts");
        box.appendChild(receipts);
        box.appendChild(el("p", "bear-small mail-foot", "Checked hourly: " + mail.accounts.map(function (a) { return a.account; }).join(", ") + ". It can miss things."));
      }
      // Stays until both accounts are hooked up.
      if (mail.accounts.length < 2) box.appendChild(setupCard || (setupCard = setup(mail.accounts.length)));
    }
    function setup(connected) {
      var more = card("\ud83d\udd17", connected ? "Connect your other email" : "Connect your email");
      more.classList.add("mail-setup");
      var steps = el("ol");
      ["On a computer, sign in to the Google account, then open script.google.com and start a New project.",
       "In Project Settings (the gear), tick \u201cShow appsscript.json\u201d.",
       "In the Editor, replace everything in appsscript.json with Copy 1, and everything in Code.gs with Copy 2. Save.",
       "Pick \u201csetup\u201d next to Run, press Run, and approve it. Do the same in your other account."].forEach(function (t) { steps.appendChild(el("li", "", t)); });
      more.appendChild(steps);
      var bar = el("p", "mail-bar"), note = el("p", "bear-small", "Your copy has a private key in it. Don\u2019t share it.");
      var got = null;
      [["Copy 1: appsscript.json", "mailManifest"], ["Copy 2: Code.gs", "mailScript"]].forEach(function (c) {
        var btn = el("button", "", c[0]);
        btn.type = "button";
        btn.addEventListener("click", function () {
          note.textContent = "Getting it\u2026";
          (got || (got = ask({ what: "mailkey" }))).then(function (d) {
            var text = d[c[1]];
            if (!text) throw new Error("Not ready yet. Try again in a minute.");
            return navigator.clipboard.writeText(text).then(function () { note.textContent = "Copied " + c[0] + ". Now paste it in."; }, function () {
              var area = el("textarea");
              area.rows = 6;
              area.value = text;
              more.appendChild(area);
              area.select();
              note.textContent = "Copy what is in the box below.";
            });
          }).catch(function (err) { got = null; note.textContent = err.message; });
        });
        bar.appendChild(btn);
      });
      more.appendChild(bar);
      more.appendChild(note);
      return more;
    }

    // A row of shortcuts to each part of the page. Only parts with something in them.
    var PARTS = [["\ud83d\udecd\ufe0f", "Orders", ".order-card"], ["\ud83d\udc3b", "Mable", ".bear-head"], ["\ud83c\udfac", "Film", ".bear-plan .mail-card"],
      ["\u2709\ufe0f", "Email", "[data-part=items], .mail-setup"], ["\ud83d\udce6", "Shipping", "[data-part=ships]"], ["\ud83e\uddfe", "Receipts", "[data-part=receipts]"]];
    function paintJump() {
      var bar = q(".bear-jump"), header = document.querySelector("header");
      var top = header && getComputedStyle(header).position === "sticky" ? header.offsetHeight : 0;
      bar.style.top = top + "px";
      bar.textContent = "";
      PARTS.forEach(function (p) {
        if (!q(p[2])) return;
        var b = el("button");
        b.type = "button";
        b.appendChild(el("span", "", p[0]));
        b.appendChild(el("small", "", p[1]));
        b.addEventListener("click", function () {
          var target = q(p[2]);
          if (target) window.scrollBy({ top: target.getBoundingClientRect().top - top - bar.offsetHeight - 10, behavior: "smooth" });
        });
        bar.appendChild(b);
      });
    }

    function paint(d) {
      state = d;
      sender = d.shop.from || [];
      paintOrders(d.shop.orders);
      paintTracked(d.shop.tracked, d.shop.orders);
      paintPlan(d.shop.videos);
      paintMail(d.shop.mail);
      paintJump();
      dress(d.focus);
      q(".bear-date").textContent = d.today;
      q(".bear-tip").textContent = d.tip || "What are we making today, honey? I\u2019ll keep you company.";
      var f = q(".bear-focus");
      f.hidden = !d.focus;
      f.textContent = "Today: " + d.focus;
      box.placeholder = d.focus ? "How\u2019s it going, sweetie?" : "What are you working on today, sweetie?";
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
        waiting = log.appendChild(el("p", "her", "One moment, honey, I\u2019m thinking\u2026"));
        log.scrollTop = log.scrollHeight;
      }
      ask(extra).then(function (d) {
        paint(d);
        // Spoken to, she speaks back.
        var last = d.chat[d.chat.length - 1];
        if (text && aloud && last && last.role !== "user" && window.speechSynthesis) {
          var voice = new SpeechSynthesisUtterance(last.content);
          voice.lang = "en-US";
          voice.pitch = 1.15;
          // A woman\u2019s voice, where the device has one.
          var her = speechSynthesis.getVoices().filter(function (v) { return /^en/i.test(v.lang) && /female|zira|jenny|aria|samantha|karen|moira|victoria|susan|google us english/i.test(v.name); })[0];
          if (her) voice.voice = her;
          speechSynthesis.cancel();
          speechSynthesis.speak(voice);
        }
        if (text) aloud = false;
      }).catch(function (err) {
        if (waiting) { waiting.textContent = err.message; box.value = text; }
        else q(".bear-tip").textContent = err.message;
      }).then(function () { busy = false; send.disabled = false; host.classList.remove("thinking"); });
    }

    // Tap the mic, talk, and it sends itself. Tap again to stop.
    var aloud = false;
    var Hear = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (Hear) {
      var mic = el("button", "bear-mic", "\ud83c\udfa4");
      mic.type = "button";
      mic.setAttribute("aria-label", "Talk to Mable");
      var hearing = null;
      mic.addEventListener("click", function () {
        if (hearing) return hearing.stop();
        if (busy) return;
        if (window.speechSynthesis) {
          speechSynthesis.cancel();
          // Phones only allow speech that was started by a tap.
          speechSynthesis.speak(new SpeechSynthesisUtterance(""));
        }
        var heard = "", was = box.placeholder;
        hearing = new Hear();
        hearing.lang = "en-US";
        hearing.interimResults = true;
        hearing.onresult = function (e) {
          heard = Array.prototype.map.call(e.results, function (r) { return r[0].transcript; }).join("");
          box.value = heard;
        };
        hearing.onerror = function (e) {
          box.placeholder = e.error === "not-allowed" ? "Allow the microphone for this site, honey." : "Didn\u2019t catch that. Tap the mic and try again.";
          was = box.placeholder;
        };
        hearing.onend = function () {
          hearing = null;
          mic.classList.remove("on");
          box.placeholder = was;
          if (heard.trim()) { aloud = true; say(heard); }
        };
        mic.classList.add("on");
        box.value = "";
        box.placeholder = "Listenin\u2019\u2026 go ahead.";
        hearing.start();
      });
      q(".bear-form").insertBefore(mic, send);
    }

    function say(text) {
      text = text.trim();
      if (!text || busy) return;
      box.value = "";
      // The first thing said in a day is what the day is about.
      call({ what: "say", text: text, focus: Boolean(state && !state.focus && /\b(i\u2019m|i'm|im|i am|today|working|carving|making)\b/i.test(text)) }, text);
    }

    // Jokes come from her own list, so they are there at once and always clean.
    var told = Math.floor(Math.random() * JOKES.length);
    var joke = el("button", "", "\ud83d\ude02 Tell me a joke");
    joke.type = "button";
    var punch = el("p", "bear-saying");
    punch.hidden = true;
    punch.style.margin = "0 0 12px";
    joke.addEventListener("click", function () {
      punch.textContent = JOKES[told++ % JOKES.length];
      punch.hidden = false;
      joke.textContent = "\ud83d\ude02 Another one";
    });
    q(".bear-ideas").appendChild(joke);
    q(".bear-ideas").after(punch);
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
      if (confirm("Clear the chat with Mable?")) call({ what: "forget" });
    });

    call({ what: "load" });
    // Look again now and then, so a sale shows up while the HUB is open.
    var again = setInterval(function () {
      if (!host.isConnected) return clearInterval(again);
      if (!document.hidden && !busy && !box.value) call({ what: "load" });
    }, 600000);
    return { refresh: function () { call({ what: "load" }); } };
  };
})();
