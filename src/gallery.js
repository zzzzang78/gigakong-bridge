// ===== 실험실 다리 갤러리 =====
var STICKERS = [{ id: 'strong', ic: '💪', name: '튼튼해요' }, { id: 'cheap', ic: '💰', name: '알뜰해요' }, { id: 'cool', ic: '🎨', name: '멋져요' }, { id: 'smart', ic: '🧠', name: '기발해요' }];
var GAL = { works: [], cls: '전체', sort: 'hot', armed: '' };
function myWid(slot) { return ACC.teacher ? 'w_teacher_' + slot : 'w_' + ACC.id.replace(/[^\w가-힣-]/g, '_') + '_' + slot; }
function heartCount(w) { var n = 0; Object.keys(w.hearts || {}).forEach(function (k) { if (w.hearts[k]) n++; }); return n; }
function stickerCount(w, sid) { var n = 0; Object.keys(w.stickers || {}).forEach(function (k) { if (w.stickers[k] === sid) n++; }); return n; }

// 실험 성공 → 전시관에 올리기
function postWork() {
  if (!ACC.code) { toast('방 코드로 들어와야 전시관에 올릴 수 있어요'); return; }
  var lv = L(); if (!lv.sandbox || !S.res || !S.res.ok) return;
  DB.listWorks(ACC.code).then(function (ws) {
    var mine = ws.filter(function (w) { return w.owner === ACC.id; }).sort(function (a, b) { return (a.created || 0) - (b.created || 0); });
    var slot = [1, 2, 3].filter(function (s) { return !mine.some(function (w) { return w.wid === myWid(s); }); })[0];
    var replaceNote = '';
    if (!slot) { slot = +mine[0].wid.split('_').pop(); replaceNote = '<p class="small" style="color:#d62f2f">이미 3개를 올렸어요. 가장 오래된 「' + esc(mine[0].title) + '」 자리에 올라가요.</p>'; }
    showModal('<h2>🖼️ 전시관에 올리기</h2><p class="small">' + mtxt(lv.W) + ' · ' + vehLabel(lv.vehicle) + ' · 공사비 ' + won(designCost(S.design, L())) + '</p>' + replaceNote +
      '<div class="field"><label>다리 이름 (20자)</label><input type="text" id="wTitle" maxlength="20" style="width:100%" placeholder="예) 무지개 아치교"></div>' +
      '<div class="field"><label>한마디 (40자)</label><input type="text" id="wMsg" maxlength="40" style="width:100%" placeholder="예) 아치로 압축을 나눠 받게 했어요!"></div>' +
      '<p class="small">친구들이 모두 볼 수 있어요. 바르고 고운 말을 써 주세요 🙂</p><p id="wErr" class="small" style="color:#d62f2f;font-weight:800"></p>' +
      '<div class="btns"><button class="btn y" id="wGo">올리기</button><button class="btn o" onclick="hideModal()">취소</button></div>');
    setTimeout(function () { $('wTitle').focus(); }, 50);
    $('wGo').onclick = function () {
      var title = $('wTitle').value.trim(), msg = $('wMsg').value.trim();
      if (!title) { $('wErr').textContent = '다리 이름을 지어 주세요!'; return; }
      var P = rec(), doc = { owner: ACC.id, nick: P.nick, cls: P.cls, kind: P.kind, teacher: !!ACC.teacher, title: title, msg: msg,
        cfg: rec().sandbox, design: clone(S.design), cost: designCost(S.design, L()), created: Date.now(), hearts: {}, stickers: {}, hidden: false };
      var wid = myWid(slot);
      (replaceNote ? DB.deleteWork(ACC.code, wid) : Promise.resolve()).then(function () { return DB.setWork(ACC.code, wid, doc); })
        .then(function () { hideModal(); toast('🖼️ 전시관에 올렸어요!'); showGallery(); }, function () { $('wErr').textContent = '올리지 못했어요. 연결을 확인해 주세요.'; });
    };
  });
}

// 내 작품이 받은 하트 → 코인 (하트 1개 🪙10, 하루 🪙100까지)
function payHearts(ws) {
  if (ACC.teacher) return;
  var P = normP(rec()), total = 0;
  ws.forEach(function (w) { if (w.owner === ACC.id) total += heartCount(w); });
  P.heartsPaid = P.heartsPaid || 0;
  var today = new Date().toLocaleDateString('ko-KR');
  if (!P.heartDay || P.heartDay.d !== today) P.heartDay = { d: today, amt: 0 };
  var diff = total - P.heartsPaid;
  if (diff > 0) {
    var give = Math.min(diff * 10, 100 - P.heartDay.amt);
    if (give > 0) { P.heartsPaid += give / 10; P.heartDay.amt += give; addCoins(give, '하트 ' + (give / 10) + '개'); }
  }
  if (total >= 10) checkBadges({ hearts: total });
}

function showGallery() {
  if (!ACC.code) { showModal('<h2>🖼️ 작품 전시관</h2><p>전시관은 방 코드로 들어왔을 때 볼 수 있어요.</p><div class="btns"><button class="btn" onclick="hideModal()">닫기</button></div>'); return; }
  showModal('<h2>🖼️ 작품 전시관</h2><p class="small">불러오는 중…</p>');
  DB.listWorks(ACC.code).then(function (ws) { GAL.works = ws; payHearts(ws); renderGallery(); }, function () { $('modal').innerHTML = '<h2>🖼️ 작품 전시관</h2><p>불러오지 못했어요. 연결을 확인해 주세요.</p><div class="btns"><button class="btn" onclick="hideModal()">닫기</button></div>'; });
}
function renderGallery() {
  var classes = (ACC.room && ACC.room.classes) || [];
  var ws = GAL.works.filter(function (w) { return !w.hidden || w.owner === ACC.id || ACC.teacher; });
  var teacherWs = ws.filter(function (w) { return w.teacher; });
  var list = ws.filter(function (w) { return !w.teacher && (GAL.cls === '전체' || w.cls === GAL.cls); });
  list.sort(function (a, b) { return GAL.sort === 'hot' ? (heartCount(b) - heartCount(a) || b.created - a.created) : b.created - a.created; });
  var top = list.slice().sort(function (a, b) { return heartCount(b) - heartCount(a); }).filter(function (w) { return heartCount(w) > 0; }).slice(0, 3).map(function (w) { return w.wid; });
  var h = '<div class="ghead"><h2>🖼️ 작품 전시관</h2><span class="small">실험실에서 차가 건넌 다리만 올라와요. 하트를 받으면 🪙10 (하루 🪙100까지)</span></div>' +
    '<div class="gbar"><div class="chips" id="gCls">' + ['전체'].concat(classes).map(function (c) { return '<button class="' + (c === GAL.cls ? 'on' : '') + '" data-c="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' +
    '<div class="seg small-seg" id="gSort"><button data-v="hot" class="' + (GAL.sort === 'hot' ? 'on' : '') + '">❤️ 인기순</button><button data-v="new" class="' + (GAL.sort === 'new' ? 'on' : '') + '">🆕 최신순</button></div></div>' +
    '<div class="wgrid">' + teacherWs.concat(list).map(function (w) { return workCard(w, top.indexOf(w.wid)); }).join('') + '</div>' +
    (teacherWs.length + list.length ? '' : '<p style="text-align:center;margin:30px">아직 올라온 다리가 없어요. 🧪 실험실에서 멋진 다리를 만들고 첫 번째로 올려 봐!</p>') +
    '<div class="btns"><button class="btn" onclick="hideModal()">닫기</button></div>';
  $('modal').innerHTML = h; $('modal').classList.add('wide');
  document.querySelectorAll('#gCls button').forEach(function (b) { b.onclick = function () { GAL.cls = b.dataset.c; renderGallery(); }; });
  document.querySelectorAll('#gSort button').forEach(function (b) { b.onclick = function () { GAL.sort = b.dataset.v; renderGallery(); }; });
  document.querySelectorAll('.wcard canvas').forEach(function (c) { var w = GAL.works.filter(function (x) { return x.wid === c.dataset.w; })[0]; if (w) drawWorkMini(c, w); });
  document.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function () { workAction(b.dataset.w, b.dataset.act, b.dataset.v, b); }; });
}
function workCard(w, rank) {
  var mine = w.owner === ACC.id, hc = heartCount(w), liked = w.hearts && w.hearts[ACC.id], mySt = w.stickers && w.stickers[ACC.id];
  var badge = w.teacher ? '<span class="wtag t">👩‍🏫 선생님 예시</span>' : rank >= 0 ? '<span class="wtag r">' + ['🥇 인기 1위', '🥈 인기 2위', '🥉 인기 3위'][rank] + '</span>' : '';
  return '<div class="wcard' + (w.teacher ? ' tw' : '') + (w.hidden ? ' hid' : '') + '">' + badge + (w.hidden ? '<span class="wtag h">선생님이 숨김</span>' : '') +
    '<canvas data-w="' + esc(w.wid) + '"></canvas><div class="wt">' + esc(w.title) + '</div>' +
    '<div class="wm">' + (w.msg ? '“' + esc(w.msg) + '”' : '') + '</div>' +
    '<div class="wi">' + (w.teacher ? '선생님' : esc(w.nick) + ' · ' + esc(w.cls)) + ' · ' + (w.cfg ? mtxt(w.cfg.W) + ' ' + VEH_ICON[w.cfg.vehicle || 'car'] : '') + ' · ' + won(w.cost) + '</div>' +
    '<div class="wr"><button class="hbtn' + (liked ? ' on' : '') + '" data-act="heart" data-w="' + esc(w.wid) + '"' + (mine ? ' disabled title="내 작품에는 하트를 못 눌러요"' : '') + '>' + (liked ? '❤️' : '🤍') + ' ' + hc + '</button>' +
    STICKERS.map(function (s) { var n = stickerCount(w, s.id); return '<button class="sbtn' + (mySt === s.id ? ' on' : '') + '" title="' + s.name + '" data-act="sticker" data-v="' + s.id + '" data-w="' + esc(w.wid) + '"' + (mine ? ' disabled' : '') + '>' + s.ic + (n ? ' ' + n : '') + '</button>'; }).join('') + '</div>' +
    '<div class="wr"><button class="btn o sm" data-act="try" data-w="' + esc(w.wid) + '">🔍 직접 시험해 보기</button>' + (mine ? '<button class="btn o sm" data-act="edit" data-w="' + esc(w.wid) + '">✏️</button><button class="btn o sm" data-act="del" data-w="' + esc(w.wid) + '">' + (GAL.armed === w.wid ? '한 번 더!' : '🗑️') + '</button>' : '') + '</div></div>';
}
function workAction(wid, act, v, btn) {
  var w = GAL.works.filter(function (x) { return x.wid === wid; })[0]; if (!w) return;
  if (act === 'heart' || act === 'sticker') {
    if (w.owner === ACC.id) return;
    var patch = {};
    if (act === 'heart') { var on = !(w.hearts && w.hearts[ACC.id]); patch.hearts = {}; patch.hearts[ACC.id] = on ? 1 : 0; w.hearts = w.hearts || {}; w.hearts[ACC.id] = on ? 1 : 0; }
    else { var cur = w.stickers && w.stickers[ACC.id]; patch.stickers = {}; patch.stickers[ACC.id] = cur === v ? '' : v; w.stickers = w.stickers || {}; w.stickers[ACC.id] = cur === v ? '' : v; }
    renderGallery(); DB.setWork(ACC.code, wid, patch).catch(function () { toast('저장하지 못했어요'); });
    return;
  }
  if (act === 'try') {
    hideModal(); stopTest(true); tutEnd();
    S.li = -1; S.lv = makeSandbox(w.cfg || { W: 12, vehicle: 'car' }); S.lv.key = 'view'; S.lv.title = '「' + w.title + '」 시험';
    loadLevelDesign(); S.design = clone(w.design); S.hist = []; refresh();
    say('<b>' + esc(w.teacher ? '선생님' : w.nick) + '</b>의 「' + esc(w.title) + '」 다리야. <b>시험하기</b>를 눌러 힘의 색깔을 살펴봐! 고쳐 봐도 원래 작품은 바뀌지 않아.', 'idea');
    return;
  }
  if (act === 'del') {
    if (GAL.armed !== wid) { GAL.armed = wid; renderGallery(); return; }
    GAL.armed = ''; DB.deleteWork(ACC.code, wid).then(function () { toast('작품을 지웠어요'); showGallery(); });
    return;
  }
  if (act === 'edit') {
    showModal('<h2>✏️ 작품 고치기</h2><div class="field"><label>다리 이름 (20자)</label><input type="text" id="eT" maxlength="20" style="width:100%" value="' + esc(w.title) + '"></div><div class="field"><label>한마디 (40자)</label><input type="text" id="eM" maxlength="40" style="width:100%" value="' + esc(w.msg) + '"></div>' +
      '<div class="btns"><button class="btn y" id="eOk">저장</button><button class="btn o" id="eX">취소</button></div>');
    $('eX').onclick = showGallery;
    $('eOk').onclick = function () { var t = $('eT').value.trim(); if (!t) return; DB.setWork(ACC.code, wid, { title: t, msg: $('eM').value.trim() }).then(showGallery); };
  }
}
function drawWorkMini(cv2, w) {
  var lv = makeSandbox(w.cfg || { W: 12, vehicle: 'car' }), design = w.design || [];
  var r = cv2.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv2.width = r.width * dpr; cv2.height = r.height * dpr;
  var c = cv2.getContext('2d'); c.scale(dpr, dpr);
  var x0 = -1.5, x1 = lv.W + 1.5, y0 = lv.water - 0.5, y1 = lv.yMax + 0.5;
  var s = Math.min(r.width / (x1 - x0), r.height / (y1 - y0)), ox = (r.width - (x1 - x0) * s) / 2 - x0 * s, oy = (r.height - (y1 - y0) * s) / 2 + y1 * s;
  function X(x) { return ox + x * s; } function Y(y) { return oy - y * s; }
  var g = c.createLinearGradient(0, 0, 0, r.height); g.addColorStop(0, '#9fd8ff'); g.addColorStop(1, '#e8f7ff'); c.fillStyle = g; c.fillRect(0, 0, r.width, r.height);
  c.fillStyle = '#4aa3df'; c.fillRect(0, Y(lv.water), r.width, r.height);
  c.fillStyle = '#b07a46'; c.fillRect(0, Y(0), X(0), r.height); c.fillRect(X(lv.W), Y(0), r.width, r.height);
  c.fillStyle = '#6cc04a'; c.fillRect(0, Y(0) - 2, X(0), 3); c.fillRect(X(lv.W), Y(0) - 2, r.width, 3);
  (lv.rocks || []).forEach(function (k) { c.fillStyle = '#8d8d96'; c.fillRect(X(k.x1), Y(k.top), (k.x2 - k.x1) * s, (k.top - lv.water) * s); });
  (lv.towers || []).forEach(function (t) { c.fillStyle = '#c9ccd3'; c.fillRect(X(t.x) - 2, Y(t.top), 4, (t.top - lv.water) * s); });
  ['road', 'cable', 'concrete', 'wood', 'steel'].forEach(function (m) {
    design.forEach(function (d) {
      if (d.m !== m) return;
      c.strokeStyle = MAT[m].color; c.lineWidth = m === 'road' ? 3.5 : m === 'cable' ? 1.2 : 2.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(X(d.p[0]), Y(d.p[1])); c.lineTo(X(d.q[0]), Y(d.q[1])); c.stroke();
    });
  });
  lv.anchors.forEach(function (a) { c.fillStyle = '#e5484d'; c.beginPath(); c.arc(X(a[0]), Y(a[1]), 2.5, 0, 7); c.fill(); });
}
