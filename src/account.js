// ===== 로그인 · 저장 동기화 · 랭킹 · 배지 =====
var ACC = { code: '', id: '', room: null, practice: false, teacher: false, P: null, timer: 0, status: '' };

function emptyP(info) { return { cls: info.cls, kind: info.kind, no: info.no, nick: info.nick, levels: {}, drafts: {}, badges: {}, stats: { tests: {}, fails: 0, lab: 0 }, sandbox: null, updated: 0, coins: 0, owned: ['c_red', 'k_sedan'], car: { kind: 'sedan', color: 'red' }, quizOK: {} }; }
function mergeP(a, b) {     // 두 기록 중 더 좋은 것을 합침
  if (!a) return b; if (!b) return a;
  var out = JSON.parse(JSON.stringify(a.updated >= b.updated ? a : b)), other = a.updated >= b.updated ? b : a;
  Object.keys(other.levels || {}).forEach(function (id) {
    var o = other.levels[id], m = out.levels[id];
    if (!m || o.stars > m.stars || (o.stars === m.stars && o.cost < m.cost)) out.levels[id] = o;
  });
  Object.keys(other.badges || {}).forEach(function (k) { if (!out.badges[k]) out.badges[k] = other.badges[k]; });
  Object.keys(other.drafts || {}).forEach(function (k) { if (!out.drafts[k]) out.drafts[k] = other.drafts[k]; });
  out.stats = out.stats || { tests: {}, fails: 0, lab: 0 };
  if (other.tutorial) out.tutorial = true;
  out.owned = out.owned || []; (other.owned || []).forEach(function (k) { if (out.owned.indexOf(k) < 0) out.owned.push(k); });
  out.quizOK = out.quizOK || {}; Object.keys(other.quizOK || {}).forEach(function (k) { out.quizOK[k] = 1; });
  out.seen = out.seen || {}; Object.keys(other.seen || {}).forEach(function (k) { out.seen[k] = 1; });
  var os = other.stats || {};
  out.stats.fails = Math.max(out.stats.fails || 0, os.fails || 0); out.stats.lab = Math.max(out.stats.lab || 0, os.lab || 0);
  Object.keys(os.tests || {}).forEach(function (k) { out.stats.tests[k] = Math.max(out.stats.tests[k] || 0, os.tests[k]); });
  return out;
}
function localKey() { return 'kongbridge_p_' + (ACC.practice ? 'PRACTICE' : ACC.code) + '_' + ACC.id; }
function localLoad() { try { return JSON.parse(localStorage.getItem(localKey())); } catch (e) { return null; } }
function localSave() { try { localStorage.setItem(localKey(), JSON.stringify(ACC.P)); } catch (e) {} }

function recentList() { try { return JSON.parse(localStorage.getItem('kongbridge_recent')) || []; } catch (e) { return []; } }
function addRecent(r) {
  var l = recentList().filter(function (x) { return !(x.code === r.code && x.id === r.id); });
  l.unshift(r); l = l.slice(0, 6);
  try { localStorage.setItem('kongbridge_recent', JSON.stringify(l)); } catch (e) {}
}

function setSaveStatus(s) {
  ACC.status = s;
  var el = document.getElementById('saveSt'); if (!el) return;
  var map = { local: ['💻 이 노트북에만 저장', '#fff'], wait: ['⏳ 곧 저장돼요', '#fff3c4'], saving: ['⏳ 저장 중…', '#fff3c4'], ok: ['☁️ 저장됨', '#d3f9d8'], off: ['📴 연결 대기 (나중에 저장)', '#ffe3e3'], teacher: ['👩‍🏫 선생님 (기록 안 함)', '#fff'] };
  var v = map[s] || map.local; el.textContent = v[0]; el.style.background = v[1];
  var td = document.getElementById('tDash'); if (td) td.style.display = s === 'teacher' ? '' : 'none';
}

function boardSummary(P) {
  var lv = {}, stars = 0, main = 0;
  Object.keys(P.levels).forEach(function (id) { var g = P.levels[id]; lv[id] = [g.stars, g.cost, g.ts || 0]; stars += g.stars; if (+id <= 8) main++; });
  return { nick: P.nick, cls: P.cls, kind: P.kind, no: P.no, stars: stars, cleared: main, lv: lv, bd: Object.keys(P.badges || {}).length, coins: P.coins || 0, last: Date.now() };
}

function saveP() {
  ACC.P.updated = Date.now();
  localSave();
  if (ACC.teacher) { setSaveStatus('teacher'); return; }
  if (ACC.practice) { setSaveStatus('local'); return; }
  setSaveStatus('wait');
  clearTimeout(ACC.timer);
  ACC.timer = setTimeout(pushRemote, 1500);
}
function pushRemote() {
  if (!ACC.code || ACC.practice || ACC.teacher) return;
  setSaveStatus('saving');
  var done = false, P = ACC.P;
  var t = setTimeout(function () { if (!done) setSaveStatus('off'); }, 5000);
  Promise.all([
    DB.setStudent(ACC.code, ACC.id, { cls: P.cls, kind: P.kind, no: P.no, nick: P.nick, data: JSON.stringify(P), updated: P.updated }),
    DB.setBoard(ACC.code, ACC.id, boardSummary(P))
  ]).then(function () { done = true; clearTimeout(t); setSaveStatus('ok'); })
    .catch(function () { done = true; clearTimeout(t); setSaveStatus('off'); });
}
window.addEventListener('online', function () { if (ACC.status === 'off') pushRemote(); });
setInterval(function () { if (ACC.status === 'off') pushRemote(); }, 20000);

function studentId(kind, cls, no) { return kind === '개인' ? String(no).trim() : cls + '-' + no + '모둠'; }

// 로그인: 성공하면 ACC.P를 채움
function autoNick(f) { var n = String(f.no || '').trim(); return f.kind === '모둠' ? n + '모둠' : n; }
function doLogin(f) {
  var code = f.code.trim().toUpperCase();
  if (!code) return Promise.reject('방 코드를 입력해 주세요.');
  if (f.kind === '개인' && !/^\d{3,6}$/.test(String(f.no).trim())) return Promise.reject('학번을 숫자로 입력해 주세요. (예: 20315)');
  if (!/^\d{4}$/.test(f.pin)) return Promise.reject('PIN은 숫자 4자리예요.');
  return DB.getRoom(code).then(function (room) {
    if (!room) throw '그런 방 코드가 없어요. 선생님께 방 코드를 다시 확인해 주세요.';
    var id = studentId(f.kind, f.cls, f.no);
    return DB.getStudent(code, id).then(function (st) {
      var ph = hashOf(code + '|' + id + '|' + f.pin);
      if (st && st.pinHash && st.pinHash !== ph) throw 'PIN이 달라요. 잊어버렸다면 선생님께 PIN 초기화를 부탁해요.';
      ACC.code = code; ACC.id = id; ACC.room = room; ACC.practice = false; ACC.teacher = false;
      if (DB.isTeacher()) DB.teacherSignOut();
      var remote = null; try { remote = st && st.data ? JSON.parse(st.data) : null; } catch (e) {}
      var P = mergeP(remote, localLoad()) || emptyP({ cls: f.cls, kind: f.kind, no: String(f.no).trim(), nick: autoNick(f) });
      P.nick = autoNick(f); P.cls = f.cls; P.kind = f.kind; P.no = String(f.no).trim();
      ACC.P = P;
      addRecent({ code: code, cls: f.cls, kind: f.kind, no: P.no, nick: P.nick, id: id });
      return DB.setStudent(code, id, { pinHash: ph, cls: P.cls, kind: P.kind, no: P.no, nick: P.nick, data: JSON.stringify(P), updated: Date.now() })
        .then(function () { return DB.setBoard(code, id, boardSummary(P)); })
        .then(function () { setSaveStatus('ok'); }, function () { setSaveStatus('off'); });
    });
  });
}
function practiceLogin(f) {
  ACC.practice = true; ACC.teacher = false; ACC.code = ''; ACC.room = null;
  if (DB.isTeacher()) DB.teacherSignOut();
  ACC.id = f.kind === '개인' ? 'p' + (String(f.no).trim() || '0') : f.cls + '-' + f.no + '모둠';
  ACC.P = localLoad() || emptyP({ cls: f.cls, kind: f.kind, no: String(f.no).trim(), nick: autoNick(f) || '연습' });
  if (autoNick(f)) ACC.P.nick = autoNick(f);
  setSaveStatus('local');
  return Promise.resolve();
}
function teacherLogin(code, pw) {
  // 선생님 모드: 교사 계정으로 로그인(서버가 비밀번호 확인). 방은 첫 화면 방 코드 → 교사용에서 마지막으로 연 방 순으로 자동 연결
  if (!pw) return Promise.reject('비밀번호를 넣어 주세요.');
  return DB.teacherSignIn(pw, false).then(function () { return teacherEnter(code); });
}
function teacherEnter(code) {
  code = (code || '').trim().toUpperCase();
  if (!code) { try { code = localStorage.getItem('kongbridge_t_last') || ''; } catch (e) {} }
  function asTeacher(room) {
    ACC.code = room ? code : ''; ACC.room = room; ACC.practice = !room; ACC.teacher = true; ACC.id = '__teacher__';
    var P = normP(localLoad() || emptyP({ cls: '선생님', kind: '선생님', no: '', nick: '선생님' }));
    P.tutorial = true;
    LEVELS.forEach(function (lv) {     // 모든 단계 ⭐⭐⭐ (예시 정답 기준)
      var g = P.levels[lv.id];
      if (!g || g.stars < 3) P.levels[lv.id] = { stars: 3, cost: designCost(lv.solution, lv), design: JSON.parse(JSON.stringify(lv.solution)), at: '선생님', ts: 0 };
    });
    P.owned = CAR_KINDS.map(function (k) { return 'k_' + k.id; }).concat(CAR_COLORS.map(function (k) { return 'c_' + k.id; }));
    ACC.P = P; localSave(); setSaveStatus('teacher');
  }
  if (!code) { asTeacher(null); return Promise.resolve(); }
  return DB.getRoom(code).then(function (room) { asTeacher(room || null); }, function () { asTeacher(null); });
}
function refreshRoom() {
  if (!ACC.code) return Promise.resolve();
  return DB.getRoom(ACC.code).then(function (r) { if (r) ACC.room = r; }, function () {});
}
function roomSetting(k, def) { return (ACC.room && ACC.room.settings && ACC.room.settings[k]) || def; }

// ---- 랭킹 ----
function rankingFor(levelId, scope) {
  if (!ACC.code) return Promise.resolve(null);
  return DB.getBoard(ACC.code).then(function (b) {
    var rows = [];
    Object.keys(b.s || {}).forEach(function (id) {
      var e = b.s[id]; if (!e || e.teacher) return;
      var g = e.lv && e.lv[levelId]; if (!g) return;
      if (scope === 'cls' && e.cls !== ACC.P.cls) return;
      rows.push({ id: id, nick: e.nick, cls: e.cls, kind: e.kind, stars: g[0], cost: g[1], ts: g[2] || 0 });
    });
    rows.sort(function (a, b) { return b.stars - a.stars || a.cost - b.cost || a.ts - b.ts; });
    return rows;
  });
}

// ---- 배지 ----
var BADGES = [
  { id: 'trainee', ic: '🎓', name: '연습 완료', desc: '따라 하기 연습을 마쳤어요' },
  { id: 'first_clear', ic: '🌉', name: '첫 준공', desc: '처음으로 다리를 준공했어요' },
  { id: 'first_fail', ic: '💥', name: '무너져도 괜찮아', desc: '처음으로 다리가 무너졌어요. 실패도 공부!' },
  { id: 'triangle', ic: '🔺', name: '삼각형 박사', desc: '1~3단계 모두 별 3개' },
  { id: 'thrifty', ic: '💰', name: '알뜰 건축가', desc: '예산의 75% 이하로 단계 깨기' },
  { id: 'nosteel', ic: '🌲', name: '강철 없이도', desc: '4단계 이후 단계를 강철 없이 깨기' },
  { id: 'arch', ic: '🌈', name: '아치 장인', desc: '6단계 별 3개' },
  { id: 'cable', ic: '🎗️', name: '케이블 마스터', desc: '7단계 별 3개' },
  { id: 'truck', ic: '🚚', name: '트럭도 문제없어', desc: '8단계 깨기' },
  { id: 'allclear', ic: '🏆', name: '모든 의뢰 완료', desc: '1~8단계 모두 깨기' },
  { id: 'perfect', ic: '🌟', name: '완벽주의자', desc: '1~8단계 모두 별 3개' },
  { id: 'grit', ic: '🔁', name: '끈기왕', desc: '한 단계에서 10번 넘게 시험하기' },
  { id: 'lab', ic: '🧪', name: '실험가', desc: '자유 설계 실험실에서 5번 시험하기' },
  { id: 'bonus', ic: '🎁', name: '보너스 정복', desc: '보너스 단계 4개 모두 깨기' },
  { id: 'top5', ic: '🥇', name: '랭킹 입성', desc: '어느 단계든 우리 반 TOP 5 안에 들기' },
  { id: 'popular', ic: '❤️', name: '인기 설계사', desc: '작품 전시관에서 하트 10개 받기' }
];
function checkBadges(ev) {
  var P = ACC.P, L = P.levels, got = [];
  function st(id) { return L[id] ? L[id].stars : 0; }
  var cond = {
    trainee: !!P.tutorial,
    first_clear: Object.keys(L).length > 0,
    first_fail: P.stats.fails > 0,
    triangle: st(1) === 3 && st(2) === 3 && st(3) === 3,
    thrifty: LEVELS.some(function (lv) { return L[lv.id] && L[lv.id].cost <= lv.budget * 0.75; }),
    nosteel: !!(ev && ev.clearLevel >= 4 && ev.noSteel),
    arch: st(6) === 3, cable: st(7) === 3, truck: st(8) > 0,
    allclear: [1, 2, 3, 4, 5, 6, 7, 8].every(function (i) { return st(i) > 0; }),
    perfect: [1, 2, 3, 4, 5, 6, 7, 8].every(function (i) { return st(i) === 3; }),
    grit: Object.keys(P.stats.tests).some(function (k) { return P.stats.tests[k] > 10; }),
    lab: P.stats.lab >= 5, bonus: st(9) > 0 && st(10) > 0 && st(11) > 0 && st(12) > 0,
    top5: !!(ev && ev.top5),
    popular: !!(ev && ev.hearts >= 10)
  };
  BADGES.forEach(function (b) { if (cond[b.id] && !P.badges[b.id]) { P.badges[b.id] = Date.now(); got.push(b); } });
  if (got.length) { if (typeof addCoins === 'function') addCoins(50 * got.length, '배지'); saveP(); got.forEach(function (b, i) { setTimeout(function () { toast(b.ic + ' 배지 획득! <b>' + b.name + '</b>'); }, i * 1400); }); }
  return got;
}

function toast(html) {
  var t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html;
  t.style.top = (70 + document.querySelectorAll('.toast').length * 54) + 'px';
  document.body.appendChild(t);
  setTimeout(function () { t.classList.add('show'); }, 10);
  setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 400); }, 2600);
}
