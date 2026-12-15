// 새 버전 알림: version.json 의 번호가 이 화면의 번호와 다르면 새로고침 안내를 띄워요
(function () {
  var V = '__BUILD_V__', shown = false;
  function check() {
    if (shown || !/^https?:/.test(location.protocol)) return;
    fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.v || j.v === V || shown) return;
      shown = true;
      var d = document.createElement('div');
      d.id = 'updBar';
      d.style.cssText = 'position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:99999;background:#3a2e22;color:#fff;border-radius:999px;padding:10px 12px 10px 20px;box-shadow:0 6px 20px rgba(0,0,0,.3);font:700 16px Pretendard,sans-serif;display:flex;gap:10px;align-items:center';
      d.innerHTML = '🔔 새 버전이 나왔어요! <button style="background:#ffd43b;border:0;border-radius:999px;padding:8px 16px;font:800 15px Pretendard,sans-serif;cursor:pointer">🔄 업데이트 (새로고침)</button><button title="나중에" style="background:none;border:0;color:#ccc;font-size:18px;cursor:pointer">✕</button>';
      document.body.appendChild(d);
      var bs = d.querySelectorAll('button');
      bs[0].onclick = function () { location.reload(); };
      bs[1].onclick = function () { d.remove(); shown = false; setTimeout(check, 10 * 60 * 1000); };
    }, function () {});
  }
  setTimeout(check, 5000); setInterval(check, 60 * 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
})();
