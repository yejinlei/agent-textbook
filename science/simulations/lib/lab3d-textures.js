/* Shared High-Realism Procedural PBR Texture Library (100% Offline CanvasTextures) */
(function (global) {
  "use strict";

  var cache = {};

  function cached(key, fn) {
    if (!cache[key]) cache[key] = fn();
    return cache[key];
  }

  function makeWood(base, dark) {
    return cached("wood_" + base + "_" + dark, function () {
      var cv = document.createElement("canvas"); cv.width = 512; cv.height = 512;
      var ctx = cv.getContext("2d");
      ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 512);
      for (var i = 0; i < 140; i++) {
        ctx.strokeStyle = dark; ctx.globalAlpha = 0.08 + Math.random() * 0.14;
        ctx.lineWidth = 1 + Math.random() * 3.5;
        ctx.beginPath();
        var y = Math.random() * 512;
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(170, y + (Math.random() - 0.5) * 24, 340, y + (Math.random() - 0.5) * 24, 512, y);
        ctx.stroke();
      }
      var t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      return t;
    });
  }

  function makeBrushedMetal(hexBg) {
    return cached("metal_" + hexBg, function () {
      var cv = document.createElement("canvas"); cv.width = 256; cv.height = 256;
      var ctx = cv.getContext("2d");
      ctx.fillStyle = hexBg; ctx.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 320; i++) {
        ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.11)" : "rgba(0,0,0,0.09)";
        ctx.fillRect(0, Math.random() * 256, 256, 1 + Math.random() * 2);
      }
      return new THREE.CanvasTexture(cv);
    });
  }

  function makeBrick(brickHex, mortarHex) {
    return cached("brick_" + brickHex, function () {
      var cv = document.createElement("canvas"); cv.width = 256; cv.height = 256;
      var ctx = cv.getContext("2d");
      ctx.fillStyle = mortarHex || "#cbd5e1"; ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = brickHex || "#b91c1c";
      for (var r = 0; r < 8; r++) {
        var off = (r % 2) * 32;
        for (var c = -1; c < 5; c++) {
          ctx.fillRect(c * 64 + off + 3, r * 32 + 3, 58, 26);
        }
      }
      var t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      return t;
    });
  }

  function makeStone(baseHex) {
    return cached("stone_" + baseHex, function () {
      var cv = document.createElement("canvas"); cv.width = 256; cv.height = 256;
      var ctx = cv.getContext("2d");
      ctx.fillStyle = baseHex || "#78716c"; ctx.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 700; i++) {
        ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.18)";
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 5, 3 + Math.random() * 5);
      }
      var t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      return t;
    });
  }

  function makeLeaf() {
    return cached("leaf", function () {
      var cv = document.createElement("canvas"); cv.width = 256; cv.height = 256;
      var ctx = cv.getContext("2d");
      var g = ctx.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, "#4ade80"); g.addColorStop(1, "#15803d");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(220, 252, 231, 0.55)"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 128); ctx.lineTo(256, 128); ctx.stroke();
      ctx.lineWidth = 2;
      for (var x = 24; x < 240; x += 28) {
        ctx.beginPath(); ctx.moveTo(x, 128); ctx.lineTo(x + 22, 48); ctx.moveTo(x, 128); ctx.lineTo(x + 22, 208); ctx.stroke();
      }
      return new THREE.CanvasTexture(cv);
    });
  }

  function makeMagnetNS() {
    return cached("magnet_ns", function () {
      var cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
      var ctx = cv.getContext("2d");
      ctx.fillStyle = "#dc2626"; ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#2563eb"; ctx.fillRect(256, 0, 256, 256);
      ctx.fillStyle = "#f8fafc"; ctx.fillRect(252, 0, 8, 256);
      ctx.font = "bold 116px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("N", 128, 132); ctx.fillText("S", 384, 132);
      return new THREE.CanvasTexture(cv);
    });
  }

  function makeEarth() {
    return cached("earth", function () {
      var cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
      var ctx = cv.getContext("2d");
      ctx.fillStyle = "#1d4ed8"; ctx.fillRect(0, 0, 512, 256);
      [[105, 95, 58, 36, "#22c55e"], [150, 155, 34, 42, "#16a34a"], [270, 82, 74, 40, "#22c55e"],
       [290, 145, 42, 48, "#eab308"], [375, 96, 62, 34, "#15803d"], [410, 170, 32, 24, "#22c55e"]].forEach(function (b) {
        ctx.fillStyle = b[4]; ctx.beginPath(); ctx.ellipse(b[0], b[1], b[2], b[3], 0.25, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = "rgba(248,250,252,0.88)"; ctx.fillRect(0, 0, 512, 16); ctx.fillRect(0, 240, 512, 16);
      return new THREE.CanvasTexture(cv);
    });
  }

  function makeBeakerScale() {
    return cached("beaker_scale", function () {
      var cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
      var ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, 512, 256);
      ctx.strokeStyle = "rgba(248,250,252,0.85)"; ctx.fillStyle = "rgba(248,250,252,0.9)";
      ctx.font = "bold 20px Arial"; ctx.lineWidth = 3;
      for (var i = 1; i <= 5; i++) {
        var y = 225 - i * 38;
        ctx.beginPath(); ctx.moveTo(220, y); ctx.lineTo(272, y); ctx.stroke();
        ctx.fillText((i * 50) + "mL", 280, y + 6);
      }
      return new THREE.CanvasTexture(cv);
    });
  }

  function makeCompassDial() {
    return cached("compass_dial", function () {
      var cv = document.createElement("canvas"); cv.width = 512; cv.height = 512;
      var ctx = cv.getContext("2d");
      ctx.fillStyle = "#f1f5f9"; ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(256, 256, 232, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(256, 24); ctx.lineTo(256, 488); ctx.moveTo(24, 256); ctx.lineTo(488, 256); ctx.stroke();
      ctx.font = "bold 46px Microsoft YaHei"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#dc2626"; ctx.fillText("北 N", 256, 62);
      ctx.fillStyle = "#0f172a"; ctx.fillText("南 S", 256, 452);
      ctx.fillText("东 E", 446, 256); ctx.fillText("西 W", 66, 256);
      return new THREE.CanvasTexture(cv);
    });
  }

  function makeBone() {
    return cached("bone", function () {
      var cv = document.createElement("canvas"); cv.width = 256; cv.height = 256;
      var ctx = cv.getContext("2d");
      ctx.fillStyle = "#e7dcc5"; ctx.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 400; i++) {
        ctx.fillStyle = i % 2 ? "rgba(120,95,65,0.18)" : "rgba(255,250,240,0.22)";
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 14, 2);
      }
      return new THREE.CanvasTexture(cv);
    });
  }

  function makeTire() {
    return cached("tire", function () {
      var cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
      var ctx = cv.getContext("2d");
      ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = "#090d16";
      for (var x = 0; x < 256; x += 16) ctx.fillRect(x, 0, 7, 128);
      var t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping;
      return t;
    });
  }

  global.Lab3DTex = {
    wood: makeWood,
    metal: makeBrushedMetal,
    brick: makeBrick,
    stone: makeStone,
    leaf: makeLeaf,
    magnetNS: makeMagnetNS,
    earth: makeEarth,
    beakerScale: makeBeakerScale,
    compassDial: makeCompassDial,
    bone: makeBone,
    tire: makeTire
  };
})(window);
