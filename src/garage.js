// ===== 코인 · 차고(차량 꾸미기) =====
var CAR_COLORS = [
  { id: 'red', name: '빨강', col: '#e5484d', price: 0 }, { id: 'blue', name: '파랑', col: '#3b82f6', price: 100 },
  { id: 'yellow', name: '노랑', col: '#ffd23f', price: 100 }, { id: 'green', name: '초록', col: '#34c759', price: 100 },
  { id: 'pink', name: '분홍', col: '#ff7eb6', price: 100 }, { id: 'purple', name: '보라', col: '#9b6dff', price: 100 },
  { id: 'black', name: '검정', col: '#3a3a44', price: 150 }, { id: 'white', name: '흰색', col: '#f4f4f4', price: 150 }
];
var CAR_KINDS = [
  { id: 'sedan', name: '승용차', price: 0 }, { id: 'taxi', name: '택시', price: 200 }, { id: 'bus', name: '버스', price: 300 },
  { id: 'sports', name: '스포츠카', price: 400 }, { id: 'police', name: '경찰차', price: 400 }, { id: 'ambulance', name: '구급차', price: 400 },
  { id: 'fire', name: '소방차', price: 500 }, { id: 'mixer', name: '레미콘', price: 600 }
];
function normP(P) {
  if (P.coins == null) P.coins = 0;
  P.owned = P.owned || []; ['c_red', 'k_sedan'].forEach(function (k) { if (P.owned.indexOf(k) < 0) P.owned.push(k); });
  P.car = P.car || { kind: 'sedan', color: 'red' };
  P.quizOK = P.quizOK || {};
  return P;
}
function addCoins(n, why) {
  if (!n || ACC.teacher) return;
  var P = normP(rec()); P.coins += n; saveP();
  setTimeout(function () { toast('🪙 +' + n + ' 코인' + (why ? ' · ' + why : '')); }, 300);
  updateCoinPill();
}
function updateCoinPill() { var e = $('coinPill'); if (e && rec()) e.textContent = '🪙 ' + (ACC.teacher ? '∞' : (normP(rec()).coins || 0)); }

// 차 그리기: 원점 = 두 바퀴 사이 바닥, 오른쪽을 봄, s = 1m 픽셀
function rrc(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function colOf(id) { var k = CAR_COLORS.filter(function (x) { return x.id === id; })[0]; return k ? k.col : '#e5484d'; }
function drawCar(c, s, kind, color, truck, wb, t) {
  var body = colOf(color), line = 'rgba(40,30,20,.6)', glass = '#bfe6ff';
  c.lineWidth = 2; c.strokeStyle = line;
  var vk = truck === true ? 'truck' : (truck || 'car'); truck = vk !== 'car';
  if (vk === 'tanker') {
    c.fillStyle = '#ffd84d'; rrc(c, 1.05 * s, -1.65 * s, 1.0 * s, 1.15 * s, 0.25 * s); c.fill(); c.stroke();
    c.fillStyle = glass; rrc(c, 1.35 * s, -1.5 * s, 0.55 * s, 0.45 * s, 0.08 * s); c.fill();
    c.fillStyle = '#666'; c.fillRect(-2.1 * s, -0.62 * s, 3.2 * s, 0.16 * s);
    c.fillStyle = body; rrc(c, -2.15 * s, -1.85 * s, 3.1 * s, 1.25 * s, 0.6 * s); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; rrc(c, -1.95 * s, -1.75 * s, 2.7 * s, 0.22 * s, 0.1 * s); c.fill();
    c.fillStyle = '#fff'; rrc(c, -1.35 * s, -1.45 * s, 1.5 * s, 0.5 * s, 0.1 * s); c.fill();
    c.fillStyle = '#e03131'; c.font = '900 ' + Math.round(0.36 * s) + 'px Pretendard, sans-serif'; c.textAlign = 'center'; c.fillText('5톤 🔥', -0.6 * s, -1.08 * s);
  } else if (vk === 'truck') {
    c.fillStyle = body; rrc(c, -1.9 * s, -2.0 * s, 2.7 * s, 1.5 * s, 0.15 * s); c.fill(); c.stroke();
    c.fillStyle = '#ffd84d'; rrc(c, 0.9 * s, -1.6 * s, 1.1 * s, 1.1 * s, 0.25 * s); c.fill(); c.stroke();
    c.fillStyle = glass; rrc(c, 1.2 * s, -1.45 * s, 0.6 * s, 0.45 * s, 0.08 * s); c.fill();
    c.fillStyle = 'rgba(0,0,0,.55)'; c.font = '800 ' + Math.round(0.5 * s) + 'px Pretendard, sans-serif'; c.textAlign = 'center'; c.fillText('3톤', -0.55 * s, -1.05 * s);
  } else if (kind === 'bus') {
    c.fillStyle = body; rrc(c, -1.5 * s, -1.55 * s, 3.0 * s, 1.2 * s, 0.22 * s); c.fill(); c.stroke();
    c.fillStyle = glass; for (var i = 0; i < 4; i++) { rrc(c, (-1.3 + i * 0.62) * s, -1.42 * s, 0.48 * s, 0.4 * s, 0.06 * s); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-1.5 * s, -0.78 * s, 3.0 * s, 0.1 * s);
  } else if (kind === 'sports') {
    c.fillStyle = body; c.beginPath(); c.moveTo(-1.15 * s, -0.4 * s); c.lineTo(-1.15 * s, -0.8 * s); c.lineTo(-0.35 * s, -1.12 * s); c.lineTo(0.35 * s, -1.08 * s); c.lineTo(1.2 * s, -0.62 * s); c.lineTo(1.2 * s, -0.4 * s); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = glass; c.beginPath(); c.moveTo(-0.25 * s, -1.03 * s); c.lineTo(0.3 * s, -1.0 * s); c.lineTo(0.75 * s, -0.75 * s); c.lineTo(-0.25 * s, -0.75 * s); c.fill();
    c.fillStyle = '#333'; c.fillRect(-1.3 * s, -1.0 * s, 0.35 * s, 0.08 * s); c.fillRect(-1.15 * s, -1.0 * s, 0.06 * s, 0.2 * s);
  } else if (kind === 'mixer') {
    c.fillStyle = '#ffd84d'; rrc(c, 0.55 * s, -1.35 * s, 0.75 * s, 0.95 * s, 0.18 * s); c.fill(); c.stroke();
    c.fillStyle = glass; rrc(c, 0.75 * s, -1.22 * s, 0.4 * s, 0.35 * s, 0.06 * s); c.fill();
    c.fillStyle = '#777'; c.fillRect(-1.3 * s, -0.55 * s, 1.85 * s, 0.15 * s);
    c.save(); c.translate(-0.4 * s, -1.05 * s); c.rotate(-0.25);
    c.fillStyle = body; c.beginPath(); c.ellipse(0, 0, 0.95 * s, 0.5 * s, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = Math.max(2, 0.08 * s);
    var ph = ((t || 0) * 2) % 0.6;
    for (var k = -3; k < 4; k++) { var x = (k * 0.3 + ph) * s; if (Math.abs(x) < 0.85 * s) { c.beginPath(); c.moveTo(x - 0.15 * s, -0.42 * s); c.lineTo(x + 0.15 * s, 0.42 * s); c.stroke(); } }
    c.restore();
  } else {
    var main = kind === 'police' || kind === 'ambulance' ? '#f7f7f7' : kind === 'fire' ? '#e03131' : body;
    var long = kind === 'fire' || kind === 'ambulance';
    var x0 = long ? -1.3 : -1.05, w = long ? 2.6 : 2.1;
    c.fillStyle = main; rrc(c, x0 * s, -0.95 * s, w * s, 0.6 * s, 0.2 * s); c.fill(); c.stroke();
    if (long) { rrc(c, (x0 + 0.05) * s, -1.55 * s, (w - 0.75) * s, 0.65 * s, 0.12 * s); c.fill(); c.stroke(); rrc(c, (x0 + w - 0.8) * s, -1.3 * s, 0.75 * s, 0.45 * s, 0.15 * s); c.fill(); c.stroke(); }
    else { rrc(c, -0.55 * s, -1.4 * s, 1.0 * s, 0.55 * s, 0.22 * s); c.fill(); c.stroke(); }
    c.fillStyle = glass;
    if (long) rrc(c, (x0 + w - 0.62) * s, -1.2 * s, 0.4 * s, 0.3 * s, 0.05 * s), c.fill();
    else { rrc(c, -0.42 * s, -1.3 * s, 0.35 * s, 0.35 * s, 0.06 * s); c.fill(); rrc(c, 0.02 * s, -1.3 * s, 0.33 * s, 0.35 * s, 0.06 * s); c.fill(); }
    if (kind === 'police') {
      c.fillStyle = '#1f5fd1'; c.fillRect(x0 * s, -0.72 * s, w * s, 0.14 * s);
      var on = Math.floor((t || 0) * 4) % 2; c.fillStyle = on ? '#e03131' : '#1f5fd1'; rrc(c, -0.25 * s, -1.6 * s, 0.25 * s, 0.18 * s, 0.05 * s); c.fill(); c.fillStyle = on ? '#1f5fd1' : '#e03131'; rrc(c, 0.02 * s, -1.6 * s, 0.25 * s, 0.18 * s, 0.05 * s); c.fill();
    }
    if (kind === 'ambulance') {
      c.fillStyle = '#e03131'; c.fillRect(x0 * s, -0.72 * s, w * s, 0.12 * s);
      c.fillRect(-0.55 * s, -1.38 * s, 0.38 * s, 0.12 * s); c.fillRect(-0.42 * s, -1.51 * s, 0.12 * s, 0.38 * s);
    }
    if (kind === 'fire') { c.strokeStyle = '#ddd'; c.lineWidth = Math.max(2, 0.06 * s); c.beginPath(); c.moveTo((x0 + 0.1) * s, -1.68 * s); c.lineTo((x0 + 1.7) * s, -1.68 * s); c.stroke(); for (var r = 0; r < 6; r++) { c.beginPath(); c.moveTo((x0 + 0.2 + r * 0.28) * s, -1.6 * s); c.lineTo((x0 + 0.2 + r * 0.28) * s, -1.76 * s); c.stroke(); } }
    if (kind === 'taxi') { c.fillStyle = '#ffd23f'; c.strokeStyle = line; rrc(c, -0.25 * s, -1.62 * s, 0.5 * s, 0.22 * s, 0.05 * s); c.fill(); c.stroke(); c.fillStyle = '#333'; c.font = '900 ' + Math.max(8, Math.round(0.16 * s)) + 'px sans-serif'; c.textAlign = 'center'; c.fillText('TAXI', 0, -1.46 * s); }
  }
  var wr = truck ? 0.42 : 0.32;
  [-wb / 2, wb / 2].forEach(function (dx) {
    c.fillStyle = '#222'; c.beginPath(); c.arc(dx * s, -wr * s, wr * s, 0, 7); c.fill();
    c.fillStyle = '#bbb'; c.beginPath(); c.arc(dx * s, -wr * s, wr * 0.45 * s, 0, 7); c.fill();
  });
}

// ---------- 차고 ----------
function showGarage() {
  var P = normP(rec()), sel = { kind: P.car.kind, color: P.car.color }, armed = '';
  function item(type, it) {
    var key = (type === 'k' ? 'k_' : 'c_') + it.id, own = P.owned.indexOf(key) >= 0, on = type === 'k' ? P.car.kind === it.id : P.car.color === it.id;
    var label = on ? '✔ 사용 중' : own ? '사용하기' : (armed === key ? '한 번 더 누르면 구매' : '🪙 ' + it.price);
    return '<button class="gitem ' + (on ? 'on ' : '') + (own ? 'own' : '') + '" data-k="' + key + '">' + (type === 'c' ? '<span class="sw2" style="background:' + it.col + '"></span>' : '') + '<b>' + it.name + '</b><span>' + label + '</span></button>';
  }
  function render() {
    var h = '<h2>🚗 차 꾸미기 <span class="pill2">🪙 ' + (ACC.teacher ? '∞' : P.coins) + ' 코인</span></h2><p class="small">준공(새 별 1개당 🪙100), 확인 질문 정답(🪙50), 배지(🪙50)로 코인을 모아요. 모양만 바뀌고 <b>무게(하중)는 그대로</b>예요. 트럭 단계는 색만 바뀌어요.</p>' +
      '<div class="garage"><canvas id="gPrev"></canvas><div><h4>차종</h4><div class="ggrid">' + CAR_KINDS.map(function (k) { return item('k', k); }).join('') + '</div>' +
      '<h4 style="margin-top:10px">색깔</h4><div class="ggrid">' + CAR_COLORS.map(function (k) { return item('c', k); }).join('') + '</div></div></div>' +
      '<p id="gMsg" class="small" style="min-height:18px;color:#d62f2f;font-weight:800"></p><div class="btns"><button class="btn" onclick="hideModal()">닫기</button></div>';
    showModal(h);
    var cv2 = $('gPrev'), r = cv2.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv2.width = r.width * dpr; cv2.height = r.height * dpr;
    var g = cv2.getContext('2d'); g.scale(dpr, dpr);
    var t0 = performance.now();
    (function anim() {
      if (!$('gPrev')) return;
      var tt = (performance.now() - t0) / 1000;
      g.clearRect(0, 0, r.width, r.height);
      var gr = g.createLinearGradient(0, 0, 0, r.height); gr.addColorStop(0, '#bfe6ff'); gr.addColorStop(1, '#eaf7ff'); g.fillStyle = gr; g.fillRect(0, 0, r.width, r.height);
      g.fillStyle = '#4a4a52'; g.fillRect(0, r.height - 26, r.width, 14); g.fillStyle = '#ffd84d'; for (var x = -40 + (tt * 60) % 40; x < r.width; x += 40) g.fillRect(-x + r.width - 40, r.height - 20, 20, 3);
      g.fillStyle = '#6cc04a'; g.fillRect(0, r.height - 12, r.width, 12);
      g.save(); g.translate(r.width / 2, r.height - 26 + Math.sin(tt * 12) * 0.6); drawCar(g, Math.min(70, r.width / 5), P.car.kind, P.car.color, false, 1.3, tt); g.restore();
      requestAnimationFrame(anim);
    })();
    document.querySelectorAll('.gitem').forEach(function (b) {
      b.onclick = function () {
        var key = b.dataset.k, type = key[0], id = key.slice(2), list = type === 'k' ? CAR_KINDS : CAR_COLORS, it = list.filter(function (x) { return x.id === id; })[0];
        if (P.owned.indexOf(key) >= 0) { if (type === 'k') P.car.kind = id; else P.car.color = id; saveP(); armed = ''; render(); return; }
        if (P.coins < it.price) { $('gMsg').textContent = '코인이 ' + (it.price - P.coins) + '개 모자라요. 다리를 준공해서 모아 봐!'; return; }
        if (armed !== key) { armed = key; render(); return; }
        P.coins -= it.price; P.owned.push(key); if (type === 'k') P.car.kind = id; else P.car.color = id; armed = '';
        saveP(); updateCoinPill(); toast('🎉 ' + it.name + ' 구매 완료!'); render();
      };
    });
  }
  render();
}
