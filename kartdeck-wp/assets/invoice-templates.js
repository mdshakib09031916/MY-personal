/* KartDeck WP – invoice templates. One source for the Settings preview and the printed invoice. */
(function () {
  'use strict';

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rgb(h) { h = (h || '#000000').replace('#', ''); if (h.length === 3) h = h.split('').map(function (x) { return x + x; }).join(''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function mix(a, b, f) { var x = rgb(a), y = rgb(b); return '#' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * f).toString(16).padStart(2, '0'); }).join(''); }
  function lum(h) { var c = rgb(h).map(function (v) { return v / 255; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }

  function ctx(d) {
    var dark = d.dark || '#0C2A1E', accent = d.accent || '#B8F25C';
    var s = Object.assign({ logo: true, pay: true, terms: true, sign: true, contacts: true, thanks: true, notes: true }, d.show || {});
    var store = d.store || {};
    var name = store.name || 'Your store';
    return {
      d: d, s: s, o: d.o || {}, items: d.items || [], dark: dark, accent: accent,
      onAccent: lum(accent) > 0.55 ? '#14201A' : '#FFFFFF',
      onDark: lum(dark) > 0.55 ? '#14201A' : '#FFFFFF',
      accentText: lum(accent) > 0.5 ? mix(accent, '#000000', 0.55) : accent,
      darkSoft: mix(dark, accent, 0.35), accentSoft: mix(accent, '#FFFFFF', 0.45), tint: mix(accent, '#FFFFFF', 0.84),
      store: store, name: name, upper: name.toUpperCase(),
      h: ({ A4: 842, A5: 842, Letter: 770 })[d.paper] || 842
    };
  }

  /* Store logo: the uploaded image, or a monogram when there is none. */
  function logo(c, onDark, size) {
    size = size || 30;
    if (c.store.logoUrl) {
      return '<img src="' + esc(c.store.logoUrl) + '" alt="" style="height:' + size + 'px;max-width:' + (size * 4) + 'px;object-fit:contain;display:block' + (onDark ? ';filter:drop-shadow(0 0 0 #fff)' : '') + '">';
    }
    var bg = onDark ? c.accent : c.dark, fg = onDark ? c.onAccent : c.onDark;
    return '<span style="width:' + size + 'px;height:' + size + 'px;border-radius:' + Math.round(size * 0.28) + 'px;background:' + bg + ';color:' + fg + ';display:inline-flex;align-items:center;justify-content:center;font:800 ' + Math.round(size * 0.5) + 'px Outfit,sans-serif;flex:none">' + esc(c.name.charAt(0)) + '</span>';
  }

  function sign(c, align) {
    if (!c.s.sign) return '';
    return '<div style="text-align:' + (align || 'center') + ';min-width:150px"><div style="height:34px;border-bottom:1px solid #8E968F"></div><div style="font-weight:700;margin-top:5px">' + esc(c.d.signName || 'Authorised signature') + '</div>' + (c.d.signName ? '<div style="font-size:9.5px;color:#5C655F">' + esc(c.d.signRole || '') + '</div>' : '') + '</div>';
  }
  function terms(c, title, color) {
    if (!c.s.terms || !c.d.terms) return '';
    return '<div style="max-width:270px"><div style="font-weight:700;' + (color ? 'color:' + color + ';' : '') + '">' + (title || 'Terms &amp; Conditions') + '</div><div style="color:#4A534D;margin-top:3px">' + esc(c.d.terms) + '</div></div>';
  }
  function note(c) {
    return c.s.notes && c.o.note ? '<div style="margin-top:12px;padding:9px 12px;border-radius:6px;background:#F3F5F2;color:#3A4A40"><b>Note:</b> ' + esc(c.o.note) + '</div>' : '';
  }
  function contactsList(c) {
    return [c.store.phone, c.store.email, c.store.address].filter(Boolean);
  }
  function rowsTotals(c) {
    var r = [['Subtotal', c.o.sub], ['Delivery', c.o.del]];
    if (c.o.disc) r.push(['Discount', '− ' + c.o.disc]);
    return r;
  }
  function wrap(c, inner, extraStyle) {
    return '<div style="width:595px;min-height:' + c.h + 'px;box-sizing:border-box;position:relative;overflow:hidden;background:#FFFFFF;color:#1E2420;font:400 11px/1.55 \'Plus Jakarta Sans\',\'Hind Siliguri\',sans-serif;display:flex;flex-direction:column;' + (extraStyle || '') + '">' + inner + '</div>';
  }
  function spacer() { return '<div style="flex:1;min-height:22px"></div>'; }

  var T = {};

  T.mono = function (c) {
    var it = c.items.map(function (x, i) {
      return '<tr style="background:' + (i % 2 ? '#F1F3F1' : '#FFF') + '"><td style="padding:10px;text-align:center">' + x.n + '</td><td style="padding:10px">' + esc(x.name) + (x.v ? ' <span style="color:#7A837D">· ' + esc(x.v) + '</span>' : '') + '</td><td style="padding:10px;text-align:center">' + esc(x.p) + '</td><td style="padding:10px;text-align:center">' + x.q + '</td><td style="padding:10px;text-align:right">' + esc(x.t) + '</td></tr>';
    }).join('');
    var tot = rowsTotals(c).map(function (r) { return '<div style="display:flex;justify-content:space-between;padding:6px 24px;border-bottom:1px solid #E3E6E3"><span>' + r[0] + '</span><span>' + esc(r[1]) + '</span></div>'; }).join('');
    return wrap(c,
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;padding:0 44px">' +
      (c.s.logo ? '<div style="width:96px;height:108px;background:' + c.dark + ';display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;color:' + c.onDark + '">' + logo(c, true, 30) + '<span style="font:700 11.5px Outfit,sans-serif;text-align:center;padding:0 6px">' + esc(c.name) + '</span></div>' : '<div></div>') +
      '<div style="font:800 40px Outfit,sans-serif;letter-spacing:.14em;color:' + c.dark + ';margin-top:44px">INVOICE</div></div>' +
      '<div style="display:flex;justify-content:space-between;gap:20px;padding:28px 44px 0"><div><div style="font-size:9px;font-weight:700;letter-spacing:.06em">INVOICE TO</div><div style="font:600 19px Outfit,sans-serif;margin-top:2px">' + esc(c.o.name) + '</div><div style="color:#5C655F">' + esc(c.o.addr) + '</div><div style="margin-top:8px;color:#3C4540">Phone: ' + esc(c.o.phone) + '</div></div>' +
      '<div style="color:#3C4540;min-width:180px"><div>Invoice No: <b style="color:#1E2420">' + esc(c.o.num) + '</b></div><div>Date: ' + esc(c.o.date) + '</div>' + (c.s.pay ? '<div style="margin-top:10px;font-weight:700;color:#1E2420">Payment Method</div><div>' + esc(c.o.method) + ' · ' + esc(c.o.payState) + '</div>' : '') + '</div></div>' +
      '<table style="margin:24px 44px 0;border-collapse:collapse"><thead><tr style="background:' + c.dark + ';color:' + c.onDark + ';font-size:9px;letter-spacing:.05em"><th style="padding:10px;width:30px">#</th><th style="padding:10px;text-align:left">DESCRIPTION</th><th style="padding:10px">PRICE</th><th style="padding:10px">QTY</th><th style="padding:10px;text-align:right">AMOUNT</th></tr></thead><tbody>' + it + '</tbody></table>' +
      '<div style="display:flex;justify-content:space-between;padding:16px 44px 0"><div style="padding-left:28px"><div style="font-weight:600">Total Due</div><div style="font:700 20px Outfit,sans-serif;padding-bottom:4px;border-bottom:1.5px solid #1E2420">' + esc(c.o.total) + '</div></div>' +
      '<div style="width:256px">' + tot + '<div style="display:flex;justify-content:space-between;padding:10px 24px;background:' + c.dark + ';color:' + c.onDark + ';font-weight:700;font-size:13px"><span>TOTAL</span><span>' + esc(c.o.total) + '</span></div></div></div>' +
      '<div style="padding:0 44px 0 72px">' + note(c) + '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;padding:26px 44px 0 72px">' + terms(c) + sign(c) + '</div>' + spacer() +
      (c.s.contacts && contactsList(c).length ? '<div style="margin:0 44px;padding:12px 0;border-top:1px solid #CFD4D0;display:flex;justify-content:space-between;gap:10px;color:#3C4540">' + contactsList(c).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
      '<div style="height:34px;background:' + c.dark + '"></div>');
  };

  T.corporate = function (c) {
    var cell = 'padding:12px 0;text-align:center';
    var rows = c.items.map(function (x, i) {
      var bg = i % 2 ? '#FFFFFF' : '#F4F6F4';
      return '<div style="background:' + bg + ';' + cell + '">' + String(x.n).padStart(2, '0') + '</div><div style="background:' + bg + ';padding:9px 12px"><b>' + esc(x.name) + '</b>' + (x.v ? '<br><span style="color:#7A837D">' + esc(x.v) + '</span>' : '') + '</div><div style="background:' + bg + ';' + cell + '">' + esc(x.p) + '</div><div style="background:' + bg + ';' + cell + '">' + x.q + '</div><div style="background:' + bg + ';' + cell + '">' + esc(x.t) + '</div>';
    }).join('');
    var hd = function (bg, fg, t, al) { return '<div style="background:' + bg + ';color:' + fg + ';font-weight:700;padding:9px ' + (al ? '12px' : '0') + ';text-align:' + (al || 'center') + '">' + t + '</div>'; };
    var cl = contactsList(c);
    return wrap(c,
      '<div style="position:relative;height:84px"><div style="position:absolute;left:0;top:0;width:300px;height:84px;background:' + c.dark + ';clip-path:polygon(0 0,100% 0,88% 100%,0 100%);display:flex;align-items:center;gap:10px;padding-left:34px;box-sizing:border-box;color:' + c.onDark + '">' + (c.s.logo ? logo(c, true, 28) : '') + '<span style="font:800 17px Outfit,sans-serif;letter-spacing:.02em">' + esc(c.upper) + '</span></div>' +
      '<div style="position:absolute;left:266px;top:0;width:70px;height:84px;background:' + c.accent + ';clip-path:polygon(52% 0,100% 0,48% 100%,0 100%)"></div>' +
      '<div style="position:absolute;right:34px;top:24px;text-align:right"><div style="font:800 32px/1 Outfit,sans-serif;color:' + c.accentText + '">INVOICE</div><div style="margin-top:5px;color:#3C4540"><b>No:</b> ' + esc(c.o.num) + ' &nbsp; <b>Date:</b> ' + esc(c.o.date) + '</div></div></div>' +
      '<div style="display:flex;justify-content:space-between;gap:20px;padding:30px 34px 0"><div><div style="color:' + c.accentText + ';font-weight:700">Invoice To:</div><div style="font:700 17px Outfit,sans-serif">' + esc(c.o.name) + '</div><div style="color:#3C4540">' + esc(c.o.addr) + '<br><b>Phone:</b> ' + esc(c.o.phone) + '</div></div>' +
      '<div><div style="color:' + c.accentText + ';font-weight:700">Invoice From:</div><div style="font:700 17px Outfit,sans-serif">' + esc(c.name) + '</div><div style="color:#3C4540">' + esc(c.store.address || '') + (c.store.phone ? '<br><b>Phone:</b> ' + esc(c.store.phone) : '') + '</div></div></div>' +
      '<div style="margin:24px 34px 0;display:grid;grid-template-columns:40px minmax(0,1fr) 84px 56px 84px;gap:3px;font-size:10px">' + hd(c.accent, c.onAccent, 'NO.') + hd(c.accent, c.onAccent, 'PRODUCT DESCRIPTION', 'left') + hd(c.dark, c.onDark, 'PRICE') + hd(c.dark, c.onDark, 'QTY.') + hd(c.dark, c.onDark, 'TOTAL') + rows + '</div>' +
      '<div style="display:flex;justify-content:flex-end;padding:14px 34px 0"><div style="width:180px;display:flex;flex-direction:column;gap:3px">' + rowsTotals(c).map(function (r) { return '<div style="display:flex;justify-content:space-between"><span>' + r[0] + ':</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '<div style="display:flex;justify-content:space-between;margin-top:8px;padding:9px 12px;background:' + c.accent + ';color:' + c.onAccent + ';font-weight:800;font-size:12px"><span>Total:</span><span>' + esc(c.o.total) + '</span></div></div></div>' +
      '<div style="padding:0 34px">' + note(c) + '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;padding:18px 34px 0">' + (c.s.pay ? '<div><div style="color:' + c.accentText + ';font-weight:700">Payment Method:</div><div><b>' + esc(c.o.method) + '</b> · ' + esc(c.o.payState) + '</div></div>' : '<div></div>') + sign(c) + '</div>' +
      '<div style="padding:16px 34px 0">' + terms(c, 'Terms &amp; Conditions:', c.accentText) + '</div>' + spacer() +
      '<div style="background:' + c.dark + ';color:' + c.onDark + ';padding:15px 34px;display:flex;align-items:center;gap:18px">' + (c.s.contacts ? cl.slice(0, 2).map(function (x) { return '<span><span style="display:inline-block;width:8px;height:8px;background:' + c.accent + ';transform:rotate(45deg);margin-right:7px"></span>' + esc(x) + '</span>'; }).join('') : '') + (c.s.thanks ? '<b style="font-size:12px;margin-left:auto">Thank You For Your Business</b>' : '') + '</div>');
  };

  T.banner = function (c) {
    var rows = c.items.map(function (x, i) { return '<tr style="background:' + (i % 2 ? '#F1F3F1' : '#FFF') + '"><td style="padding:11px 12px">' + esc(x.name) + (x.v ? ' <span style="color:#7A837D">· ' + esc(x.v) + '</span>' : '') + '</td><td style="padding:11px;text-align:center">' + esc(x.p) + '</td><td style="padding:11px;text-align:center">' + x.q + '</td><td style="padding:11px 12px;text-align:right">' + esc(x.t) + '</td></tr>'; }).join('');
    var dot = '<span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:' + c.accent + ';vertical-align:middle;margin-right:7px"></span>';
    return wrap(c,
      '<div style="position:relative;height:114px;background:' + c.dark + ';color:' + c.onDark + '"><div style="position:absolute;left:0;top:0;width:230px;height:15px;background:' + c.accent + ';clip-path:polygon(0 0,100% 0,94% 100%,0 100%)"></div><div style="position:absolute;right:0;bottom:0;width:250px;height:15px;background:' + c.accent + ';clip-path:polygon(6% 0,100% 0,100% 100%,0 100%)"></div>' +
      '<div style="position:absolute;left:32px;top:44px;display:flex;align-items:center;gap:10px">' + (c.s.logo ? logo(c, true, 28) : '') + '<span style="font:800 18px Outfit,sans-serif">' + esc(c.upper) + '</span></div>' +
      '<div style="position:absolute;right:32px;top:24px;text-align:right"><div style="font:800 30px/1 Outfit,sans-serif">INVOICE</div><div style="font-size:9.5px;margin-top:6px;opacity:.9">Invoice Number: ' + esc(c.o.num) + '<br>Invoice Date: ' + esc(c.o.date) + '</div></div></div>' +
      '<div style="display:flex;justify-content:space-between;gap:20px;padding:26px 32px 0"><div><div style="color:' + c.accentText + ';font-weight:700;font-size:9.5px">INVOICE TO:</div><div style="font:700 18px Outfit,sans-serif">' + esc(c.o.name) + '</div><div style="color:#3C4540">' + esc(c.o.addr) + '<br>Phone: ' + esc(c.o.phone) + '</div></div>' +
      (c.s.pay ? '<div><div style="color:' + c.accentText + ';font-weight:700;font-size:12px">Payment Method</div><div style="color:#3C4540"><b>Method:</b> ' + esc(c.o.method) + '<br><b>Status:</b> ' + esc(c.o.payState) + '</div></div>' : '') + '</div>' +
      '<table style="margin:22px 32px 0;border-collapse:collapse"><thead><tr style="background:' + c.accent + ';color:' + c.onAccent + ';font-size:9px"><th style="padding:10px 12px;text-align:left">ITEM DESCRIPTION</th><th style="padding:10px">PRICE</th><th style="padding:10px">QTY.</th><th style="padding:10px 12px;text-align:right">TOTAL</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div style="display:flex;justify-content:space-between;gap:20px;padding:18px 32px 0"><div>' + (c.s.thanks ? '<div style="font-weight:700;font-size:12px">Thank You For Your Business</div>' : '') + (c.s.contacts ? '<div style="margin-top:8px;display:flex;flex-direction:column;gap:5px;color:#3C4540">' + contactsList(c).map(function (x) { return '<span>' + dot + esc(x) + '</span>'; }).join('') + '</div>' : '') + '</div>' +
      '<div style="width:190px;display:flex;flex-direction:column;gap:4px">' + rowsTotals(c).map(function (r) { return '<div style="display:flex;justify-content:space-between"><span>' + r[0] + ':</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '<div style="display:flex;justify-content:space-between;margin-top:8px;padding:9px 14px;background:' + c.accent + ';color:' + c.onAccent + ';font-weight:800;font-size:12px"><span>Total:</span><span>' + esc(c.o.total) + '</span></div></div></div>' +
      '<div style="padding:0 32px">' + note(c) + '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;padding:18px 32px 0">' + terms(c, 'Terms &amp; Conditions:') + sign(c) + '</div>' + spacer() +
      '<div style="position:relative;height:30px"><div style="position:absolute;left:0;bottom:0;width:280px;height:18px;background:' + c.accent + ';clip-path:polygon(0 0,94% 0,100% 100%,0 100%)"></div><div style="position:absolute;right:0;bottom:0;width:330px;height:30px;background:' + c.dark + ';clip-path:polygon(8% 0,100% 0,100% 100%,0 100%)"></div></div>');
  };

  T.wave = function (c) {
    var grid = 'display:grid;grid-template-columns:minmax(0,1fr) 50px 76px 76px';
    var rows = c.items.map(function (x) { return '<div style="' + grid + ';padding:7px 0;border-bottom:1px solid #EEF0EE"><span>' + esc(x.name) + '</span><span style="text-align:center">' + x.q + '</span><span style="text-align:center">' + esc(x.p) + '</span><span style="text-align:right">' + esc(x.t) + '</span></div>'; }).join('');
    return wrap(c,
      '<div style="position:absolute;right:-120px;top:-190px;width:330px;height:330px;border-radius:50%;border:22px solid ' + c.accent + ';opacity:.5"></div><div style="position:absolute;right:-60px;top:-150px;width:230px;height:230px;border-radius:50%;background:' + c.tint + '"></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;padding:30px 36px 0;position:relative"><span style="display:flex;align-items:center;gap:10px">' + (c.s.logo ? logo(c, false, 46) : '') + '<span><span style="display:block;font:700 15px Outfit,sans-serif;color:' + c.dark + '">' + esc(c.upper) + '</span><span style="font-size:9px;color:#5C655F">' + esc(c.store.tagline || '') + '</span></span></span><div style="font:700 30px Outfit,sans-serif;color:' + c.dark + '">INVOICE</div></div>' +
      '<div style="display:flex;justify-content:space-between;gap:20px;padding:22px 36px 0;position:relative"><div><div style="font-weight:700;letter-spacing:.06em">BILLED TO</div><div style="color:#3C4540">' + esc(c.o.name) + '<br>' + esc(c.o.addr) + '<br>' + esc(c.o.phone) + '</div>' + (c.s.pay ? '<div style="font-weight:700;letter-spacing:.06em;margin-top:12px">PAYMENT</div><div style="color:#3C4540">' + esc(c.o.method) + ' · ' + esc(c.o.payState) + '</div>' : '') + '</div><div style="text-align:right;color:#3C4540">Number: ' + esc(c.o.num) + '<br>Date: ' + esc(c.o.date) + '</div></div>' +
      '<div style="margin:26px 36px 0;padding:10px 22px;border-radius:999px;background:' + c.dark + ';color:' + c.onDark + ';' + grid + ';font-weight:700;font-size:9.5px;letter-spacing:.06em"><span>ITEM DESCRIPTION</span><span style="text-align:center">QTY</span><span style="text-align:center">PRICE</span><span style="text-align:right">TOTAL</span></div>' +
      '<div style="padding:8px 58px 0">' + rows + '</div>' +
      '<div style="display:flex;justify-content:space-between;gap:20px;padding:22px 36px 0">' + (c.s.terms && c.d.terms ? '<div style="max-width:240px"><div style="font-weight:700;font-size:12px">NOTES:</div><div style="color:#3C4540">' + esc(c.d.terms) + '</div></div>' : '<div></div>') +
      '<div style="width:220px;display:flex;flex-direction:column;gap:5px;font-weight:700">' + rowsTotals(c).map(function (r) { return '<div style="display:flex;justify-content:space-between"><span>' + r[0].toUpperCase() + '</span><span style="font-weight:500">' + esc(r[1]) + '</span></div>'; }).join('') + '<div style="display:flex;justify-content:space-between;font-size:13px;padding-top:6px;border-top:1px solid #1E2420"><span>GRAND TOTAL</span><span>' + esc(c.o.total) + '</span></div></div></div>' +
      '<div style="padding:0 36px">' + note(c) + '</div>' +
      '<div style="display:flex;justify-content:flex-end;padding:18px 36px 0">' + sign(c) + '</div>' + spacer() +
      '<div style="background:' + c.accent + ';padding:16px 36px">' + (c.s.contacts && contactsList(c).length ? '<div style="border-radius:999px;background:' + c.dark + ';color:' + c.onDark + ';padding:10px 22px;display:flex;justify-content:space-between;gap:10px">' + contactsList(c).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') + '</div>');
  };

  T.studio = function (c) {
    var g = 'display:grid;grid-template-columns:minmax(0,1fr) 40px 76px 84px';
    var lab = 'font-size:8.5px;font-weight:700;letter-spacing:.08em;color:#8A928C';
    var rows = c.items.map(function (x) { return '<div style="' + g + ';padding:10px 0;border-bottom:1px solid #ECEFEC;font-size:11.5px"><span>' + esc(x.name) + (x.v ? ' <span style="color:#8A928C">· ' + esc(x.v) + '</span>' : '') + '</span><span style="text-align:right">' + x.q + '</span><span style="text-align:right;color:#8A928C">' + esc(x.p) + '</span><span style="text-align:right;font-weight:600">' + esc(x.t) + '</span></div>'; }).join('');
    return wrap(c,
      '<div style="padding:28px 36px 30px;display:flex;flex-direction:column;flex:1"><div style="display:flex;gap:4px"><span style="flex:1;height:6px;border-radius:3px;background:' + c.dark + '"></span><span style="width:60px;height:6px;border-radius:3px;background:' + c.accent + '"></span></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px"><span style="display:flex;align-items:center;gap:8px">' + (c.s.logo ? logo(c, false, 28) : '') + '<b style="font:700 14px Outfit,sans-serif">' + esc(c.name) + '</b></span><span style="font-weight:700">' + esc(c.o.num) + '</span></div>' +
      '<div style="font:800 64px/1 Outfit,sans-serif;letter-spacing:-.03em;margin-top:18px;color:' + c.dark + '">Invoice</div>' +
      '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:20px"><div><div style="' + lab + '">FROM</div><div style="font-weight:700">' + esc(c.name) + '</div><div style="color:#5C655F">' + contactsList(c).map(esc).join('<br>') + '</div></div>' +
      '<div><div style="' + lab + '">BILL TO</div><div style="font-weight:700">' + esc(c.o.name) + '</div><div style="color:#5C655F">' + esc(c.o.phone) + '<br>' + esc(c.o.addr) + '</div></div><div style="text-align:right"><div style="' + lab + '">ISSUED</div><div style="font-size:12px">' + esc(c.o.date) + '</div></div></div>' +
      '<div style="margin-top:24px;' + g + ';padding-bottom:6px;border-bottom:1px solid #CFD4D0;' + lab + '"><span>DESCRIPTION</span><span style="text-align:right">QTY</span><span style="text-align:right">RATE</span><span style="text-align:right">AMOUNT</span></div>' + rows +
      '<div style="margin-left:auto;margin-top:14px;width:210px;display:flex;flex-direction:column;gap:4px;font-size:11.5px">' + rowsTotals(c).map(function (r) { return '<div style="display:flex;justify-content:space-between;color:#5C655F"><span>' + r[0] + '</span><span>' + esc(r[1]) + '</span></div>'; }).join('') + '<div style="display:flex;justify-content:space-between;font-weight:800;padding-top:6px;border-top:1px solid #1E2420;font-size:13px"><span>Total</span><span>' + esc(c.o.total) + '</span></div></div>' +
      note(c) +
      (c.s.pay ? '<div style="margin-top:22px"><div style="' + lab + '">PAYMENT DETAILS</div><div style="color:#3C4540">' + esc(c.o.method) + ' · ' + esc(c.o.payState) + '</div></div>' : '') +
      (c.s.terms && c.d.terms ? '<div style="margin-top:12px"><div style="' + lab + '">TERMS</div><div style="color:#3C4540">' + esc(c.d.terms) + '</div></div>' : '') +
      spacer() + '<div style="display:flex;justify-content:space-between;align-items:flex-end">' + (c.s.thanks ? '<div style="color:#5C655F">Thank you for your business!</div>' : '<div></div>') + sign(c) + '</div></div>');
  };

  T.editorial = function (c) {
    var g = 'display:grid;grid-template-columns:minmax(0,1fr) 84px 50px 84px';
    var rows = c.items.map(function (x) { return '<div style="' + g + ';padding:11px 0"><span><b>' + esc(x.name) + '</b>' + (x.v ? '<br><span style="color:#5C655F">' + esc(x.v) + '</span>' : '') + '</span><span style="text-align:right;font-weight:700">' + esc(x.p) + '</span><span style="text-align:center;font-weight:700">' + x.q + '</span><span style="text-align:right;font-weight:700">' + esc(x.t) + '</span></div>'; }).join('');
    return wrap(c,
      '<div style="padding:40px 44px 0;display:flex;justify-content:space-between;gap:20px"><span style="display:flex;align-items:center;gap:10px">' + (c.s.logo ? logo(c, false, 34) : '') + '<span style="font:700 17px/1.1 Outfit,sans-serif">' + esc(c.name) + '<br><span style="font-size:9px;font-weight:600;color:' + c.accentText + '">' + esc(c.store.tagline || '') + '</span></span></span><div style="text-align:right"><div style="font:800 34px/1 Outfit,sans-serif">INVOICE</div><div style="font-weight:700;margin-top:5px">' + esc(c.o.date) + '</div></div></div>' +
      '<div style="display:flex;justify-content:space-between;gap:20px;padding:26px 44px 0"><div><div style="font-weight:700">Office Address</div><div style="color:#3C4540">' + contactsList(c).map(esc).join('<br>') + '</div><div style="font-weight:700;margin-top:16px;font-size:12px">Invoice Number</div><div style="color:' + c.accentText + ';font-weight:700">' + esc(c.o.num) + '</div></div>' +
      '<div style="width:200px"><div style="font-weight:700">To :</div><div style="color:#3C4540"><b style="color:#1E2420">' + esc(c.o.name) + '</b><br>' + esc(c.o.addr) + '<br>' + esc(c.o.phone) + '</div><div style="font-weight:700;margin-top:16px;font-size:12px">Total Due :</div><div style="font:800 20px Outfit,sans-serif">' + esc(c.o.total) + '</div></div></div>' +
      '<div style="margin:24px 44px 0;' + g + ';padding:8px 0;border-top:1.5px solid ' + c.accentText + ';border-bottom:1.5px solid ' + c.accentText + ';color:' + c.accentText + ';font-weight:700;font-size:9.5px"><span>ITEM DESCRIPTION</span><span style="text-align:right">UNIT PRICE</span><span style="text-align:center">QNT</span><span style="text-align:right">TOTAL</span></div>' +
      '<div style="margin:0 44px;padding-bottom:6px;border-bottom:1.5px solid ' + c.accentText + '">' + rows + '</div>' +
      '<div style="margin:16px 44px 0 auto;width:220px;display:flex;flex-direction:column;gap:6px">' + rowsTotals(c).map(function (r) { return '<div style="display:flex;justify-content:space-between"><span style="font-weight:600">' + r[0] + '</span><span>' + esc(r[1]) + '</span></div>'; }).join('') + '<div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1.5px solid ' + c.accentText + ';font-weight:800;font-size:14px"><span>Total due</span><span>' + esc(c.o.total) + '</span></div></div>' +
      '<div style="padding:0 44px">' + note(c) + '</div>' +
      '<div style="display:flex;justify-content:flex-end;padding:18px 44px 0">' + sign(c) + '</div>' + spacer() +
      '<div style="background:' + c.tint + ';padding:20px 44px;display:flex;gap:40px">' + (c.s.pay ? '<div><div style="color:' + c.accentText + ';font-weight:700">Payment Method</div><div>' + esc(c.o.method) + '<br>' + esc(c.o.payState) + '</div></div>' : '') + terms(c, 'Terms &amp; Conditions', c.accentText) + '</div>');
  };

  T.classic = function (c) {
    var g = 'display:grid;grid-template-columns:40px minmax(0,1fr) 50px 84px 84px;text-align:center';
    var rows = c.items.map(function (x, i) { return '<div style="' + g + ';padding:7px 0;border:1px solid ' + (i % 2 ? 'transparent' : '#CFD4D0') + ';margin-bottom:-1px"><span>' + x.n + '</span><span style="text-align:left">' + esc(x.name) + '</span><span>' + x.q + '</span><span>' + esc(x.p) + '</span><span>' + esc(x.t) + '</span></div>'; }).join('');
    return wrap(c,
      '<div style="height:8px;background:' + c.dark + '"></div>' +
      (c.s.logo ? '<div style="display:flex;justify-content:center;align-items:center;gap:9px;margin-top:26px">' + logo(c, false, 26) + '<span style="font:800 20px Outfit,sans-serif;letter-spacing:.02em">' + esc(c.upper) + '</span></div>' : '<div style="height:20px"></div>') +
      '<div style="display:flex;justify-content:space-between;gap:20px;padding:26px 44px 0"><div><div style="font:800 24px Outfit,sans-serif;letter-spacing:.02em">BILL TO</div><div style="font-size:13px;font-weight:600">' + esc(c.o.name) + '</div><div style="color:#3C4540;margin-top:4px">' + esc(c.o.phone) + '<br>' + esc(c.o.addr) + '</div></div>' +
      '<div style="text-align:right"><div style="color:#3C4540">Invoice &nbsp; ' + esc(c.o.num) + '<br>Date &nbsp; ' + esc(c.o.date) + '</div><div style="font:700 40px/1 Outfit,sans-serif;letter-spacing:.02em;color:#2B302D;margin-top:8px">INVOICE</div></div></div>' +
      '<div style="margin:20px 44px 0;border-top:1.5px solid ' + c.accentText + ';' + g + ';padding:8px 0;color:' + c.accentText + ';font-weight:700"><span>NO</span><span style="text-align:left">Description</span><span>QTY</span><span>Unit Price</span><span>Amount</span></div>' +
      '<div style="margin:0 44px">' + rows + '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;padding:16px 44px 0">' + (c.s.terms && c.d.terms ? '<div style="max-width:260px"><div style="font-size:14px;font-style:italic">Terms &amp; Conditions</div><div style="font-style:italic;color:#3C4540">' + esc(c.d.terms) + '</div></div>' : '<div></div>') +
      '<div style="width:180px">' + rowsTotals(c).map(function (r) { return '<div style="display:flex;justify-content:space-between;padding:4px 0"><span>' + r[0] + '</span><span>' + esc(r[1]) + '</span></div>'; }).join('') + '<div style="display:flex;justify-content:space-between;margin-top:6px;padding:7px 10px;background:' + c.dark + ';color:' + c.onDark + ';font:800 14px Outfit,sans-serif"><span>TOTAL</span><span>' + esc(c.o.total) + '</span></div></div></div>' +
      '<div style="padding:0 44px">' + note(c) + '</div>' +
      (c.s.pay ? '<div style="margin:18px 44px 0;padding:9px 14px;background:#ECEEEC;display:flex;justify-content:space-between"><span><b>Payment :</b> ' + esc(c.o.method) + '</span><span><b>Status :</b> ' + esc(c.o.payState) + '</span></div>' : '') +
      (c.s.thanks ? '<div style="margin:22px 44px 0;padding:12px 0;border-top:1px solid #CFD4D0;border-bottom:1px solid #CFD4D0;text-align:center;font-size:20px;font-style:italic">Thanks for your Business!</div>' : '') +
      '<div style="display:flex;justify-content:flex-end;padding:18px 44px 0">' + sign(c) + '</div>' + spacer() +
      '<div style="background:' + c.dark + ';color:' + c.onDark + ';padding:15px 44px;display:flex;justify-content:space-between;gap:10px">' + (c.s.contacts ? contactsList(c).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') : '') + '</div>');
  };

  T.split = function (c) {
    var g = 'display:grid;grid-template-columns:minmax(0,1fr) 50px 84px 84px';
    var rows = c.items.map(function (x) { return '<div style="' + g + ';padding:9px 16px;border:1px solid #ECEFEC;border-radius:8px"><span>' + esc(x.name) + '</span><span style="text-align:center">' + x.q + '</span><span style="text-align:center">' + esc(x.p) + '</span><span style="text-align:right">' + esc(x.t) + '</span></div>'; }).join('');
    return wrap(c,
      '<div style="display:flex;justify-content:space-between;align-items:flex-start"><span style="display:flex;align-items:center;gap:9px;padding:34px 0 0 34px">' + (c.s.logo ? logo(c, false, 30) : '') + '<span style="line-height:1.15"><span style="display:block;font:700 15px Outfit,sans-serif">' + esc(c.name) + '</span><span style="font-size:9px;color:#5C655F">' + esc(c.store.tagline || '') + '</span></span></span>' +
      '<div style="width:250px;height:92px;background:' + c.accent + ';border-radius:0 0 0 26px;display:flex;align-items:center;justify-content:center;font:800 34px Outfit,sans-serif;color:' + c.onAccent + '">INVOICE</div></div>' +
      '<div style="display:flex;gap:20px;margin-top:16px"><div style="flex:1;background:' + c.dark + ';color:' + c.onDark + ';border-radius:0 26px 26px 0;padding:18px 26px 18px 34px"><div style="font-size:9px;opacity:.8">Invoice to</div><div style="font-weight:700;font-size:13px;color:' + c.accent + '">' + esc(c.o.name) + '</div><div style="opacity:.85">' + esc(c.o.addr) + '<br>' + esc(c.o.phone) + '</div></div>' +
      '<div style="width:250px;padding-right:34px;box-sizing:border-box"><div style="display:flex;justify-content:space-between;align-items:baseline;padding-bottom:8px;border-bottom:1px solid #E3E6E3"><span style="color:' + c.accentText + ';font-weight:700">Grand Total:</span><span style="font:800 20px Outfit,sans-serif;color:' + c.accentText + '">' + esc(c.o.total) + '</span></div><div style="display:flex;justify-content:space-between;margin-top:8px"><span><span style="color:#8A928C">Invoice No.</span><br><b>' + esc(c.o.num) + '</b></span><span><span style="color:#8A928C">Date</span><br><b>' + esc(c.o.date) + '</b></span></div></div></div>' +
      '<div style="margin:22px 34px 0;' + g + ';padding:9px 16px;border-radius:8px;background:' + c.accent + ';color:' + c.onAccent + ';font-weight:700"><span>Item Detail</span><span style="text-align:center">Qty</span><span style="text-align:center">Price</span><span style="text-align:right">Total</span></div>' +
      '<div style="margin:6px 34px 0;display:flex;flex-direction:column;gap:5px">' + rows + '</div>' +
      '<div style="display:flex;justify-content:space-between;gap:20px;padding:16px 34px 0">' + (c.s.pay ? '<div><div style="font-weight:700;font-size:12px">Payment Method</div><div style="color:' + c.accentText + ';font-weight:700;margin-top:4px">' + esc(c.o.method) + '</div><div>' + esc(c.o.payState) + '</div></div>' : '<div></div>') +
      '<div style="width:210px">' + rowsTotals(c).map(function (r) { return '<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #ECEFEC"><span>' + r[0] + ':</span><span>' + esc(r[1]) + '</span></div>'; }).join('') + '<div style="display:flex;justify-content:space-between;padding:6px 0;color:' + c.accentText + ';font-weight:800;font-size:14px"><span>Total:</span><span>' + esc(c.o.total) + '</span></div></div></div>' +
      '<div style="padding:0 34px">' + note(c) + '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;padding:16px 34px 0">' + terms(c, 'Terms and Conditions') + sign(c) + '</div>' + spacer() +
      '<div style="background:#3A3D3B;color:#F4F6EF;padding:14px 34px;display:flex;justify-content:space-between;gap:10px">' + (c.s.contacts ? contactsList(c).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') : '') + '</div>');
  };

  window.KDInvoice = {
    templates: [['mono', 'Mono'], ['corporate', 'Corporate'], ['banner', 'Banner'], ['wave', 'Wave'], ['studio', 'Studio'], ['editorial', 'Editorial'], ['classic', 'Classic'], ['split', 'Split']],
    render: function (d) { var c = ctx(d); return (T[d.tpl] || T.mono)(c); }
  };
})();
