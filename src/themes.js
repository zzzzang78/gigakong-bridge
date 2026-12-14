// ===== 배경 테마 =====
// 각 테마: back(하늘·먼 풍경) → water(물) → cliffs(양쪽 절벽). 바위·주탑은 공통 그림을 씀.
function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function cliffPoly(c, lv, side, ov) {   // side -1 왼쪽, 1 오른쪽 / ov: 절벽 면 굴곡
  var edge = sx(side < 0 ? 0 : lv.W), far = side < 0 ? -20 : V.w + 20, bottom = V.h + 20;
  c.beginPath(); c.moveTo(far, sy(0)); c.lineTo(edge, sy(0));
  var n = 6;
  for (var i = 1; i <= n; i++) {
    var yy = sy(0) + (bottom - sy(0)) * i / n, dx = (ov ? ov(i) : 0) * V.s;
    c.lineTo(edge + side * dx, yy);
  }
  c.lineTo(far, bottom); c.closePath();
}
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function puff(c, x, y, s) { c.beginPath(); c.arc(x, y, s, 0, 7); c.arc(x + s * 1.1, y - s * .45, s * 1.2, 0, 7); c.arc(x + s * 2.2, y, s * .95, 0, 7); c.rect(x, y - s * 0.2, s * 2.2, s * 1.0); }
function hillLayer(c, base, amp, freq, phase, fill, stroke, lw) {
  c.beginPath(); c.moveTo(-10, V.h + 10); c.lineTo(-10, base);
  for (var x = -10; x <= V.w + 10; x += 12) c.lineTo(x, base - amp * (0.55 + 0.45 * Math.sin(x * freq + phase)) - amp * 0.3 * Math.sin(x * freq * 2.3 + phase * 1.7));
  c.lineTo(V.w + 10, V.h + 10); c.closePath(); c.fillStyle = fill; c.fill();
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); }
}

function canyonBack(c, lv, top, bot, stroke, deco) {   // 계곡 안쪽 먼 벽
  var x0 = sx(0) - 1.2 * V.s, x1 = sx(lv.W) + 1.2 * V.s, y0 = sy(0) + 0.15 * V.s, y1 = sy(lv.water) + 2;
  var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot);
  c.fillStyle = g; c.fillRect(x0 - 2, y0, x1 - x0 + 4, y1 - y0);
  if (deco) deco(x0, y0, x1, y1);
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.stroke(); }
}
var THEMES = {
  // ---------- 지금 그림 ----------
  basic: {
    name: '기본',
    back: function (c, lv, t) {
      var g = c.createLinearGradient(0, 0, 0, V.h); g.addColorStop(0, '#9fd8ff'); g.addColorStop(1, '#e8f7ff');
      c.fillStyle = g; c.fillRect(0, 0, V.w, V.h);
      c.fillStyle = 'rgba(255,255,255,.8)';
      [[0.15, 0.12, 1], [0.55, 0.08, 1.3], [0.8, 0.18, 0.9]].forEach(function (k, i) {
        var x = ((k[0] * V.w + t * 8 * (i + 1)) % (V.w + 200)) - 100, y = k[1] * V.h, s = 26 * k[2];
        c.beginPath(); c.arc(x, y, s, 0, 7); c.arc(x + s, y - s * .4, s * 1.1, 0, 7); c.arc(x + s * 2, y, s * .9, 0, 7); c.fill();
      });
      sceneBack(c, lv, t);
    },
    water: function (c, lv, t) {
      var wy0 = sy(lv.water);
      c.fillStyle = '#4aa3df'; c.fillRect(0, wy0, V.w, V.h - wy0);
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath();
      for (var x = 0; x <= V.w; x += 8) { var yy = wy0 + Math.sin(x / 26 + t * 2) * 2.5; if (x === 0) c.moveTo(x, yy); else c.lineTo(x, yy); }
      c.stroke();
    },
    cliffs: function (c, lv) {
      var bottom = V.h + 10, hard = lv.anchors.some(function (a) { return a[1] < 0 && (a[0] === 0 || a[0] === lv.W); });
      [[-1, 0], [1, lv.W]].forEach(function (s) {
        var edge = sx(s[1]), far = s[0] < 0 ? -10 : V.w + 10;
        var h = bankH(lv, s[0] > 0), sc = lv.scene, soil = sc === 'beach' ? '#d9b77a' : sc === 'city' ? '#a8a29a' : '#b07a46', top = sc === 'beach' ? '#f1d9a0' : sc === 'city' ? '#8f8a82' : '#6cc04a';
        c.fillStyle = soil; c.beginPath(); c.moveTo(far, sy(h)); c.lineTo(edge, sy(h)); c.lineTo(edge + s[0] * 0.25 * V.s, sy(h - 1.5)); c.lineTo(edge, sy(lv.water - 0.2)); c.lineTo(edge + s[0] * 0.6 * V.s, bottom); c.lineTo(far, bottom); c.fill();
        if (hard) { var hy = Math.min(h - 1.5, -1.5); c.fillStyle = '#8d8d96'; c.beginPath(); c.moveTo(edge + s[0] * 0.25 * V.s, sy(hy)); c.lineTo(edge, sy(lv.water - 0.2)); c.lineTo(edge + s[0] * 0.6 * V.s, bottom); c.lineTo(edge + s[0] * 2.2 * V.s, bottom); c.lineTo(edge + s[0] * 1.6 * V.s, sy(hy)); c.fill(); }
        c.fillStyle = top; c.fillRect(Math.min(far, edge), sy(h) - 0.18 * V.s, Math.abs(far - edge), 0.32 * V.s);
        c.fillStyle = '#8a8a8a'; c.fillRect(Math.min(far, edge), sy(h) - 0.12 * V.s, Math.abs(far - edge), 0.12 * V.s);
      });
    }
  },

  // ---------- A. 판타지 RPG 횡스크롤 (메이플 느낌) ----------
  maple: {
    name: '판타지 RPG',
    back: function (c, lv, t) {
      var g = c.createLinearGradient(0, 0, 0, V.h); g.addColorStop(0, '#5fb8ff'); g.addColorStop(0.55, '#bfe7ff'); g.addColorStop(1, '#fff6dc');
      c.fillStyle = g; c.fillRect(0, 0, V.w, V.h);
      // 햇살
      var sg = c.createRadialGradient(V.w * 0.82, V.h * 0.05, 10, V.w * 0.82, V.h * 0.05, V.h * 0.55);
      sg.addColorStop(0, 'rgba(255,250,210,.95)'); sg.addColorStop(1, 'rgba(255,250,210,0)'); c.fillStyle = sg; c.fillRect(0, 0, V.w, V.h);
      // 떠 있는 섬
      [[0.2, 0.2, 1], [0.62, 0.13, 0.75]].forEach(function (k, i) {
        var x = k[0] * V.w, y = k[1] * V.h + Math.sin(t * 0.8 + i) * 4, s = 46 * k[2];
        c.fillStyle = '#b98a5a'; c.beginPath(); c.moveTo(x - s * 1.6, y); c.quadraticCurveTo(x, y + s * 1.7, x + s * 1.6, y); c.fill();
        c.fillStyle = '#7fcf4a'; rrect(c, x - s * 1.7, y - s * 0.25, s * 3.4, s * 0.4, s * 0.2); c.fill();
        c.fillStyle = '#5aa83a'; c.beginPath(); c.arc(x - s * 0.6, y - s * 0.7, s * 0.55, 0, 7); c.arc(x + s * 0.3, y - s * 0.95, s * 0.7, 0, 7); c.fill();
        c.fillStyle = '#8a5a3c'; c.fillRect(x - s * 0.08, y - s * 0.45, s * 0.16, s * 0.3);
      });
      // 구름
      c.fillStyle = 'rgba(255,255,255,.92)';
      [[0.05, 0.3, 1.1], [0.42, 0.26, 0.8], [0.9, 0.32, 1]].forEach(function (k, i) {
        var x = ((k[0] * V.w + t * 6 * (i + 1)) % (V.w + 220)) - 110; puff(c, x, k[1] * V.h, 24 * k[2]); c.fill();
      });
      // 겹겹 언덕 + 나무
      var hz = sy(lv.water + 4.5);
      hillLayer(c, hz - 40, 70, 0.006, 1.2, '#a9c8f0');
      hillLayer(c, hz, 60, 0.009, 3.1, '#8fd38a');
      for (var i = 0; i < 9; i++) {
        var x = rnd(i) * V.w, base = hz - 20 - rnd(i + 30) * 30, s = 14 + rnd(i + 9) * 10;
        c.fillStyle = '#7a4f2d'; c.fillRect(x - 3, base - s, 6, s + 10);
        c.fillStyle = i % 3 ? '#4fae4f' : '#f2a3c4'; c.beginPath(); c.arc(x, base - s - s * 0.5, s * 0.9, 0, 7); c.fill();
      }
      hillLayer(c, hz + 36, 40, 0.012, 0.4, '#6cc35a');
    },
    water: function (c, lv, t) {
      var wy0 = sy(lv.water), g = c.createLinearGradient(0, wy0, 0, V.h);
      g.addColorStop(0, '#3fd0e0'); g.addColorStop(1, '#2a7fd0'); c.fillStyle = g; c.fillRect(0, wy0, V.w, V.h - wy0);
      c.fillStyle = 'rgba(255,255,255,.75)';
      for (var i = 0; i < 18; i++) { var x = (rnd(i) * V.w + t * 20) % V.w, y = wy0 + 8 + rnd(i + 5) * (V.h - wy0 - 10), a = 0.5 + 0.5 * Math.sin(t * 3 + i); c.globalAlpha = a; c.fillRect(x, y, 10, 2); }
      c.globalAlpha = 1;
      c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath();
      for (var x2 = 0; x2 <= V.w; x2 += 6) { var yy = wy0 + Math.sin(x2 / 20 + t * 2.4) * 3; if (!x2) c.moveTo(x2, yy); else c.lineTo(x2, yy); } c.stroke();
    },
    canyon: function (c, lv) {
      canyonBack(c, lv, '#9fc3a0', '#6f8f7a', null, function (x0, y0, x1, y1) {
        c.fillStyle = 'rgba(255,255,255,.18)';
        for (var i = 0; i < 6; i++) { var xx = x0 + rnd(i + 90) * (x1 - x0); c.beginPath(); c.moveTo(xx, y0); c.lineTo(xx + 10, y1); c.lineTo(xx + 22, y1); c.lineTo(xx + 8, y0); c.fill(); }
      });
    },
    cliffs: function (c, lv, t) {
      [-1, 1].forEach(function (side) {
        cliffPoly(c, lv, side, function (i) { return [0, 0.35, 0.15, 0.5, 0.3, 0.6][i - 1] || 0.6; });
        var g = c.createLinearGradient(0, sy(0), 0, V.h); g.addColorStop(0, '#c99a66'); g.addColorStop(1, '#8b5f3a');
        c.fillStyle = g; c.fill(); c.strokeStyle = '#6b4426'; c.lineWidth = 3; c.stroke();
        // 둥근 돌 무늬
        c.save(); cliffPoly(c, lv, side, function (i) { return [0, 0.35, 0.15, 0.5, 0.3, 0.6][i - 1] || 0.6; }); c.clip();
        for (var i = 0; i < 40; i++) {
          var ex = sx(side < 0 ? 0 : lv.W) + side * (0.3 + rnd(i + side * 50) * 7) * V.s - (side < 0 ? V.s : 0), ey = sy(0) + 0.5 * V.s + rnd(i + 70) * (V.h - sy(0));
          c.fillStyle = 'rgba(255,230,190,.18)'; c.strokeStyle = 'rgba(90,55,30,.35)'; c.lineWidth = 2;
          rrect(c, ex, ey, V.s * (0.6 + rnd(i) * 0.5), V.s * 0.35, V.s * 0.15); c.fill(); c.stroke();
        }
        c.restore();
        // 잔디 + 꽃 + 덩굴
        var edge = sx(side < 0 ? 0 : lv.W), far = side < 0 ? -20 : V.w + 20, x0 = Math.min(edge, far), w = Math.abs(far - edge);
        c.fillStyle = '#7fd34a'; rrect(c, x0 - 4, sy(0) - 0.16 * V.s, w + 8, 0.38 * V.s, 0.18 * V.s); c.fill();
        c.strokeStyle = '#3f8f2a'; c.lineWidth = 2.5; c.stroke();
        c.fillStyle = '#5bb33a';
        for (var x = x0; x < x0 + w; x += 0.35 * V.s) { c.beginPath(); c.arc(x, sy(0) + 0.2 * V.s, 0.14 * V.s, 0, Math.PI); c.fill(); }
        for (var k = 0; k < 6; k++) {
          var fx = edge + side * (0.6 + k * 0.9) * V.s; c.fillStyle = ['#ff7eb6', '#ffd84d', '#ffffff'][k % 3];
          c.beginPath(); c.arc(fx, sy(0) - 0.22 * V.s, 0.09 * V.s, 0, 7); c.fill();
        }
        c.strokeStyle = '#3f8f2a'; c.lineWidth = 3;
        [0.3, 1.1].forEach(function (d, j) { var vx = edge + side * d * V.s; c.beginPath(); c.moveTo(vx, sy(0)); c.quadraticCurveTo(vx - side * 8, sy(-0.8 - j * 0.4), vx, sy(-1.4 - j * 0.6)); c.stroke(); });
      });
    }
  },

  // ---------- B. 블록 픽셀 (블록 쌓기 게임 느낌) ----------
  block: {
    name: '블록 픽셀',
    back: function (c, lv, t) {
      c.fillStyle = '#8ec9ff'; c.fillRect(0, 0, V.w, V.h);
      c.fillStyle = '#a9d6ff'; c.fillRect(0, V.h * 0.35, V.w, V.h);
      var b = Math.max(8, V.s * 0.5);
      c.fillStyle = '#fff3a8'; c.fillRect(V.w * 0.8, V.h * 0.06, b * 3, b * 3); c.fillStyle = '#ffe066'; c.fillRect(V.w * 0.8 + b * 0.5, V.h * 0.06 + b * 0.5, b * 2, b * 2);
      c.fillStyle = '#ffffff';
      [[0.1, 0.12, 6, 2], [0.45, 0.08, 8, 2], [0.65, 0.22, 5, 1]].forEach(function (k, i) {
        var x = Math.round((((k[0] * V.w + t * 10 * (i + 1)) % (V.w + 300)) - 150) / b) * b, y = Math.round(k[1] * V.h / b) * b;
        c.fillRect(x, y, b * k[2], b * k[3]); c.fillRect(x + b, y - b, b * (k[2] - 2), b);
      });
      // 계단 산
      var base = sy(lv.water + 2);
      [['#7fa6c9', 0], ['#5f9e5a', 1]].forEach(function (L2, li) {
        c.fillStyle = L2[0];
        for (var x = 0; x < V.w; x += b * 2) { var h = Math.round((2 + 4 * Math.abs(Math.sin(x * 0.004 + li * 2))) * (li ? 1 : 1.6)) * b; c.fillRect(x, base - h - li * b * 2 + li * b * 4, b * 2, h + V.h); }
      });
    },
    water: function (c, lv, t) {
      var wy0 = sy(lv.water), b = V.s;
      c.fillStyle = '#3d6ff0'; c.fillRect(0, wy0, V.w, V.h - wy0);
      c.fillStyle = 'rgba(255,255,255,.18)';
      for (var x = 0; x < V.w; x += b) for (var y = wy0; y < V.h; y += b) if ((Math.floor(x / b) + Math.floor(y / b) + Math.floor(t * 2)) % 3 === 0) c.fillRect(x + b * 0.1, y + b * 0.1, b * 0.3, b * 0.1);
      c.fillStyle = '#6f97ff'; c.fillRect(0, wy0, V.w, b * 0.2);
    },
    canyon: function (c, lv) {
      var b = V.s, edgeL = sx(0), edgeR = sx(lv.W);
      canyonBack(c, lv, '#5a4a3a', '#3e342a', null, function (x0, y0, x1, y1) {
        for (var gx = -1; gx < lv.W + 1; gx++) for (var gy = 0; sy(gy - 1) <= y1 + b; gy--) {
          var px = sx(gx), py = sy(gy) + 0.15 * V.s; if (py > y1) continue;
          c.fillStyle = gy > -3 ? (rnd(gx * 7 + gy) > .5 ? '#5e4632' : '#544030') : (rnd(gx * 3 + gy) > .5 ? '#5a5a5e' : '#505055');
          c.fillRect(px, py, b + .5, Math.min(b, y1 - py) + .5); c.strokeStyle = 'rgba(0,0,0,.25)'; c.strokeRect(px + .5, py + .5, b - 1, Math.min(b, y1 - py) - 1);
        }
      });
    },
    cliffs: function (c, lv) {
      var b = V.s, edgeL = sx(0), edgeR = sx(lv.W);
      function block(px, py, type) {
        var col = { grass: '#5fa83a', dirt: '#8a5a32', stone: '#8a8a8a' }[type];
        c.fillStyle = col; c.fillRect(px, py, b + 0.5, b + 0.5);
        var spk = { grass: '#4b8f2c', dirt: '#6e4524', stone: '#707070' }[type];
        c.fillStyle = spk;
        for (var k = 0; k < 4; k++) c.fillRect(px + rnd(px + k * 7 + py) * b * 0.8, py + rnd(py + k * 3 + px) * b * 0.8, b * 0.16, b * 0.16);
        if (type === 'grass') { c.fillStyle = '#8a5a32'; c.fillRect(px, py + b * 0.45, b + 0.5, b * 0.55); c.fillStyle = '#5fa83a'; for (var d = 0; d < 4; d++) c.fillRect(px + d * b * 0.25, py + b * 0.45, b * 0.25, b * (0.1 + rnd(px + d) * 0.25)); }
        c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; c.strokeRect(px + 0.5, py + 0.5, b - 1, b - 1);
      }
      for (var gx = Math.floor(wx(0)) - 1; gx < Math.ceil(wx(V.w)) + 1; gx++) {
        if (gx >= 0 && gx < lv.W) continue;
        for (var gy = 0; sy(gy) < V.h + b; gy--) {
          var type = gy === 0 ? 'grass' : gy > -3 ? 'dirt' : 'stone';
          block(sx(gx), sy(gy), type);
        }
      }
      // 블록 나무
      [[-4, 1], [lv.W + 4, 1]].forEach(function (p) {
        var x = sx(p[0]), y = sy(0);
        c.fillStyle = '#6b4a2a'; c.fillRect(x, y - b * 2, b * 0.5, b * 2);
        c.fillStyle = '#3f8f2a'; c.fillRect(x - b * 0.75, y - b * 3.5, b * 2, b * 1.6);
        c.fillStyle = '#56a83a'; c.fillRect(x - b * 0.5, y - b * 3.3, b * 0.5, b * 0.5); c.fillRect(x + b * 0.5, y - b * 2.6, b * 0.5, b * 0.5);
      });
    }
  },

  // ---------- C. 캐주얼 모바일 게임 (굵은 외곽선 · 쨍한 색) ----------
  cartoon: {
    name: '캐주얼 게임',
    back: function (c, lv, t) {
      var g = c.createLinearGradient(0, 0, 0, V.h); g.addColorStop(0, '#2fb7ff'); g.addColorStop(1, '#a8f0ff');
      c.fillStyle = g; c.fillRect(0, 0, V.w, V.h);
      // 회전하는 햇살 띠
      var cx = V.w * 0.5, cy = V.h * 0.15;
      c.save(); c.translate(cx, cy); c.rotate(t * 0.08); c.fillStyle = 'rgba(255,255,255,.12)';
      for (var i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(V.w, -90); c.lineTo(V.w, 90); c.fill(); }
      c.restore();
      c.lineWidth = 4; c.strokeStyle = '#1d2a4d';
      [[0.08, 0.14, 1], [0.7, 0.1, 1.2]].forEach(function (k, i) {
        var x = ((k[0] * V.w + t * 12 * (i + 1)) % (V.w + 220)) - 110; c.fillStyle = '#ffffff'; puff(c, x, k[1] * V.h, 22 * k[2]); c.fill();
        c.beginPath(); c.arc(x, k[1] * V.h, 22 * k[2], Math.PI * 0.9, Math.PI * 2.1); c.stroke();
      });
      var hz = sy(lv.water + 4);
      hillLayer(c, hz - 30, 60, 0.008, 2, '#a78bfa', '#1d2a4d', 4);
      hillLayer(c, hz + 10, 50, 0.011, 0.3, '#34d399', '#1d2a4d', 4);
      // 사탕 같은 별 장식
      for (var j = 0; j < 7; j++) {
        var sx0 = rnd(j + 3) * V.w, sy0 = V.h * (0.05 + rnd(j + 11) * 0.35), r = 5 + rnd(j) * 5, a = t * 2 + j;
        c.fillStyle = ['#ffe14d', '#ff7ab8', '#ffffff'][j % 3];
        c.beginPath(); for (var p = 0; p < 10; p++) { var rr2 = p % 2 ? r * 0.45 : r; c.lineTo(sx0 + Math.cos(a + p * Math.PI / 5) * rr2, sy0 + Math.sin(a + p * Math.PI / 5) * rr2); } c.fill();
      }
    },
    water: function (c, lv, t) {
      var wy0 = sy(lv.water);
      c.fillStyle = '#18c8f0'; c.fillRect(0, wy0, V.w, V.h - wy0);
      c.fillStyle = '#0ea5d6'; c.fillRect(0, wy0 + 18, V.w, V.h);
      c.fillStyle = '#ffffff'; c.strokeStyle = '#1d2a4d'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(0, wy0 + 10);
      for (var x = 0; x <= V.w + 30; x += 30) c.quadraticCurveTo(x + 15, wy0 - 6 + Math.sin(t * 3 + x) * 3, x + 30, wy0 + 10);
      c.lineTo(V.w, wy0 + 16); c.lineTo(0, wy0 + 16); c.fill();
      for (var i = 0; i < 10; i++) { var bx = rnd(i) * V.w, by = V.h - ((t * 30 + rnd(i + 4) * 200) % (V.h - wy0)); c.beginPath(); c.arc(bx, by, 3 + rnd(i + 2) * 4, 0, 7); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.stroke(); }
    },
    canyon: function (c, lv) {
      canyonBack(c, lv, '#b5651d', '#7a3f12', null, function (x0, y0, x1, y1) {
        c.fillStyle = 'rgba(0,0,0,.12)'; for (var k = 1; k < 8; k++) c.fillRect(x0, sy(-k * 1.6) + 6, x1 - x0, 0.25 * V.s);
      });
    },
    cliffs: function (c, lv) {
      [-1, 1].forEach(function (side) {
        cliffPoly(c, lv, side, function (i) { return [0.15, 0.3, 0.2, 0.45, 0.3, 0.5][i - 1]; });
        c.fillStyle = '#f59e42'; c.fill(); c.strokeStyle = '#1d2a4d'; c.lineWidth = 5; c.stroke();
        c.save(); cliffPoly(c, lv, side, function (i) { return [0.15, 0.3, 0.2, 0.45, 0.3, 0.5][i - 1]; }); c.clip();
        c.fillStyle = '#e07b22';
        for (var k = 1; k < 8; k++) { c.fillRect(-20, sy(-k * 1.6), V.w + 40, 0.35 * V.s); }
        c.restore();
        var edge = sx(side < 0 ? 0 : lv.W), far = side < 0 ? -20 : V.w + 20, x0 = Math.min(edge, far), w = Math.abs(far - edge);
        c.fillStyle = '#5ee04a'; c.beginPath(); c.moveTo(x0, sy(0) - 0.2 * V.s); c.lineTo(x0 + w, sy(0) - 0.2 * V.s); c.lineTo(x0 + w, sy(0) + 0.15 * V.s);
        for (var x = x0 + w; x > x0; x -= 0.5 * V.s) c.quadraticCurveTo(x - 0.25 * V.s, sy(0) + 0.55 * V.s, x - 0.5 * V.s, sy(0) + 0.15 * V.s);
        c.closePath(); c.fill(); c.strokeStyle = '#1d2a4d'; c.lineWidth = 4; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.45)'; rrect(c, x0, sy(0) - 0.15 * V.s, w, 0.08 * V.s, 4); c.fill();
      });
    }
  },

  // ---------- D. 추천: 기가콩 그림책 (산리오풍 파스텔 + 갈색 선) ----------
  storybook: {
    name: '기가콩 그림책 (추천)',
    back: function (c, lv, t) {
      var g = c.createLinearGradient(0, 0, 0, V.h); g.addColorStop(0, '#cdeeff'); g.addColorStop(0.6, '#fff1f4'); g.addColorStop(1, '#fff8e6');
      c.fillStyle = g; c.fillRect(0, 0, V.w, V.h);
      var line = '#8a5a3c';
      // 무지개
      var rx = V.w * 0.72, ry = sy(lv.water + 3);
      ['#ffc2cf', '#ffe3a3', '#c9f0c5', '#bfe2ff'].forEach(function (col, i) {
        c.strokeStyle = col; c.lineWidth = 12; c.beginPath(); c.arc(rx, ry, V.h * 0.42 - i * 12, Math.PI, Math.PI * 2); c.stroke();
      });
      // 구름(갈색 얇은 선)
      [[0.12, 0.13, 1], [0.5, 0.08, 0.8], [0.85, 0.2, 1.1]].forEach(function (k, i) {
        var x = ((k[0] * V.w + t * 5 * (i + 1)) % (V.w + 220)) - 110, y = k[1] * V.h, s = 22 * k[2];
        c.fillStyle = '#ffffff'; puff(c, x, y, s); c.fill();
        c.strokeStyle = line; c.lineWidth = 2; c.beginPath(); c.arc(x, y, s, Math.PI * 0.7, Math.PI * 1.5); c.arc(x + s * 1.1, y - s * .45, s * 1.2, Math.PI * 1.15, Math.PI * 1.9); c.arc(x + s * 2.2, y, s * .95, Math.PI * 1.5, Math.PI * 2.3); c.stroke();
      });
      var hz = sy(lv.water + 4);
      hillLayer(c, hz - 26, 55, 0.007, 0.8, '#e6dcff', line, 2);
      // 작은 마을 (지붕 집)
      for (var i = 0; i < 6; i++) {
        var hx = (0.05 + i * 0.17 + rnd(i) * 0.05) * V.w, hy = hz - 30 - rnd(i + 3) * 22, s = 13 + rnd(i + 8) * 6;
        c.fillStyle = ['#fff7ec', '#ffe9f0', '#eef9ff'][i % 3]; c.strokeStyle = line; c.lineWidth = 1.8;
        c.beginPath(); c.rect(hx - s, hy - s * 1.2, s * 2, s * 1.2); c.fill(); c.stroke();
        c.fillStyle = ['#ff9eb5', '#ffd27a', '#9fd7ff'][i % 3]; c.beginPath(); c.moveTo(hx - s * 1.25, hy - s * 1.2); c.lineTo(hx, hy - s * 2.1); c.lineTo(hx + s * 1.25, hy - s * 1.2); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#ffe9a8'; c.fillRect(hx - s * 0.3, hy - s * 0.8, s * 0.6, s * 0.5);
      }
      hillLayer(c, hz + 12, 44, 0.01, 2.4, '#c9f0c5', line, 2);
    },
    water: function (c, lv, t) {
      var wy0 = sy(lv.water);
      c.fillStyle = '#a8dcff'; c.fillRect(0, wy0, V.w, V.h - wy0);
      c.fillStyle = '#8ccdf7'; c.fillRect(0, wy0 + 22, V.w, V.h);
      c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.lineCap = 'round';
      for (var r = 0; r < 3; r++) {
        var yy = wy0 + 8 + r * 18;
        for (var x = -40 + ((t * 14 + r * 23) % 40); x < V.w; x += 40) { c.beginPath(); c.arc(x, yy, 8, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      }
      c.strokeStyle = '#8a5a3c'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, wy0); c.lineTo(V.w, wy0); c.stroke();
    },
    canyon: function (c, lv) {
      var line = '#8a5a3c';
      canyonBack(c, lv, '#e8cfae', '#d9b58c', null, function (x0, y0, x1, y1) {
        c.strokeStyle = 'rgba(138,90,60,.25)'; c.lineWidth = 2;
        for (var k = 0; k < 5; k++) { var yy = y0 + (k + 1) * (y1 - y0) / 6; c.beginPath(); c.moveTo(x0, yy); c.bezierCurveTo(x0 + (x1 - x0) * .3, yy - 8, x0 + (x1 - x0) * .7, yy + 8, x1, yy); c.stroke(); }
      });
    },
    cliffs: function (c, lv, t) {
      var line = '#8a5a3c';
      [-1, 1].forEach(function (side) {
        cliffPoly(c, lv, side, function (i) { return [0.1, 0.25, 0.15, 0.35, 0.25, 0.4][i - 1]; });
        c.fillStyle = '#f6dcb8'; c.fill(); c.strokeStyle = line; c.lineWidth = 2.5; c.stroke();
        c.save(); cliffPoly(c, lv, side, function (i) { return [0.1, 0.25, 0.15, 0.35, 0.25, 0.4][i - 1]; }); c.clip();
        for (var k = 0; k < 14; k++) {
          var ex = sx(side < 0 ? 0 : lv.W) + side * (0.6 + rnd(k + side * 9) * 6) * V.s, ey = sy(-0.9 - rnd(k + 40) * 7);
          c.fillStyle = '#eccaa0'; c.beginPath(); c.ellipse(ex, ey, V.s * 0.35, V.s * 0.2, 0, 0, 7); c.fill();
        }
        c.restore();
        var edge = sx(side < 0 ? 0 : lv.W), far = side < 0 ? -20 : V.w + 20, x0 = Math.min(edge, far), w = Math.abs(far - edge);
        // 민트 잔디 (물결 모양 테두리)
        c.fillStyle = '#b6ecc0'; c.beginPath(); c.moveTo(x0, sy(0) - 0.18 * V.s); c.lineTo(x0 + w, sy(0) - 0.18 * V.s); c.lineTo(x0 + w, sy(0) + 0.12 * V.s);
        for (var x = x0 + w; x > x0; x -= 0.4 * V.s) c.arc(x - 0.2 * V.s, sy(0) + 0.12 * V.s, 0.2 * V.s, 0, Math.PI);
        c.closePath(); c.fill(); c.strokeStyle = line; c.lineWidth = 2.5; c.stroke();
        // 꽃
        for (var f = 0; f < 5; f++) {
          var fx = edge + side * (0.7 + f * 1.1) * V.s, fy = sy(0) - 0.3 * V.s, r = 0.09 * V.s, col = ['#ffb3c7', '#ffe08a', '#c9b8ff'][f % 3];
          c.fillStyle = col; for (var p = 0; p < 5; p++) { c.beginPath(); c.arc(fx + Math.cos(p * 1.257) * r, fy + Math.sin(p * 1.257) * r, r * 0.8, 0, 7); c.fill(); }
          c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(fx, fy, r * 0.55, 0, 7); c.fill();
        }
        // 공사 표지판 (교량설계사무소 분위기)
        if (side < 0) {
          var px = sx(-6.2), py = sy(0);
          c.strokeStyle = line; c.lineWidth = 3; c.beginPath(); c.moveTo(px, py); c.lineTo(px, py - 1.4 * V.s); c.stroke();
          c.fillStyle = '#ffd84d'; c.beginPath(); c.moveTo(px, py - 2.1 * V.s); c.lineTo(px + 0.55 * V.s, py - 1.4 * V.s); c.lineTo(px - 0.55 * V.s, py - 1.4 * V.s); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = line; c.font = '900 ' + Math.round(0.42 * V.s) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('!', px, py - 1.5 * V.s);
        }
      });
    }
  }
};
// ---------- 단계별 배경 풍경 (기본 테마 위에 먼 풍경만 바꿈) ----------
function sceneBack(c, lv, t) {
  var sc = lv.scene || 'hills', base = sy(lv.water + 1), W = V.w;
  function ridge(col, hgt, amp, f, ph) {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, base);
    for (var i = 0; i <= 40; i++) { var x = i * W / 40; c.lineTo(x, sy(lv.water + hgt + Math.sin(i * f + ph) * amp)); }
    c.lineTo(W, base); c.fill();
  }
  if (sc === 'mountain') {
    c.fillStyle = '#b7c7dd'; c.beginPath(); c.moveTo(0, base);
    [[0, 6], [0.12, 10], [0.25, 7], [0.4, 12], [0.55, 8], [0.7, 11.5], [0.85, 7.5], [1, 9.5]].forEach(function (k) { c.lineTo(k[0] * W, sy(lv.water + k[1])); });
    c.lineTo(W, base); c.fill();
    c.fillStyle = '#fff'; [[0.12, 10], [0.4, 12], [0.7, 11.5]].forEach(function (k) { var x = k[0] * W, y = sy(lv.water + k[1]), d = 1.4 * V.s; c.beginPath(); c.moveTo(x, y); c.lineTo(x - d, y + d * 0.9); c.lineTo(x - d * 0.4, y + d * 0.7); c.lineTo(x, y + d); c.lineTo(x + d * 0.5, y + d * 0.7); c.lineTo(x + d, y + d * 0.9); c.fill(); });
    ridge('#9fc7a8', 4, 1.4, 0.9, 1);
  } else if (sc === 'city') {
    ridge('#c9d9e6', 3, 0.6, 0.5, 0);
    for (var i = 0; i < 22; i++) {
      var bw = (0.5 + rnd(i + 3) * 0.7) * V.s * 1.4, x = rnd(i) * W, hh = (2.5 + rnd(i + 11) * 7.5);
      c.fillStyle = ['#8fa6bf', '#a4b6c9', '#7d93ad', '#b4c2d2'][i % 4]; c.fillRect(x, sy(lv.water + 1 + hh), bw, base - sy(lv.water + 1 + hh));
      c.fillStyle = 'rgba(255,255,220,.55)';
      for (var wy = sy(lv.water + hh); wy < base - 8; wy += 12) for (var wx = x + 4; wx < x + bw - 6; wx += 9) if (rnd(wx * 7 + wy) > 0.45) c.fillRect(wx, wy, 4, 5);
    }
  } else if (sc === 'beach') {
    c.fillStyle = 'rgba(255,214,90,.9)'; c.beginPath(); c.arc(W * 0.82, V.h * 0.16, 34, 0, 7); c.fill();
    c.fillStyle = '#7cc6e8'; c.fillRect(0, sy(lv.water + 2), W, base - sy(lv.water + 2));
    c.fillStyle = '#fff'; for (var b = 0; b < 3; b++) { var bx = ((rnd(b + 40) * W + t * 12) % (W + 60)) - 30, by = sy(lv.water + 2.6); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 18, by); c.lineTo(bx + 9, by - 22); c.fill(); }
    [[0.06, 1], [0.93, 1.2]].forEach(function (k) { var x = k[0] * W, y = sy(lv.water + 2), s = 26 * k[1]; c.strokeStyle = '#8a5a3c'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * 0.3, y - s * 1.5, x + s * 0.1, y - s * 3); c.stroke(); c.fillStyle = '#3fa34d'; for (var a = 0; a < 5; a++) { c.beginPath(); c.ellipse(x + s * 0.1 + Math.cos(a * 1.25) * s * 0.7, y - s * 3 + Math.sin(a * 1.25) * s * 0.25, s * 0.75, s * 0.2, a * 1.25, 0, 7); c.fill(); } });
  } else if (sc === 'forest') {
    ridge('#b9dfc0', 3.5, 1.6, 1.7, 0);
    for (var f = 0; f < 16; f++) { var tx = rnd(f + 60) * W, ty = sy(lv.water + 2.2 + rnd(f + 70) * 2), ts = 12 + rnd(f + 80) * 12; c.fillStyle = '#6b4a2c'; c.fillRect(tx - 2, ty - 4, 4, 10); c.fillStyle = f % 2 ? '#4f9e5a' : '#3f8a4c'; c.beginPath(); c.moveTo(tx, ty - ts * 2.2); c.lineTo(tx - ts * 0.8, ty); c.lineTo(tx + ts * 0.8, ty); c.fill(); }
  } else {  // hills / village
    ridge('#c6e3c4', 4.2, 1.2, 0.7, 2);
    ridge('#a9d6a3', 3, 1.0, 1.1, 0.5);
    for (var hI = 0; hI < (sc === 'village' ? 9 : 6); hI++) {
      var hx = rnd(hI + 20) * W, hy = sy(lv.water + 3.2 + Math.sin(hI) * 0.6), hs = 10 + rnd(hI + 30) * 6;
      c.fillStyle = '#fff6e6'; c.fillRect(hx - hs, hy - hs * 1.2, hs * 2, hs * 1.2);
      c.fillStyle = ['#e06a4f', '#4f7be0', '#e0a84f'][hI % 3]; c.beginPath(); c.moveTo(hx - hs * 1.25, hy - hs * 1.2); c.lineTo(hx, hy - hs * 2.1); c.lineTo(hx + hs * 1.25, hy - hs * 1.2); c.fill();
    }
  }
}
function curTheme() {
  var m = /[?&]theme=(\w+)/.exec(location.search), h = (location.hash || '').slice(1);
  if (m && THEMES[m[1]]) return m[1];
  if (THEMES[h]) return h;
  var lv = L(); return (lv && lv.theme && THEMES[lv.theme]) ? lv.theme : 'basic';
}
function drawRocksTowers(lv) {
  var c = ctx;
  (lv.rocks || []).forEach(function (r) {
    c.fillStyle = '#8d8d96'; c.beginPath();
    c.moveTo(sx(r.x1 - 0.6), sy(lv.water - 1)); c.lineTo(sx(r.x1), sy(r.top)); c.lineTo(sx(r.x2), sy(r.top)); c.lineTo(sx(r.x2 + 0.6), sy(lv.water - 1)); c.fill();
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(sx(r.x1), sy(r.top), (r.x2 - r.x1) * V.s, 0.15 * V.s);
  });
  (lv.towers || []).forEach(function (tw) {
    c.fillStyle = '#8d8d96'; c.beginPath(); c.ellipse(sx(tw.x), sy(lv.water), 1.1 * V.s, 0.5 * V.s, 0, 0, 7); c.fill();
    c.fillStyle = '#c9ccd3'; c.fillRect(sx(tw.x - 0.3), sy(tw.top + 0.4), 0.6 * V.s, (tw.top + 0.4 - lv.water) * V.s);
    c.strokeStyle = '#9aa0aa'; c.lineWidth = 2; c.strokeRect(sx(tw.x - 0.3), sy(tw.top + 0.4), 0.6 * V.s, (tw.top + 0.4 - lv.water) * V.s);
  });
}
