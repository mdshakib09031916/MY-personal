/* KartDeck WP – saves the phone number typed at checkout, so an unfinished order can be followed up. */
(function () {
  'use strict';
  var C = window.KDWPLead || {};
  if (!C.ajax) return;
  var timer = null, last = '';

  function val(sel) {
    var list = sel.split(',');
    for (var i = 0; i < list.length; i++) {
      var el = document.querySelector(list[i].trim());
      if (el && el.value) return el.value.trim();
    }
    return '';
  }
  function collect() {
    var first = val('#billing_first_name, #billing-first_name, #shipping-first_name');
    var lastN = val('#billing_last_name, #billing-last_name, #shipping-last_name');
    return {
      phone: val('#billing_phone, #billing-phone, #shipping-phone, input[name="billing_phone"], input[type="tel"]'),
      name: (first + ' ' + lastN).trim(),
      email: val('#billing_email, #email, input[type="email"]'),
      address: val('#billing_address_1, #billing-address_1, #shipping-address_1'),
      city: val('#billing_city, #billing-city, #shipping-city')
    };
  }
  function send() {
    var d = collect();
    var digits = d.phone.replace(/\D/g, '');
    if (digits.length < 10) return;
    var key = JSON.stringify(d);
    if (key === last) return;
    last = key;
    var body = new URLSearchParams();
    body.append('action', 'kdwp_lead');
    Object.keys(d).forEach(function (k) { body.append(k, d[k]); });
    try {
      if (navigator.sendBeacon && document.visibilityState === 'hidden') { navigator.sendBeacon(C.ajax, body); return; }
      fetch(C.ajax, { method: 'POST', credentials: 'same-origin', body: body }).catch(function () {});
    } catch (e) {}
  }
  function later() { clearTimeout(timer); timer = setTimeout(send, 1500); }
  document.addEventListener('input', function (e) { if (e.target && e.target.closest && e.target.closest('form, .wc-block-checkout')) later(); }, true);
  document.addEventListener('change', function (e) { if (e.target && e.target.closest && e.target.closest('form, .wc-block-checkout')) later(); }, true);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') send(); });
})();
