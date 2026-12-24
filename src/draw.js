// ===== 그리기 =====
// ---------- 그리기 ----------
var T0 = performance.now();
function draw() {
  var lv = L(); if (!lv) return;
  var c = ctx, t = (performance.now() - T0) / 1000;
  c.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  var TH = THEMES[curTheme()];
  TH.back(c, lv, t); if (TH.canyon) TH.canyon(c, lv, t); TH.water(c, lv, t); TH.cliffs(c, lv, t); drawRocksTowers(lv);
  // 설계 영역 + 격자
  if (S.mode === 'design') {
    c.strokeStyle = 'rgba(90,70,40,.35)'; c.setLineDash([6, 6]); c.lineWidth = 1.5;
    c.strokeRect(sx(0), sy(lv.yMax), lv.W * V.s, (lv.yMax - lv.yMin) * V.s); c.setLineDash([]);
    c.fillStyle = 'rgba(70,60,40,.28)';
    for (var gx = 0; gx <= lv.W; gx++) for (var gy = lv.yMin; gy <= lv.yMax; gy++) {
      if (!nodeOK(lv, [gx, gy])) continue; c.beginPath(); c.arc(sx(gx), sy(gy), 2, 0, 7); c.fill();
    }
    // 폭 표시
    c.fillStyle = 'rgba(60,40,20,.75)'; c.font = '700 13px Pretendard, sans-serif'; c.textAlign = 'center';
    c.fillText('↔ 폭 ' + mtxt(lv.W) + '  (격자 한 칸 = 10m)', sx(lv.W / 2), sy(lv.yMin) + 18);
  }
  // 깃발
  var fx = sx(lv.W + 2.5), fy = sy(bankH(lv, true));
  c.strokeStyle = '#5b3a1e'; c.lineWidth = 3; c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx, fy - 2.2 * V.s); c.stroke();
  c.fillStyle = '#e5484d'; c.beginPath(); c.moveTo(fx, fy - 2.2 * V.s); c.lineTo(fx + 0.9 * V.s + Math.sin(t * 4) * 3, fy - 1.9 * V.s); c.lineTo(fx, fy - 1.6 * V.s); c.fill();
  // 다리
  if (S.mode === 'design') drawDesign(lv); else drawSim(lv);
  // 조각
  S.frags.forEach(function (f) {
    c.save(); c.globalAlpha = Math.min(1, f.life); c.translate(sx(f.x), sy(f.y)); c.rotate(-f.ang);
    c.strokeStyle = MAT[f.m].color; c.lineWidth = memW(f.m); c.lineCap = 'round';
    c.beginPath(); c.moveTo(-f.hx * V.s, f.hy * V.s); c.lineTo(f.hx * V.s, -f.hy * V.s); c.stroke(); c.restore();
  });
  // 차
  drawVehicle(lv);
}
function memW(m) { return Math.max(2, V.s * { road: 0.3, wood: 0.15, steel: 0.15, cable: 0.06, concrete: 0.22 }[m]); }
function forceColor(f, mat) {
  var lim = f >= 0 ? mat.tMax : mat.cMax, r = lim ? Math.min(1, Math.abs(f) / lim) : 0;
  var base = [215, 215, 215], tgt = f >= 0 ? [31, 95, 209] : [214, 47, 47];
  var k = Math.min(1, Math.sqrt(r) * 1.15);
  return 'rgb(' + base.map(function (b, i) { return Math.round(b + (tgt[i] - b) * k); }).join(',') + ')';
}
function strokeMember(a, b, m, color, extra) {
  var c = ctx, w = memW(m);
  c.lineCap = 'round';
  if (extra && extra.glow) { c.strokeStyle = extra.glow; c.lineWidth = w + 12; c.beginPath(); c.moveTo(sx(a[0]), sy(a[1])); c.lineTo(sx(b[0]), sy(b[1])); c.stroke(); }
  if (m !== 'cable') { c.strokeStyle = 'rgba(40,30,20,.55)'; c.lineWidth = w + 3; c.beginPath(); c.moveTo(sx(a[0]), sy(a[1])); c.lineTo(sx(b[0]), sy(b[1])); c.stroke(); }
  c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(sx(a[0]), sy(a[1])); c.lineTo(sx(b[0]), sy(b[1])); c.stroke();
  if (m === 'road' && !(extra && extra.plain)) {
    c.strokeStyle = 'rgba(255,214,0,.85)'; c.lineWidth = Math.max(1, w * 0.12); c.setLineDash([w * 0.6, w * 0.6]);
    c.beginPath(); c.moveTo(sx(a[0]), sy(a[1])); c.lineTo(sx(b[0]), sy(b[1])); c.stroke(); c.setLineDash([]);
  }
  if (m === 'concrete' && !(extra && extra.plain)) { c.strokeStyle = 'rgba(80,72,60,.55)'; c.lineWidth = Math.max(1, w * 0.18); c.setLineDash([2, w * 0.5]); c.beginPath(); c.moveTo(sx(a[0]), sy(a[1])); c.lineTo(sx(b[0]), sy(b[1])); c.stroke(); c.setLineDash([]); }
  if (extra && extra.zero) {
    c.strokeStyle = '#6b7280'; c.lineWidth = Math.max(2, w * 0.35); c.setLineDash([Math.max(4, w * 0.8), Math.max(4, w * 0.7)]);
    c.beginPath(); c.moveTo(sx(a[0]), sy(a[1])); c.lineTo(sx(b[0]), sy(b[1])); c.stroke(); c.setLineDash([]);
    var zx = (sx(a[0]) + sx(b[0])) / 2, zy = (sy(a[1]) + sy(b[1])) / 2, zr = Math.max(9, V.s * 0.2);
    c.fillStyle = '#fff'; c.strokeStyle = '#6b7280'; c.lineWidth = 2; c.beginPath(); c.arc(zx, zy, zr, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#4b5563'; c.font = '800 ' + Math.round(zr * 1.2) + 'px Pretendard, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('0', zx, zy + 1); c.textBaseline = 'alphabetic';
  }
  if (m === 'steel' && !(extra && extra.plain)) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = Math.max(1, w * 0.2); c.beginPath(); c.moveTo(sx(a[0]), sy(a[1])); c.lineTo(sx(b[0]), sy(b[1])); c.stroke(); }
}
function drawJoint(p, anchor, hl) {
  var c = ctx, r = Math.max(5, V.s * 0.16);
  if (anchor) {
    c.fillStyle = '#e5484d'; c.strokeStyle = '#7a1f22'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(sx(p[0]), sy(p[1])); c.lineTo(sx(p[0]) - r * 1.3, sy(p[1]) + r * 1.8); c.lineTo(sx(p[0]) + r * 1.3, sy(p[1]) + r * 1.8); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(sx(p[0]), sy(p[1]), r * 1.1, 0, 7); c.fill(); c.stroke();
  } else {
    c.fillStyle = '#fff'; c.strokeStyle = '#3a2e22'; c.lineWidth = 2;
    c.beginPath(); c.arc(sx(p[0]), sy(p[1]), r * 0.8, 0, 7); c.fill(); c.stroke();
  }
  if (hl) { c.strokeStyle = '#ffb000'; c.lineWidth = 3; c.beginPath(); c.arc(sx(p[0]), sy(p[1]), r * 1.7, 0, 7); c.stroke(); }
}
function drawDesign(lv) {
  var c = ctx, order = ['road', 'cable', 'concrete', 'wood', 'steel'];
  var hovM = (S.mouse && !S.drag) ? memberAtPx(S.mouse) : -1;
  order.forEach(function (mt) {
    S.design.forEach(function (d, i) {
      if (d.m !== mt) return;
      strokeMember(d.p, d.q, d.m, MAT[d.m].color, i === hovM ? { glow: S.tool === 'erase' ? 'rgba(229,72,77,.45)' : 'rgba(255,200,0,.5)' } : null);
      if (i === S.failMark) {
        c.lineCap = 'butt'; c.strokeStyle = 'rgba(229,72,77,.9)'; c.lineWidth = Math.max(4, memW(d.m) * 0.6); c.setLineDash([9, 7]);
        var ox = -(d.q[1] - d.p[1]), oy = (d.q[0] - d.p[0]), ol = Math.hypot(ox, oy) || 1, off = memW(d.m) / 2 + 6; ox = ox / ol * off; oy = oy / ol * off;
        [1, -1].forEach(function (sg) { c.beginPath(); c.moveTo(sx(d.p[0]) + sg * ox, sy(d.p[1]) - sg * oy); c.lineTo(sx(d.q[0]) + sg * ox, sy(d.q[1]) - sg * oy); c.stroke(); });
        c.setLineDash([]);
      }
    });
  });
  // 추천 절점 힌트
  if (S.nodeHint && lv.solution) {
    var ht = performance.now() / 1000;
    solutionNodes().forEach(function (p, i) {
      c.strokeStyle = 'rgba(255,170,0,.9)'; c.lineWidth = 3; c.setLineDash([5, 4]);
      c.beginPath(); c.arc(sx(p[0]), sy(p[1]), Math.max(9, V.s * 0.22) + 2 * Math.sin(ht * 4 + i), 0, 7); c.stroke(); c.setLineDash([]);
    });
  }
  // 놓을 부재 미리보기 (끌기 또는 클릭-클릭)
  var pv = null;
  if (S.drag && S.drag.moved && S.drag.to) pv = { p: S.drag.from, q: S.drag.to };
  else if (S.pick) {
    var tq = S.kc && S.kc.on ? [S.kc.x, S.kc.y] : (S.mouse ? dragTarget(S.pick, S.mouse) : null);
    pv = { p: S.pick, q: tq };
  }
  if (S.drag && S.drag.moved && S.drag.chain && S.drag.chain.length > 2) {
    var ch = S.drag.chain; c.globalAlpha = 0.65;
    for (var ci = 0; ci < ch.length - 1; ci++) strokeMember(ch[ci], ch[ci + 1], S.tool, memberProblem(lv, ch[ci], ch[ci + 1], S.tool) ? '#e5484d' : MAT[S.tool].color);
    c.globalAlpha = 1; for (var cj = 1; cj < ch.length; cj++) drawJoint(ch[cj], false);
    c.strokeStyle = '#ff8a00'; c.lineWidth = 4; c.beginPath(); c.arc(sx(ch[0][0]), sy(ch[0][1]), Math.max(10, V.s * 0.25), 0, 7); c.stroke();
    pv = null;
  }
  if (pv) {
    var p = pv.p, q = pv.q;
    c.strokeStyle = 'rgba(229,149,27,.55)'; c.lineWidth = 2; c.setLineDash([4, 5]);
    c.beginPath(); c.arc(sx(p[0]), sy(p[1]), MAT[S.tool].maxLen * V.s, 0, 7); c.stroke(); c.setLineDash([]);
    if (q && !(q[0] === p[0] && q[1] === p[1])) {
      var bad = memberProblem(lv, p, q, S.tool);
      c.globalAlpha = 0.65; strokeMember(p, q, S.tool, bad ? '#e5484d' : MAT[S.tool].color); c.globalAlpha = 1;
      drawJoint(q, false);
    }
    c.strokeStyle = '#ff8a00'; c.lineWidth = 4; c.beginPath(); c.arc(sx(p[0]), sy(p[1]), Math.max(10, V.s * 0.25), 0, 7); c.stroke();
  }
  // 키보드 커서
  if (S.kc && S.kc.on) {
    var kx = sx(S.kc.x), ky = sy(S.kc.y), ks = Math.max(10, V.s * 0.28);
    c.strokeStyle = '#2b6cb0'; c.lineWidth = 3; c.strokeRect(kx - ks, ky - ks, ks * 2, ks * 2);
  }
  if (S.tut && TUT_STEPS[S.tut.step] && TUT_STEPS[S.tut.step].ghost) {
    var gh = TUT_STEPS[S.tut.step].ghost, tt = performance.now() / 1000;
    c.strokeStyle = 'rgba(255,190,0,.9)'; c.lineWidth = 6; c.setLineDash([10, 8]); c.lineDashOffset = -tt * 30; c.lineCap = 'butt';
    c.beginPath(); c.moveTo(sx(gh[0][0]), sy(gh[0][1])); c.lineTo(sx(gh[1][0]), sy(gh[1][1])); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
    [0, 1].forEach(function (k) {
      var pr = 14 + (k ? 6 * Math.sin(tt * 6) : 0);
      c.strokeStyle = k ? '#ff8a00' : '#e5484d'; c.lineWidth = 4; c.beginPath(); c.arc(sx(gh[k][0]), sy(gh[k][1]), pr, 0, 7); c.stroke();
    });
    var hx = sx(gh[0][0]) + (sx(gh[1][0]) - sx(gh[0][0])) * ((tt * 0.6) % 1), hy = sy(gh[0][1]) + (sy(gh[1][1]) - sy(gh[0][1])) * ((tt * 0.6) % 1);
    c.font = '34px sans-serif'; c.textAlign = 'left'; c.fillText('👆', hx - 6, hy + 34);
  }
  if (S.tut && S.tut.step >= 2 && S.tut.step <= 4 && S.design.length) {
    var m0 = S.design[0], mx2 = (sx(m0.p[0]) + sx(m0.q[0])) / 2, my2 = sy(m0.p[1]);
    tag(mx2, my2 + V.s * 0.9, '이 선 = 부재', '#4a4a52');
    tag(sx(m0.q[0]), sy(m0.q[1]) - V.s * 1.1, '이 점 = 절점', '#2b6cb0');
    tag(sx(0) - V.s * 0.4, sy(0) + V.s * 1.7, '빨간 점 = 지점', '#c0392b');
  }
  var hovN = S.mouse ? nodeAtPx(S.mouse) : null;
  designNodes().forEach(function (n) { drawJoint(n.p, n.anchor, hovN === n && S.tool !== 'erase'); });
  drawAnchorTags(lv, hovN && hovN.anchor && !S.pick && !(S.drag && S.drag.moved) ? hovN.p : null);
}
// 지점 이름표(교대·교각 기초·주탑·절벽 기초) + 마우스를 올리면 설명
function anchorTagPos(lv, a, inf) {
  var o = Math.max(14, V.s * 0.42);
  if (inf.k === 'tower') return [sx(a[0]), sy(a[1]) - o, 'center'];
  if (inf.k === 'pier') return [sx(a[0]), sy(a[1]) + o * 1.5, 'center'];
  if (a[0] === 0) return [sx(a[0]) - o * 0.8, sy(a[1]) + (inf.k === 'abut' ? -o * 0.45 : o * 0.35), 'right'];
  if (a[0] === lv.W) return [sx(a[0]) + o * 0.8, sy(a[1]) + (inf.k === 'abut' ? -o * 0.45 : o * 0.35), 'left'];
  return [sx(a[0]), sy(a[1]) + o * 1.5, 'center'];
}
function drawAnchorTags(lv, hoverP) {
  var c = ctx, fs = Math.max(11, Math.round(V.s * 0.24)), seenPier = {};
  c.font = '800 ' + fs + 'px Pretendard, sans-serif';
  (lv.anchors || []).forEach(function (a) {
    var inf = anchorInfo(lv, a);
    if (inf.k === 'pier') { var pk = Math.floor(a[0] / 3) + ',' + a[1]; if (seenPier[pk]) return; seenPier[pk] = 1; }
    var pos = anchorTagPos(lv, a, inf), txt = inf.label + (inf.cost ? ' +' + won(inf.cost) : '');
    c.textAlign = pos[2]; c.lineWidth = 3.5; c.strokeStyle = 'rgba(255,255,255,.92)'; c.strokeText(txt, pos[0], pos[1]);
    c.fillStyle = { abut: '#7a1f22', pier: '#5b4a35', tower: '#4a5568', cliff: inf.g === 'soil' ? '#8a5a2b' : inf.g === 'gravel' ? '#6b6258' : '#2f3a4a' }[inf.k];
    c.fillText(txt, pos[0], pos[1]);
  });
  if (!hoverP) return;
  var a = (lv.anchors || []).filter(function (x) { return x[0] === hoverP[0] && x[1] === hoverP[1]; })[0]; if (!a) return;
  var inf = anchorInfo(lv, a), lines = wrapTxt(inf.desc, 23), strong = inf.maxF === Infinity ? '💪 버티는 힘: 아주 강함' : '⚠️ 버티는 힘: ' + (inf.maxF < 15000 ? '약함' : '보통') + ' (옆으로 미는 힘에 주의)';
  var rows = ['📍 ' + inf.name].concat(lines, [strong], inf.cost ? ['💰 기초 공사비 +' + won(inf.cost) + ' (이 지점을 쓰면 더해져요)'] : []);
  var f2 = Math.max(12, Math.round(V.s * 0.26)); c.font = '700 ' + f2 + 'px Pretendard, sans-serif';
  var w = 0; rows.forEach(function (r) { w = Math.max(w, c.measureText(r).width); }); w += 20; var lh = f2 * 1.45, h = rows.length * lh + 12;
  var x = sx(a[0]) + (a[0] > lv.W / 2 ? -w - 18 : 18), y = sy(a[1]) - h - 10; if (y < 8) y = sy(a[1]) + 18; x = Math.max(6, Math.min(V.w - w - 6, x));
  c.fillStyle = 'rgba(255,253,245,.97)'; c.strokeStyle = '#3a2e22'; c.lineWidth = 2; rr(x, y, w, h, 10); c.fill(); c.stroke();
  c.textAlign = 'left'; rows.forEach(function (r, i) { c.fillStyle = i === 0 ? '#7a1f22' : '#3a2e22'; c.font = (i === 0 ? '900 ' : '700 ') + f2 + 'px Pretendard, sans-serif'; c.fillText(r, x + 10, y + 6 + lh * (i + 0.78)); });
}
function wrapTxt(t, n) { var out = [], cur = ''; t.split(' ').forEach(function (w) { if ((cur + ' ' + w).trim().length > n) { if (cur) out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; }
function drawSim(lv) {
  var sim = S.sim; if (!sim) return;
  var c = ctx, order = ['road', 'cable', 'concrete', 'wood', 'steel'], R = S.res, t = performance.now() / 1000;
  var ZS = S.mode === 'review' ? zeroSet() : {};
  order.forEach(function (mt) {
    sim.members.forEach(function (m, i) {
      if (m.broken || m.m !== mt) return;
      var A = sim.nodes[m.a], B = sim.nodes[m.b], a = [A.x, A.y], b = [B.x, B.y], col, ex = null;
      if (S.mode === 'quiz') {
        col = MAT[m.m].color;
        if (S.quiz && S.quiz.pick === i) ex = { glow: 'rgba(255,170,0,.6)' };
        if (S.quiz && S.quiz.showAns && isAnswer(i, S.quiz.want, S.quiz.st)) ex = { glow: 'rgba(255,220,0,.85)' };
        var hm = S.mouse ? memberAtPx(S.mouse, true) : -1; if (hm === i && !ex) ex = { glow: 'rgba(255,200,0,.4)' };
      } else if (S.mode === 'review') {
        col = forceColor(m.peakF, m.mat);
        if (R && i === R.maxI) ex = { glow: 'rgba(255,215,0,' + (0.5 + 0.4 * Math.sin(t * 6)) + ')', plain: true };
        else ex = { plain: true };
        if (ZS[i]) { col = '#c4c8cf'; ex = { plain: true, zero: true }; }
      } else {
        col = forceColor(m.fs, m.mat); ex = { plain: true };
        if (m.ratio > 0.85) ex.glow = 'rgba(255,80,0,' + (0.3 + 0.3 * Math.sin(t * 14)) + ')';
      }
      strokeMember(a, b, m.m, col, ex);
    });
  });
  sim.nodes.forEach(function (n) { drawJoint([n.x, n.y], n.fixed || n.gFail); if (n.gFail) { c.strokeStyle = '#c0392b'; c.lineWidth = 4; var r = Math.max(8, V.s * 0.22); c.beginPath(); c.moveTo(sx(n.x) - r, sy(n.y) - r); c.lineTo(sx(n.x) + r, sy(n.y) + r); c.moveTo(sx(n.x) + r, sy(n.y) - r); c.lineTo(sx(n.x) - r, sy(n.y) + r); c.stroke(); tag(sx(n.x), sy(n.y) - V.s * 0.8, '💥 지반이 밀려 무너졌어요', '#c0392b'); } });
  if (S.qNode) { var qt = performance.now() / 1000; c.strokeStyle = '#ffb000'; c.lineWidth = 5; c.beginPath(); c.arc(sx(S.qNode[0]), sy(S.qNode[1]), Math.max(14, V.s * 0.35) + 3 * Math.sin(qt * 5), 0, 7); c.stroke(); }
}
function drawVehicle(lv) {
  var c = ctx, sim = S.sim, vt = VEH[lv.vehicle || 'car'], ax0, ax1, x0, y0, x1, y1;
  if (sim) { var v = sim.veh; x0 = v.x + v.axles[0].dx; y0 = v.axles[0].y; x1 = v.x + v.axles[1].dx; y1 = v.axles[1].y; }
  else { x0 = -5 - vt.wb / 2; x1 = -5 + vt.wb / 2; y0 = y1 = bankH(lv, false); }
  var ang = Math.atan2(y1 - y0, x1 - x0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  c.save(); c.translate(sx(cx), sy(cy)); c.rotate(-ang);
  var car = (rec() && rec().car) || { kind: 'sedan', color: 'red' };
  drawCar(c, V.s, car.kind, car.color, lv.vehicle || 'car', vt.wb, performance.now() / 1000);
  c.restore();
}
function rr(x, y, w, h, r) { var c = ctx; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }


function tag(x, y, text, col) {
  var c = ctx; c.font = '800 ' + Math.max(13, Math.round(V.s * 0.3)) + 'px Pretendard, sans-serif'; c.textAlign = 'center';
  var w = c.measureText(text).width + 16, h = Math.max(24, V.s * 0.5);
  c.fillStyle = '#fff'; c.strokeStyle = col; c.lineWidth = 2.5; rr(x - w / 2, y - h / 2, w, h, 8); c.fill(); c.stroke();
  c.fillStyle = col; c.fillText(text, x, y + h * 0.18);
}
