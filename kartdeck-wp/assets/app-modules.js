/* KartDeck — optional features (Settings → Features).
   The menu stays as it is; each feature switched on here adds its own screen under "Extra". */
(function () {
  'use strict';
  var K = window.KDApp; if (!K) return;
  var S = K.S, B = K.B, t = K.t, esc = K.esc, ico = K.ico, api = K.api, ACT = K.ACT, PAGES = K.PAGES, EXT = K.EXT;

  Object.assign(K.BN, {
    'Features': 'ফিচার', 'Extra': 'অতিরিক্ত', 'Reviews': 'রিভিউ', 'Messages': 'মেসেজ', 'Payments': 'পেমেন্ট',
    'Turn on what your shop needs. Each feature adds its own screen to the menu; turning it off only hides the screen, nothing is deleted.': 'আপনার শপের যা দরকার চালু করুন। প্রতিটি ফিচার মেনুতে নিজের স্ক্রিন যোগ করে; বন্ধ করলে শুধু স্ক্রিনটি লুকায়, কিছু মোছে না।',
    'Read, approve and reply to product reviews. Choose who may review.': 'প্রোডাক্ট রিভিউ পড়ুন, অনুমোদন দিন আর উত্তর দিন। কে রিভিউ দিতে পারবেন ঠিক করুন।',
    'Notes customers write at checkout, in one inbox, with a count of new ones.': 'চেকআউটে কাস্টমারদের লেখা নোট এক জায়গায়, নতুনগুলোর সংখ্যাসহ।',
    'Turn payment methods on or off: cash on delivery, bKash, card and others.': 'পেমেন্ট পদ্ধতি চালু বা বন্ধ করুন: ক্যাশ অন ডেলিভারি, বিকাশ, কার্ড ইত্যাদি।',
    'More features will be added here over time.': 'সময়ের সঙ্গে এখানে আরও ফিচার যোগ হবে।',
    'Pending': 'অপেক্ষায়', 'Approved': 'অনুমোদিত', 'Spam': 'স্প্যাম', 'All': 'সব', 'Approve': 'অনুমোদন', 'Unapprove': 'অনুমোদন তুলুন', 'Reply': 'উত্তর দিন', 'Delete': 'মুছুন', 'Send reply': 'উত্তর পাঠান',
    'Verified buyer': 'যাচাইকৃত ক্রেতা', 'Average rating': 'গড় রেটিং', 'No reviews here yet.': 'এখানে এখনো কোনো রিভিউ নেই।', 'Review settings': 'রিভিউ সেটিংস', 'Search reviews': 'রিভিউ খুঁজুন',
    'Allow reviews': 'রিভিউ চালু', 'Customers can review products on your website.': 'কাস্টমাররা ওয়েবসাইটে প্রোডাক্ট রিভিউ দিতে পারবেন।', 'Only verified buyers': 'শুধু যাচাইকৃত ক্রেতা',
    'Only people who bought the product can review it.': 'যারা প্রোডাক্টটি কিনেছেন শুধু তারাই রিভিউ দিতে পারবেন।', 'Star ratings': 'স্টার রেটিং', 'Show the 1–5 star rating with reviews.': 'রিভিউয়ের সঙ্গে ১–৫ স্টার রেটিং দেখান।',
    'Rating required': 'রেটিং বাধ্যতামূলক', 'A review must include a star rating.': 'রিভিউতে স্টার রেটিং দিতেই হবে।', 'Write your reply…': 'আপনার উত্তর লিখুন…', 'Reply sent': 'উত্তর পাঠানো হয়েছে', 'Review deleted': 'রিভিউ মোছা হয়েছে',
    'Delete this review?': 'এই রিভিউ মুছবেন?', 'It moves to the WordPress trash.': 'এটি ওয়ার্ডপ্রেসের ট্র্যাশে যাবে।', 'You': 'আপনি',
    'Customer messages': 'কাস্টমারের মেসেজ', 'Notes written at checkout. New ones are marked.': 'চেকআউটে লেখা নোট। নতুনগুলো চিহ্নিত।', 'No customer messages yet.': 'এখনো কোনো কাস্টমার মেসেজ নেই।', 'Open order': 'অর্ডার খুলুন', 'New': 'নতুন',
    'Payment methods': 'পেমেন্ট পদ্ধতি', 'What customers can choose at checkout. Changes apply on your website at once.': 'চেকআউটে কাস্টমার যা বাছতে পারবেন। পরিবর্তন সঙ্গে সঙ্গে ওয়েবসাইটে কার্যকর হয়।',
    'Set up': 'সেটআপ', 'All payment settings': 'সব পেমেন্ট সেটিংস', 'Turned off': 'বন্ধ করা হয়েছে', 'No payment methods found.': 'কোনো পেমেন্ট পদ্ধতি পাওয়া যায়নি।',
    'bKash, Nagad or SSLCommerz need their own WooCommerce plugin; once installed they appear here.': 'বিকাশ, নগদ বা SSLCommerz-এর জন্য তাদের নিজস্ব WooCommerce প্লাগইন লাগে; ইনস্টল করলে এখানে দেখাবে।'
  });

  EXT.mods = [
    { id: 'reviews', label: 'Reviews', icon: 'star', help: 'Read, approve and reply to product reviews. Choose who may review.' },
    { id: 'messages', label: 'Messages', icon: 'chat', help: 'Notes customers write at checkout, in one inbox, with a count of new ones.' },
    { id: 'payments', label: 'Payments', icon: 'card', help: 'Turn payment methods on or off: cash on delivery, bKash, card and others.' }
  ];
  var swb = function (a, on, extra, dis) { return '<button type="button" class="kd-switch' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-a="' + a + '"' + (extra || '') + (dis ? ' disabled' : '') + '><span></span></button>'; };

  /* ---------- Settings → Features ---------- */
  EXT.sec.features = function () {
    return '<section class="kd-box kd-in kd-stack"><div><h2>' + t('Features') + '</h2><span class="kd-sub">' + t('Turn on what your shop needs. Each feature adds its own screen to the menu; turning it off only hides the screen, nothing is deleted.') + '</span></div>' +
      '<div class="kd-modlist">' + EXT.mods.map(function (m) {
        return '<div class="kd-mod' + (K.modOn(m) ? ' on' : '') + '"><span class="kd-mod-ico">' + ico(m.icon, 19) + '</span><div class="kd-grow"><b>' + t(m.label) + '</b><span>' + t(m.help) + '</span></div>' + swb('modflip', K.modOn(m), ' data-v="' + m.id + '"', !B.canSettings) + '</div>';
      }).join('') + '</div><p class="kd-sub" style="margin:0">' + t('More features will be added here over time.') + '</p></section>';
  };
  ACT.modflip = function (el) {
    var m = Object.assign({}, S.settings.modules || {}); m[el.dataset.v] = !m[el.dataset.v];
    K.saveSetting('modules', m); K.refreshBadge();
  };

  var stars = function (n, size) { var h = ''; for (var i = 1; i <= 5; i++) h += '<svg width="' + (size || 14) + '" height="' + (size || 14) + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="' + (i <= n ? '#F2A516' : 'var(--line)') + '"/></svg>'; return '<span class="kd-stars" aria-label="' + n + ' / 5">' + h + '</span>'; };
  var pageHead = function (title, sub) { return '<div class="kd-row kd-in"><div class="kd-grow"><h1 class="kd-title">' + t(title) + '</h1>' + (sub ? '<span class="kd-sub">' + sub + '</span>' : '') + '</div></div>'; };

  /* ---------- Reviews ---------- */
  PAGES.reviews = function () {
    if (!B.wcActive) return K.noWc();
    S.rv = S.rv || { tab: 'all', q: '', page: 1 };
    K.loading(); loadReviews();
  };
  function loadReviews(more) {
    var r = S.rv; if (!more) r.page = 1;
    api('reviews', { params: { tab: r.tab, search: r.q, page: r.page } }).then(function (d) {
      r.items = more ? (r.items || []).concat(d.items) : d.items; r.counts = d.counts; r.opts = d.opts; r.avg = d.avg; r.more = d.hasMore; renderReviews();
    }).catch(K.fail);
  }
  function rvCard(x) {
    var st = x.status, can = B.canEdit;
    return '<article class="kd-box kd-rv kd-in" data-id="' + x.id + '"><div class="kd-rv-h">' + (x.product.image ? '<img src="' + esc(x.product.image) + '" alt="">' : '<span class="kd-thumb" style="width:40px;height:40px"></span>') +
      '<div class="kd-grow" style="min-width:0"><a href="#/products/' + x.product.id + '" class="kd-rv-p">' + esc(x.product.name) + '</a><div class="kd-row" style="gap:8px">' + (x.rating ? stars(x.rating) : '') + '<span class="kd-mut">' + esc(x.author) + (x.verified ? ' · <span style="color:var(--ok)">' + t('Verified buyer') + '</span>' : '') + ' · ' + K.ago(x.date) + '</span></div></div>' +
      (st === 'hold' ? '<span class="kd-pill warn">' + t('Pending') + '</span>' : st === 'spam' ? '<span class="kd-pill">' + t('Spam') + '</span>' : '') + '</div>' +
      '<p class="kd-rv-t">' + esc(x.text) + '</p>' +
      (x.replies.length ? '<div class="kd-rv-replies">' + x.replies.map(function (y) { return '<div><b>' + esc(y.author) + '</b> <span class="kd-mut">· ' + K.ago(y.date) + '</span><p>' + esc(y.text) + '</p></div>'; }).join('') + '</div>' : '') +
      (can ? '<div class="kd-row kd-rv-a">' + (st !== 'approve' ? '<button class="kd-btn sm" data-a="rvdo" data-v="approve" data-id="' + x.id + '">' + ico('check', 14, 2.2) + t('Approve') + '</button>' : '<button class="kd-btn sm" data-a="rvdo" data-v="hold" data-id="' + x.id + '">' + t('Unapprove') + '</button>') +
        '<button class="kd-btn sm" data-a="rvreply" data-id="' + x.id + '">' + ico('chat', 14) + t('Reply') + '</button><span class="kd-grow"></span>' + (st !== 'spam' ? '<button class="kd-btn sm" data-a="rvdo" data-v="spam" data-id="' + x.id + '">' + t('Spam') + '</button>' : '') +
        '<button class="kd-ibtn red" data-a="rvdel" data-id="' + x.id + '" title="' + t('Delete') + '" aria-label="' + t('Delete') + '">' + ico('trash', 16) + '</button></div>' : '') + '<div class="kd-rv-form"></div></article>';
  }
  function renderReviews() {
    var r = S.rv, c = r.counts || {}, o = r.opts || {};
    var tabs = [['all', 'All'], ['hold', 'Pending'], ['approve', 'Approved'], ['spam', 'Spam']];
    K.view('<div class="kd-page">' + pageHead('Reviews', r.avg ? t('Average rating') + ' ' + r.avg + ' / 5' : '') +
      '<div class="kd-cols"><div class="kd-col2 kd-stack"><div class="kd-row kd-in kd-d1" style="gap:10px"><div class="kd-seg">' + tabs.map(function (x) { return '<button data-a="rvtab" data-v="' + x[0] + '" class="' + (r.tab === x[0] ? 'on' : '') + '">' + t(x[1]) + ' <span class="n">' + (c[x[0]] || 0) + '</span></button>'; }).join('') + '</div><span class="kd-grow"></span>' +
      '<label class="kd-search" style="max-width:260px">' + ico('search', 16, 2) + '<input type="search" id="kd-rvq" placeholder="' + esc(t('Search reviews')) + '" value="' + esc(r.q) + '"></label></div>' +
      (r.items.length ? r.items.map(rvCard).join('') + (r.more ? '<button class="kd-btn" data-a="rvmore" style="align-self:center">' + t('Load more') + '</button>' : '') : K.emptyState(t('No reviews here yet.'), 'star')) + '</div>' +
      '<div class="kd-col1"><section class="kd-box kd-in kd-d1" style="padding:6px 22px"><h2 style="margin:14px 0 0">' + t('Review settings') + '</h2>' +
      K.setRow(t('Allow reviews'), t('Customers can review products on your website.'), swb('rvopt', o.enabled, ' data-k="enabled"', !B.canSettings)) +
      K.setRow(t('Only verified buyers'), t('Only people who bought the product can review it.'), swb('rvopt', o.verified, ' data-k="verified"', !B.canSettings || !o.enabled)) +
      K.setRow(t('Star ratings'), t('Show the 1–5 star rating with reviews.'), swb('rvopt', o.ratings, ' data-k="ratings"', !B.canSettings || !o.enabled)) +
      K.setRow(t('Rating required'), t('A review must include a star rating.'), swb('rvopt', o.required, ' data-k="required"', !B.canSettings || !o.enabled || !o.ratings)) + '</section></div></div></div>');
    var q = document.getElementById('kd-rvq');
    if (q) q.addEventListener('input', K.debounce(function () { S.rv.q = q.value.trim(); loadReviews(); }, 300));
  }
  ACT.rvtab = function (el) { S.rv.tab = el.dataset.v; loadReviews(); };
  ACT.rvmore = function () { S.rv.page++; loadReviews(true); };
  ACT.rvopt = function (el) { var k = el.dataset.k; S.rv.opts[k] = !S.rv.opts[k]; var b = {}; b[k] = S.rv.opts[k]; api('reviews-options', { method: 'POST', body: b }).then(renderReviews).catch(K.fail); };
  function rvUpdate(id, row) {
    var r = S.rv, i = r.items.findIndex(function (x) { return x.id === id; });
    if (i < 0) return;
    if (row && (r.tab === 'all' || row.status === r.tab)) r.items[i] = row; else r.items.splice(i, 1);
    api('reviews', { params: { tab: r.tab, page: 1, search: r.q } }).then(function (d) { r.counts = d.counts; r.avg = d.avg; renderReviews(); K.refreshBadge(); }).catch(function () { renderReviews(); });
  }
  ACT.rvdo = function (el) { var id = +el.dataset.id; api('reviews/' + id, { method: 'POST', body: { action: el.dataset.v } }).then(function (row) { rvUpdate(id, row); }).catch(K.fail); };
  ACT.rvdel = function (el) {
    var id = +el.dataset.id;
    K.confirmBox(t('Delete this review?'), t('It moves to the WordPress trash.'), t('Delete'), true).then(function (ok) {
      if (ok) api('reviews/' + id, { method: 'POST', body: { action: 'trash' } }).then(function () { K.toast(t('Review deleted')); rvUpdate(id, null); }).catch(K.fail);
    });
  };
  ACT.rvreply = function (el) {
    var card = el.closest('.kd-rv'), f = card.querySelector('.kd-rv-form');
    if (f.innerHTML) { f.innerHTML = ''; return; }
    f.innerHTML = '<textarea rows="3" placeholder="' + esc(t('Write your reply…')) + '"></textarea><div class="kd-row" style="justify-content:flex-end"><button class="kd-btn sm primary" data-a="rvsend" data-id="' + el.dataset.id + '">' + t('Send reply') + '</button></div>';
    f.querySelector('textarea').focus();
  };
  ACT.rvsend = function (el) {
    var id = +el.dataset.id, ta = el.closest('.kd-rv-form').querySelector('textarea'), txt = ta.value.trim(); if (!txt) return ta.focus();
    el.disabled = true;
    api('reviews/' + id, { method: 'POST', body: { action: 'reply', text: txt } }).then(function (row) { K.toast(t('Reply sent')); rvUpdate(id, row); }).catch(function (e) { el.disabled = false; K.fail(e); });
  };

  /* ---------- Messages ---------- */
  PAGES.messages = function () {
    if (!B.wcActive) return K.noWc();
    K.loading();
    api('messages').then(function (d) {
      K.view('<div class="kd-page">' + pageHead('Customer messages', t('Notes written at checkout. New ones are marked.')) +
        (d.items.length ? '<div class="kd-stack">' + d.items.map(function (m, i) {
          return '<article class="kd-box kd-msg kd-in' + (m.new ? ' new' : '') + '" style="animation-delay:' + Math.min(i, 8) * 30 + 'ms"><div class="kd-row" style="flex-wrap:nowrap;gap:12px"><span class="kd-avatar">' + esc(K.initials(m.name || '?')) + '</span><div class="kd-grow" style="min-width:0"><b>' + esc(m.name || t('Guest')) + '</b>' + (m.new ? ' <span class="kd-pill accent">' + t('New') + '</span>' : '') +
            '<div class="kd-mut">#' + esc(m.number) + ' · ' + K.money(m.total) + ' · ' + K.ago(m.date) + '</div></div>' + K.status(m.status) + '</div>' +
            '<p class="kd-msg-t">' + esc(m.note) + '</p><div class="kd-row" style="gap:8px"><a class="kd-btn sm" href="#/orders/' + m.id + '">' + t('Open order') + '</a>' + (m.phone ? K.callBtn(m.phone, false, m.name) + K.waBtn(m.phone) : '') + '</div></article>';
        }).join('') + '</div>' : K.emptyState(t('No customer messages yet.'), 'chat')) + '</div>');
      if (d.unread) api('messages/seen', { method: 'POST' }).then(function () { S.modBadge = Object.assign({}, S.modBadge, { messages: 0 }); K.renderSide(); }).catch(function () {});
    }).catch(K.fail);
  };

  /* ---------- Payments ---------- */
  PAGES.payments = function () {
    if (!B.wcActive) return K.noWc();
    K.loading();
    api('payments').then(renderPay).catch(K.fail);
  };
  function renderPay(d) {
    S.pay = d;
    K.view('<div class="kd-page">' + pageHead('Payment methods', t('What customers can choose at checkout. Changes apply on your website at once.')) +
      '<section class="kd-box kd-in kd-d1" style="padding:6px 22px">' + (d.items.length ? d.items.map(function (g) {
        return K.setRow(esc(g.title || g.name) + (g.title && g.name && g.title !== g.name ? ' <span class="kd-mut" style="font-weight:500">· ' + esc(g.name) + '</span>' : ''), esc(g.desc),
          '<div class="kd-row" style="gap:12px;flex-wrap:nowrap"><a class="kd-btn sm" href="' + esc(g.url) + '" target="_blank" rel="noopener">' + t('Set up') + '</a>' + swb('payflip', g.enabled, ' data-v="' + esc(g.id) + '"', !B.canSettings) + '</div>');
      }).join('') : '<p class="kd-sub">' + t('No payment methods found.') + '</p>') + '</section>' +
      '<div class="kd-row kd-in kd-d2" style="justify-content:space-between"><span class="kd-sub">' + t('bKash, Nagad or SSLCommerz need their own WooCommerce plugin; once installed they appear here.') + '</span><a class="kd-btn sm" href="' + esc(d.all) + '" target="_blank" rel="noopener">' + ico('ext', 14) + t('All payment settings') + '</a></div></div>');
  }
  ACT.payflip = function (el) {
    var id = el.dataset.v, g = S.pay.items.filter(function (x) { return x.id === id; })[0]; if (!g) return;
    var on = !g.enabled; el.classList.toggle('on', on); el.setAttribute('aria-checked', on);
    api('payments/' + id, { method: 'POST', body: { enabled: on } }).then(function (d) { renderPay(d); K.toast((g.title || g.name) + ' · ' + t(on ? 'Turned on' : 'Turned off')); }).catch(function (e) { K.fail(e); renderPay(S.pay); });
  };
})();
