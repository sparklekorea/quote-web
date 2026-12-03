// PC 달력의 QR(…/new#d=base64url JSON) → 휴대폰 견적서 앱 주소. 내용 검사는 앱(src/lib/calendarLink.js)이 다시 합니다.
(function () {
  function read(hash) {
    var m = /^#d=([A-Za-z0-9_-]{1,8000})$/.exec(hash || '');
    if (!m) return null;
    try {
      var bin = atob(m[1].replace(/-/g, '+').replace(/_/g, '/'));
      var bytes = Uint8Array.from(bin, function (c) { return c.charCodeAt(0); });
      var json = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      var d = JSON.parse(json);
      if (!d || !Array.isArray(d.i) || !d.i.length) return null;
      return { data: d, app: 'sparklequote://new?v=1&data=' + encodeURIComponent(json) };
    } catch (e) {
      return null;
    }
  }
  function show() {
    var r = read(location.hash);
    document.getElementById('ok').hidden = !r;
    document.getElementById('bad').hidden = !!r;
    if (!r) return;
    var list = document.getElementById('rows');
    list.textContent = '';
    var total = 0;
    r.data.i.slice(0, 31).forEach(function (row) {
      if (!Array.isArray(row)) return;
      var amount = Math.round(Number(row[2])) || 0;
      total += amount;
      var li = document.createElement('li');
      [String(row[0]).slice(5) + '  ' + String(row[1] || '작업').slice(0, 60), amount.toLocaleString('ko-KR') + '원'].forEach(function (t) {
        var s = document.createElement('span');
        s.textContent = t;
        li.appendChild(s);
      });
      list.appendChild(li);
    });
    document.getElementById('client').textContent = String(r.data.c || '거래처 없음').slice(0, 60);
    document.getElementById('sum').textContent = list.children.length + '건 · 합계 ' + total.toLocaleString('ko-KR') + '원 (세금 계산 전)';
    document.getElementById('open').href = r.app;
  }
  window.addEventListener('hashchange', show);
  show();
})();
