// ===== 학생 화면 · 조작 =====
var IMG_BASE = 'img/';
var $ = function (id) { return document.getElementById(id); };
var cv = $('cv'), ctx = cv.getContext('2d');
var S = { li: 0, lv: null, design: [], hist: [], fut: [], tool: 'road', mode: 'design',
  sim: null, speed: 1, drag: null, mouse: null, frags: [], endTimer: 0, res: null, quiz: null, failMark: -1 };
// 게임 속 금액 = 내부 값 × 10만 (격자 1칸 = 10m 축척, 실제 다리 공사비 규모로 보이게)
function won(n) {
  var v = Math.round(n * 10), neg = v < 0; v = Math.abs(v); if (!v) return '0원';
  var eok = Math.floor(v / 10000), man = v % 10000, s = '';
  if (eok) s += eok + '억' + (man ? ' ' : '');
  if (man || !eok) s += man.toLocaleString('ko-KR') + '만';
  return (neg ? '-' : '') + s + '원';
}
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function L() { return S.lv; }
function rec() { return ACC.P; }
function saveStore() { saveP(); }
function starsFor(lv, cost) { return cost <= lv.star3 ? 3 : cost <= lv.star2 ? 2 : 1; }
function starHTML(n) { var h = ''; for (var i = 0; i < 3; i++) h += i < n ? '⭐' : '<span class="off">⭐</span>'; return h; }
function mainCleared() { return !!rec().levels[8]; }
function unlocked(i) {
  if (ACC.teacher) return true;
  var lv = LEVELS[i], r = rec();
  if (i === 0) return !!r.tutorial;
  if (lv.bonus) { var m = roomSetting('bonus', 'after8'); return m === 'open' || (m === 'after8' && mainCleared()); }
  return !!r.levels[LEVELS[i - 1].id];
}
function sandboxOpen() { if (ACC.teacher) return true; var m = roomSetting('sandbox', 'after3'); return m === 'open' || (m === 'after3' && !!rec().levels[3]) || (m === 'after8' && mainCleared()); }
function lvLabel(lv) { return lv.sandbox ? '🧪 자유 설계' : lv.bonus ? '보너스 ' + lv.label.slice(1) : lv.tutorial ? '🎓 따라 하기 연습' : lv.id + '단계'; }
function draftKey() { var lv = L(); return lv.sandbox ? 'S:' + lv.key : String(lv.id); }

// ---------- 기가콩 ----------
var KONG = { idle: 'kong_01_idle', joy: 'kong_02_joy', angry: 'kong_03_angry', go: 'kong_05_go', fix: 'kong_07_fix', idea: 'kong_08_idea', thumb: 'kong_09_thumb', shock: 'kong_10_shock', think: 'kong_11_think', hello: 'kong_12_hello' };
var kongOK = true;
var kongRemote = false;
$('kongImg').onerror = function () {
  if (!kongRemote) { kongRemote = true; this.src = GK_REMOTE + this.dataset.n + '.png'; return; }
  kongOK = false; this.style.display = 'none'; $('kongEmo').style.display = 'flex';
};
$('heroImg').dataset.n = KONG.hello;
$('heroImg').onerror = function () { if (!this.dataset.r) { this.dataset.r = 1; this.src = GK_REMOTE + KONG.hello + '.png'; return; } this.outerHTML = '<div style="font-size:140px">🐵</div>'; };
$('heroImg').src = IMG_BASE + KONG.hello + '.png';
function say(html, face, buttons) {
  $('bubbleTxt').innerHTML = html;
  if (kongOK) { var kn = KONG[face || 'idle']; $('kongImg').dataset.n = kn; $('kongImg').src = (kongRemote ? GK_REMOTE : IMG_BASE) + kn + '.png'; }
  var row = $('bubbleRow'); row.innerHTML = '';
  (buttons || []).forEach(function (b) { var e = document.createElement('button'); e.textContent = b[0]; e.onclick = b[1]; row.appendChild(e); });
  row.style.display = (buttons && buttons.length) ? 'flex' : 'none';
}
function introSay() {
  var btns = [['💡 힌트', function () { say(L().hint, 'idea', [['다시 듣기', introSay]].concat(L().solution ? [['📍 절점 자리 보기', askNodeHint]] : [])); }]];
  say(L().intro, S.li === 0 && !L().sandbox ? 'hello' : 'go', btns);
}
function askNodeHint() {
  if (S.nodeHint) { S.nodeHint = false; say('절점 힌트를 껐어.', 'idea'); return; }
  if (ACC.teacher || S.hintUsed) { S.nodeHint = true; say('<b>노란 점선 원</b>이 추천 절점 자리야. 부재는 직접 이어 봐!', 'idea', [['힌트 끄기', askNodeHint]]); return; }
  say('추천 <b>절점 자리</b>를 보여 줄까? 대신 이번 설계는 <b>별이 최대 2개</b>야.', 'think', [['보여 줘', function () { S.hintUsed = true; S.nodeHint = true; say('<b>노란 점선 원</b>이 추천 절점 자리야. 부재는 직접 이어 봐! (다시 열면 힌트 없이 도전 가능)', 'idea', [['힌트 끄기', askNodeHint]]); }], ['스스로 할래', introSay]]);
}
function solutionNodes() {
  var lv = L(), out = {}, res = [];
  (lv.solution || []).forEach(function (d) { [d.p, d.q].forEach(function (p) { var k = p + ''; if (!out[k] && !isAnchor(lv, p)) { out[k] = 1; res.push(p); } }); });
  return res;
}
function autoRoad() {
  if (S.mode !== 'design') return;
  var lv = L(), A = [0, bankH(lv, false)], B = [lv.W, bankH(lv, true)], keep = S.tool;
  S.tool = 'road';
  var pts = chainTo(A, { x: sx(B[0]), y: sy(B[1]) });
  S.tool = keep;
  var last = pts[pts.length - 1];
  if (last[0] !== B[0] || last[1] !== B[1]) { say('여기는 도로를 자동으로 깔 수 없어. 직접 이어 줘!', 'shock'); return; }
  var add = [];
  for (var i = 0; i < pts.length - 1; i++) { var p = pts[i], q = pts[i + 1]; if (!S.design.some(function (d) { return sameMem(d, p, q); })) add.push({ m: 'road', p: p.slice(), q: q.slice() }); }
  if (!add.length) { say('도로는 이미 다 깔려 있어!', 'thumb'); return; }
  pushHist(); add.forEach(function (d) { S.design.push(d); }); changed();
  say('도로 <b>' + add.length + '</b>개를 깔았어! 이제 도로를 받칠 구조를 만들어 봐.', 'fix');
}
$('roadBtn').onclick = autoRoad;
function updateChecklist() {
  var lv = L(), el = $('checklist'); if (!el) return;
  if (lv.sandbox || lv.tutorial) { el.style.display = 'none'; return; } el.style.display = '';
  var c = designCost(S.design, lv), g = rec() && rec().levels[lv.id];
  var items = [
    [roadConnected(), '도로를 양쪽 지점까지 잇기'],
    [S.design.some(function (d) { return d.m !== 'road'; }), '도로를 받칠 부재 놓기 (삼각형!)'],
    [S.design.length > 0 && c <= lv.budget, '예산 안에 들기'],
    [!!g, '시험해서 차가 건너가기']
  ];
  el.innerHTML = '<h4>✅ 설계 순서</h4>' + items.map(function (it, i) { return '<div class="ck ' + (it[0] ? 'ok' : '') + '"><span>' + (it[0] ? '✔' : (i + 1)) + '</span>' + it[1] + '</div>'; }).join('');
}

// ---------- 시작 화면 ----------
var LOGIN = { kind: '모둠' };
(function initStart() {
  var sc = $('selCls');
  function fillCls(list) {
    var cur = sc.value; sc.innerHTML = '';
    list.forEach(function (c) { sc.innerHTML += '<option value="' + c + '">' + c + '</option>'; });
    if (list.indexOf(cur) >= 0) sc.value = cur;
  }
  var defCls = []; for (var i = 1; i <= 12; i++) defCls.push(i + '반');
  fillCls(defCls);
  function setKind(k) {
    LOGIN.kind = k;
    document.querySelectorAll('#kindSeg button').forEach(function (x) { x.classList.toggle('on', x.dataset.k === k); });
    $('noGroup').style.display = k === '모둠' ? '' : 'none'; $('noStu').style.display = k === '개인' ? '' : 'none';
  }
  var ng = $('noGroup'); for (var j = 1; j <= 10; j++) ng.innerHTML += '<option value="' + j + '">' + j + '모둠</option>';
  document.querySelectorAll('#kindSeg button').forEach(function (b) { b.onclick = function () { setKind(b.dataset.k); }; });
  setKind('모둠');
  // 방 코드를 입력하면 그 방의 반 목록으로 바꿈
  $('roomCode').addEventListener('change', function () {
    var code = this.value.trim().toUpperCase(); this.value = code; if (!code) return;
    DB.getRoom(code).then(function (r) {
      if (r) { $('roomName').textContent = '🏫 ' + (r.name || code); if (r.classes && r.classes.length) fillCls(r.classes); }
      else $('roomName').textContent = '❓ 없는 방 코드예요';
    }, function () { $('roomName').textContent = '📴 연결을 확인해 주세요'; });
  });
  // 이 노트북에서 했던 친구
  function drawRecent() {
    var l = recentList(), el = $('recent');
    if (!l.length) { el.style.display = 'none'; return; }
    el.style.display = '';
    el.innerHTML = '<div class="rlabel">💻 이 노트북에서 했던 친구 (누르면 PIN만 넣으면 돼요)</div>' + l.map(function (r, i) {
      return '<button class="rcard" data-i="' + i + '"><b>' + esc(r.cls) + ' ' + (r.kind === '모둠' ? esc(r.no) + '모둠' : esc(r.no)) + '</b><span>방 ' + esc(r.code) + '</span></button>';
    }).join('');
    el.querySelectorAll('.rcard').forEach(function (b) {
      b.onclick = function () {
        var r = l[+b.dataset.i];
        $('roomCode').value = r.code; $('roomCode').dispatchEvent(new Event('change'));
        setTimeout(function () { sc.value = r.cls; }, 300); sc.value = r.cls;
        setKind(r.kind); if (r.kind === '모둠') ng.value = r.no; else $('noStu').value = r.no;
        $('pin').value = ''; $('pin').focus();
        el.querySelectorAll('.rcard').forEach(function (x) { x.classList.toggle('on', x === b); });
      };
    });
  }
  drawRecent();
  function form() { return { code: $('roomCode').value, cls: sc.value, kind: LOGIN.kind, no: LOGIN.kind === '모둠' ? ng.value : $('noStu').value, pin: $('pin').value }; }
  function msg(t) { $('loginMsg').textContent = t || ''; }
  $('goBtn').onclick = function () {
    msg('들어가는 중…'); this.disabled = true; var btn = this;
    doLogin(form()).then(function () { btn.disabled = false; msg(''); afterLogin(); }, function (e) { btn.disabled = false; msg(typeof e === 'string' ? e : '연결이 안 돼요. 인터넷을 확인하고 다시 눌러 주세요.'); });
  };
  $('pin').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('goBtn').click(); });
  $('practiceBtn').onclick = function () { practiceLogin(form()).then(afterLogin); };
  $('teachBtn').onclick = function () {
    if (DB.isTeacher()) { teacherEnter($('roomCode').value).then(afterLogin); return; }
    showModal('<h2>👩‍🏫 선생님 모드</h2><p>선생님 비밀번호만 넣으면 돼요.<br><span class="small">모든 단계 ⭐⭐⭐ · 예시 정답 버튼 · 코인 무한 · 예산 제한 없음 · 랭킹 제외. 교사용에서 연 방이 있으면 그 방 작품 전시관에 예시 작품도 올릴 수 있어요.</span></p>' +
      '<div class="field"><label>비밀번호</label><input type="password" id="tPw" style="width:220px"></div><p class="small" id="tMsg" style="color:#d62f2f"></p>' +
      '<div class="btns"><button class="btn y" id="tOk">확인</button><button class="btn o" onclick="hideModal()">취소</button></div>');
    setTimeout(function () { $('tPw').focus(); }, 50);
    var ok = function () { teacherLogin($('roomCode').value, $('tPw').value).then(function () { hideModal(); afterLogin(); }, function (e) { $('tMsg').textContent = typeof e === 'string' ? e : '연결이 안 돼요.'; }); };
    $('tOk').onclick = ok; $('tPw').onkeydown = function (e) { if (e.key === 'Enter') ok(); };
  };
  // 교사용 현황판에서 넘어오면(?t=1) 비밀번호 없이 바로 선생님 모드
  if (/[?&]t=1/.test(location.search)) DB.ready.then(function () { if (DB.isTeacher()) teacherEnter('').then(afterLogin); });
  if (DB.mode === 'local') $('dbMode').textContent = '💻 이 노트북 저장 모드 (Firebase 설정 전)';
})();
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function teamLabel(r) {
  if (ACC.teacher) return '👩‍🏫 선생님';
  return esc(r.cls) + ' ' + (r.kind === '모둠' ? esc(r.no) + '모둠' : esc(r.no));
}
function afterLogin() {
  normP(rec()); updateTeamName(); updateCoinPill();
  $('tBadge').style.display = ACC.teacher ? '' : 'none';
  $('ansBtn').style.display = ACC.teacher ? '' : 'none';
  $('rankBtn').style.display = ACC.code ? '' : 'none';
  $('start').style.display = 'none';
  setSaveStatus(ACC.teacher ? 'teacher' : ACC.practice ? 'local' : 'ok');
  if (!ACC.teacher && !rec().forceLab) { refreshRoom(); openForceLab(); }
  else if (!rec().tutorial && !ACC.teacher) { refreshRoom(); openTutorial(); } else showLevels();
}
function updateTeamName() { $('teamName').textContent = (ACC.teacher ? '' : jobLabel(rec()) + ' · ') + teamLabel(rec()).replace(/&amp;/g, '&') + (ACC.practice && !ACC.teacher ? ' (연습)' : ''); }
function logout() {
  if (ACC.status === 'wait') pushRemote();
  ACC.P = null; $('levels').classList.remove('show'); $('start').style.display = 'flex'; $('pin').value = '';
}

// ---------- 단계 지도 ----------
function cardHTML(lv, i) {
  var g = rec().levels[lv.id], ok = unlocked(i);
  return '<button class="lvc ' + (!ok ? 'lock' : g ? 'clear' : '') + (lv.bonus ? ' bonus' : '') + (S.lv === lv ? ' cur' : '') + '" data-i="' + i + '"><span class="no">' + (ok ? '' : '🔒 ') + lvLabel(lv) + '</span>' +
    '<span class="tt">' + lv.title + '</span><span class="sb">' + lv.sub + ' · ' + VEH_ICON[lv.vehicle || 'car'] + '</span>' +
    '<span class="sb">' + (g ? '최고 ' + won(g.cost) : '예산 ' + won(lv.budget)) + '</span>' +
    '<span class="st">' + starHTML(g ? g.stars : 0) + '</span></button>';
}
function showLevels() {
  stopTest(true);
  var go = function () {
    var r = rec(), tot = 0;
    LEVELS.forEach(function (lv) { var g = r.levels[lv.id]; if (g) tot += g.stars; });
    var nj = nextJob(r);
    var h = '<div class="maphead"><h2>🗺️ 단계 선택</h2><span class="who">' + jobLabel(r) + ' · ' + teamLabel(r) + '</span>' + (nj && !ACC.teacher ? '<span class="pill">⭐ ' + nj.need + '개 더 → ' + nj.name + ' 승진</span>' : '') + '<span class="pill">⭐ ' + tot + ' / ' + LEVELS.length * 3 + '</span><span class="pill">🏅 ' + Object.keys(r.badges).length + ' / ' + BADGES.length + '</span><span class="pill">🪙 ' + (ACC.teacher ? '∞' : (r.coins || 0)) + '</span></div><div class="lvgrid">';
    LEVELS.forEach(function (lv, i) { if (!lv.bonus) h += cardHTML(lv, i); });
    LEVELS.forEach(function (lv, i) { if (lv.bonus) h += cardHTML(lv, i); });
    var so = sandboxOpen();
    h += '<button class="lvc lab ' + (so ? '' : 'lock') + '" id="labCard"><span class="no">' + (so ? '' : '🔒 ') + '🧪 자유 설계</span><span class="tt">실험실</span><span class="sb">계곡 폭·차·지형을 바꿔 실험하고 🖼️ 작품 전시관에 자랑하기!</span><span class="sb">' + (so ? '예산 걱정 없음' : (roomSetting('sandbox', 'after3') === 'closed' ? '선생님이 닫아 두었어요' : roomSetting('sandbox', 'after3') === 'after8' ? '8단계를 깨면 열려요' : '3단계를 깨면 열려요')) + '</span></button>';
    h += '<button class="lvc tutc ' + (r.tutorial ? 'clear' : '') + '" id="tutCard"><span class="no">🎓 0단계 · 기초</span><span class="tt">힘 실험실 + 따라 하기</span><span class="sb">압축·인장·힘의 분산과 조작법을 배워요.<br>1~8단계를 깨면 보너스가 열려요.</span><span class="st">' + (r.tutorial ? '✅ 수료' : '👉 여기부터!') + '</span></button>';
    h += '</div><div class="btns">' + (ACC.code ? '<button class="btn y" id="lvRank">🏆 순위</button>' : '') + '<button class="btn o" id="lvGallery">🖼️ 작품 전시관</button><button class="btn o" id="lvGarage">🚗 차 꾸미기</button><button class="btn o" id="lvBadge">🏅 배지</button><button class="btn o" id="lvRec">📊 내 기록</button>' + (ACC.teacher ? '<a class="btn g" href="teacher.html" style="text-decoration:none">📊 선생님 현황판으로</a>' : '') + '<button class="btn o" id="lvOut">나가기</button></div>';
    var el = $('levels'); el.innerHTML = h; el.classList.add('show');
    el.querySelectorAll('.lvc[data-i]').forEach(function (b) {
      b.onclick = function () { var i = +b.dataset.i; if (!unlocked(i)) { toast(LEVELS[i].bonus ? '🔒 보너스는 8단계를 깨면 열려요' : i === 0 ? '🔒 따라 하기 연습을 먼저 마쳐 줘!' : '🔒 앞 단계를 먼저 깨 줘!'); return; } el.classList.remove('show'); openLevel(i); };
    });
    $('tutCard').onclick = function () {
      showModal('<h2>🎓 0단계 · 기초</h2><p>무엇을 할까요?</p><div class="btns" style="justify-content:flex-start"><button class="btn y" id="b0a">🔬 힘 실험실' + (rec().forceLab ? ' ✔' : '') + '</button><button class="btn y" id="b0b">🎓 따라 하기 연습' + (rec().tutorial ? ' ✔' : '') + '</button><button class="btn o" onclick="hideModal()">닫기</button></div>');
      $('b0a').onclick = function () { hideModal(); el.classList.remove('show'); openForceLab(); };
      $('b0b').onclick = function () { hideModal(); el.classList.remove('show'); openTutorial(); };
    };
    $('labCard').onclick = function () { if (!sandboxOpen()) { toast('🔒 아직 실험실이 닫혀 있어요'); return; } el.classList.remove('show'); openSandboxSetup(); };
    if ($('lvRank')) $('lvRank').onclick = function () { showRanking(S.lv && !S.lv.sandbox ? S.lv.id : 1); };
    $('lvBadge').onclick = showBadges; $('lvGarage').onclick = showGarage; $('lvGallery').onclick = showGallery; $('lvRec').onclick = showRecord; $('lvOut').onclick = logout;
  };
  refreshRoom().then(go, go);
}
$('mapBtn').onclick = showLevels;

function openLevel(i) {
  stopTest(true); tutEnd(); S.hintUsed = false; S.nodeHint = false; S.pick = null; $('levels').classList.remove('show');
  S.li = i; S.lv = LEVELS[i];
  loadLevelDesign();
  var P = rec(); if (!(P.seen && P.seen[S.lv.id])) showBrief(S.lv);
}
function loadLevelDesign() {
  var lv = L(), r = rec(), k = draftKey();
  S.design = r.drafts[k] ? clone(r.drafts[k]) : (lv.prebuilt ? clone(lv.prebuilt) : []);
  S.hist = []; S.fut = []; S.failMark = -1; S.mode = 'design'; S.res = null; S.quiz = null;
  $('lvName').textContent = lvLabel(lv) + ' · ' + lv.title + ' ' + VEH_ICON[lv.vehicle || 'car'];
  $('labBtn').style.display = lv.sandbox ? '' : 'none';
  $('briefBtn').style.display = lv.client ? '' : 'none';
  document.querySelectorAll('.mat').forEach(function (b) { b.classList.toggle('ban', !matAllowed(lv, b.dataset.m)); });
  setTool('road');
  resize(); refresh(); introSay();
}

// ---------- 자유 설계 실험실 ----------
function makeSandbox(c) {
  var W = c.W, up = c.slope ? 2 : 0, lv = { id: 'S', sandbox: true, key: [W, c.vehicle, c.low ? 1 : 0, c.rock ? 1 : 0, c.towers ? 1 : 0, up].join('_'), label: 'S', title: '실험실 (' + mtxt(W) + ')', sub: '자유 설계', scene: c.scene || 'hills', hR: up,
    W: W, water: c.low ? -8 : -6, yMin: c.low ? -7 : -5, yMax: c.towers ? 8 : 5, anchors: [[0, 0], [W, up]], vehicle: c.vehicle,
    budget: 1e9, star2: 0, star3: 0, rocks: [], towers: [],
    intro: '여기는 <b>자유 설계 실험실</b>이야! 예산 걱정 없이 마음껏 만들어 보고, 어떤 구조가 튼튼한지 실험해 봐.',
    hint: '같은 계곡에 트러스·아치·케이블을 각각 만들어 보고, 비용과 색깔(힘)을 비교해 봐!' };
  if (c.low) lv.anchors.push([0, -1, { g: 'soil' }], [W, -1 + up, { g: 'soil' }], [0, -2, { g: 'gravel' }], [W, -2 + up, { g: 'gravel' }], [0, -3, { g: 'rock' }], [W, -3 + up, { g: 'rock' }]);
  if (c.rock && W >= 8) { var m = W / 2; lv.rocks.push({ x1: m - 1, x2: m + 1, top: -2 }); lv.anchors.push([m - 1, -2], [m + 1, -2]); }
  if (c.towers && W >= 10) { var t = Math.round(W / 4); lv.towers.push({ x: t, top: 7 }, { x: W - t, top: 7 }); lv.anchors.push([t, 7], [W - t, 7]); }
  return lv;
}
function openSandboxSetup() {
  var c = rec().sandbox || { W: 12, vehicle: 'car', low: false, rock: false, towers: false, slope: false, scene: 'hills' };
  var scenes = [['forest', '🌲 숲'], ['hills', '🏡 언덕 마을'], ['mountain', '⛰️ 산'], ['city', '🏙️ 도시'], ['beach', '🏖️ 바닷가']];
  var ws = [4, 6, 8, 10, 12, 14, 16, 20, 24];
  var h = '<h2>🧪 자유 설계 실험실</h2><p>실험할 조건을 골라 봐. 예산과 별은 없어요!</p>' +
    '<div class="field"><label>계곡 폭</label><div class="seg" id="sbW">' + ws.map(function (w) { return '<button data-v="' + w + '" class="' + (w === c.W ? 'on' : '') + '">' + mtxt(w) + '</button>'; }).join('') + '</div></div>' +
    '<div class="field"><label>건너갈 차</label><div class="seg" id="sbV">' + ['car', 'truck', 'tanker'].map(function (v) { return '<button data-v="' + v + '" class="' + (c.vehicle === v ? 'on' : '') + '">' + vehLabel(v) + '</button>'; }).join('') + '</div></div>' +
    '<div class="field"><label>배경</label><div class="seg" id="sbS">' + scenes.map(function (k) { return '<button data-v="' + k[0] + '" class="' + ((c.scene || 'hills') === k[0] ? 'on' : '') + '">' + k[1] + '</button>'; }).join('') + '</div></div>' +
    '<div class="field"><label>지형</label><div class="chk"><label><input type="checkbox" id="sbLow"' + (c.low ? ' checked' : '') + '> 단단한 아래 절벽 (아치용 지점)</label>' +
    '<label><input type="checkbox" id="sbRock"' + (c.rock ? ' checked' : '') + '> 가운데 바위 (교각, 80m 이상)</label>' +
    '<label><input type="checkbox" id="sbTw"' + (c.towers ? ' checked' : '') + '> 높은 주탑 2개 (케이블, 100m 이상)</label>' +
    '<label><input type="checkbox" id="sbUp"' + (c.slope ? ' checked' : '') + '> 오르막 (건너편이 20m 높음)</label></div></div>' +
    '<div class="btns"><button class="btn y" id="sbGo">실험 시작 🧪</button><button class="btn o" id="sbX">지도로</button></div>';
  showModal(h);
  ['sbW', 'sbV', 'sbS'].forEach(function (id) {
    $(id).querySelectorAll('button').forEach(function (b) { b.onclick = function () { $(id).querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
  });
  $('sbX').onclick = function () { hideModal(); showLevels(); };
  $('sbGo').onclick = function () {
    var nc = { W: +$('sbW').querySelector('.on').dataset.v, vehicle: $('sbV').querySelector('.on').dataset.v, low: $('sbLow').checked, rock: $('sbRock').checked, towers: $('sbTw').checked, slope: $('sbUp').checked, scene: $('sbS').querySelector('.on').dataset.v };
    rec().sandbox = nc; saveP(); hideModal();
    stopTest(true); tutEnd(); S.hintUsed = false; S.nodeHint = false; S.pick = null; S.li = -1; S.lv = makeSandbox(nc); loadLevelDesign();
  };
}
$('conceptBtn').onclick = showConcepts;
$('galleryBtn').onclick = function () { if (S.mode === 'design' || S.mode === 'review') showGallery(); else toast('시험이 끝난 뒤에 볼 수 있어요'); };
$('garageBtn').onclick = function () { if (S.mode === 'design' || S.mode === 'review') showGarage(); else toast('시험이 끝난 뒤에 차를 꾸밀 수 있어요'); };
$('briefBtn').onclick = function () { if (S.lv && S.lv.client) showBrief(S.lv); };
$('labBtn').onclick = function () { if (S.mode === 'design') openSandboxSetup(); };
// ---------- 설계 ----------
function setTool(t) {
  S.tool = t; if (t === 'erase') cancelPick();
  document.querySelectorAll('.mat').forEach(function (b) { b.classList.toggle('on', b.dataset.m === t); });
  $('eraseBtn').classList.toggle('on', t === 'erase');
}
document.querySelectorAll('.mat').forEach(function (b) { b.onclick = function () {
  if (b.classList.contains('ban')) { say('이 단계에서는 <b>' + MAT[b.dataset.m].name + '</b>를 쓸 수 없어!', 'shock'); return; }
  setTool(b.dataset.m); }; });
$('eraseBtn').onclick = function () { setTool(S.tool === 'erase' ? 'road' : 'erase'); };
$('undoBtn').onclick = undo; $('redoBtn').onclick = redo;
$('clearBtn').onclick = function () { if (!S.design.length) return; pushHist(); S.design = []; changed(); S.pick = null; say('싹 지웠어! 빨간 지점에서 다시 시작해 보자.', 'fix'); };
$('ansBtn').onclick = function () { if (S.mode !== 'design') return; pushHist(); S.design = clone(L().solution); changed(); say('예시 정답 다리를 불러왔어요. (' + won(designCost(S.design, L())) + ')', 'thumb'); };

function pushHist() { S.hist.push(JSON.stringify(S.design)); if (S.hist.length > 120) S.hist.shift(); S.fut = []; }
function undo() { if (S.mode !== 'design' || !S.hist.length) return; S.pick = null; S.fut.push(JSON.stringify(S.design)); S.design = JSON.parse(S.hist.pop()); changed(); }
function redo() { if (S.mode !== 'design' || !S.fut.length) return; S.pick = null; S.hist.push(JSON.stringify(S.design)); S.design = JSON.parse(S.fut.pop()); changed(); }
function changed() {
  S.failMark = -1;
  var r = rec(); r.drafts[draftKey()] = S.design; saveStore(); refresh();
}
function refresh() {
  var lv = L(); if (!lv) return; var c = designCost(S.design, lv);
  $('budgetCard').classList.toggle('sandbox', !!lv.sandbox);
  $('money').textContent = won(c); $('money').classList.toggle('over', c > lv.budget);
  if (lv.sandbox) $('budgetTxt').textContent = '자유 실험 · 예산 제한 없음';
  if (!lv.sandbox) $('budgetTxt').textContent = '/ 예산 ' + won(lv.budget) + (c > lv.budget ? '  (초과!)' : '  · 남은 돈 ' + won(lv.budget - c));
  var nn = designNodes(); $('countTxt').innerHTML = '절점 <b>' + nn.length + '</b>개 <span class="small">(지점 ' + nn.filter(function (n) { return n.anchor; }).length + ')</span> · 부재 <b>' + S.design.length + '</b>개';
  updateChecklist();
  var f = $('fill'); f.style.width = Math.min(100, c / lv.budget * 100) + '%'; f.classList.toggle('over', c > lv.budget);
  $('mk3').style.left = (lv.star3 / lv.budget * 100) + '%'; $('mk2').style.left = (lv.star2 / lv.budget * 100) + '%';
  var dz = S.mode !== 'design';
  $('undoBtn').disabled = dz || !S.hist.length; $('redoBtn').disabled = dz || !S.fut.length; $('clearBtn').disabled = dz;
  $('eraseBtn').disabled = dz; $('ansBtn').disabled = dz; $('roadBtn').disabled = dz;
  document.querySelectorAll('.mat').forEach(function (b) { b.disabled = dz; b.style.opacity = dz || b.classList.contains('ban') ? .4 : 1; });
  $('labBtn').disabled = dz;
  var tb = $('testBtn');
  tb.textContent = S.mode === 'design' ? '▶ 시험하기' : '✏️ 설계로 돌아가기';
  tb.classList.toggle('back', S.mode !== 'design');
  $('speedBtn').style.display = S.mode === 'test' ? '' : 'none';
  $('speedBtn').innerHTML = '<span class="ic">⏩</span>' + (S.speed === 1 ? '2배속' : '보통 속도');
}
$('speedBtn').onclick = function () { S.speed = S.speed === 1 ? 2 : 1; refresh(); };

function designNodes() {
  var map = {}, out = [];
  function add(p, a) { var k = p[0] + ',' + p[1]; if (!map[k]) { map[k] = { p: p, anchor: a }; out.push(map[k]); } }
  L().anchors.forEach(function (a) { add(a, true); });
  S.design.forEach(function (d) { add(d.p, false); add(d.q, false); });
  return out;
}
function sameMem(d, p, q) { return (d.p[0] === p[0] && d.p[1] === p[1] && d.q[0] === q[0] && d.q[1] === q[1]) || (d.p[0] === q[0] && d.p[1] === q[1] && d.q[0] === p[0] && d.q[1] === p[1]); }

// ---------- 화면 좌표 ----------
var V = { s: 40, ox: 0, oy: 0, x0: 0, y1: 0, w: 0, h: 0, dpr: 1 };
function resize() {
  var r = cv.getBoundingClientRect(); V.dpr = Math.min(window.devicePixelRatio || 1, 2);
  V.w = r.width; V.h = r.height; cv.width = r.width * V.dpr; cv.height = r.height * V.dpr;
  var lv = L(); if (!lv) return;
  var x0 = -6.5, x1 = lv.W + 6.5, y0 = lv.water - 1.2, y1 = lv.yMax + 1.6;
  var padR = V.w > 1100 ? 250 : 120, padB = 60;
  V.s = Math.min((V.w - padR - 20) / (x1 - x0), (V.h - padB - 10) / (y1 - y0));
  V.ox = 10 + ((V.w - padR - 20) - (x1 - x0) * V.s) / 2 - x0 * V.s;
  V.oy = 10 + ((V.h - padB - 10) - (y1 - y0) * V.s) / 2 + y1 * V.s;
}
window.addEventListener('resize', resize);
function sx(x) { return V.ox + x * V.s; }
function sy(y) { return V.oy - y * V.s; }
function wx(px) { return (px - V.ox) / V.s; }
function wy(py) { return (V.oy - py) / V.s; }

// ---------- 마우스 ----------
function evPos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function nodeAtPx(pt) {
  var best = null, bd = 22;
  designNodes().forEach(function (n) { var d = Math.hypot(sx(n.p[0]) - pt.x, sy(n.p[1]) - pt.y); if (d < bd) { bd = d; best = n; } });
  return best;
}
function segDist(px, py, ax, ay, bx, by) {
  var dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
  var t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
function memberAtPx(pt, useSim) {
  var best = -1, bd = 10;
  S.design.forEach(function (d, i) {
    var a, b;
    if (useSim && S.sim) { var m = S.sim.members[i]; if (m.broken) return; a = S.sim.nodes[m.a]; b = S.sim.nodes[m.b]; a = [a.x, a.y]; b = [b.x, b.y]; }
    else { a = d.p; b = d.q; }
    var dd = segDist(pt.x, pt.y, sx(a[0]), sy(a[1]), sx(b[0]), sy(b[1]));
    if (dd < bd) { bd = dd; best = i; }
  });
  return best;
}
function dragTarget(from, pt) {
  var mat = MAT[S.tool], fx = from[0], fy = from[1];
  var mx = wx(pt.x), my = wy(pt.y);
  var near = nodeAtPx(pt);
  if (near && Math.hypot(near.p[0] - fx, near.p[1] - fy) <= mat.maxLen + 1e-6) return near.p.slice();
  var tx = Math.round(mx), ty = Math.round(my);
  if (Math.hypot(tx - fx, ty - fy) <= mat.maxLen + 1e-6) return [tx, ty];
  var dx = mx - fx, dy = my - fy, d = Math.hypot(dx, dy) || 1;
  var cx = fx + dx / d * mat.maxLen, cy = fy + dy / d * mat.maxLen, best = null, bd = 1e9;
  for (var gx = Math.floor(cx) - 2; gx <= Math.ceil(cx) + 2; gx++) for (var gy = Math.floor(cy) - 2; gy <= Math.ceil(cy) + 2; gy++) {
    if (Math.hypot(gx - fx, gy - fy) > mat.maxLen + 1e-6 || (gx === fx && gy === fy)) continue;
    var dd = Math.hypot(gx - mx, gy - my); if (dd < bd) { bd = dd; best = [gx, gy]; }
  }
  return best || [fx, fy];
}
// 길게 끌기: 최대 길이를 넘으면 여러 부재로 자동으로 나눠 놓기
// 끝점: 근처 점(넓게 잡음) → 도로는 높이를 맞춰 줌 → 놓을 수 없는 곳이면 가까운 쪽으로 물러남
function chainEnd(from, pt) {
  var lv = L(), best = null, bd = 34;
  designNodes().forEach(function (n) { var d = Math.hypot(sx(n.p[0]) - pt.x, sy(n.p[1]) - pt.y); if (d < bd) { bd = d; best = n; } });
  if (best) return best.p.slice();
  var mx = Math.max(0, Math.min(lv.W, wx(pt.x))), my = Math.max(lv.yMin, Math.min(lv.yMax, wy(pt.y)));
  if (S.tool === 'road' && Math.abs(my - from[1]) < 0.9) my = from[1];
  var T = [Math.round(mx), Math.round(my)];
  if (S.tool === 'road') { var ends = [[0, bankH(lv, false)], [lv.W, bankH(lv, true)]]; ends.forEach(function (e) { if (Math.abs(T[0] - e[0]) <= 1 && Math.abs(T[1] - e[1]) <= 1) T = e.slice(); }); }
  for (var k = 0; k < 40 && !nodeOK(lv, T); k++) {          // 놓을 수 없는 곳이면 시작점 쪽으로 한 칸씩
    var dx = from[0] - T[0], dy = from[1] - T[1];
    if (Math.abs(dx) >= Math.abs(dy) && dx) T[0] += Math.sign(dx); else if (dy) T[1] += Math.sign(dy); else break;
  }
  return T;
}
function chainTo(from, pt) {
  var lv = L(), mat = MAT[S.tool], T = chainEnd(from, pt);
  var D = Math.hypot(T[0] - from[0], T[1] - from[1]);
  if (D < 0.5) return [from.slice(), dragTarget(from, pt)];
  if (D <= mat.maxLen + 1e-6 && !memberProblem(lv, from, T, S.tool)) return [from.slice(), T];
  var ux = (T[0] - from[0]) / D, uy = (T[1] - from[1]) / D, pts = [from.slice()], cur = from.slice(), R = Math.ceil(mat.maxLen);
  for (var step = 0; step < 80; step++) {
    if (Math.hypot(T[0] - cur[0], T[1] - cur[1]) <= mat.maxLen + 1e-6 && !memberProblem(lv, cur, T, S.tool)) { pts.push(T.slice()); return pts; }
    var cp = (cur[0] - from[0]) * ux + (cur[1] - from[1]) * uy, best = null, bs = -1e9;
    for (var gx = cur[0] - R; gx <= cur[0] + R; gx++) for (var gy = cur[1] - R; gy <= cur[1] + R; gy++) {
      var g = [gx, gy]; if (gx === cur[0] && gy === cur[1]) continue;
      if (Math.hypot(gx - cur[0], gy - cur[1]) > mat.maxLen + 1e-6) continue;
      var pr = (gx - from[0]) * ux + (gy - from[1]) * uy; if (pr <= cp + 0.3 || pr > D + 0.01) continue;
      var off = Math.abs((gx - from[0]) * uy - (gy - from[1]) * ux);
      var sc = pr - 2.2 * off; if (sc <= bs) continue;
      if (memberProblem(lv, cur, g, S.tool)) continue;
      bs = sc; best = g;
    }
    if (!best) break;
    pts.push(best); cur = best;
  }
  return pts.length > 1 ? pts : [from.slice(), dragTarget(from, pt)];
}
function tryAddChain(pts) {
  if (pts.length <= 2) return tryAdd(pts[0], pts[1]);
  var add = [];
  for (var i = 0; i < pts.length - 1; i++) {
    var p = pts[i], q = pts[i + 1], prob = memberProblem(L(), p, q, S.tool);
    if (prob) { say(prob + '!', 'shock'); return false; }
    if (!S.design.some(function (d) { return sameMem(d, p, q); })) add.push({ m: S.tool, p: p.slice(), q: q.slice() });
  }
  if (!add.length) { say('거기엔 벌써 부재가 있어!', 'think'); return false; }
  pushHist(); pts.forEach(function (pp) { splitAt(pp); }); add.forEach(function (d) { S.design.push(d); }); changed();
  say(MAT[S.tool].name + ' <b>' + add.length + '개</b>를 이어서 놓았어! (한 개는 최대 ' + mtxt(MAT[S.tool].maxLen) + ')', 'fix');
  return true;
}
cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
// 부재 놓기: 끌기 + 클릭-클릭(이어 그리기) + 키보드
// 부재 한가운데 점에서 시작·끝내면 그 부재를 둘로 나눠 진짜 절점으로 만들어요
function splitAt(pt) {
  for (var i = 0; i < S.design.length; i++) {
    var d = S.design[i], ax = d.p[0], ay = d.p[1], bx = d.q[0], by = d.q[1];
    if ((pt[0] === ax && pt[1] === ay) || (pt[0] === bx && pt[1] === by)) continue;
    var cr = (bx - ax) * (pt[1] - ay) - (by - ay) * (pt[0] - ax); if (Math.abs(cr) > 1e-9) continue;
    var t = ((pt[0] - ax) * (bx - ax) + (pt[1] - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay));
    if (t <= 0 || t >= 1) continue;
    S.design.splice(i, 1, { m: d.m, p: d.p.slice(), q: pt.slice() }, { m: d.m, p: pt.slice(), q: d.q.slice() });
    return true;
  }
  return false;
}
function tryAdd(p, q) {
  if (!q || (p[0] === q[0] && p[1] === q[1])) return false;
  var prob = memberProblem(L(), p, q, S.tool);
  if (prob) { say(prob + '!', 'shock'); return false; }
  if (S.design.some(function (d) { return sameMem(d, p, q); })) { say('거기엔 벌써 부재가 있어!', 'think'); return false; }
  pushHist(); splitAt(p); splitAt(q); S.design.push({ m: S.tool, p: p.slice(), q: q.slice() }); changed();
  return true;
}
function gridAtPx(pt) {     // 클릭한 곳에서 가장 가까운 격자점 (가까울 때만)
  var gx = Math.round(wx(pt.x)), gy = Math.round(wy(pt.y));
  if (Math.hypot(sx(gx) - pt.x, sy(gy) - pt.y) > Math.max(14, V.s * 0.35)) return null;
  return nodeOK(L(), [gx, gy]) ? [gx, gy] : null;
}
function cancelPick() { if (S.pick) { S.pick = null; S.kc && (S.kc.on = false); } }
function clickPoint(p) {     // 클릭-클릭 방식의 한 번 클릭
  if (!S.pick) {
    var isNode = designNodes().some(function (n) { return n.p[0] === p[0] && n.p[1] === p[1]; });
    S.pick = p.slice(); return;
  }
  if (S.pick[0] === p[0] && S.pick[1] === p[1]) { S.pick = null; return; }
  var q = p, L0 = Math.hypot(q[0] - S.pick[0], q[1] - S.pick[1]);
  if (S.design.some(function (d) { return sameMem(d, S.pick, q); })) { S.pick = q.slice(); return; }
  if (L0 > MAT[S.tool].maxLen + 1e-6) { say(MAT[S.tool].name + '는 <b>' + mtxt(MAT[S.tool].maxLen) + '</b>까지만 놓을 수 있어. 주황 원 안을 클릭해 봐!', 'shock'); return; }
  if (tryAdd(S.pick, q)) S.pick = q.slice();     // 끝점에서 이어 그리기
}
cv.addEventListener('pointerdown', function (e) {
  var pt = evPos(e);
  if (S.mode === 'quiz') { quizClick(pt); return; }
  if (S.mode !== 'design') return;
  if (e.button === 2) { if (S.pick) { cancelPick(); return; } eraseAt(pt); return; }
  if (S.tool === 'erase') { eraseAt(pt); return; }
  var n = nodeAtPx(pt);
  if (n) { S.drag = { from: n.p.slice(), to: n.p.slice(), moved: false, start: pt }; cv.setPointerCapture(e.pointerId); return; }
  if (S.pick) { var gp = gridAtPx(pt); if (gp) { clickPoint(gp); return; } }
  var mi = memberAtPx(pt), g0 = gridAtPx(pt);
  // 빈 격자점(부재 가운데 점 포함)에서도 시작할 수 있어요. 점이 아닌 부재 몸통을 누르면 재료 바꾸기.
  if (g0) { S.drag = { from: g0, to: g0.slice(), moved: false, start: pt, mi: mi }; cv.setPointerCapture(e.pointerId); return; }
  if (mi >= 0) {
    var d = S.design[mi];
    if (d.m === S.tool) return;
    if (d.m === 'road' || S.tool === 'road') { say('도로는 재료를 바꾸지 않아. 부재를 이으려면 도로 위 <b>점</b>을 누르고 끌어 봐!', 'think'); return; }
    var prob = memberProblem(L(), d.p, d.q, S.tool);
    if (prob) { say(prob + '!', 'shock'); return; }
    pushHist(); d.m = S.tool; changed(); say('<b>' + MAT[S.tool].name + '</b>(으)로 바꿨어!', 'fix');
    return;
  }
  if (S.pick) { cancelPick(); return; }
  say('격자의 <b>점</b> 위를 누르고 끌어 봐!', 'think');
});
cv.addEventListener('pointermove', function (e) {
  var pt = evPos(e); S.mouse = pt;
  if (S.drag) {
    if (Math.hypot(pt.x - S.drag.start.x, pt.y - S.drag.start.y) > 8) S.drag.moved = true;
    S.drag.chain = chainTo(S.drag.from, pt); S.drag.to = S.drag.chain[S.drag.chain.length - 1];
  }
  updateTip(pt);
});
cv.addEventListener('pointerup', function (e) {
  if (!S.drag) return;
  var dr = S.drag; S.drag = null;
  if (!dr.moved) {
    clickPoint(dr.from); return;      // 제자리 클릭 → 클릭-클릭 방식
  }
  if (dr.chain ? tryAddChain(dr.chain) : tryAdd(dr.from, dr.to)) S.pick = null;
});
cv.addEventListener('pointerleave', function () { S.mouse = null; $('tip').style.display = 'none'; });
function eraseAt(pt) {
  var mi = memberAtPx(pt);
  if (mi >= 0) { pushHist(); S.design.splice(mi, 1); changed(); return; }
  var n = nodeAtPx(pt);
  if (n && !n.anchor) { pushHist(); S.design = S.design.filter(function (d) { return !((d.p[0] === n.p[0] && d.p[1] === n.p[1]) || (d.q[0] === n.p[0] && d.q[1] === n.p[1])); }); changed(); }
}
document.addEventListener('keydown', function (e) {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || $('start').style.display !== 'none') return;
  if ($('ov').classList.contains('show')) { if (e.key === 'Escape') hideModal(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
  if (S.mode !== 'design') return;
  var k = { '1': 'road', '2': 'wood', '3': 'steel', '4': 'cable', 'e': 'erase', 'E': 'erase' }[e.key]; if (k) { setTool(k); return; }
  if (e.key === 'Escape') { cancelPick(); return; }
  var mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (mv || e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    var lv = L();
    if (!S.kc || !S.kc.on) { var st = S.pick || lv.anchors[0]; S.kc = { x: st[0], y: st[1], on: true }; if (!mv) return; }
    if (mv) { S.kc.x = Math.max(0, Math.min(lv.W, S.kc.x + mv[0])); S.kc.y = Math.max(lv.yMin, Math.min(lv.yMax, S.kc.y + mv[1])); return; }
    var p = [S.kc.x, S.kc.y];
    if (!nodeOK(lv, p)) { say('여기엔 절점을 놓을 수 없어!', 'shock'); return; }
    if (S.tool === 'erase') return;
    clickPoint(p);
  }
});
function updateTip(pt) {
  var t = $('tip'), txt = '';
  var pv = S.drag && S.drag.moved ? S.drag : S.pick ? { from: S.pick, to: dragTarget(S.pick, pt) } : null;
  if (pv && pv.chain && pv.chain.length > 2) {
    var tl = 0, tc = 0; for (var ci = 0; ci < pv.chain.length - 1; ci++) { var cl = Math.hypot(pv.chain[ci + 1][0] - pv.chain[ci][0], pv.chain[ci + 1][1] - pv.chain[ci][1]); tl += cl; tc += Math.round(cl * MAT[S.tool].cost / 100) * 100; }
    txt = MAT[S.tool].name + ' ' + (pv.chain.length - 1) + '개 · ' + mtxt(tl) + ' · ' + won(tc);
  } else if (pv && pv.to) {
    var p = pv.from, q = pv.to, len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    txt = MAT[S.tool].name + ' ' + mtxt(len) + ' · ' + won(Math.round(len * MAT[S.tool].cost / 100) * 100);
  } else if (S.mode === 'design') {
    var mi = memberAtPx(pt);
    if (mi >= 0) { var d = S.design[mi], l = memLen(d); txt = MAT[d.m].name + ' ' + mtxt(l) + ' · ' + won(Math.round(l * MAT[d.m].cost / 100) * 100) + (S.tool === 'erase' ? ' · 클릭하면 지움' : d.m !== S.tool ? ' · 클릭하면 ' + MAT[S.tool].name + '(으)로 바꿈' : ''); }
  } else if ((S.mode === 'test' || S.mode === 'review') && S.sim) {
    var mj = memberAtPx(pt, true);
    if (mj >= 0) {
      var m = S.sim.members[mj], f = S.mode === 'review' ? m.peakF : m.fs, lim = f >= 0 ? m.mat.tMax : m.mat.cMax;
      if (S.mode === 'review' && zeroSet()[mj]) txt = m.mat.name + ' · 무력부재 (힘을 거의 안 받았어)'; else
      txt = m.mat.name + ' · ' + (Math.abs(f) < 300 ? '힘 거의 없음' : (f > 0 ? '인장(당김) ' : '압축(누름) ') + Math.round(Math.abs(f) / (lim || 1) * 100) + '%') + (S.mode === 'review' ? ' (최대)' : '');
    }
  }
  if (!txt) { t.style.display = 'none'; return; }
  t.textContent = txt; t.style.display = 'block'; t.style.left = (pt.x + 16) + 'px'; t.style.top = (pt.y + 14) + 'px';
}

// ---------- 시험 ----------
function roadConnected() {
  var lv = L(), adj = {};
  S.design.forEach(function (d) { if (d.m !== 'road') return; var a = d.p + '', b = d.q + ''; (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); });
  var s0 = '0,' + bankH(lv, false), seen = {}, st = [s0]; seen[s0] = 1;
  while (st.length) { var c = st.pop(); (adj[c] || []).forEach(function (n) { if (!seen[n]) { seen[n] = 1; st.push(n); } }); }
  return !!seen[lv.W + ',' + bankH(lv, true)];
}
$('testBtn').onclick = function () {
  if (S.mode === 'design') startTest(); else backToDesign();
};
function startTest() {
  var lv = L(), c = designCost(S.design, lv);
  if (!roadConnected()) { say('<b>도로</b>가 왼쪽 지점에서 오른쪽 지점까지 이어져야 차가 건널 수 있어! <b>🛣️ 도로 깔기</b> 버튼을 써도 돼.', 'shock'); return; }
  S.pick = null; if (S.kc) S.kc.on = false;
  if (c > lv.budget && !ACC.teacher) { say('예산을 <b>' + won(c - lv.budget) + '</b> 넘었어! 재료를 줄이거나 값싼 재료로 바꿔 봐.', 'angry'); return; }
  var st = rec().stats, k = draftKey(); st.tests[k] = (st.tests[k] || 0) + 1; if (lv.sandbox) st.lab++; saveP();
  S.sim = createSim(lv, S.design); S.mode = 'test'; S.frags = []; S.endTimer = 0; S.res = null; S.drag = null;
  refresh();
  say('시험 시작! 부재 색깔을 잘 봐. <b style="color:#d62f2f">빨강</b>은 누르는 힘, <b style="color:#1f5fd1">파랑</b>은 당기는 힘이야.', 'go');
}
function stopTest(silent) {
  S.mode = 'design'; S.sim = null; S.frags = []; S.quiz = null; $('banner').style.display = 'none'; $('kong').style.display = 'flex'; hideModal();
  if (!silent) refresh();
}
function backToDesign() {
  var fb = S.sim ? S.sim.firstBroken : -1;
  stopTest(); S.failMark = fb;
  if (fb >= 0) say('빨간 점선으로 표시한 부재가 <b>처음 끊어진 곳</b>이야. 삼각형을 더 만들거나 튼튼한 재료로 바꿔 봐!', 'fix', [['💡 힌트', function () { say(L().hint, 'idea'); }]]);
  else introSay();
  refresh();
}
function spawnFrags(m) {
  var A = S.sim.nodes[m.a], B = S.sim.nodes[m.b], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
  [[A, -1], [B, 1]].forEach(function (z) {
    var n = z[0];
    S.frags.push({ x: (n.x + mx) / 2, y: (n.y + my) / 2, hx: (mx - n.x) / 2, hy: (my - n.y) / 2, vx: n.vx * 0.5 + z[1] * 0.6, vy: n.vy * 0.5 + 1.5, ang: 0, va: z[1] * (2 + Math.random() * 3), m: m.m, life: 2.5 });
  });
}
function simTick() {
  var sim = S.sim; if (!sim) return;
  var steps = S.speed;
  for (var k = 0; k < steps; k++) {
    var before = sim.members.map(function (m) { return m.broken; });
    if (sim.state === 'run' || (sim.state === 'fail' && S.endTimer < 3)) sim.frame();
    sim.members.forEach(function (m, i) { if (m.broken && !before[i]) spawnFrags(m); });
    S.frags.forEach(function (f) { f.vy -= 10 / 60; f.x += f.vx / 60; f.y += f.vy / 60; f.ang += f.va / 60; f.life -= 1 / 60; });
    S.frags = S.frags.filter(function (f) { return f.life > 0 && f.y > L().water - 4; });
    if (sim.state !== 'run') {
      S.endTimer += 1 / 60;
      if (sim.state === 'success' && S.endTimer > 0.5 && !S.res) onSuccess();
      if (sim.state === 'fail' && S.endTimer > 1.6 && !S.res) onFail();
    }
  }
}
// 무력부재: 시험 중 가장 큰 힘의 8%도 받지 않은 부재 (도로는 빼고)
function zeroSet() {
  var sim = S.sim, out = {}; if (!sim) return out;
  var mf = 0; sim.members.forEach(function (m) { if (!m.broken) mf = Math.max(mf, Math.abs(m.peakF)); });
  if (!mf) return out;
  sim.members.forEach(function (m, i) { if (!m.broken && m.m !== 'road' && Math.abs(m.peakF) < mf * 0.08) out[i] = 1; });
  return out;
}
function memberStats() {
  var sim = S.sim, mx = -1, mf = 0;
  sim.members.forEach(function (m, i) { if (Math.abs(m.peakF) > mf) { mf = Math.abs(m.peakF); mx = i; } });
  return { maxI: mx, maxF: mf };
}
function onFail() {
  var sim = S.sim, R = { ok: false }; S.res = R;
  var why = { fall: '앗! 다리가 무너져서 차가 물에 빠졌어.', crash: '쿵! 다리가 너무 처져서 차가 반대편 절벽에 부딪혔어.', time: '차가 끝까지 건너가지 못했어.' }[sim.reason] || '실패!';
  if (sim.groundFail) why = '앗! <b>' + sim.groundFail.name + '</b>이 힘을 버티지 못하고 밀려 무너졌어! 아치처럼 땅을 옆으로 세게 미는 구조는 더 깊고 <b>단단한 암반</b>에 기초를 고정해야 해.';
  if (L().tutorial) return;
  var fb = sim.firstBroken, extra = '';
  if (fb >= 0 && !sim.groundFail) { var m = sim.members[fb]; extra = '<br>처음 끊어진 건 <b>' + m.mat.name + '</b> 부재였어. 그 부재는 <b>' + (m.peakF >= 0 ? '인장(당기는 힘)' : '압축(누르는 힘)') + '</b>을 너무 많이 받았어.'; }
  rec().stats.fails++; saveP(); checkBadges();
  say(why + extra, 'angry', [['✏️ 설계로 돌아가기', backToDesign], ['💡 힌트', function () { say(L().hint, 'idea', [['✏️ 설계로 돌아가기', backToDesign]]); }]]);
}
function onSuccess() {
  var lv = L(), cost = designCost(S.design, lv), r = rec(), st = memberStats();
  if (lv.tutorial) { S.mode = 'result'; refresh(); say('성공! 삼각형 덕분에 차가 무사히 건넜어!', 'joy'); setTimeout(function () { finishTutorial(false); }, 900); return; }
  if (lv.sandbox) {
    S.res = { ok: true, stars: 0, cost: cost, maxI: st.maxI, maxF: st.maxF }; S.mode = 'result'; refresh(); checkBadges();
    showModal('<div style="text-align:center"><h2>🧪 실험 성공!</h2><p>' + mtxt(lv.W) + ' 계곡을 ' + VEH[lv.vehicle || 'car'].name + '가 건넜어요.<br>사용한 돈 <b>' + won(cost) + '</b></p>' +
      '<p class="small">다른 구조로도 만들어 보고 비용과 힘의 색깔을 비교해 봐!</p><div class="btns">' + (ACC.code && lv.key !== 'view' ? '<button class="btn g" id="sbPost">🖼️ 전시관에 올리기</button>' : '') + '<button class="btn y" id="sbRv">🔍 힘 다시 보기</button><button class="btn o" id="sbBk">✏️ 설계로</button></div></div>');
    if ($('sbPost')) $('sbPost').onclick = postWork;
    $('sbRv').onclick = function () { hideModal(); reveal(false); };
    $('sbBk').onclick = function () { hideModal(); backToDesign(); };
    say('실험 성공! 비용 ' + won(cost) + '. 더 싸게 만들 방법이 있을까?', 'joy');
    return;
  }
  var stars = starsFor(lv, cost), jobBefore = jobOf(r);
  var capped = S.hintUsed && !ACC.teacher && stars > 2; if (capped) stars = 2;
  var old = r.levels[lv.id], best = !old || stars > old.stars || (stars === old.stars && cost < old.cost);
  var newStars = stars - (old ? old.stars : 0); if (newStars > 0) addCoins(newStars * 100, '새 별 ' + newStars + '개');
  if (best) { r.levels[lv.id] = { stars: stars, cost: cost, design: clone(S.design), at: new Date().toLocaleDateString('ko-KR'), ts: Date.now() }; saveP(); }
  S.res = { ok: true, stars: stars, cost: cost, best: best, maxI: st.maxI, maxF: st.maxF };
  S.mode = 'result'; refresh();
  var noSteel = !S.design.some(function (d) { return d.m === 'steel'; });
  checkBadges({ clearLevel: lv.bonus ? 0 : lv.id, noSteel: noSteel });
  var next = '';
  if (capped) next = '<p class="small" style="text-align:center">📍 절점 힌트를 써서 ⭐⭐까지예요. 단계 선택에서 다시 열어 힌트 없이 도전하면 ⭐⭐⭐!</p>';
  else if (stars < 3) next = '<p class="small" style="text-align:center">⭐⭐⭐까지 ' + won(cost - lv.star3) + ' 더 아껴 보자! (⭐⭐⭐ ' + won(lv.star3) + ' 이하)</p>';
  var promo = jobOf(r) !== jobBefore;
  if (promo) setTimeout(function () { toast('🎊 승진! 이제 <b>' + jobLabel(r) + '</b>예요'); updateTeamName(); }, 600);
  showModal('<div style="text-align:center"><h2>🎉 성공! 다리 완성</h2><p class="small">' + lvLabel(lv) + (lv.client ? ' · 의뢰인 ' + lv.client.name : '') + '</p><div class="stars">' + starHTML(stars) + '</div>' +
    '<p>공사비 <b>' + won(cost) + '</b> / 한도 ' + won(lv.budget) + (best && old ? ' · <b style="color:#2f9e44">최고 기록!</b>' : '') + '</p>' + next +
    '<p id="rankLine" class="rankline"></p>' +
    '<p style="margin-top:8px">팀장 기가콩의 확인 질문에 답해 보자!</p><div class="btns"><button class="btn y" id="qGo">🧠 퀴즈 풀기</button>' +
    (stars < 3 ? '<button class="btn g" id="retryGo">🔁 다시 도전 (⭐⭐⭐ 노리기)</button>' : '') + '</div></div>');
  if ($('retryGo')) $('retryGo').onclick = function () {
    hideModal(); backToDesign();
    say(capped ? '이번엔 <b>절점 힌트 없이</b> 도전해 봐! 지금 다리에서 시작해도 돼.' : '<b>' + won(cost - lv.star3) + '</b>만 더 아끼면 ⭐⭐⭐! 시험 때 <b>색이 연한 부재</b>는 힘을 적게 받으니 줄이거나 값싼 재료로 바꿔 봐.', 'idea');
    if (capped) { S.hintUsed = false; S.nodeHint = false; }
  };
  say('해냈어! 차가 무사히 건넜어!', 'joy');
  $('qGo').onclick = function () { hideModal(); startQuiz(); };
  if (ACC.code && !ACC.teacher) {
    $('rankLine').textContent = '🏆 순위 확인 중…';
    setTimeout(function () {
      pushRemote();
      setTimeout(function () {
        rankingFor(lv.id, 'cls').then(function (rows) {
          if (!rows || !$('rankLine')) return;
          var i = rows.findIndex(function (x) { return x.id === ACC.id; });
          if (i >= 0) { $('rankLine').innerHTML = '🏆 이 단계 <b>우리 반 ' + (i + 1) + '위</b> / ' + rows.length + '명'; if (i < 5) checkBadges({ top5: true }); }
          else $('rankLine').textContent = '';
        }, function () { if ($('rankLine')) $('rankLine').textContent = ''; });
      }, 900);
    }, 100);
  }
}

// ---------- 퀴즈 ----------
function afterQuiz(ok) {
  var q2 = L().quiz2;
  if (!q2) { reveal(ok); return; }
  $('banner').style.display = 'none'; S.mode = 'quiz'; S.quiz = { done: true };
  var text, ans, extra = '';
  if (q2.type === 'countMembers') { ans = S.design.length; text = '하나 더! 네가 만든 다리의 <b>부재</b>는 모두 몇 개일까? <span class="small">(도로도 부재야)</span>'; }
  else {
    var deg = {}; S.design.forEach(function (d) { [d.p, d.q].forEach(function (p) { if (!isAnchor(L(), p)) { var k = p + ''; deg[k] = (deg[k] || 0) + 1; } }); });
    var best = null; Object.keys(deg).forEach(function (k) { if (!best || deg[k] > deg[best]) best = k; });
    if (!best) { reveal(ok); return; }
    S.qNode = best.split(',').map(Number); ans = deg[best];
    text = '하나 더! <b>노란 원</b>으로 표시한 <b>절점</b>에는 부재가 몇 개 연결되어 있을까?';
  }
  var opts = [ans]; [ans - 1, ans + 1, ans + 2, ans - 2].forEach(function (v) { if (v > 0 && opts.length < 3 && opts.indexOf(v) < 0) opts.push(v); });
  opts.sort(function (a, b) { return a - b; });
  $('countTxt').style.visibility = 'hidden';
  var bar = '🧠 ' + text + '<div class="btns">' + opts.map(function (v) { return '<button class="btn o qn" data-v="' + v + '">' + v + '개</button>'; }).join('') + '</div><div id="q2m" class="small"></div>';
  banner(bar);
  document.querySelectorAll('.qn').forEach(function (b) {
    b.onclick = function () {
      var v = +b.dataset.v, right = v === ans;
      document.querySelectorAll('.qn').forEach(function (x) { x.disabled = true; if (+x.dataset.v === ans) x.style.background = '#d3f9d8'; });
      if (!right) b.style.background = '#ffe3e3';
      $('q2m').innerHTML = right ? '⭕ 정답! 직접 세어 보니 확실하지?' : '정답은 <b>' + ans + '개</b>야. 하나씩 손가락으로 짚어 세어 봐!';
      setTimeout(function () { S.qNode = null; $('countTxt').style.visibility = ''; reveal(ok && right); }, 1500);
    };
  });
}
function startQuiz() {
  var q = L().quiz;
  S.quiz = { q: q, tries: 0, want: q.want, done: false };
  if (q.type === 'choice') {
    var h = '<h2>🧠 기가콩 퀴즈</h2><p style="font-size:19px;font-weight:800">' + q.text + '</p>';
    q.options.forEach(function (o, i) { h += '<button class="qopt" data-i="' + i + '">' + (i + 1) + '. ' + o + '</button>'; });
    h += '<p id="qMsg" style="margin-top:10px;font-weight:700"></p>';
    showModal(h);
    say('잘 생각해 봐!', 'think');
    document.querySelectorAll('.qopt').forEach(function (b) {
      b.onclick = function () {
        if (S.quiz.done) return;
        var i = +b.dataset.i;
        if (i === q.answer) { b.classList.add('ok'); S.quiz.done = true; $('qMsg').innerHTML = '⭕ 정답!'; setTimeout(function () { hideModal(); afterQuiz(true); }, 900); }
        else {
          b.classList.add('no'); S.quiz.tries++;
          if (S.quiz.tries >= 2) { document.querySelector('.qopt[data-i="' + q.answer + '"]').classList.add('ok'); S.quiz.done = true; $('qMsg').innerHTML = '정답은 ' + (q.answer + 1) + '번이야!'; setTimeout(function () { hideModal(); afterQuiz(false); }, 1500); }
          else $('qMsg').innerHTML = '❌ 다시 한 번 생각해 봐!';
        }
      };
    });
    return;
  }
  // 클릭형: 정답 후보가 없으면 반대 힘으로 바꿈
  var st = memberStats(), want = q.want, text = q.text;
  function cands(w) { return S.sim.members.map(function (m, i) { return i; }).filter(function (i) { return isAnswer(i, w, st); }); }
  if (want !== 'MAX' && !cands(want).length) { want = want === 'T' ? 'C' : 'T'; text = want === 'T' ? '<b>당기는 힘(인장)</b>을 받은 부재를 하나 클릭해 봐!' : '<b>누르는 힘(압축)</b>을 받은 부재를 하나 클릭해 봐!'; }
  S.quiz.want = want; S.quiz.st = st;
  S.mode = 'quiz'; refresh();
  banner('🧠 ' + text + '<div class="small" style="margin-top:4px">(색을 지웠어요. 다리 위 부재를 직접 클릭!)</div>');
  say('차가 지나갈 때를 떠올려 봐. 어디가 눌리고, 어디가 당겨졌을까?', 'think');
}
function isAnswer(i, want, st) {
  var m = S.sim.members[i], f = m.peakF;
  if (want === 'MAX') return Math.abs(f) >= st.maxF * 0.85;
  if (Math.abs(f) < st.maxF * 0.12 || Math.abs(f) < 800) return false;
  return want === 'T' ? f > 0 : f < 0;
}
function quizClick(pt) {
  var i = memberAtPx(pt); if (i < 0 || S.quiz.done) return;
  var Q = S.quiz, m = S.sim.members[i];
  S.quiz.pick = i;
  if (isAnswer(i, Q.want, Q.st)) { Q.done = true; banner('⭕ <b>정답!</b> 그 부재는 ' + forceWord(m.peakF) + '을 받았어.'); setTimeout(function () { afterQuiz(true); }, 1100); }
  else {
    Q.tries++;
    var w = Math.abs(m.peakF) < Q.st.maxF * 0.12 ? '거의 힘을 받지 않았어' : forceWord(m.peakF) + '을 받았어';
    if (Q.tries >= 2) { Q.done = true; banner('아쉬워! 그 부재는 ' + w + '. 정답 부재를 <b>노란색</b>으로 보여 줄게!'); Q.showAns = true; setTimeout(function () { afterQuiz(false); }, 2200); }
    else { banner('❌ 그 부재는 ' + w + '. 한 번 더 골라 봐!'); say('힌트: 차의 무게 때문에 아래로 휘는 곳을 생각해 봐.', 'idea'); }
  }
}
function forceWord(f) { return f >= 0 ? '<b style="color:#1f5fd1">인장(당기는 힘)</b>' : '<b style="color:#d62f2f">압축(누르는 힘)</b>'; }
function banner(html, bottom) { var b = $('banner'); b.innerHTML = html; b.style.display = 'block'; b.classList.toggle('bottom', !!bottom); $('kong').style.display = bottom ? 'none' : 'flex'; }
function nextIndex() {
  for (var i = S.li + 1; i < LEVELS.length; i++) if (unlocked(i)) return i;
  return -1;
}
function reveal(correct) {
  var lv = L(), R = S.res, m = S.sim.members[R.maxI], PP = normP(rec());
  if (correct && !lv.sandbox && !PP.quizOK[lv.id]) { PP.quizOK[lv.id] = 1; addCoins(50, '확인 질문 정답'); }
  S.mode = 'review'; refresh();
  var mx = m ? '<b>' + m.mat.name + '</b> 부재 · ' + forceWord(m.peakF) + ' · 한계의 ' + Math.round(m.peak * 100) + '%' : '';
  var ni = lv.sandbox ? -1 : nextIndex(), btn;
  if (lv.sandbox) btn = '<button class="btn g" id="nxBtn">🧪 조건 바꾸기</button>';
  else if (ni >= 0) btn = '<button class="btn g" id="nxBtn">' + (LEVELS[ni].bonus ? '🎁 보너스 ' + LEVELS[ni].label.slice(1) : '다음 단계') + ' ▶</button>';
  else btn = '<button class="btn g" id="nxBtn">🏆 마무리</button>';
  banner('🔍 시험 중 가장 큰 힘을 받은 부재: ' + mx + '<div class="small">반짝이는 부재예요. 다른 부재에 마우스를 올리면 받은 힘을 볼 수 있어요.</div>' +
    (lv.concept ? '<div class="concept">🐵 ' + lv.concept + '</div>' : '') + (function () { var n = Object.keys(zeroSet()).length; return n ? '<div class="small">⚪ <b>회색 점선 + 0</b> 표시는 <b>무력부재</b> ' + n + '개예요. 이번 시험에서 힘을 거의 받지 않았어요. 빼고 다시 시험해 보면 어떨까?</div>' : ''; })() + (lv.real ? '<div class="small">🌉 실제 다리: ' + lv.real + '</div>' : '') +
    '<div class="btns">' + btn + '<button class="btn o" id="rdBtn">✏️ 다시 설계' + (lv.sandbox ? '' : ' (별 더 받기)') + '</button>' + (ACC.code && !lv.sandbox ? '<button class="btn o" id="rkBtn">🏆 랭킹</button>' : '') + '</div>', true);
  if (lv.concept) say((correct ? '퀴즈도 정답! ' : '') + lv.concept, correct ? 'thumb' : 'idea');
  $('nxBtn').onclick = function () { if (lv.sandbox) openSandboxSetup(); else if (ni >= 0) openLevel(ni); else ending(); };
  $('rdBtn').onclick = function () { backToDesign(); };
  if ($('rkBtn')) $('rkBtn').onclick = function () { showRanking(lv.id); };
}
function ending() {
  stopTest(true);
  var r = rec(), tot = 0; LEVELS.forEach(function (lv) { var g = r.levels[lv.id]; if (g) tot += g.stars; });
  showModal('<div style="text-align:center">' + imgTag(KONG.hello, 'mhero') + '<h2>🏆 모든 의뢰 완료!</h2><p><b>' + jobLabel(r) + '</b>로 일했어요.</p>' +
    '<p>모은 별 <b>' + tot + ' / ' + LEVELS.length * 3 + '</b> · 배지 <b>' + Object.keys(r.badges).length + ' / ' + BADGES.length + '</b></p><div class="concept" style="text-align:left">트러스교 · 거더교 · 아치교 · 현수교 · 사장교<br>모두 <b>압축</b>과 <b>인장</b>을 알맞게 나누어 버티는 다리였어!</div>' +
    '<p style="margin-top:8px">별이 3개가 아닌 단계에 다시 도전하거나, 실험실에서 나만의 다리를 만들어 봐!</p><div class="btns"><button class="btn y" onclick="hideModal();showLevels()">🗺️ 단계 지도</button><button class="btn o" onclick="showRecord()">📊 내 기록</button></div></div>');
}

// ---------- 기록 카드 · 랭킹 · 배지 ----------
function showRecord() {
  var r = rec(), tot = 0, rows = '';
  rows += '<tr><td>0</td><td class="l">🔬 힘 실험실 · 🎓 따라 하기</td><td>' + (r.forceLab ? '✅' : '-') + ' ' + (r.tutorial ? '✅' : '-') + '</td><td>-</td><td>-</td><td></td></tr>';
  LEVELS.forEach(function (lv) {
    var g = r.levels[lv.id]; if (g) tot += g.stars;
    rows += '<tr><td>' + (lv.bonus ? lv.label : lv.id) + '</td><td class="l">' + lv.title + '</td><td class="sr">' + (g ? starHTML(g.stars) : '-') + '</td><td>' + (g ? won(g.cost) : '-') + '</td><td>' + won(lv.budget) + '</td><td>' + (g ? g.at : '') + '</td></tr>';
  });
  var bd = BADGES.filter(function (b) { return r.badges[b.id]; }).map(function (b) { return '<span class="bchip" title="' + b.desc + '">' + b.ic + ' ' + b.name + '</span>'; }).join('') || '<span class="small">아직 배지가 없어요</span>';
  var h = '<h2>📊 내 기록</h2><p style="font-size:18px;font-weight:800">' + (ACC.teacher ? '' : jobLabel(r) + ' · ') + teamLabel(r) + (ACC.code ? ' · 방 ' + esc(ACC.code) : ' · 연습') + ' · ⭐ ' + tot + ' / ' + LEVELS.length * 3 + ' · ' + new Date().toLocaleString('ko-KR') + '</p>' +
    '<table class="rec"><tr><th>단계</th><th>다리</th><th>별</th><th>공사비</th><th>예산</th><th>깬 날</th></tr>' + rows + '</table>' +
    '<div class="bdrow">🏅 ' + bd + '</div>' +
    '<div class="btns"><button class="btn" onclick="hideModal()">닫기</button></div>';
  showModal(h);
}
$('recBtn').onclick = showRecord;

function showRanking(levelId) {
  var scope = 'cls', cur = levelId;
  function render() {
    var tabs = LEVELS.map(function (lv) { return '<button data-v="' + lv.id + '" class="' + (lv.id === cur ? 'on' : '') + '">' + (lv.bonus ? lv.label : lv.id) + '</button>'; }).join('');
    showModal('<h2>🏆 단계별 랭킹 TOP 5</h2><p class="small">별이 많을수록, 같은 별이면 돈을 덜 쓴 다리가 위예요. (선생님 제외)</p>' +
      '<div class="seg small-seg" id="rkLv">' + tabs + '</div> <div class="seg small-seg" id="rkSc" style="margin-left:8px"><button data-v="cls" class="' + (scope === 'cls' ? 'on' : '') + '">우리 반</button><button data-v="all" class="' + (scope === 'all' ? 'on' : '') + '">전체</button></div>' +
      '<div id="rkBody" style="margin-top:10px;min-height:250px">불러오는 중…</div><div class="btns"><button class="btn" onclick="hideModal()">닫기</button></div>');
    $('rkLv').querySelectorAll('button').forEach(function (b) { b.onclick = function () { cur = +b.dataset.v; render(); }; });
    $('rkSc').querySelectorAll('button').forEach(function (b) { b.onclick = function () { scope = b.dataset.v; render(); }; });
    rankingFor(cur, scope).then(function (rows) {
      var lv = LEVELS.filter(function (x) { return x.id === cur; })[0];
      if (!rows || !rows.length) { $('rkBody').innerHTML = '<p style="text-align:center;margin-top:40px">아직 ' + lvLabel(lv) + '를 깬 사람이 없어요. 첫 번째 주인공이 되어 봐! 🚀</p>'; return; }
      var me = rows.findIndex(function (x) { return x.id === ACC.id; });
      var h = '<table class="rec"><tr><th>순위</th><th>누구</th><th>반</th><th>별</th><th>사용한 돈</th></tr>';
      rows.slice(0, 5).forEach(function (x, i) { h += '<tr class="' + (x.id === ACC.id ? 'me' : '') + '"><td>' + ['🥇', '🥈', '🥉', '4', '5'][i] + '</td><td class="l">' + esc(x.nick) + '</td><td>' + esc(x.cls) + '</td><td class="sr">' + starHTML(x.stars) + '</td><td>' + won(x.cost) + '</td></tr>'; });
      if (me >= 5) h += '<tr class="me"><td>' + (me + 1) + '</td><td class="l">' + esc(rows[me].nick) + ' (나)</td><td>' + esc(rows[me].cls) + '</td><td class="sr">' + starHTML(rows[me].stars) + '</td><td>' + won(rows[me].cost) + '</td></tr>';
      h += '</table><p class="small" style="margin-top:6px">' + rows.length + '명이 깼어요' + (me >= 0 ? ' · 나는 ' + (me + 1) + '위' : '') + '</p>';
      $('rkBody').innerHTML = h;
      if (me >= 0 && me < 5 && scope === 'cls') checkBadges({ top5: true });
    }, function () { $('rkBody').innerHTML = '<p>연결이 안 돼서 랭킹을 못 불러왔어요.</p>'; });
  }
  render();
}
$('rankBtn').onclick = function () { showRanking(S.lv && !S.lv.sandbox ? S.lv.id : 1); };

function showBadges() {
  var r = rec();
  var h = '<h2>🏅 배지 모음 (' + Object.keys(r.badges).length + ' / ' + BADGES.length + ')</h2><div class="bgrid">' + BADGES.map(function (b) {
    var got = r.badges[b.id];
    return '<div class="bcard ' + (got ? 'got' : '') + '"><div class="bic">' + (got ? b.ic : '❔') + '</div><b>' + b.name + '</b><span>' + b.desc + '</span></div>';
  }).join('') + '</div><div class="btns"><button class="btn" onclick="hideModal()">닫기</button></div>';
  showModal(h);
}

// ---------- 모달 ----------
function showModal(html) {
  $('modal').classList.remove('wide'); $('modal').innerHTML = html; $('ov').classList.add('show'); $('modal').scrollTop = 0;
}
function hideModal() { $('ov').classList.remove('show'); }

function loop() {
  if (S.mode === 'test' || S.mode === 'result') simTick();
  if (S.tut) tutTick();
  if (S.mode === 'test' && S.mouse) updateTip(S.mouse);
  draw();
  requestAnimationFrame(loop);
}
S.li = 0; S.lv = LEVELS[0]; resize(); requestAnimationFrame(loop);
window.도움말 = function () { console.log('🐵 기가콩 교량설계사무소 도움말\n- 1~4 키: 도로·나무·강철·케이블, E: 지우개\n- Ctrl+Z / Ctrl+Y: 되돌리기 / 다시하기\n- 빈 곳이 아니라 점에서 끌어야 부재가 생겨요\n- 부재를 다른 재료로 누르면 재료가 바뀌어요'); return '🌉'; };
