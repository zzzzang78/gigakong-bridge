// ===== 선생님 현황판 =====
var T = { code: '', room: null, board: { s: {} }, tab: 'prog', cls: '전체', unwatch: null, rkLv: 1, rkCls: '전체' };
var $ = function (id) { return document.getElementById(id); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function won(n) {
  var v = Math.round(n * 10); if (!v) return '0원';
  var eok = Math.floor(v / 10000), man = v % 10000, s = '';
  if (eok) s += eok + '억' + (man ? ' ' : ''); if (man || !eok) s += man.toLocaleString('ko-KR') + '만';
  return s + '원';
}
function toast(t) { var e = document.createElement('div'); e.className = 'toast'; e.textContent = t; document.body.appendChild(e); setTimeout(function () { e.classList.add('show'); }, 10); setTimeout(function () { e.remove(); }, 2400); }
function showModal(h) { $('modal').innerHTML = h; $('ov').classList.add('show'); }
function hideModal() { $('ov').classList.remove('show'); }
$('ov').addEventListener('click', function (e) { if (e.target === this) hideModal(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideModal(); });
function twoClick(btn, label, fn) {   // 두 번 눌러 확인
  btn.onclick = function () {
    if (btn.dataset.c !== '1') { btn.dataset.c = '1'; var old = btn.textContent; btn.textContent = label; setTimeout(function () { btn.dataset.c = ''; btn.textContent = old; }, 3000); return; }
    fn();
  };
}
function lvName(lv) { return lv.bonus ? lv.label : String(lv.id); }

// ---------- 로그인 (Firebase 교사 계정 · 비밀번호는 서버만 확인) ----------
function loginView() {
  var fire = DB.mode === 'fire';
  $('app').innerHTML = '<header><h1>🌉 기가콩 교량설계사무소 · 교사용</h1><a class="btn o sm" href="index.html" style="text-decoration:none">🎓 학생 화면</a><span class="live">' + (fire ? '☁️ Firebase 연결' : '💻 연습 모드 (이 노트북 저장 · 비밀번호 확인 없이 들어가요)') + '</span></header>' +
    '<div class="login" style="grid-template-columns:1fr;max-width:440px"><div class="card"><h2>👩‍🏫 선생님 로그인</h2><p class="small">선생님 비밀번호를 넣어 주세요. 한글로 쳐도, 영문 자판 그대로 쳐도 돼요.</p>' +
    '<div class="field"><label>비밀번호</label><input id="lPw" type="password" autocomplete="current-password"></div>' +
    '<label class="small" style="display:flex;gap:6px;align-items:center;margin-top:10px"><input type="checkbox" id="lKeep" style="width:18px;height:18px"> 이 컴퓨터에서 계속 로그인 (선생님 컴퓨터에서만 체크)</label>' +
    '<p class="msg" id="lMsg"></p><button class="btn y" id="lGo">로그인</button>' +
    (fire ? '<p class="small" style="margin-top:14px;color:#8a7a66">처음 한 번만: 아직 교사 계정이 없으면 <button class="btn o sm" id="lNew">교사 계정 만들기</button></p>' : '') +
    '</div></div>';
  function go() {
    var pw = $('lPw').value; if (!pw) { $('lMsg').textContent = '비밀번호를 넣어 주세요.'; return; }
    $('lMsg').textContent = '확인하는 중…';
    DB.teacherSignIn(pw, $('lKeep').checked).then(home, function (e) { $('lMsg').textContent = String(e); $('lPw').select(); });
  }
  $('lGo').onclick = go; $('lPw').onkeydown = function (e) { if (e.key === 'Enter') go(); };
  if ($('lNew')) $('lNew').onclick = function () {
    showModal('<h2>👩‍🏫 교사 계정 만들기 (처음 한 번)</h2><p class="small">이 게임의 Firebase에 선생님 계정을 만들어요. 쓸 비밀번호를 두 번 넣어 주세요. 비밀번호는 Firebase 로그인 서버에만 저장되고, 코드나 데이터베이스에는 남지 않아요.</p>' +
      '<div class="field"><label>비밀번호</label><input id="n1" type="password" autocomplete="new-password"></div><div class="field"><label>한 번 더</label><input id="n2" type="password" autocomplete="new-password"></div>' +
      '<p class="msg" id="nMsg"></p><div class="row" style="margin-top:10px"><button class="btn y" id="nGo">만들기</button><button class="btn o" onclick="hideModal()">닫기</button></div>');
    $('nGo').onclick = function () {
      if ($('n1').value !== $('n2').value) { $('nMsg').textContent = '두 비밀번호가 서로 달라요.'; return; }
      $('nMsg').textContent = '만드는 중…';
      DB.createTeacher($('n1').value).then(function () { hideModal(); toast('교사 계정을 만들었어요!'); home(); }, function (e) { $('nMsg').textContent = String(e); });
    };
  };
  setTimeout(function () { $('lPw').focus(); }, 50);
}
function home() {
  $('app').innerHTML = '<header><h1>🌉 기가콩 교량설계사무소 · 교사용</h1><span class="room" id="roomPill">방을 골라 주세요</span><span class="live" id="live"></span>' +
    '<a class="btn y sm" href="index.html?t=1" style="text-decoration:none" title="모든 단계 ⭐⭐⭐ · 예시 정답 버튼 · 예산 제한 없음">🎮 선생님 모드 (정답 보기)</a><a class="btn o sm" href="index.html" target="_blank" style="text-decoration:none">🎓 학생 화면</a><button class="btn o sm" id="pwBtn">🔑 비밀번호 변경</button><button class="btn o sm" id="out">로그아웃</button></header>' +
    '<nav><button data-t="rooms">🏫 방 관리</button><button data-t="prog">📊 진행 현황</button><button data-t="rank">🏆 랭킹</button><button data-t="gal">🖼️ 작품 전시관</button><button data-t="set">⚙️ 설정</button></nav><main id="main"></main>';
  document.querySelectorAll('nav button').forEach(function (b) {
    b.onclick = function () { if (b.dataset.t !== 'rooms' && !T.code) { toast('먼저 방을 골라 주세요.'); return; } T.tab = b.dataset.t; render(); };
  });
  $('out').onclick = function () { if (T.unwatch) T.unwatch(); T.code = ''; DB.teacherSignOut().then(loginView); };
  $('pwBtn').onclick = pwChange;
  var last = localStorage.getItem('kongbridge_t_last');
  T.tab = 'rooms';
  if (last) DB.getRoom(last).then(function (r) { if (r) openRoom(last, r); else render(); }, render); else render();
}
function openRoom(code, room) {
  T.code = code; T.room = room; localStorage.setItem('kongbridge_t_last', code);
  $('roomPill').innerHTML = '🏫 ' + esc(room.name) + ' · 방 코드 <b>' + esc(code) + '</b>';
  if (T.unwatch) T.unwatch();
  T.unwatch = DB.watchBoard(code, function (b) {
    T.board = b || { s: {} };
    if ($('live')) $('live').textContent = '🟢 실시간 · ' + new Date().toLocaleTimeString('ko-KR');
    if (T.tab === 'prog' || T.tab === 'rank') render();
  });
  T.tab = 'prog'; render();
}
function renderRooms() {
  $('main').innerHTML = '<div style="display:grid;grid-template-columns:1.3fr 1fr;gap:16px;max-width:1100px"><div class="card"><h2 style="font-size:19px">🏫 내 방(수업) 목록</h2><div id="roomList" class="small" style="margin-top:8px">불러오는 중…</div></div>' +
    '<div class="card"><h2 style="font-size:19px">➕ 새 방 만들기</h2>' +
    '<div class="field"><label>방 이름</label><input id="cName" value="2학년 기술·가정 교량설계사무소"></div>' +
    '<div class="field"><label>방 코드 (학생이 입력, 영문·숫자 4~12자)</label><input id="cCode" style="text-transform:uppercase" value="GK' + Math.random().toString(36).slice(2, 6).toUpperCase() + '"></div>' +
    '<div class="field"><label>반 목록 (쉼표로 구분)</label><input id="cCls" value="1반,2반,3반,4반,5반,6반,7반,8반"></div>' +
    '<p class="msg" id="cMsg"></p><button class="btn y" id="cGo">방 만들기</button></div></div>';
  DB.listRooms().then(function (rs) {
    rs.sort(function (a, b) { return (b.created || 0) - (a.created || 0); });
    $('roomList').innerHTML = rs.length ? rs.map(function (r) {
      return '<div class="rrow' + (r.code === T.code ? ' on' : '') + '"><div><b>' + esc(r.name) + '</b><br><span class="small">방 코드 <b>' + esc(r.code) + '</b> · ' + esc((r.classes || []).join(', ')) + '</span></div><button class="btn sm" data-code="' + esc(r.code) + '">' + (r.code === T.code ? '열려 있음' : '열기') + '</button></div>';
    }).join('') : '아직 방이 없어요. 오른쪽에서 새 방을 만들어 주세요.';
    document.querySelectorAll('#roomList button[data-code]').forEach(function (b) {
      b.onclick = function () { var c = b.dataset.code; DB.getRoom(c).then(function (r) { if (r) openRoom(c, r); }); };
    });
  }, function () { $('roomList').textContent = '방 목록을 불러오지 못했어요.'; });
  $('cGo').onclick = function () {
    var go = this; if (go.disabled) return;
    var code = $('cCode').value.trim().toUpperCase();
    var cls = $('cCls').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!/^[A-Z0-9]{4,12}$/.test(code)) { $('cMsg').textContent = '방 코드는 영문·숫자 4~12자로 해 주세요.'; return; }
    if (!cls.length) { $('cMsg').textContent = '반 목록을 넣어 주세요.'; return; }
    var doc = { name: $('cName').value.trim() || code, classes: cls, settings: { bonus: 'after8', sandbox: 'after3' }, created: Date.now() };
    go.disabled = true; $('cMsg').textContent = '만드는 중…';
    DB.createRoom(code, doc).then(function () { go.disabled = false; openRoom(code, doc); showModal('<h2>✅ 방을 만들었어요!</h2><p>학생들에게 이 <b>방 코드</b>를 알려 주세요.</p><div style="font-size:44px;font-weight:900;letter-spacing:4px;text-align:center;margin:10px 0">' + esc(code) + '</div><p class="small">학생 화면 첫 칸 \'방 코드\'에 넣으면 돼요. 지금은 📊 진행 현황 화면이에요.</p><div class="row" style="margin-top:10px"><button class="btn y" onclick="hideModal()">확인</button></div>'); },
      function (e) {
        go.disabled = false;
        if (e && e.message === 'exists') {
          $('cMsg').innerHTML = '이미 있는 방 코드예요. <button class="btn sm" id="cOpen">그 방 열기</button> 또는 다른 코드를 써 주세요.';
          $('cOpen').onclick = function () { DB.getRoom(code).then(function (r) { if (r) openRoom(code, r); }); };
        } else {
          var c = (e && (e.code || e.message)) || String(e);
          $('cMsg').textContent = /permission/.test(c) ? '권한이 없어요. 로그아웃했다가 선생님 비밀번호로 다시 로그인해 주세요.' : '만들지 못했어요. 인터넷을 확인해 주세요. (' + c + ')';
        }
      });
  };
}
function pwChange() {
  showModal('<h2>🔑 선생님 비밀번호 변경</h2><p class="small">이 게임의 교사 계정 비밀번호를 바꿔요. 비밀번호는 Firebase 로그인 서버에만 저장돼요.</p>' +
    '<div class="field"><label>지금 비밀번호</label><input id="p0" type="password"></div><div class="field"><label>새 비밀번호 (6자 이상)</label><input id="p1" type="password"></div><div class="field"><label>새 비밀번호 한 번 더</label><input id="p2" type="password"></div>' +
    '<p class="msg" id="pMsg"></p><div class="row" style="margin-top:10px"><button class="btn y" id="pGo">바꾸기</button><button class="btn o" onclick="hideModal()">닫기</button></div>');
  $('pGo').onclick = function () {
    if ($('p1').value !== $('p2').value) { $('pMsg').textContent = '새 비밀번호가 서로 달라요.'; return; }
    $('pMsg').textContent = '바꾸는 중…';
    DB.changeTeacherPw($('p0').value, $('p1').value).then(function () { hideModal(); toast('비밀번호를 바꿨어요.'); }, function (e) { $('pMsg').textContent = String(e); });
  };
}
function entries() {
  return Object.keys(T.board.s || {}).map(function (id) { var e = T.board.s[id]; e.id = id; return e; }).filter(function (e) { return e && !e.teacher; });
}
function render() {
  if (!$('main')) return;
  document.querySelectorAll('nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === T.tab); b.classList.toggle('dim', b.dataset.t !== 'rooms' && !T.code); });
  if (T.tab === 'rooms') renderRooms(); else if (T.tab === 'prog') renderProg(); else if (T.tab === 'rank') renderRank(); else if (T.tab === 'gal') renderGal(); else renderSet();
}
function clsChips(cur, cb) {
  var list = ['전체'].concat(T.room.classes || []);
  return '<div class="chips" id="chips">' + list.map(function (c) { return '<button class="' + (c === cur ? 'on' : '') + '" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>';
}
function bindChips(cb) { document.querySelectorAll('#chips button').forEach(function (b) { b.onclick = function () { cb(b.dataset.c); }; }); }
function starCell(g) { if (!g) return '<td></td>'; return '<td class="s' + g[0] + '" title="' + won(g[1]) + '">' + '★'.repeat(g[0]) + '</td>'; }

// ---------- 진행 현황 ----------
function renderProg() {
  var es = entries().filter(function (e) { return T.cls === '전체' || e.cls === T.cls; });
  es.sort(function (a, b) { return (a.cls > b.cls ? 1 : a.cls < b.cls ? -1 : 0) || String(a.no).localeCompare(String(b.no), 'ko', { numeric: true }); });
  var n = es.length, avg = n ? (es.reduce(function (s, e) { return s + (e.stars || 0); }, 0) / n).toFixed(1) : 0;
  var now = Date.now(), active = es.filter(function (e) { return now - (e.last || 0) < 10 * 60 * 1000; }).length;
  var all8 = es.filter(function (e) { return (e.cleared || 0) >= 8; }).length;
  var cnt = LEVELS.map(function (lv) { return es.filter(function (e) { return e.lv && e.lv[lv.id]; }).length; });
  var mx = Math.max.apply(null, cnt.concat([1]));
  var h = clsChips(T.cls) +
    '<div class="stats"><div class="card stat"><b>' + n + '</b><span>참여 (모둠·학생)</span></div><div class="card stat"><b>' + active + '</b><span>지금 접속 중 (10분 안)</span></div><div class="card stat"><b>' + avg + '</b><span>평균 별 / ' + LEVELS.length * 3 + '</span></div><div class="card stat"><b>' + all8 + '</b><span>1~8단계 모두 깸</span></div></div>' +
    '<div class="card" style="margin-bottom:12px"><b>단계별 깬 수</b><div class="bars" style="margin-top:22px">' + cnt.map(function (c) { return '<div style="height:' + (c / mx * 100) + '%"><span>' + c + '</span></div>'; }).join('') + '</div><div class="blab">' + LEVELS.map(function (lv) { return '<span>' + lvName(lv) + '</span>'; }).join('') + '</div></div>' +
    '<div style="max-height:56vh;overflow:auto"><table><tr><th>반</th><th>모둠·학번</th>' + LEVELS.map(function (lv) { return '<th>' + lvName(lv) + '</th>'; }).join('') + '<th>⭐ 합계</th><th>🏅</th><th>🪙</th><th>최근 접속</th><th></th></tr>';
  es.forEach(function (e) {
    h += '<tr><td>' + esc(e.cls) + '</td><td>' + (e.kind === '모둠' ? esc(e.no) + '모둠' : esc(e.no)) + '</td>' + LEVELS.map(function (lv) { return starCell(e.lv && e.lv[lv.id]); }).join('') +
      '<td><b>' + (e.stars || 0) + '</b></td><td>' + (e.bd || 0) + '</td><td>' + (e.coins || 0) + '</td><td>' + agoText(e.last) + '</td><td><button class="btn o sm" data-id="' + esc(e.id) + '">상세</button></td></tr>';
  });
  if (!es.length) h += '<tr><td colspan="' + (LEVELS.length + 8) + '" style="padding:30px">아직 들어온 학생이 없어요. 학생 화면에서 방 코드 <b>' + esc(T.code) + '</b>로 입장하면 여기에 나타나요.</td></tr>';
  h += '</table></div><p class="small" style="margin-top:6px">별 칸에 마우스를 올리면 사용한 돈이 보여요. 표는 실시간으로 바뀌어요. 화면을 캡처해 기록으로 쓸 수 있어요.</p>';
  $('main').innerHTML = h;
  bindChips(function (c) { T.cls = c; renderProg(); });
  document.querySelectorAll('button[data-id]').forEach(function (b) { b.onclick = function () { detail(b.dataset.id); }; });
}

// ---------- 학생 상세 ----------
function detail(id) {
  var e = T.board.s[id] || {};
  showModal('<h2>' + esc(e.cls) + ' ' + (e.kind === '모둠' ? esc(e.no) + '모둠' : esc(e.no)) + '</h2><p class="small">불러오는 중…</p>');
  DB.getStudent(T.code, id).then(function (st) {
    var P = {}; try { P = JSON.parse(st && st.data || '{}'); } catch (x) {}
    var lvs = P.levels || {}, badges = P.badges || {}, stats = P.stats || { tests: {} };
    var h = '<h2>' + esc(e.cls) + ' ' + (e.kind === '모둠' ? esc(e.no) + '모둠' : esc(e.no)) + '</h2>' +
      '<p>⭐ ' + (e.stars || 0) + ' · 🏅 ' + Object.keys(badges).length + ' · 무너진 횟수 ' + (stats.fails || 0) + ' · 실험실 시험 ' + (stats.lab || 0) + ' · 최근 접속 ' + agoText(e.last) + '</p>' +
      '<div class="minis">' + LEVELS.map(function (lv) {
        var g = lvs[lv.id], tests = (stats.tests || {})[lv.id] || 0;
        return '<div class="mini"><canvas data-l="' + lv.id + '"></canvas>' + lvName(lv) + '단계 ' + (g ? '<span class="s' + g.stars + '">' + '★'.repeat(g.stars) + '</span><br>' + won(g.cost) : '<br>아직') + '<br><span class="small">시험 ' + tests + '번</span></div>';
      }).join('') + '</div>' +
      '<div class="row" style="margin-top:14px"><button class="btn o" id="pinR">🔑 PIN 초기화</button><button class="btn r" id="delS">기록 지우기</button><button class="btn" onclick="hideModal()">닫기</button>' +
      '<span class="small">PIN을 초기화하면 학생이 다음에 입장할 때 새 PIN을 정해요.</span></div>';
    showModal(h);
    document.querySelectorAll('.mini canvas').forEach(function (c) {
      var lv = LEVELS.filter(function (x) { return String(x.id) === c.dataset.l; })[0], g = lvs[lv.id];
      drawMini(c, lv, g && g.design ? g.design : (P.drafts || {})[lv.id] || [], !!g);
    });
    twoClick($('pinR'), '한 번 더 누르면 초기화', function () { DB.setStudent(T.code, id, { pinHash: '' }).then(function () { toast('PIN을 초기화했어요.'); hideModal(); }); });
    twoClick($('delS'), '정말 지울까요? 한 번 더', function () { DB.removeBoard(T.code, id).then(function () { toast('기록을 지웠어요.'); hideModal(); }); });
  });
}
function drawMini(cv, lv, design, cleared) {
  var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = r.width * dpr; cv.height = r.height * dpr;
  var c = cv.getContext('2d'); c.scale(dpr, dpr);
  var x0 = -1.5, x1 = lv.W + 1.5, y0 = lv.water - 0.5, y1 = lv.yMax + 0.5;
  var s = Math.min(r.width / (x1 - x0), r.height / (y1 - y0)), ox = (r.width - (x1 - x0) * s) / 2 - x0 * s, oy = (r.height - (y1 - y0) * s) / 2 + y1 * s;
  function X(x) { return ox + x * s; } function Y(y) { return oy - y * s; }
  c.fillStyle = '#4aa3df'; c.fillRect(0, Y(lv.water), r.width, r.height);
  c.fillStyle = '#b07a46'; c.fillRect(0, Y(0), X(0), r.height); c.fillRect(X(lv.W), Y(0), r.width, r.height);
  (lv.rocks || []).forEach(function (k) { c.fillStyle = '#8d8d96'; c.fillRect(X(k.x1), Y(k.top), (k.x2 - k.x1) * s, (k.top - lv.water) * s); });
  (lv.towers || []).forEach(function (t) { c.fillStyle = '#c9ccd3'; c.fillRect(X(t.x) - 2, Y(t.top), 4, (t.top - lv.water) * s); });
  ['road', 'cable', 'concrete', 'wood', 'steel'].forEach(function (m) {
    design.forEach(function (d) {
      if (d.m !== m) return;
      c.strokeStyle = MAT[m].color; c.lineWidth = m === 'road' ? 3 : m === 'cable' ? 1 : 2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(X(d.p[0]), Y(d.p[1])); c.lineTo(X(d.q[0]), Y(d.q[1])); c.stroke();
    });
  });
  lv.anchors.forEach(function (a) { c.fillStyle = '#e5484d'; c.beginPath(); c.arc(X(a[0]), Y(a[1]), 2.5, 0, 7); c.fill(); });
  if (!design.length) { c.fillStyle = 'rgba(0,0,0,.4)'; c.font = '700 12px sans-serif'; c.textAlign = 'center'; c.fillText('설계 없음', r.width / 2, r.height / 2); }
  else if (!cleared) { c.fillStyle = 'rgba(0,0,0,.45)'; c.font = '700 11px sans-serif'; c.textAlign = 'center'; c.fillText('설계 중', r.width / 2, 12); }
}

// ---------- 랭킹 ----------
function renderRank() {
  var lvSel = '<div class="chips" id="lvChips">' + LEVELS.map(function (lv) { return '<button class="' + (lv.id === T.rkLv ? 'on' : '') + '" data-v="' + lv.id + '">' + (lv.bonus ? '보너스 ' + lv.label.slice(1) : lv.id + '단계') + '</button>'; }).join('') + '</div>';
  var lv = LEVELS.filter(function (x) { return x.id === T.rkLv; })[0];
  var rows = entries().filter(function (e) { return e.lv && e.lv[T.rkLv] && (T.rkCls === '전체' || e.cls === T.rkCls); })
    .map(function (e) { var g = e.lv[T.rkLv]; return { e: e, st: g[0], cost: g[1], ts: g[2] || 0 }; });
  rows.sort(function (a, b) { return b.st - a.st || a.cost - b.cost || a.ts - b.ts; });
  var h = lvSel + clsChips(T.rkCls) + '<div class="card"><b>' + (lv.bonus ? '보너스 ' + lv.label.slice(1) : lv.id + '단계') + ' · ' + esc(lv.title) + '</b> <span class="small">예산 ' + won(lv.budget) + ' · ⭐⭐⭐ ' + won(lv.star3) + ' 이하 · 예시 정답 ' + won(designCost(lv.solution)) + '</span>' +
    '<table style="margin-top:8px"><tr><th>순위</th><th>반</th><th>모둠·학번</th><th>별</th><th>사용한 돈</th><th>깬 때</th></tr>';
  rows.slice(0, 10).forEach(function (r, i) { h += '<tr><td>' + (['🥇', '🥈', '🥉'][i] || i + 1) + '</td><td>' + esc(r.e.cls) + '</td><td>' + (r.e.kind === '모둠' ? esc(r.e.no) + '모둠' : esc(r.e.no)) + '</td><td class="s' + r.st + '">' + '★'.repeat(r.st) + '</td><td>' + won(r.cost) + '</td><td>' + agoText(r.ts) + '</td></tr>'; });
  if (!rows.length) h += '<tr><td colspan="7" style="padding:24px">아직 이 단계를 깬 학생이 없어요.</td></tr>';
  h += '</table><p class="small" style="margin-top:6px">학생 화면에는 TOP 5가 보여요 (여기는 TOP 10). 별이 같으면 돈을 덜 쓴 순서예요.</p></div>';
  $('main').innerHTML = h;
  document.querySelectorAll('#lvChips button').forEach(function (b) { b.onclick = function () { T.rkLv = +b.dataset.v; renderRank(); }; });
  bindChips(function (c) { T.rkCls = c; renderRank(); });
}

// ---------- 설정 ----------
function renderSet() {
  var st = T.room.settings || {};
  function seg(id, cur, opts) { return '<div class="seg" id="' + id + '">' + opts.map(function (o) { return '<button data-v="' + o[0] + '" class="' + (o[0] === cur ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  var h = '<div class="card" style="max-width:820px">' +
    '<div class="set"><h3>🎁 보너스 단계</h3>' + seg('sBonus', st.bonus || 'after8', [['after8', '8단계를 깨면 열기'], ['open', '모두 열기'], ['closed', '닫기']]) + '</div>' +
    '<div class="set"><h3>🧪 자유 설계 실험실</h3>' + seg('sLab', st.sandbox || 'after3', [['after3', '3단계를 깨면 열기'], ['after8', '8단계를 깨면 열기'], ['open', '모두 열기'], ['closed', '닫기']]) + '</div>' +
    '<div class="set"><h3>🏫 반 목록</h3><input id="sCls" style="width:100%" value="' + esc((T.room.classes || []).join(',')) + '"></div>' +

    '<div class="row" style="margin-top:16px"><button class="btn y" id="sSave">저장하기</button><span class="small">학생 화면에는 지도를 다시 열 때 반영돼요.</span></div>' +
    '<div class="set" style="margin-top:22px"><h3>📌 학생 화면에서 선생님 모드</h3><p class="small">학생 화면 첫 화면의 [선생님] 버튼 → (방 코드) + 선생님 비밀번호로 들어가면 모든 단계가 열리고 단계마다 [예시 정답] 버튼이 생겨요. 선생님 기록은 랭킹에 들어가지 않아요.</p></div></div>';
  $('main').innerHTML = h;
  ['sBonus', 'sLab'].forEach(function (id) { $(id).querySelectorAll('button').forEach(function (b) { b.onclick = function () { $(id).querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; }); });
  $('sSave').onclick = function () {
    var patch = { settings: { bonus: $('sBonus').querySelector('.on').dataset.v, sandbox: $('sLab').querySelector('.on').dataset.v },
      classes: $('sCls').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean) };
    DB.updateRoom(T.code, patch).then(function () {
      T.room.settings = patch.settings; T.room.classes = patch.classes;
      toast('저장했어요!');
    }, function () { toast('저장하지 못했어요. 연결을 확인해 주세요.'); });
  };
}
// ---------- 갤러리 관리 ----------
function tSandbox(c) {
  var W = c.W, up = c.slope ? 2 : 0, lv = { W: W, hR: up, water: c.low ? -8 : -6, yMax: c.towers ? 8 : 5, anchors: [[0, 0], [W, up]], rocks: [], towers: [] };
  if (c.low) lv.anchors.push([0, -1, { g: 'soil' }], [W, -1 + up, { g: 'soil' }], [0, -2, { g: 'gravel' }], [W, -2 + up, { g: 'gravel' }], [0, -3, { g: 'rock' }], [W, -3 + up, { g: 'rock' }]);
  if (c.rock && W >= 8) { var m = W / 2; lv.rocks.push({ x1: m - 1, x2: m + 1, top: -2 }); lv.anchors.push([m - 1, -2], [m + 1, -2]); }
  if (c.towers && W >= 10) { var t = Math.round(W / 4); lv.towers.push({ x: t, top: 7 }, { x: W - t, top: 7 }); lv.anchors.push([t, 7], [W - t, 7]); }
  return lv;
}
function renderGal() {
  $('main').innerHTML = '<p class="small">학생들이 실험실에서 올린 다리예요. <b>숨기기</b>는 학생에게 안 보이게(올린 학생에게는 \'선생님이 숨김\' 표시), <b>지우기</b>는 완전히 삭제해요. 선생님 예시 작품은 학생 화면 [선생님] 모드의 실험실에서 올릴 수 있고, 맨 위에 고정돼요.</p><div id="galList" style="margin-top:10px">불러오는 중…</div>';
  DB.listWorks(T.code).then(function (ws) {
    ws.sort(function (a, b) { return b.created - a.created; });
    if (!ws.length) { $('galList').textContent = '아직 올라온 작품이 없어요.'; return; }
    $('galList').innerHTML = '<div class="minis" style="grid-template-columns:repeat(4,1fr)">' + ws.map(function (w) {
      var hc = Object.keys(w.hearts || {}).filter(function (k) { return w.hearts[k]; }).length;
      return '<div class="mini" style="text-align:left' + (w.hidden ? ';opacity:.55' : '') + '"><canvas data-w="' + esc(w.wid) + '"></canvas><b>' + esc(w.title) + '</b>' + (w.hidden ? ' <span class="small">(숨김)</span>' : '') + '<br><span class="small">' + (w.teacher ? '👩‍🏫 선생님' : esc(w.cls) + ' ' + esc(w.nick)) + ' · ❤️ ' + hc + '</span><br><span class="small">“' + esc(w.msg || '') + '”</span>' +
        '<div class="row" style="margin-top:6px"><button class="btn o sm" data-h="' + esc(w.wid) + '">' + (w.hidden ? '보이기' : '숨기기') + '</button><button class="btn r sm" data-d="' + esc(w.wid) + '">지우기</button></div></div>';
    }).join('') + '</div>';
    document.querySelectorAll('#galList canvas').forEach(function (c) { var w = ws.filter(function (x) { return x.wid === c.dataset.w; })[0]; drawMini(c, tSandbox(w.cfg || { W: 12 }), w.design || [], true); });
    document.querySelectorAll('[data-h]').forEach(function (b) { b.onclick = function () { var w = ws.filter(function (x) { return x.wid === b.dataset.h; })[0]; DB.setWork(T.code, w.wid, { hidden: !w.hidden }).then(renderGal); }; });
    document.querySelectorAll('[data-d]').forEach(function (b) { twoClick(b, '한 번 더!', function () { DB.deleteWork(T.code, b.dataset.d).then(function () { toast('지웠어요'); renderGal(); }); }); });
  });
}
// 처음 열면: 이미 교사 계정으로 로그인돼 있으면 바로 현황판
$('app').innerHTML = '<p style="padding:40px;text-align:center">불러오는 중…</p>';
DB.ready.then(function () { if (DB.isTeacher()) home(); else loginView(); });
