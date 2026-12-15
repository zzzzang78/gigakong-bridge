// ===== 0단계 · 힘 실험실 =====
var FL = { part: 0, done: {}, raf: 0, v: {} };
var FL_PARTS = [
  { t: '누르고 당겨 보기', ic: '✋' },
  { t: '힘 나눠 받기', ic: '⚖️' },
  { t: '삼각형 vs 사각형', ic: '🔺' },
  { t: '확인 퀴즈', ic: '🧠' }
];
function openForceLab() {
  stopTest(true); tutEnd(); $('levels').classList.remove('show'); hideModal();
  FL.part = 0; FL.done = {}; FL.v = { push: 0, minP: 0, maxP: 0, carX: 0.5, seenL: false, seenR: false, n: 1, seenN: {}, shear: 0, sheared: false, q: 0, qWrong: 0 };
  $('flab').classList.add('show'); flRender();
  cancelAnimationFrame(FL.raf); (function loop() { if (!$('flab').classList.contains('show')) return; flDraw(); FL.raf = requestAnimationFrame(loop); })();
}
function flClose() { $('flab').classList.remove('show'); cancelAnimationFrame(FL.raf); }
function flRender() {
  var p = FL.part, v = FL.v;
  var steps = FL_PARTS.map(function (x, i) { return '<span class="fstep' + (i === p ? ' on' : FL.done[i] ? ' ok' : '') + '">' + (FL.done[i] ? '✔' : x.ic) + ' ' + x.t + '</span>'; }).join('');
  var side = '', ctrl = '';
  if (p === 0) {
    side = '<p>다리의 <b>부재</b>는 두 가지 힘을 받아요.</p><div class="fcard red"><b>압축 = 누르는 힘</b><br>양쪽에서 누르면 부재가 <b>짧아지려고</b> 해요. 스펀지를 꾹 누를 때처럼!</div>' +
      '<div class="fcard blue"><b>인장 = 당기는 힘</b><br>양쪽에서 당기면 부재가 <b>늘어나려고</b> 해요. 고무줄을 쭉 당길 때처럼!</div><p class="small">게임에서는 <b style="color:#d62f2f">압축은 빨강</b>, <b style="color:#1f5fd1">인장은 파랑</b>, 힘이 셀수록 진해요.</p>';
    ctrl = '<label class="flab-l">← 누르기 (압축) &nbsp;·&nbsp; 당기기 (인장) →</label><input type="range" id="flPush" min="-100" max="100" value="' + v.push + '"><p class="fmis">' + (v.minP <= -90 ? '✔' : '⬜') + ' 끝까지 눌러 보기 &nbsp; ' + (v.maxP >= 90 ? '✔' : '⬜') + ' 끝까지 당겨 보기</p>';
  } else if (p === 1) {
    side = '<p>다리 위 차의 무게(<b>하중</b>)는 부재를 따라 양쪽 <b>지점</b>으로 전해져요.</p>' +
      '<div class="fcard">① 차를 왼쪽 끝, 오른쪽 끝으로 옮겨 봐. 가까운 지점이 무게를 <b>더 많이</b> 받아요.</div>' +
      '<div class="fcard">② 무게를 <b>부재 1개</b>로 버틸 때와 <b>여러 개</b>로 나눠 버틸 때를 비교해 봐. 나눠 받으면 하나가 받는 힘이 <b>줄어들어요</b> = <b>힘의 분산</b></div>';
    ctrl = '<label class="flab-l">🚗 차 위치 옮기기</label><input type="range" id="flCar" min="0" max="100" value="' + Math.round(v.carX * 100) + '">' +
      '<label class="flab-l" style="margin-top:8px">아래 짐을 매단 케이블 수</label><div class="seg" id="flN">' + [1, 2, 4].map(function (n) { return '<button data-n="' + n + '" class="' + (v.n === n ? 'on' : '') + '">' + n + '개</button>'; }).join('') + '</div>' +
      '<p class="fmis">' + (v.seenL && v.seenR ? '✔' : '⬜') + ' 차를 양 끝까지 옮겨 보기 &nbsp; ' + (v.seenN[2] && v.seenN[4] ? '✔' : '⬜') + ' 케이블 2개·4개 해 보기</p>';
  } else if (p === 2) {
    side = '<p>같은 나무 막대로 만든 <b>사각형</b>과 <b>삼각형</b>이에요. 슬라이더로 옆에서 밀어 봐!</p>' +
      '<div class="fcard">사각형은 <b>모서리 각도</b>가 쉽게 바뀌어서 찌그러져요.</div><div class="fcard">삼각형은 세 변의 길이가 정해지면 <b>모양이 하나뿐</b>이라 버텨요. 대신 부재들이 <b>압축·인장</b>으로 힘을 나눠 받아요.</div>' +
      '<p class="small">그래서 다리에서는 삼각형을 이어 붙인 <b>트러스</b>를 많이 써요.</p>';
    ctrl = '<label class="flab-l">→ 옆에서 밀기</label><input type="range" id="flShear" min="0" max="100" value="' + Math.round(v.shear * 100) + '"><p class="fmis">' + (v.sheared ? '✔' : '⬜') + ' 끝까지 밀어 보기</p>';
  } else {
    var Q = FL_QUIZ[v.q];
    side = '<p>마지막으로 확인해 볼까? <b>' + FL_QUIZ.length + '문제</b>를 모두 맞히면 따라 하기 연습으로 넘어가요.</p><div class="fq">' + (v.q + 1) + ' / ' + FL_QUIZ.length + '</div>';
    ctrl = Q ? '<p class="fqt">' + Q.text + '</p>' + Q.opts.map(function (o, i) { return '<button class="qopt fqo" data-i="' + i + '">' + o + '</button>'; }).join('') + '<p id="flQm" class="small" style="min-height:40px;font-weight:700"></p>' : '';
  }
  var ok = flPartOK();
  $('flab').innerHTML = '<div class="fhead"><b>🔬 0단계 · 힘 실험실</b><div class="fsteps">' + steps + '</div></div>' +
    '<div class="fbody"><div class="fleft"><canvas id="flCv"></canvas><div class="fctrl">' + ctrl + '</div></div>' +
    '<div class="fside">' + imgTag(p === 3 ? 'kong_11_think' : p === 2 ? 'kong_08_idea' : 'kong_01_idle', 'fkong') + '<h3>' + FL_PARTS[p].ic + ' ' + FL_PARTS[p].t + '</h3>' + side +
    (p < 3 ? '<button class="btn ' + (ok ? 'g' : 'o') + '" id="flNext"' + (ok ? '' : ' disabled') + '>' + (ok ? '다음 ▶' : '위 미션을 해 보면 열려요') + '</button>' : '') + '</div></div>';
  if ($('flPush')) $('flPush').oninput = function () { v.push = +this.value; v.minP = Math.min(v.minP, v.push); v.maxP = Math.max(v.maxP, v.push); flSoft(); };
  if ($('flCar')) $('flCar').oninput = function () { v.carX = this.value / 100; if (v.carX < 0.08) v.seenL = true; if (v.carX > 0.92) v.seenR = true; flSoft(); };
  document.querySelectorAll('#flN button').forEach(function (b) { b.onclick = function () { v.n = +b.dataset.n; v.seenN[v.n] = true; document.querySelectorAll('#flN button').forEach(function (x) { x.classList.toggle('on', x === b); }); flSoft(); }; });
  if ($('flShear')) $('flShear').oninput = function () { v.shear = this.value / 100; if (v.shear > 0.9) v.sheared = true; flSoft(); };
  document.querySelectorAll('.fqo').forEach(function (b) { b.onclick = function () { flAnswer(+b.dataset.i, b); }; });
  if ($('flNext')) $('flNext').onclick = function () { FL.part++; flRender(); };
}
function flMis() {
  var v = FL.v;
  if (FL.part === 0) return (v.minP <= -90 ? '✔' : '⬜') + ' 끝까지 눌러 보기 &nbsp; ' + (v.maxP >= 90 ? '✔' : '⬜') + ' 끝까지 당겨 보기';
  if (FL.part === 1) return (v.seenL && v.seenR ? '✔' : '⬜') + ' 차를 양 끝까지 옮겨 보기 &nbsp; ' + (v.seenN[2] && v.seenN[4] ? '✔' : '⬜') + ' 케이블 2개·4개 해 보기';
  return (v.sheared ? '✔' : '⬜') + ' 끝까지 밀어 보기';
}
function flSoft() {     // 슬라이더를 끄는 중에는 화면을 다시 만들지 않고 글자만 바꿈
  var m = document.querySelector('.fmis'); if (m) m.innerHTML = flMis();
  var ok = flPartOK(), b = $('flNext'); FL.done[FL.part] = ok;
  if (b) { b.disabled = !ok; b.className = 'btn ' + (ok ? 'g' : 'o'); b.textContent = ok ? '다음 ▶' : '위 미션을 해 보면 열려요'; }
  document.querySelectorAll('.fstep')[FL.part].className = 'fstep on';
}
function flPartOK() { var v = FL.v; return FL.part === 0 ? (v.minP <= -90 && v.maxP >= 90) : FL.part === 1 ? (v.seenL && v.seenR && v.seenN[2] && v.seenN[4]) : FL.part === 2 ? v.sheared : false; }
var FL_QUIZ = [
  { text: '양쪽 끝에서 막대를 <b>안쪽으로 미는</b> 힘을 받고 있어요. 이 막대가 받는 힘은?', pic: 'push', opts: ['압축 (누르는 힘)', '인장 (당기는 힘)'], a: 0, why: '안쪽으로 밀어 짧아지려고 하니까 압축이에요. 게임에서는 빨강!' },
  { text: '다리를 위에서 <b>매달고 있는 케이블</b>이 받는 힘은?', pic: 'cable', opts: ['압축 (누르는 힘)', '인장 (당기는 힘)'], a: 1, why: '다리 무게가 케이블을 아래로 잡아당기니까 인장이에요. 케이블은 인장만 버텨요.' },
  { text: '1톤 차가 다리 <b>정확히 가운데</b>에 있어요. 왼쪽 지점이 받는 무게는?', pic: 'mid', opts: ['0톤', '0.5톤', '1톤'], a: 1, why: '가운데 있으면 양쪽 지점이 반씩 나눠 받아요. 이게 힘의 분산!' },
  { text: '짐이 <b>꼭대기 점</b>에만 실려 있어요. 가운데 <b>세로 부재(점선)</b>가 받는 힘은?', pic: 'zero', opts: ['압축 (누르는 힘)', '인장 (당기는 힘)', '거의 없음 (무력부재)'], a: 2, why: '아래 가운데 점에는 짐이 없고 양옆 부재가 일직선이라, 세로 부재는 힘을 받을 일이 없어요. 이런 부재를 <b>무력부재</b>라고 해요. 그래도 실제 다리에서는 흔들림을 막고 다른 하중에 대비해 남겨 두기도 해요.' }
];
function flAnswer(i, b) {
  var v = FL.v, Q = FL_QUIZ[v.q];
  document.querySelectorAll('.fqo').forEach(function (x) { x.disabled = true; });
  if (i === Q.a) {
    b.classList.add('ok'); $('flQm').innerHTML = '⭕ 정답! ' + Q.why;
    setTimeout(function () { v.q++; if (v.q >= FL_QUIZ.length) flFinish(); else flRender(); }, 1500);
  } else {
    b.classList.add('no'); $('flQm').innerHTML = '❌ 아쉬워! ' + Q.why + ' <b>다시 골라 봐.</b>';
    setTimeout(function () { document.querySelectorAll('.fqo').forEach(function (x) { if (!x.classList.contains('no')) x.disabled = false; }); }, 900);
  }
}
function flFinish() {
  FL.done[3] = true; flClose();
  var P = normP(rec()), first = !P.forceLab; P.forceLab = true; saveP(); if (first) addCoins(50, '힘 실험실 완료');
  showModal('<div style="text-align:center">' + imgTag('kong_09_thumb', 'mhero') + '<h2>🔬 힘 실험실 끝!</h2>' +
    '<div class="concept" style="text-align:left">📌 기억하기<br>· <b style="color:#d62f2f">압축</b> = 누르는 힘(짧아지려 함) · <b style="color:#1f5fd1">인장</b> = 당기는 힘(늘어나려 함)<br>· 하중은 부재를 따라 <b>지점</b>으로 전해지고, 여러 부재가 <b>나눠 받으면</b> 하나가 받는 힘이 줄어요<br>· <b>삼각형</b>은 모양이 변하지 않아서 튼튼해요<br>· 힘을 거의 받지 않는 부재는 <b>무력부재</b>예요</div>' +
    '<div class="btns"><button class="btn y" id="flGo">' + (rec().tutorial ? '단계 선택으로 ▶' : '🎓 따라 하기 연습으로 ▶') + '</button></div></div>');
  $('flGo').onclick = function () { hideModal(); if (rec().tutorial) showLevels(); else openTutorial(); };
}

// ---------- 그리기 ----------
function flDraw() {
  var cv = $('flCv'); if (!cv) return;
  var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  if (cv.width !== Math.round(r.width * dpr)) { cv.width = r.width * dpr; cv.height = r.height * dpr; }
  var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  var W = r.width, H = r.height, v = FL.v, t = performance.now() / 1000;
  var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#dff2ff'); g.addColorStop(1, '#f7fbff'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  function fcol(f) { var k = Math.min(1, Math.abs(f)), base = [215, 215, 215], tgt = f >= 0 ? [31, 95, 209] : [214, 47, 47]; return 'rgb(' + base.map(function (b, i) { return Math.round(b + (tgt[i] - b) * Math.sqrt(k)); }).join(',') + ')'; }
  function bar(x1, y1, x2, y2, f, w) { c.lineCap = 'round'; c.strokeStyle = 'rgba(40,30,20,.5)'; c.lineWidth = (w || 16) + 4; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = fcol(f); c.lineWidth = w || 16; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function joint(x, y, red) { c.fillStyle = red ? '#e5484d' : '#fff'; c.strokeStyle = red ? '#7a1f22' : '#3a2e22'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, red ? 9 : 7, 0, 7); c.fill(); c.stroke(); }
  function arrow(x1, y1, x2, y2, col) { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); var a = Math.atan2(y2 - y1, x2 - x1); c.beginPath(); c.moveTo(x2 + Math.cos(a) * 10, y2 + Math.sin(a) * 10); c.lineTo(x2 + Math.cos(a + 2.4) * 14, y2 + Math.sin(a + 2.4) * 14); c.lineTo(x2 + Math.cos(a - 2.4) * 14, y2 + Math.sin(a - 2.4) * 14); c.fill(); }
  function txt(s, x, y, size, col, al) { c.fillStyle = col || '#3a2e22'; c.font = '800 ' + (size || 16) + 'px Pretendard, sans-serif'; c.textAlign = al || 'center'; c.fillText(s, x, y); }
  if (FL.part === 0) {
    var f = v.push / 100, L0 = W * 0.5, L = L0 * (1 + f * 0.18), cx = W / 2, cy = H * 0.45;
    bar(cx - L / 2, cy, cx + L / 2, cy, f, 26);
    [[cx - L / 2, -1], [cx + L / 2, 1]].forEach(function (h) { c.fillStyle = '#ffd7b0'; c.strokeStyle = '#8a5a3c'; c.lineWidth = 3; c.beginPath(); c.ellipse(h[0] + h[1] * 16, cy, 16, 20, 0, 0, 7); c.fill(); c.stroke(); });
    if (Math.abs(f) > 0.05) {
      var col = f < 0 ? '#d62f2f' : '#1f5fd1';
      if (f < 0) { arrow(cx - L / 2 - 110, cy - 50, cx - L / 2 - 20, cy - 50, col); arrow(cx + L / 2 + 110, cy - 50, cx + L / 2 + 20, cy - 50, col); }
      else { arrow(cx - L / 2 - 20, cy - 50, cx - L / 2 - 110, cy - 50, col); arrow(cx + L / 2 + 20, cy - 50, cx + L / 2 + 110, cy - 50, col); }
      txt(f < 0 ? '압축 (누르는 힘) ' + Math.round(-f * 100) + '%' : '인장 (당기는 힘) ' + Math.round(f * 100) + '%', cx, cy + 70, 24, col);
      txt(f < 0 ? '부재가 짧아지려고 해요' : '부재가 늘어나려고 해요', cx, cy + 100, 16, '#5b4a38');
    } else txt('슬라이더를 움직여 막대를 누르거나 당겨 봐!', cx, cy + 70, 18, '#5b4a38');
    txt('🧽 스펀지 누르기 = 압축', W * 0.25, H - 26, 15, '#d62f2f'); txt('🎗️ 고무줄 당기기 = 인장', W * 0.75, H - 26, 15, '#1f5fd1');
  } else if (FL.part === 1) {
    // 위: 지점 반력
    var x0 = W * 0.12, x1 = W * 0.88, y = H * 0.3, cx2 = x0 + (x1 - x0) * v.carX, RA = 1 - v.carX, RB = v.carX;
    c.fillStyle = '#b07a46'; c.fillRect(0, y + 10, x0, 40); c.fillRect(x1, y + 10, W - x1, 40);
    bar(x0, y, x1, y, 0, 12); joint(x0, y, true); joint(x1, y, true);
    c.save(); c.translate(cx2, y - 6); drawCar(c, 28, (rec().car || {}).kind || 'sedan', (rec().car || {}).color || 'red', false, 1.3, t); c.restore();
    arrow(cx2, y - 80, cx2, y - 50, '#3a2e22'); txt('하중 1톤', cx2, y - 88, 14);
    [[x0, RA, '왼쪽 지점'], [x1, RB, '오른쪽 지점']].forEach(function (k) {
      var bh = 70 * k[1]; c.fillStyle = '#ffb000'; c.fillRect(k[0] - 16, y + 60, 32, bh); c.strokeStyle = '#a06c00'; c.strokeRect(k[0] - 16, y + 60, 32, 70);
      txt(k[2] + ' ' + k[1].toFixed(2) + '톤', k[0], y + 150, 14);
    });
    // 아래: 케이블 수 비교
    var by = H * 0.66, n = v.n, bw = W * 0.34, bx = W / 2, top = by - 10, box = by + 80, each = 1 / n;
    c.fillStyle = '#8d8d96'; c.fillRect(bx - bw / 2 - 10, top - 14, bw + 20, 14);
    for (var i = 0; i < n; i++) { var ax = n === 1 ? bx : bx - bw / 2 + bw * i / (n - 1); var ex = bx - 40 + (n === 1 ? 40 : 80 * i / (n - 1)); bar(ax, top, ex, box - 20, each, 6); }
    c.fillStyle = '#f08c00'; c.strokeStyle = '#7a4a00'; c.lineWidth = 2; c.fillRect(bx - 50, box - 20, 100, 44); c.strokeRect(bx - 50, box - 20, 100, 44); txt('짐 1톤', bx, box + 8, 15, '#fff');
    txt('케이블 ' + n + '개 → 하나가 받는 힘 ' + (each * 100).toFixed(0) + '%', bx, by - 40, 18, '#1f5fd1');
  } else if (FL.part === 2) {
    var s = v.shear, base = H * 0.72, sz = Math.min(W * 0.26, H * 0.45);
    // 사각형
    var qx = W * 0.27, k = s * sz * 0.85, drop = sz - Math.sqrt(Math.max(0, sz * sz - k * k));
    var A = [qx - sz / 2, base], B = [qx + sz / 2, base], C = [qx + sz / 2 + k, base - sz + drop], D = [qx - sz / 2 + k, base - sz + drop];
    c.fillStyle = '#b07a46'; c.fillRect(0, base + 10, W, H - base);
    [[A, D], [B, C], [D, C], [A, B]].forEach(function (e) { bar(e[0][0], e[0][1], e[1][0], e[1][1], 0, 12); });
    joint(A[0], A[1], true); joint(B[0], B[1], true); joint(C[0], C[1]); joint(D[0], D[1]);
    txt(s > 0.6 ? '😵 찌그러졌어!' : '사각형', qx + k / 2, base + 50, 20, s > 0.6 ? '#d62f2f' : '#3a2e22');
    if (s > 0.02) arrow(D[0] - 90, D[1], D[0] - 18, D[1], '#3a2e22');
    // 삼각형
    var tx = W * 0.73, P1 = [tx - sz / 2, base], P2 = [tx + sz / 2, base], P3 = [tx + s * 4, base - sz];
    bar(P1[0], P1[1], P3[0], P3[1], s * 0.8, 12); bar(P2[0], P2[1], P3[0], P3[1], -s * 0.8, 12); bar(P1[0], P1[1], P2[0], P2[1], 0, 12);
    joint(P1[0], P1[1], true); joint(P2[0], P2[1], true); joint(P3[0], P3[1]);
    if (s > 0.02) arrow(P3[0] - 90, P3[1], P3[0] - 18, P3[1], '#3a2e22');
    txt(s > 0.6 ? '💪 끄떡없어!' : '삼각형', tx, base + 50, 20, s > 0.6 ? '#2f9e44' : '#3a2e22');
    if (s > 0.3) { txt('당겨짐 = 인장', (P1[0] + P3[0]) / 2 - 62, (P1[1] + P3[1]) / 2, 15, '#1f5fd1'); txt('눌림 = 압축', (P2[0] + P3[0]) / 2 + 62, (P2[1] + P3[1]) / 2, 15, '#d62f2f'); }
  } else {
    var Q = FL_QUIZ[Math.min(v.q, FL_QUIZ.length - 1)], cx3 = W / 2, cy3 = H * 0.45;
    if (Q.pic === 'push') { bar(cx3 - 140, cy3, cx3 + 140, cy3, 0, 24); arrow(cx3 - 260, cy3, cx3 - 160, cy3, '#3a2e22'); arrow(cx3 + 260, cy3, cx3 + 160, cy3, '#3a2e22'); }
    else if (Q.pic === 'cable') {
      c.fillStyle = '#c9ccd3'; c.fillRect(cx3 - 8, cy3 - 150, 16, 260);
      bar(cx3, cy3 - 140, cx3 - 180, cy3 + 60, 0, 5); bar(cx3, cy3 - 140, cx3 + 180, cy3 + 60, 0, 5); bar(cx3 - 260, cy3 + 60, cx3 + 260, cy3 + 60, 0, 16);
      txt('케이블', cx3 - 120, cy3 - 30, 16, '#3a2e22');
    } else if (Q.pic === 'mid') {
      bar(cx3 - 220, cy3, cx3 + 220, cy3, 0, 12); joint(cx3 - 220, cy3, true); joint(cx3 + 220, cy3, true);
      c.save(); c.translate(cx3, cy3 - 6); drawCar(c, 30, 'sedan', 'red', false, 1.3, t); c.restore(); txt('1톤', cx3, cy3 - 70, 16);
      txt('왼쪽 지점', cx3 - 220, cy3 + 40, 15); txt('오른쪽 지점', cx3 + 220, cy3 + 40, 15);
    } else if (Q.pic === 'zero') {
      var zA = [cx3 - 200, cy3 + 110], zB = [cx3 + 200, cy3 + 110], zM = [cx3, cy3 + 110], zT = [cx3, cy3 - 30];
      bar(zA[0], zA[1], zT[0], zT[1], -0.7, 12); bar(zB[0], zB[1], zT[0], zT[1], -0.7, 12); bar(zA[0], zA[1], zM[0], zM[1], 0.6, 12); bar(zM[0], zM[1], zB[0], zB[1], 0.6, 12);
      c.strokeStyle = '#8a8f98'; c.lineWidth = 8; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(zM[0], zM[1]); c.lineTo(zT[0], zT[1]); c.stroke(); c.setLineDash([]);
      joint(zA[0], zA[1], true); joint(zB[0], zB[1], true); joint(zM[0], zM[1]); joint(zT[0], zT[1]);
      c.fillStyle = '#f08c00'; c.fillRect(zT[0] - 35, zT[1] - 110, 70, 40); txt('짐 1톤', zT[0], zT[1] - 84, 15, '#fff');
      arrow(zT[0], zT[1] - 68, zT[0], zT[1] - 16, '#3a2e22');
      txt('?', zM[0] + 22, (zM[1] + zT[1]) / 2, 26, '#555');
    }
  }
}
