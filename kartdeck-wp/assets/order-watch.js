/* KartDeck — new-order watcher for every other wp-admin page.
   Keeps the order alert working while you are on Posts, Plugins, WooCommerce screens and so on.
   A Web Worker drives the timer, because browsers slow normal timers down in background tabs. */
(function () {
  'use strict';
  var C = window.KDWP_WATCH;
  if (!C || !C.rest || !window.fetch) return;

  var KEY = 'kdwp_notified', base = 0, known = '', busy = false, au = null, unread = 0, title0 = document.title;

  function lastNotified() { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } }
  /* One alert per order, even with several admin tabs open: the first tab to see it claims it. */
  function claim(id) {
    if (id <= lastNotified()) return false;
    try { localStorage.setItem(KEY, String(id)); } catch (e) {}
    return true;
  }

  function ticker(ms, fn) {
    try {
      var src = 'var t;onmessage=function(e){clearInterval(t);t=setInterval(function(){postMessage(0)},e.data)}';
      var w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      w.onmessage = fn; w.postMessage(ms); return;
    } catch (e) {}
    setInterval(fn, ms);
  }

  function sound() {
    if (!C.sound) return;
    try {
      au = au || new Audio(C.sound);
      au.volume = Math.max(0, Math.min(1, (C.vol == null ? 80 : +C.vol) / 100)); au.currentTime = 0;
      var p = au.play(); if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  function badge(n) {
    var m = document.querySelector('#toplevel_page_' + C.slug + ' .wp-menu-name');
    if (!m) return;
    var b = m.querySelector('.kdwp-count');
    if (!n) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('span'); b.className = 'awaiting-mod kdwp-count'; m.appendChild(document.createTextNode(' ')); m.appendChild(b); }
    b.textContent = n > 99 ? '99+' : n;
  }

  function popup(list) {
    var o = list[0], one = list.length === 1;
    var head = one ? C.t.one + ' #' + (o.number || o.id) : list.length + ' ' + C.t.many;
    if (window.Notification && Notification.permission === 'granted') {
      try {
        var n = new Notification(head, { body: one ? [o.name, C.cur + o.total].filter(Boolean).join(' · ') : C.t.open, icon: C.logo, tag: 'kd-order-' + o.id, requireInteraction: true });
        n.onclick = function () { window.focus(); location.href = C.panel + '#/orders' + (one ? '/' + o.id : ''); n.close(); };
      } catch (e) {}
    }
    if (document.hidden) { unread += list.length; document.title = '(' + unread + ') ' + C.t.one + ' · ' + title0; }
  }

  function check() {
    if (busy) return; busy = true;
    var url = C.rest + 'pulse' + (C.rest.indexOf('?') < 0 ? '?' : '&') + 'known=' + known + '&_=' + Date.now();
    fetch(url, { credentials: 'same-origin', cache: 'no-store', headers: { 'X-WP-Nonce': C.nonce } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (p) {
        if (!p) return;
        badge(p.unseen || 0);
        var rec = p.recent || [];
        known = rec.map(function (o) { return o.id; }).join(',');
        if (!base) { base = Math.max(p.latest || 0, lastNotified()); return; }
        var fresh = rec.filter(function (o) { return o.id > base; });
        if (!fresh.length) return;
        base = Math.max.apply(null, fresh.map(function (o) { return o.id; }).concat(base));
        if (!claim(base)) return;
        sound(); popup(fresh);
      })
      .catch(function () {})
      .then(function () { busy = false; });
  }

  document.addEventListener('visibilitychange', function () { if (!document.hidden) { unread = 0; document.title = title0; check(); } });
  /* Sound needs one click on the page first; ask for desktop pop-ups at the same moment, once. */
  document.addEventListener('pointerdown', function first() {
    document.removeEventListener('pointerdown', first, true);
    try { if (C.sound) { var a = new Audio(C.sound); a.volume = 0; var p = a.play(); if (p && p.catch) p.catch(function () {}); } } catch (e) {}
    try { if (window.Notification && Notification.permission === 'default' && !localStorage.getItem('kdwp_np_asked')) { localStorage.setItem('kdwp_np_asked', '1'); Notification.requestPermission(); } } catch (e) {}
  }, true);

  check();
  ticker(8000, check);
})();
