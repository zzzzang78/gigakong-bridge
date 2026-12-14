// ===== 저장소: Firebase Firestore 또는 이 노트북(localStorage) =====
function sha256(ascii) {
  function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
  var mp = Math.pow, max = mp(2, 32), res = '', words = [], blen = ascii.length * 8, i, j;
  var hash = sha256.h = sha256.h || [], k = sha256.k = sha256.k || [], pl = k.length, comp = {};
  for (var cand = 2; pl < 64; cand++) {
    if (!comp[cand]) { for (i = 0; i < 313; i += cand) comp[i] = cand; hash[pl] = (mp(cand, .5) * max) | 0; k[pl++] = (mp(cand, 1 / 3) * max) | 0; }
  }
  ascii += '\x80';
  while (ascii.length % 64 - 56) ascii += '\x00';
  for (i = 0; i < ascii.length; i++) { j = ascii.charCodeAt(i); if (j >> 8) return ''; words[i >> 2] |= j << ((3 - i) % 4) * 8; }
  words[words.length] = ((blen / max) | 0); words[words.length] = (blen);
  for (j = 0; j < words.length;) {
    var w = words.slice(j, j += 16), old = hash; hash = hash.slice(0, 8);
    for (i = 0; i < 64; i++) {
      var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
      var t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
        (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(t1 + t2) | 0].concat(hash); hash[4] = (hash[4] + t1) | 0;
    }
    for (i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
  }
  for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (hash[i] >> (j * 8)) & 255; res += ((b < 16) ? 0 : '') + b.toString(16); }
  return res;
}
// ---- 선생님 공통 비밀번호 (기가콩 수업 게임 공통 방식) ----
// 한글로 치든 영문 자판으로 치든 같은 비밀번호로 보이게: 한글 → 두벌식 자판 글자로 바꾼 뒤 소문자로
var GK_CHO = 'r R s e E f a q Q t T d w W c z x v g'.split(' ');
var GK_JUNG = 'k o i O j p u P h hk ho hl y n nj np nl b m ml l'.split(' ');
var GK_JONG = ' r R rt s sw sg e f fr fa fq ft fx fv fg a q qt t T d w c z x v g'.split(' ');
var GK_COMPAT = { 'ㄱ': 'r', 'ㄲ': 'R', 'ㄳ': 'rt', 'ㄴ': 's', 'ㄵ': 'sw', 'ㄶ': 'sg', 'ㄷ': 'e', 'ㄸ': 'E', 'ㄹ': 'f', 'ㄺ': 'fr', 'ㄻ': 'fa', 'ㄼ': 'fq', 'ㄽ': 'ft', 'ㄾ': 'fx', 'ㄿ': 'fv', 'ㅀ': 'fg', 'ㅁ': 'a', 'ㅂ': 'q', 'ㅃ': 'Q', 'ㅄ': 'qt', 'ㅅ': 't', 'ㅆ': 'T', 'ㅇ': 'd', 'ㅈ': 'w', 'ㅉ': 'W', 'ㅊ': 'c', 'ㅋ': 'z', 'ㅌ': 'x', 'ㅍ': 'v', 'ㅎ': 'g',
  'ㅏ': 'k', 'ㅐ': 'o', 'ㅑ': 'i', 'ㅒ': 'O', 'ㅓ': 'j', 'ㅔ': 'p', 'ㅕ': 'u', 'ㅖ': 'P', 'ㅗ': 'h', 'ㅘ': 'hk', 'ㅙ': 'ho', 'ㅚ': 'hl', 'ㅛ': 'y', 'ㅜ': 'n', 'ㅝ': 'nj', 'ㅞ': 'np', 'ㅟ': 'nl', 'ㅠ': 'b', 'ㅡ': 'm', 'ㅢ': 'ml', 'ㅣ': 'l' };
function gkKeys(pw) {
  var out = '';
  for (var i = 0; i < pw.length; i++) {
    var ch = pw[i], c = ch.charCodeAt(0);
    if (c >= 0xAC00 && c <= 0xD7A3) { var k = c - 0xAC00; out += GK_CHO[Math.floor(k / 588)] + GK_JUNG[Math.floor((k % 588) / 28)] + GK_JONG[k % 28]; }
    else out += GK_COMPAT[ch] || ch;
  }
  return out.replace(/\s+/g, '').toLowerCase();
}
function gkHash(pw) { return sha256(unescape(encodeURIComponent('gigakong-teacher|' + gkKeys(pw)))); }
function teacherHashOK(h) { var c = (window.BRIDGE_CONFIG || {}).teacherHash; return !!c && h === c; }
var GK_TKEY = 'gigakong_teacher_v1';
function gkTeacherSaved() {      // 다른 기가콩 게임 교사용에서 로그인했으면 그대로 사용
  try {
    var s = JSON.parse(sessionStorage.getItem(GK_TKEY) || localStorage.getItem(GK_TKEY) || 'null');
    if (s && teacherHashOK(s.h) && (!s.exp || s.exp > Date.now())) return true;
  } catch (e) {}
  return false;
}
function gkTeacherSave(h, keep) {
  var v = JSON.stringify({ h: h, exp: keep ? Date.now() + 30 * 864e5 : 0 });
  try { sessionStorage.setItem(GK_TKEY, v); if (keep) localStorage.setItem(GK_TKEY, v); } catch (e) {}
}
function gkTeacherLogout() { try { sessionStorage.removeItem(GK_TKEY); localStorage.removeItem(GK_TKEY); } catch (e) {} }
function hashOf(text) { return sha256(unescape(encodeURIComponent('kongbridge|' + text))); }

var DB = (function () {
  var CFG = window.BRIDGE_CONFIG || {}, fb = CFG.firebase || {};
  var COL = CFG.collection || 'bridge_rooms';
  var useFire = !!(fb.apiKey && fb.projectId && typeof firebase !== 'undefined' && !/[?&]local=1/.test(location.search));
  function deepMerge(a, b) {
    Object.keys(b).forEach(function (k) {
      var v = b[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) deepMerge(a[k], v);
      else a[k] = v;
    });
    return a;
  }

  // ---- 이 노트북 저장소 ----
  var LKEY = 'kongbridge_db_v1';
  function lload() { try { return JSON.parse(localStorage.getItem(LKEY)) || { rooms: {} }; } catch (e) { return { rooms: {} }; } }
  function lsave(d) { try { localStorage.setItem(LKEY, JSON.stringify(d)); } catch (e) {} }
  function lroom(d, code) { return d.rooms[code]; }
  var local = {
    mode: 'local',
    getRoom: function (code) { var r = lroom(lload(), code); return Promise.resolve(r ? clone0(r.doc) : null); },
    createRoom: function (code, doc) { var d = lload(); if (d.rooms[code]) return Promise.reject(new Error('exists')); d.rooms[code] = { doc: doc, students: {}, board: { s: {} } }; lsave(d); return Promise.resolve(); },
    updateRoom: function (code, patch) { var d = lload(); if (!d.rooms[code]) return Promise.reject(new Error('no room')); deepMerge(d.rooms[code].doc, patch); lsave(d); return Promise.resolve(); },
    listRooms: function () { var d = lload(); return Promise.resolve(Object.keys(d.rooms).map(function (k) { var o = clone0(d.rooms[k].doc); o.code = k; return o; })); },
    getStudent: function (code, id) { var r = lroom(lload(), code); return Promise.resolve(r && r.students[id] ? clone0(r.students[id]) : null); },
    setStudent: function (code, id, doc) { var d = lload(), r = d.rooms[code]; if (!r) return Promise.reject(new Error('no room')); r.students[id] = deepMerge(r.students[id] || {}, doc); lsave(d); return Promise.resolve(); },
    listStudents: function (code) { var r = lroom(lload(), code); return Promise.resolve(r ? Object.keys(r.students).map(function (k) { var o = clone0(r.students[k]); o.id = k; return o; }) : []); },
    setBoard: function (code, id, sum) { var d = lload(), r = d.rooms[code]; if (!r) return Promise.reject(new Error('no room')); r.board.s[id] = sum; lsave(d); return Promise.resolve(); },
    removeBoard: function (code, id) { var d = lload(), r = d.rooms[code]; if (r) { delete r.board.s[id]; delete r.students[id]; lsave(d); } return Promise.resolve(); },
    getBoard: function (code) { var r = lroom(lload(), code); return Promise.resolve(r ? clone0(r.board) : { s: {} }); },
    listWorks: function (code) { var r = lroom(lload(), code), w = (r && r.works) || {}; return Promise.resolve(Object.keys(w).map(function (k) { var o = clone0(w[k]); o.wid = k; return o; })); },
    setWork: function (code, wid, doc) { var d = lload(), r = d.rooms[code]; if (!r) return Promise.reject(new Error('no room')); r.works = r.works || {}; r.works[wid] = deepMerge(r.works[wid] || {}, doc); lsave(d); return Promise.resolve(); },
    deleteWork: function (code, wid) { var d = lload(), r = d.rooms[code]; if (r && r.works) { delete r.works[wid]; lsave(d); } return Promise.resolve(); },
    watchBoard: function (code, cb) {
      var last = '';
      function tick() { var r = lroom(lload(), code), j = JSON.stringify(r ? r.board : {}); if (j !== last) { last = j; cb(r ? clone0(r.board) : { s: {} }); } }
      tick(); var t = setInterval(tick, 2000);
      return function () { clearInterval(t); };
    }
  };
  function clone0(o) { return JSON.parse(JSON.stringify(o)); }
  if (!useFire) return local;

  // ---- Firebase Firestore ----
  firebase.initializeApp(fb);
  var fs = firebase.firestore();
  try { fs.enablePersistence({ synchronizeTabs: true }).catch(function () {}); } catch (e) {}
  function room(code) { return fs.collection(COL).doc(code); }
  return {
    mode: 'fire',
    getRoom: function (code) { return room(code).get().then(function (s) { return s.exists ? s.data() : null; }); },
    createRoom: function (code, doc) {
      return room(code).get().then(function (s) {
        if (s.exists) throw new Error('exists');
        return room(code).set(doc).then(function () { return room(code).collection('board').doc('main').set({ s: {} }); });
      });
    },
    updateRoom: function (code, patch) { return room(code).set(patch, { merge: true }); },
    listRooms: function () { return fs.collection(COL).get().then(function (q) { var out = []; q.forEach(function (d) { var o = d.data(); o.code = d.id; out.push(o); }); return out; }); },
    getStudent: function (code, id) { return room(code).collection('students').doc(id).get().then(function (s) { return s.exists ? s.data() : null; }); },
    setStudent: function (code, id, doc) { return room(code).collection('students').doc(id).set(doc, { merge: true }); },
    listStudents: function (code) { return room(code).collection('students').get().then(function (q) { var out = []; q.forEach(function (d) { var o = d.data(); o.id = d.id; out.push(o); }); return out; }); },
    setBoard: function (code, id, sum) { var o = { s: {} }; o.s[id] = sum; return room(code).collection('board').doc('main').set(o, { merge: true }); },
    removeBoard: function (code, id) {
      var ref = room(code).collection('board').doc('main');
      return ref.get().then(function (s) {
        var d = s.exists ? s.data() : { s: {} }; if (d.s) delete d.s[id];
        return ref.set(d).then(function () { return room(code).collection('students').doc(id).delete(); });
      });
    },
    getBoard: function (code) { return room(code).collection('board').doc('main').get().then(function (s) { return s.exists ? s.data() : { s: {} }; }); },
    listWorks: function (code) { return room(code).collection('board').get().then(function (q) { var out = []; q.forEach(function (x) { if (x.id.indexOf('w_') === 0) { var o = x.data(); o.wid = x.id; out.push(o); } }); return out; }); },
    setWork: function (code, wid, doc) { return room(code).collection('board').doc(wid).set(doc, { merge: true }); },
    deleteWork: function (code, wid) { return room(code).collection('board').doc(wid).delete(); },
    watchBoard: function (code, cb) {
      return room(code).collection('board').doc('main').onSnapshot(function (s) { cb(s.exists ? s.data() : { s: {} }); }, function () {});
    }
  };
})();

// 시간 표시
function agoText(ts) {
  if (!ts) return '-';
  var s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return '방금'; if (s < 3600) return Math.floor(s / 60) + '분 전';
  if (s < 86400) return Math.floor(s / 3600) + '시간 전';
  var d = new Date(ts); return (d.getMonth() + 1) + '/' + d.getDate();
}
