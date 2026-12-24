// ===== 교량설계사무소: 직급 · 의뢰서 · 수습 과제(튜토리얼) =====
var JOBS = [[0, '수습'], [5, '사원'], [11, '대리'], [17, '과장'], [23, '책임'], [28, '수석']];
function totalStars(P) { var t = 0; LEVELS.forEach(function (lv) { var g = P.levels[lv.id]; if (g) t += g.stars; }); return t; }
function jobOf(P) { var s = totalStars(P), j = JOBS[0][1]; JOBS.forEach(function (x) { if (s >= x[0]) j = x[1]; }); return j; }
function jobLabel(P) { return jobOf(P) + ' 설계사'; }
function nextJob(P) { var s = totalStars(P); for (var i = 0; i < JOBS.length; i++) if (JOBS[i][0] > s) return { name: JOBS[i][1], need: JOBS[i][0] - s }; return null; }

// 그림: img/ 폴더 → GitHub 캐릭터 저장소 → 이모지 순으로
var GK_REMOTE = 'https://zzzzang78.github.io/gigakong/img/';
function imgTag(name, cls, alt) {
  return '<img class="' + (cls || '') + '" alt="' + (alt || '') + '" src="img/' + name + '.png" onerror="imgFallback(this,\'' + name + '\')">';
}
function imgFallback(el, name) {
  if (!el.dataset.r) { el.dataset.r = '1'; el.src = GK_REMOTE + name + '.png'; return; }
  var d = document.createElement('div'); d.className = el.className + ' emoji'; d.textContent = name.indexOf('kong') === 0 ? '🐵' : '🙂'; el.replaceWith(d);
}

// ---------- 의뢰서 ----------
function showBrief(lv, onAccept) {
  var c = lv.client; if (!c) { if (onAccept) onAccept(); return; }
  var veh = vehLabel(lv.vehicle);
  var h = '<div class="brief"><div class="bhead"><span>📄 교량 설계 의뢰서</span><span class="bno">' + (lv.bonus ? '보너스 ' + lv.label : '의뢰 No. ' + ('00' + lv.id).slice(-3)) + '</span></div>' +
    '<div class="bbody">' + imgTag(c.img, 'bclient', c.name) + '<div class="btxt"><div class="brow"><b>의뢰인</b> ' + c.name + '</div><div class="brow"><b>장소</b> ' + c.place + '</div>' +
    '<p class="req">“' + c.req + '”</p></div></div>' +
    '<table class="bt"><tr><th>건널 폭</th><td>' + mtxt(lv.W) + (lv.hR ? ' (오르막 ' + mtxt(lv.hR) + ')' : '') + '</td><th>건널 차</th><td>' + veh + '</td></tr>' +
    '<tr><th>공사비 한도</th><td><b>' + won(lv.budget) + '</b></td><th>평가 기준</th><td>⭐⭐⭐ ' + won(lv.star3) + ' 이하<br>⭐⭐ ' + won(lv.star2) + ' 이하</td></tr>' +
    (c.note ? '<tr><th>현장 조건</th><td colspan="3">' + c.note + '</td></tr>' : '') + '</table>' +
    (lv.real ? '<p class="small" style="margin:8px 2px 0">🌉 <b>실제 다리 이야기</b> · ' + lv.real + '</p>' : '') +
    '<p class="small" style="margin:4px 2px 0;color:#8a7a66">📏 축척: 격자 한 칸 = 10m · 차는 잘 보이게 크게 그렸어요.</p>' +
    '<div class="btns"><button class="btn y" id="bOk">의뢰 수락! 설계 시작 ✍️</button></div></div>';
  showModal(h);
  $('bOk').onclick = function () { hideModal(); var P = rec(); P.seen = P.seen || {}; if (!P.seen[lv.id]) { P.seen[lv.id] = 1; saveP(); } if (onAccept) onAccept(); };
}

// ---------- 수습 과제 ----------
function hasMem(m, p, q) { return S.design.some(function (d) { return d.m === m && sameMem(d, p, q); }); }
var TUT_STEPS = [
  { say: '반가워! 나는 <b>기가콩 교량설계사무소</b> 팀장 기가콩이야. 연습으로 짧은 다리를 같이 만들어 보자!<br>먼저 아래 <b>도로</b> 버튼을 눌러 봐.', hl: '.mat[data-m="road"]', done: function () { return S.tool === 'road'; } },
  { say: '왼쪽 빨간 점은 다리를 땅에 붙잡아 주는 <b>지점</b>이야. 지점을 <b>클릭</b>하고, <b>노란 점선 끝</b>을 클릭해 봐! (눌러서 끌어도 돼)', ghost: [[0, 0], [2, 0]], done: function () { return hasMem('road', [0, 0], [2, 0]); } },
  { say: '잘했어! 방금 놓은 선이 <b>부재</b>, 부재 끝의 흰 점이 <b>절점</b>이야. 이어서 <b>오른쪽 지점</b>을 클릭해!', ghost: [[2, 0], [4, 0]], done: function () { return hasMem('road', [2, 0], [4, 0]); } },
  { say: '도로가 이어졌어! 이대로 괜찮을까? <b>시험하기</b>를 눌러 보자.', hl: '#testBtn', done: function () { return S.mode === 'test'; } },
  { say: '부재 색을 잘 봐! <b style="color:#1f5fd1">파랑</b>은 당기는 힘(인장), <b style="color:#d62f2f">빨강</b>은 누르는 힘(압축)이야.', done: function () { return S.res && !S.res.ok; } },
  { say: '앗, 도로만 놓았더니 가운데가 처지면서 <b>끊어졌어!</b> <b>설계로 돌아가기</b>를 눌러 고쳐 보자.', face: 'shock', hl: '#testBtn', done: function () { return S.mode === 'design'; } },
  { say: '도로를 받쳐 줄 <b>삼각형</b>을 만들 거야. <b>나무</b> 버튼을 눌러!', hl: '.mat[data-m="wood"]', done: function () { return S.tool === 'wood'; } },
  { say: '왼쪽 지점을 클릭하고, 위쪽 <b>노란 점선 끝</b>을 클릭! 절점은 격자 위 어디에나 새로 만들 수 있어.', ghost: [[0, 0], [2, 1]], done: function () { return hasMem('wood', [0, 0], [2, 1]); } },
  { say: '이어서 <b>오른쪽 지점</b>을 클릭! (부재가 끝점에서 계속 이어져)', ghost: [[2, 1], [4, 0]], done: function () { return hasMem('wood', [2, 1], [4, 0]); } },
  { say: '마지막으로 <b>꼭대기 절점</b>을 클릭하고 <b>가운데 절점</b>을 클릭하면 <b>삼각형 두 개</b> 완성! (이어 그리기를 멈추려면 빈 곳 클릭이나 Esc)', ghost: [[2, 1], [2, 0]], done: function () { return hasMem('wood', [2, 0], [2, 1]); } },
  { say: '틀렸을 땐 <b>되돌리기</b>(Ctrl+Z)나 <b>지우개</b>로 고치면 돼. 다음부터는 <b>🛣️ 도로 깔기</b> 버튼으로 도로를 한 번에 깔 수 있어. 자, 다시 <b>시험하기</b>!', hl: '#testBtn', done: function () { return S.mode === 'test'; } },
  { say: '이번엔 삼각형이 힘을 나눠 받고 있어. 끝까지 지켜보자!', done: function () { return S.res && S.res.ok; } }
];
function openTutorial() {
  stopTest(true); $('levels').classList.remove('show');
  S.li = -2; S.lv = TUTORIAL; S.tut = { step: -1 };
  S.design = []; S.hist = []; S.fut = []; S.failMark = -1; S.mode = 'design'; S.res = null; S.quiz = null;
  $('lvName').textContent = '🎓 따라 하기 연습';
  $('labBtn').style.display = 'none'; $('briefBtn').style.display = 'none';
  document.querySelectorAll('.mat').forEach(function (b) { b.classList.remove('ban'); });
  setTool('steel');
  resize(); refresh(); tutGo(0);
}
function tutGo(i) {
  S.tut.step = i;
  document.querySelectorAll('.tut-hl').forEach(function (e) { e.classList.remove('tut-hl'); });
  var st = TUT_STEPS[i]; if (!st) return;
  if (st.hl) { var e = document.querySelector(st.hl); if (e) e.classList.add('tut-hl'); }
  say('<span class="tstep">따라 하기 ' + (i + 1) + ' / ' + TUT_STEPS.length + '</span><br>' + st.say, st.face || (i === 0 ? 'hello' : 'idea'), [['건너뛰기', tutSkip]]);
}
function tutTick() {
  if (!S.tut || S.tut.step < 0) return;
  var st = TUT_STEPS[S.tut.step];
  if (st && st.done()) { if (S.tut.step + 1 < TUT_STEPS.length) tutGo(S.tut.step + 1); else S.tut.step = 99; }
}
function tutEnd() { S.tut = null; document.querySelectorAll('.tut-hl').forEach(function (e) { e.classList.remove('tut-hl'); }); }
function tutSkip() {
  if (S.tut && S.tut.skip !== 1) { S.tut.skip = 1; say('정말 건너뛸까? 이미 해 봤다면 괜찮아. 한 번 더 누르면 건너뛰어!', 'think', [['건너뛰기', tutSkip], ['계속하기', function () { S.tut.skip = 0; tutGo(S.tut.step); }]]); return; }
  finishTutorial(true);
}
function finishTutorial(skipped) {
  tutEnd(); var P = normP(rec()), first = !P.tutorial; P.tutorial = true; saveP(); checkBadges(); if (first) addCoins(100, '입사 축하금');
  stopTest(true);
  showModal('<div style="text-align:center">' + imgTag('kong_09_thumb', 'mhero') + '<h2>🎓 따라 하기 연습 ' + (skipped ? '건너뜀' : '끝!') + '</h2>' +
    '<p>이제 <b>기가콩 교량설계사무소</b>의 정식 설계사야!<br>의뢰서를 받고, 예산 안에서 튼튼한 다리를 설계해 줘.</p>' +
    '<div class="concept" style="text-align:left">📌 기억하기<br>· 선 = <b>부재</b>, 부재가 만나는 점 = <b>절점</b>, 빨간 점 = <b>지점</b><br>· 점을 <b>클릭 → 클릭</b>(또는 끌기)해서 부재를 놓는다<br>· <b style="color:#d62f2f">빨강 = 압축(누르는 힘)</b>, <b style="color:#1f5fd1">파랑 = 인장(당기는 힘)</b><br>· <b>삼각형</b>은 모양이 잘 변하지 않는다</div>' +
    '<div class="btns"><button class="btn y" id="tDone">첫 의뢰 받으러 가기 ▶</button></div></div>');
  $('tDone').onclick = function () { hideModal(); openLevel(0); };
}

// ---------- 📒 개념 카드 ----------
var CONCEPTS = [
  { t: '부재', s: '다리를 이루는 <b>막대 하나하나</b>. 도로·나무·강철·케이블이 모두 부재예요.', svg: '<line x1="15" y1="55" x2="105" y2="25" stroke="#c08a4d" stroke-width="9" stroke-linecap="round"/>' },
  { t: '절점', s: '부재와 부재가 <b>만나서 연결되는 점</b>. 힘이 이 점을 통해 다른 부재로 전해져요.', svg: '<line x1="15" y1="60" x2="60" y2="20" stroke="#c08a4d" stroke-width="8" stroke-linecap="round"/><line x1="105" y1="60" x2="60" y2="20" stroke="#c08a4d" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="20" r="8" fill="#fff" stroke="#2b6cb0" stroke-width="4"/>' },
  { t: '지점', s: '다리를 <b>땅에 붙잡아 주는 점</b>(빨간 점). 다리의 무게를 땅으로 전해요.', svg: '<rect x="0" y="50" width="120" height="20" fill="#b07a46"/><polygon points="60,30 46,50 74,50" fill="#e5484d" stroke="#7a1f22" stroke-width="2"/><circle cx="60" cy="30" r="8" fill="#e5484d" stroke="#7a1f22" stroke-width="2"/>' },
  { t: '하중', s: '다리가 받는 <b>무게</b>. 차·트럭 무게와 다리 자신의 무게가 있어요.', svg: '<rect x="10" y="52" width="100" height="8" fill="#4a4a52"/><rect x="38" y="22" width="44" height="22" rx="6" fill="#e5484d"/><path d="M60 0 v18" stroke="#333" stroke-width="4"/><polygon points="60,22 53,12 67,12" fill="#333"/>' },
  { t: '압축', s: '부재를 <b>누르는 힘</b>. 부재가 짧아지려고 해요. 화면에서 <b style="color:#d62f2f">빨강</b>.', svg: '<rect x="30" y="32" width="60" height="14" rx="4" fill="#d62f2f"/><polygon points="26,39 8,30 8,48" fill="#333"/><polygon points="94,39 112,30 112,48" fill="#333"/>' },
  { t: '인장', s: '부재를 <b>당기는 힘</b>. 부재가 늘어나려고 해요. 화면에서 <b style="color:#1f5fd1">파랑</b>.', svg: '<rect x="30" y="32" width="60" height="14" rx="4" fill="#1f5fd1"/><polygon points="6,39 24,30 24,48" fill="#333"/><polygon points="114,39 96,30 96,48" fill="#333"/>' },
  { t: '트러스', s: '부재를 <b>삼각형</b>으로 이어 만든 구조. 모양이 잘 변하지 않아요.', svg: '<path d="M10 60 L110 60 M10 60 L35 20 L60 60 L85 20 L110 60 M35 20 L85 20" stroke="#c08a4d" stroke-width="6" fill="none" stroke-linejoin="round"/>' },
  { t: '무력부재', s: '힘을 <b>거의 받지 않는 부재</b>. 시험 뒤 <b style="color:#6b7280">회색 점선</b>으로 보여요. 빼면 돈을 아끼지만, 실제 다리에선 흔들림을 막으려고 남겨 두기도 해요.', svg: '<path d="M10 60 L60 15 L110 60 M10 60 L110 60" stroke="#c08a4d" stroke-width="6" fill="none" stroke-linejoin="round"/><line x1="60" y1="60" x2="60" y2="15" stroke="#8a8f98" stroke-width="5" stroke-dasharray="6 5"/><text x="70" y="44" font-size="14" font-weight="800" fill="#6b7280">0</text>' },
  { t: '아치·케이블', s: '<b>아치</b>는 주로 압축으로, <b>케이블</b>은 인장으로만 다리를 받쳐요.', svg: '<path d="M10 62 Q60 0 110 62" stroke="#7f93a8" stroke-width="7" fill="none"/><path d="M60 5 L20 50 M60 5 L100 50" stroke="#333" stroke-width="2"/>' },
  { t: '재료의 성질', s: '<b>강철</b>은 압축·인장 모두 강하고, <b>콘크리트</b>는 압축엔 강하지만 인장엔 약해요. <b>케이블</b>은 인장만!', svg: '<rect x="8" y="14" width="28" height="44" rx="3" fill="#a39d92"/><text x="22" y="70" font-size="9" text-anchor="middle">콘크리트</text><line x1="60" y1="14" x2="60" y2="58" stroke="#7f93a8" stroke-width="9"/><text x="60" y="70" font-size="9" text-anchor="middle">강철</text><line x1="98" y1="10" x2="98" y2="58" stroke="#3b3b3b" stroke-width="3"/><text x="98" y="70" font-size="9" text-anchor="middle">케이블</text>' },
  { t: '하부 구조 (교대·교각·기초)', s: '다리는 차를 받치는 <b>상부 구조</b>와, 그 무게를 땅으로 전하는 <b>하부 구조</b>로 나뉘어요. <b>교대</b>는 다리 양 끝, <b>교각</b>은 가운데 기둥, <b>기초</b>는 그 아래 땅속 부분이에요. 기초는 <b>단단한 암반</b>까지 깊이 박을수록 튼튼해요. 현수교는 큰 케이블을 땅에 묶는 거대한 콘크리트 덩어리 <b>앵커리지</b>가 있어요.', svg: '<rect x="0" y="40" width="22" height="34" fill="#b9a98f"/><rect x="98" y="40" width="22" height="34" fill="#b9a98f"/><rect x="22" y="34" width="76" height="6" fill="#4a4a52"/><rect x="56" y="40" width="8" height="22" fill="#a39d92"/><rect x="50" y="62" width="20" height="8" fill="#7d7468"/><rect x="14" y="30" width="10" height="12" fill="#c0392b"/><rect x="96" y="30" width="10" height="12" fill="#c0392b"/><text x="11" y="27" font-size="8" text-anchor="middle">교대</text><text x="60" y="80" font-size="8" text-anchor="middle">교각·기초</text>' }
];
function showConcepts() {
  var h = '<h2>📒 개념 카드</h2><div class="cgrid">' + CONCEPTS.map(function (k) {
    return '<div class="ccard"><svg viewBox="0 0 120 70">' + k.svg + '</svg><b>' + k.t + '</b><span>' + k.s + '</span></div>';
  }).join('') + '</div><div class="btns"><button class="btn" onclick="hideModal()">닫기</button></div>';
  showModal(h);
}
