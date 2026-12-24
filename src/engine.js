// ===== 기가콩 교량설계사무소 : 물리 엔진 (점 + 스프링, XPBD) =====
var G = 10;
var MAT = {
  road:  { name: '도로',   cost: 2000, maxLen: 2.5,  density: 80,  tMax: 25000, cMax: 25000, EA: 2.8e6, color: '#4a4a52' },
  wood:  { name: '나무',   cost: 1000, maxLen: 3,  density: 20,  tMax: 20000, cMax: 20000, EA: 2.0e6, color: '#c08a4d' },
  steel: { name: '강철',   cost: 3000, maxLen: 4,  density: 50,  tMax: 45000, cMax: 45000, EA: 5.0e6, color: '#7f93a8' },
  cable: { name: '케이블', cost: 1500, maxLen: 10, density: 10,  tMax: 35000, cMax: 0,     EA: 3.5e6, color: '#3b3b3b' },
  // 콘크리트: 누르는 힘(압축)에는 강철보다 강하지만 당기는 힘(인장)에는 아주 약함. 무겁고 쌈.
  concrete: { name: '콘크리트', cost: 800, maxLen: 3, density: 110, tMax: 4000, cMax: 60000, EA: 6.0e6, color: '#a39d92', special: true }
};
// 축척: 격자 1칸 = 10m (차는 잘 보이게 크게 그림)
var SCALE = 10;
function mtxt(x) { var v = Math.round(x * SCALE * 10) / 10; return (v % 1 ? v.toFixed(1) : String(v)) + 'm'; }
var VEH = {
  car:   { name: '자동차', mass: 1000, wb: 1.3, speed: 3.0 },
  truck: { name: '트럭',   mass: 3000, wb: 2.6, speed: 2.2 },
  tanker: { name: '탱크로리', mass: 5000, wb: 3.0, speed: 2.0 }
};
var VEH_ICON = { car: '🚗', truck: '🚚', tanker: '🛢️' };
function vehLabel(v) { var t = VEH[v || 'car']; return VEH_ICON[v || 'car'] + ' ' + t.name + ' ' + t.mass / 1000 + '톤'; }
function bankH(level, right) { return (right ? level.hR : level.hL) || 0; }

function key(p) { return p[0] + ',' + p[1]; }
function memLen(m) { return Math.hypot(m.q[0] - m.p[0], m.q[1] - m.p[1]); }
// ===== 지점의 종류: 교대 · 교각 기초 · 주탑 · 절벽 기초(지반) =====
// 절벽 기초는 지반에 따라 값과 버티는 힘이 달라요 (깊이 팔수록 비싸지만 단단한 암반)
var GROUND = {
  soil:   { name: '흙 지반', icon: '🟫', cost: 0,    maxF: 12000, desc: '얕게 판 흙이라 공짜지만, 옆으로 세게 미는 힘을 받으면 밀려 무너져요.' },
  gravel: { name: '자갈 지반', icon: '🪨', cost: 1000, maxF: 22000, desc: '조금 더 깊이 판 자갈층. 흙보다 단단하지만 아주 큰 힘은 못 버텨요.' },
  rock:   { name: '단단한 암반', icon: '⛰️', cost: 2500, maxF: Infinity, desc: '깊이 파서 단단한 바위에 고정해요. 비싸지만 아무리 밀어도 끄떡없어요.' }
};
function anchorInfo(level, a) {
  var o = a[2] || {}, W = level.W;
  if (o.g) { var g = GROUND[o.g]; return { k: 'cliff', g: o.g, label: g.icon + ' ' + g.name.replace(' 지반', ''), name: '절벽 기초 · ' + g.name, cost: g.cost, maxF: g.maxF, desc: g.desc }; }
  var tw = (level.towers || []).some(function (t) { return t.x === a[0] && t.top === a[1]; });
  if (tw) return { k: 'tower', label: '주탑', name: '주탑 꼭대기', cost: 0, maxF: Infinity, desc: '케이블을 걸어 도로를 매다는 높은 기둥이에요. 케이블이 당기는 힘을 주탑이 받아 땅으로 전해요.' };
  var rk = (level.rocks || []).some(function (r) { return a[0] >= r.x1 && a[0] <= r.x2 && a[1] === r.top; });
  if (rk) return { k: 'pier', label: '교각 기초', name: '교각 기초 (강 속 바위)', cost: 0, maxF: Infinity, desc: '강 가운데 단단한 바위예요. 여기서 교각(기둥)을 세우면 다리 무게를 땅으로 전할 수 있어요.' };
  var bank = a[0] === 0 ? bankH(level, false) : a[0] === W ? bankH(level, true) : null;
  if (bank !== null && a[1] === bank) return { k: 'abut', label: '교대', name: '교대', cost: 0, maxF: Infinity, desc: '다리 양 끝을 받치는 튼튼한 구조물이에요. 다리 무게를 땅에 전하고, 뒤쪽 흙이 무너지지 않게 막아 줘요.' };
  return { k: 'cliff', g: 'rock', label: '⛰️ 암반', name: '절벽 기초 · 단단한 암반', cost: 0, maxF: Infinity, desc: GROUND.rock.desc };
}
function anchorUsed(design, a) { return design.some(function (d) { return (d.p[0] === a[0] && d.p[1] === a[1]) || (d.q[0] === a[0] && d.q[1] === a[1]); }); }
function anchorCost(level, design) { var c = 0; (level.anchors || []).forEach(function (a) { var inf = anchorInfo(level, a); if (inf.cost && anchorUsed(design, a)) c += inf.cost; }); return c; }
function designCost(design, level) {
  var c = 0;
  for (var i = 0; i < design.length; i++) c += memLen(design[i]) * MAT[design[i].m].cost;
  return Math.round(c / 100) * 100 + (level ? anchorCost(level, design) : 0);
}

function createSim(level, design) {
  var nodes = [], idx = {};
  function addNode(p, fixed) {
    var k = key(p);
    if (idx[k] !== undefined) { if (fixed) nodes[idx[k]].fixed = true; return idx[k]; }
    idx[k] = nodes.length;
    nodes.push({ x: p[0], y: p[1], px: p[0], py: p[1], vx: 0, vy: 0, fx: 0, fy: 0, mass: 0, fixed: !!fixed });
    return idx[k];
  }
  level.anchors.forEach(function (a) { var i = addNode(a, true), inf = anchorInfo(level, a); if (inf.maxF < Infinity) { nodes[i].maxF = inf.maxF; nodes[i].gname = inf.name; } });
  var members = [];
  design.forEach(function (d) {
    var a = addNode(d.p), b = addNode(d.q), mat = MAT[d.m];
    var L = memLen(d);
    members.push({ a: a, b: b, m: d.m, mat: mat, L0: L, comp: L / mat.EA, broken: false,
      lam: 0, f: 0, fs: 0, peak: 0, peakF: 0, sumF: 0 });
    nodes[a].mass += L * mat.density / 2; nodes[b].mass += L * mat.density / 2;
  });
  nodes.forEach(function (n) { n.mass = Math.max(n.mass, 15); n.w = n.fixed ? 0 : 1 / n.mass; });

  var vt = VEH[level.vehicle || 'car'];
  var hL = bankH(level, false), hR = bankH(level, true);
  var veh = { type: level.vehicle || 'car', mass: vt.mass, wb: vt.wb, speed: vt.speed, x: -5, started: false,
    axles: [{ dx: -vt.wb / 2, y: hL, vy: 0, sup: null }, { dx: vt.wb / 2, y: hL, vy: 0, sup: null }], angle: 0 };

  var sim = { level: level, nodes: nodes, members: members, veh: veh, t: 0, state: 'run', reason: '',
    flagX: level.W + 2.5, maxT: 1.2 + (level.W + 10) / vt.speed * 2.2, broke: 0, firstBroken: -1 };

  function surfaceY(ax, yref) {
    var best = null, bestY = -1e9;
    var tol = 0.35;
    if (ax <= 0.001 || ax >= level.W - 0.001) {
      var gh = ax <= 0.001 ? hL : hR;
      if (gh <= yref + tol) { best = 'ground'; bestY = gh; }
    }
    for (var i = 0; i < members.length; i++) {
      var m = members[i];
      if (m.broken || m.m !== 'road') continue;
      var A = nodes[m.a], B = nodes[m.b];
      var x1 = Math.min(A.x, B.x), x2 = Math.max(A.x, B.x);
      if (ax < x1 || ax > x2 || x2 - x1 < 0.05) continue;
      var t = (ax - A.x) / (B.x - A.x);
      var ys = A.y + (B.y - A.y) * t;
      if (ys <= yref + tol && ys > bestY) { bestY = ys; best = { m: m, t: t }; }
    }
    return best ? { s: best, y: bestY } : null;
  }

  function vehicleStep(dt) {
    if (sim.state === 'fail') {
      veh.axles.forEach(function (ax) { if (ax.y > level.water - 3) { ax.sup = null; ax.vy -= G * dt; ax.y += ax.vy * dt; } });
      return;
    }
    if (sim.state !== 'run') return;
    if (sim.t > 1.0) veh.x += veh.speed * dt;
    var fallen = false;
    for (var i = 0; i < 2; i++) {
      var ax = veh.axles[i], X = veh.x + ax.dx;
      var s = surfaceY(X, ax.y);
      if (s && ax.y - s.y <= 0.03 + Math.max(0, -ax.vy * dt)) {
        ax.y = s.y; ax.vy = 0; ax.sup = s.s;
      } else {
        ax.sup = null; ax.vy -= G * dt; ax.y += ax.vy * dt;
      }
      if (X > level.W + 0.05 && ax.y < hR - 0.4) { sim.state = 'fail'; sim.reason = 'crash'; }
      if (ax.y < level.water) { fallen = true; }
      if (ax.sup && ax.sup !== 'ground') {
        var m = ax.sup.m, t = ax.sup.t, F = veh.mass / 2 * G;
        nodes[m.a].fy -= F * (1 - t); nodes[m.b].fy -= F * t;
      }
    }
    var a0 = veh.axles[0], a1 = veh.axles[1];
    veh.angle = Math.atan2(a1.y - a0.y, veh.wb);
    if (fallen) { sim.state = 'fail'; sim.reason = 'fall'; }
    if (Math.abs(veh.angle) > 1.0) { sim.state = 'fail'; sim.reason = 'fall'; }
    if (sim.state === 'run' && veh.x + veh.wb / 2 >= sim.flagX && a0.sup === 'ground' && a1.sup === 'ground') {
      sim.state = 'success';
    }
  }

  sim.frame = function () {
    var FR = 1 / 60, SUB = 24, dt = FR / SUB;
    var ramp = Math.min(1, sim.t / 0.6);
    members.forEach(function (m) { m.sumF = 0; });
    for (var s = 0; s < SUB; s++) {
      nodes.forEach(function (n) { n.fx = 0; n.fy = 0; });
      vehicleStep(dt);
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (n.fixed) continue;
        n.vy -= G * ramp * dt;
        n.vx += n.fx * n.w * dt; n.vy += n.fy * n.w * dt;
        n.px = n.x; n.py = n.y;
        n.x += n.vx * dt; n.y += n.vy * dt;
      }
      var idt2 = 1 / (dt * dt);
      for (var j = 0; j < members.length; j++) {
        var m = members[j];
        if (m.broken) continue;
        var A = nodes[m.a], B = nodes[m.b];
        var dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1e-6;
        var C = L - m.L0;
        if (m.m === 'cable' && C < 0) { m.lam = 0; continue; }
        var wsum = A.w + B.w;
        var at = m.comp * idt2;
        var dl = (-C) / (wsum + at);
        m.sumF += -dl * idt2;          // + 인장, - 압축
        var nx = dx / L, ny = dy / L;
        A.x -= A.w * dl * nx; A.y -= A.w * dl * ny;
        B.x += B.w * dl * nx; B.y += B.w * dl * ny;
      }
      for (var k = 0; k < nodes.length; k++) {
        var q = nodes[k];
        if (q.fixed) continue;
        q.vx = (q.x - q.px) / dt; q.vy = (q.y - q.py) / dt;
        q.vx *= 0.9995; q.vy *= 0.9995;
        if (q.y < level.water - 3) { q.vy = Math.max(q.vy, -2); }
      }
      // 부재 방향 감쇠 (떨림 방지)
      for (var d = 0; d < members.length; d++) {
        var mm = members[d];
        if (mm.broken) continue;
        var P = nodes[mm.a], Q = nodes[mm.b];
        var ws = P.w + Q.w; if (ws === 0) continue;
        var ex = Q.x - P.x, ey = Q.y - P.y, el = Math.hypot(ex, ey) || 1e-6; ex /= el; ey /= el;
        var rv = (Q.vx - P.vx) * ex + (Q.vy - P.vy) * ey;
        if (mm.m === 'cable' && mm.sumF <= 0) continue;
        var imp = rv * 0.08;
        P.vx += ex * imp * P.w / ws; P.vy += ey * imp * P.w / ws;
        Q.vx -= ex * imp * Q.w / ws; Q.vy -= ey * imp * Q.w / ws;
      }
      sim.t += dt;
    }
    // 힘 계산 + 끊어짐
    for (var i2 = 0; i2 < members.length; i2++) {
      var mb = members[i2];
      if (mb.broken) continue;
      mb.f = mb.sumF / SUB;
      mb.fs = mb.fs * 0.6 + mb.f * 0.4;
      var lim = mb.f >= 0 ? mb.mat.tMax : mb.mat.cMax;
      var ratio = lim > 0 ? Math.abs(mb.f) / lim : 0;
      mb.ratio = ratio;
      if (sim.t > 0.6 && ratio > mb.peak) { mb.peak = ratio; mb.peakF = mb.f; }
      if (!sim.noBreak && sim.t > 0.3 && ratio > 1) { if (sim.firstBroken < 0) sim.firstBroken = i2; mb.broken = true; mb.peak = Math.max(mb.peak, 1); mb.peakF = mb.f; sim.broke++; }
    }
    // 지반(절벽 기초)이 버티는지: 지점에 모이는 힘이 지반의 한계를 넘으면 밀려 무너져요
    if (sim.t > 0.6) for (var ni = 0; ni < nodes.length; ni++) {
      var gn = nodes[ni]; if (!gn.fixed || !gn.maxF) continue;
      var rx = 0, ry = 0;
      for (var mi = 0; mi < members.length; mi++) { var gm = members[mi]; if (gm.broken || (gm.a !== ni && gm.b !== ni)) continue;
        var go = nodes[gm.a === ni ? gm.b : gm.a], gx = go.x - gn.x, gy = go.y - gn.y, gl = Math.hypot(gx, gy) || 1; rx += gm.fs * gx / gl; ry += gm.fs * gy / gl; }
      var gr = Math.hypot(rx, ry) / gn.maxF; gn.gPeak = Math.max(gn.gPeak || 0, gr);
      if (!sim.noBreak && gr > 1) { gn.fixed = false; gn.w = 1 / gn.mass; gn.gFail = true; if (!sim.groundFail) sim.groundFail = { name: gn.gname, x: gn.x, y: gn.y }; }
    }
    if (sim.state === 'run' && sim.t > sim.maxT) { sim.state = 'fail'; sim.reason = 'time'; }
  };
  return sim;
}

function runHeadless(level, design, maxSeconds) {
  var sim = createSim(level, design); if (runHeadless.noBreak) sim.noBreak = true;
  var frames = (maxSeconds || 40) * 60;
  for (var i = 0; i < frames && sim.state === 'run'; i++) sim.frame();
  var top = null;
  sim.members.forEach(function (m) { if (!top || m.peak > top.peak) top = m; });
  return { state: sim.state, reason: sim.reason, broke: sim.broke, t: sim.t, cost: designCost(design, level), groundFail: sim.groundFail,
    top: top ? { m: top.m, peak: +top.peak.toFixed(2), sign: top.peakF >= 0 ? '인장' : '압축' } : null, sim: sim };
}

if (typeof module !== 'undefined') module.exports = { MAT: MAT, VEH: VEH, createSim: createSim, runHeadless: runHeadless, designCost: designCost, memLen: memLen };

// ===== 설계 규칙 검사 =====
function isAnchor(level, p) { for (var i = 0; i < level.anchors.length; i++) if (level.anchors[i][0] === p[0] && level.anchors[i][1] === p[1]) return true; return false; }
// 콘크리트처럼 special 재료는 allowed에 적힌 단계와 실험실에서만 쓸 수 있음
function matAllowed(level, m) {
  if (level.allowed) return level.allowed.indexOf(m) >= 0;
  return !(MAT[m] && MAT[m].special) || !!level.sandbox;
}
function nodeOK(level, p) {
  if (isAnchor(level, p)) return true;
  var x = p[0], y = p[1];
  if (x < 0 || x > level.W || y < level.yMin || y > level.yMax) return false;
  if ((x === 0 && y < bankH(level, false)) || (x === level.W && y < bankH(level, true))) return false;
  var rocks = level.rocks || [];
  for (var i = 0; i < rocks.length; i++) if (x >= rocks[i].x1 && x <= rocks[i].x2 && y <= rocks[i].top) return false;
  var tw = level.towers || [];
  for (var j = 0; j < tw.length; j++) if (x === tw[j].x && y <= tw[j].top + 0.01) return false;
  return true;
}
function memberProblem(level, p, q, m) {
  if (p[0] === q[0] && p[1] === q[1]) return '같은 점';
  if (!matAllowed(level, m)) return '이 단계에서는 ' + MAT[m].name + '를 쓸 수 없어';
  if (!nodeOK(level, p) || !nodeOK(level, q)) return '여기엔 절점을 놓을 수 없어';
  var L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  if (L > MAT[m].maxLen + 1e-6) return MAT[m].name + '는 ' + mtxt(MAT[m].maxLen) + '까지만 놓을 수 있어';
  var rocks = level.rocks || [];
  for (var s = 1; s < 20; s++) {
    var x = p[0] + (q[0] - p[0]) * s / 20, y = p[1] + (q[1] - p[1]) * s / 20;
    for (var i = 0; i < rocks.length; i++) if (x > rocks[i].x1 + 0.01 && x < rocks[i].x2 - 0.01 && y < rocks[i].top - 0.01) return '바위를 뚫을 수 없어';
    if ((x < -0.01 && y < bankH(level, false)) || (x > level.W + 0.01 && y < bankH(level, true))) return '절벽을 뚫을 수 없어';
  }
  return null;
}
if (typeof module !== 'undefined') { module.exports.nodeOK = nodeOK; module.exports.memberProblem = memberProblem; module.exports.isAnchor = isAnchor; module.exports.matAllowed = matAllowed; module.exports.VEH = VEH; }
