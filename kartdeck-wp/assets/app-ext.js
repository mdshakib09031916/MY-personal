/* KartDeck WP – extra screens: New sale (POS), couriers, Google Sheets, delivery charges,
   blocklist, incomplete orders and dues. Uses the helpers app.js shares on window.KDApp. */
(function () {
  'use strict';
  var K = window.KDApp;
  if (!K) return;
  var S = K.S, B = K.B, api = K.api, t = K.t, esc = K.esc, ico = K.ico, money = K.money, num = K.num, toast = K.toast, fail = K.fail, modal = K.modal;
  var ACT = K.ACT, EXT = K.EXT, PAGES = K.PAGES;
  var root = document.getElementById('kd-app');

  Object.assign(K.BN, {
    'Install app': 'অ্যাপ ইনস্টল', 'Use KartDeck as an app on this computer': 'এই কম্পিউটারে KartDeck অ্যাপ হিসেবে ব্যবহার করুন', 'Desktop app': 'ডেস্কটপ অ্যাপ',
    'Install KartDeck on this computer: its own window and icon, opens without going through WordPress, stays signed in and shows order notifications.': 'এই কম্পিউটারে KartDeck ইনস্টল করুন: আলাদা উইন্ডো আর আইকন, ওয়ার্ডপ্রেস ঘুরে ঢুকতে হয় না, লগইন থাকে, অর্ডারের নোটিফিকেশন দেখায়।',
    'You are using the app': 'আপনি অ্যাপ ব্যবহার করছেন', 'Needs a secure (https) website address.': 'ওয়েবসাইটের ঠিকানা https হতে হবে।',
    'Open this page in Chrome or Edge and click the install icon at the right of the address bar. On Mac Safari: File → Add to Dock.': 'Chrome বা Edge-এ এই পেজ খুলে অ্যাড্রেস বারের ডান পাশের ইনস্টল আইকনে ক্লিক করুন। Mac-এর Safari-তে: File → Add to Dock।',
    'KartDeck is installed. Open it from the desktop or Start menu.': 'KartDeck ইনস্টল হয়েছে। ডেস্কটপ বা Start মেনু থেকে খুলুন।', 'Click to open': 'দেখতে ক্লিক করুন',
    "Call": "কল",
    "Call with IP phone": "IP ফোনে কল",
    "Calling…": "কল হচ্ছে…",
    "Pick up your phone": "আপনার ফোন ধরুন",
    "ext.": "এক্সটেনশন",
    "calling": "কল যাচ্ছে",
    "Calling": "কল যাচ্ছে",
    "IP calling": "IP কলিং",
    "Phone": "ফোন",
    "IP phone app": "IP ফোন অ্যাপ",
    "Click-to-call API": "ক্লিক-টু-কল API",
    "Number format": "নম্বরের ধরন",
    "Dial prefix": "ডায়াল প্রিফিক্স",
    "e.g. 9": "যেমন: 9",
    "Call buttons open the phone app (on mobile) or the default calling app on the computer.": "কল বাটন মোবাইলের ফোন অ্যাপ বা কম্পিউটারের কলিং অ্যাপ খুলবে।",
    "Call buttons open the IP phone app on this computer (MicroSIP, Zoiper or your provider’s app) and dial through your IP line.": "কল বাটন এই কম্পিউটারের IP ফোন অ্যাপ (MicroSIP, Zoiper বা আপনার প্রোভাইডারের অ্যাপ) খুলে আপনার IP লাইন দিয়ে কল করবে।",
    "KartDeck asks your provider’s PBX to ring your phone first, then connects the customer. Ask your provider (Alo, Mirnet, Bangla Phone, Alpha PBX…) for the click-to-call address.": "KartDeck আপনার প্রোভাইডারের PBX-কে বলবে আগে আপনার ফোন বাজাতে, তারপর কাস্টমারকে যুক্ত করবে। ক্লিক-টু-কল ঠিকানাটা আপনার প্রোভাইডারের (Alo, Mirnet, Bangla Phone, Alpha PBX…) কাছে চান।",
    "Link type": "লিংকের ধরন",
    "Provider": "প্রোভাইডার",
    "Click-to-call address": "ক্লিক-টু-কল ঠিকানা",
    "Use {phone} for the customer, {ext} for your extension, {token} for the key.": "কাস্টমারের জন্য {phone}, আপনার এক্সটেনশনের জন্য {ext}, কী-এর জন্য {token} লিখুন।",
    "Method": "মেথড",
    "Default extension": "ডিফল্ট এক্সটেনশন",
    "Request body": "রিকোয়েস্ট বডি",
    "Key header": "কী হেডার",
    "API key / token": "API কী / টোকেন",
    "Paste the key from your provider": "প্রোভাইডারের দেওয়া কী দিন",
    "Leave empty to keep the saved one.": "আগেরটা রাখতে খালি রাখুন।",
    "My extension": "আমার এক্সটেনশন",
    "The phone that rings when you click Call. Each team member can set their own.": "কল চাপলে যে ফোন বাজবে। টিমের প্রত্যেকে নিজেরটা দিতে পারবেন।",
    "Test call": "টেস্ট কল",
    "Remove key": "কী মুছুন",
    "Calling settings saved": "কলিং সেটিংস সেভ হয়েছে",
    "Extension saved": "এক্সটেনশন সেভ হয়েছে",
    "Type a phone number to test.": "টেস্টের জন্য একটা ফোন নম্বর দিন।",
    "Sold by": "বিক্রির একক",
    "No unit": "একক নেই",
    "piece": "পিস",
    "dozen": "ডজন",
    "pair": "জোড়া",
    "pack": "প্যাক",
    "box": "বক্স",
    "set": "সেট",
    "metre": "মিটার",
    "yard": "গজ",
    "Your": "আপনার",
    "Add all": "সব যোগ করুন",
    "What you sell": "আপনি কী বিক্রি করেন",
    "Turn on the measures your shop uses. They show up as ready options when you add a product. Change the values to match your own sizes.": "আপনার দোকানে যে মাপগুলো লাগে সেগুলো চালু করুন। প্রোডাক্ট যোগ করার সময় এগুলো তৈরি অপশন হিসেবে আসবে। নিজের সাইজ অনুযায়ী মানগুলো বদলে নিন।",
    "Option name on the product": "প্রোডাক্টে অপশনের নাম",
    "Add a value, press Enter": "মান লিখে Enter চাপুন",
    "New set": "নতুন সেট",
    "Restore default sets": "আগের সেটগুলো ফিরিয়ে আনুন",
    "Restore default sets?": "আগের সেটগুলো ফিরিয়ে আনবেন?",
    "Your own sets and values are replaced with the ready-made ones.": "আপনার নিজের সেট ও মান বদলে তৈরি সেটগুলো বসবে।",
    "Restore": "ফিরিয়ে আনুন",
    "Delete": "মুছুন",
    "Show the unit after the price": "দামের পরে একক দেখান",
    "For example ৳450 / kg on your website, when a product has “Sold by” set.": "যেমন ওয়েবসাইটে ৳৪৫০ / কেজি, যখন প্রোডাক্টে “বিক্রির একক” দেওয়া থাকে।",
    "Weight (g / kg)": "ওজন (গ্রাম / কেজি)",
    "Liquid (ml / L)": "তরল (মিলি / লিটার)",
    "Clothing size": "জামার সাইজ",
    "Kids size (age)": "বাচ্চাদের সাইজ (বয়স)",
    "Shoe size": "জুতার সাইজ",
    "Pieces / pack": "পিস / প্যাক",
    "Colour": "রঙ",
    "Volume": "পরিমাণ",
    "Age": "বয়স",
    "Courier": "কুরিয়ার",
    "Send to courier": "কুরিয়ারে পাঠান",
    "Already with": "ইতিমধ্যে পাঠানো:",
    "This order is closed": "এই অর্ডারটি বন্ধ",
    "Sending…": "পাঠানো হচ্ছে…",
    "No courier connected": "কোনো কুরিয়ার যুক্ত নেই",
    "To send orders in one click, connect your Steadfast, Pathao or RedX API in Settings → Integrations. It takes about a minute.": "এক ক্লিকে অর্ডার পাঠাতে সেটিংস → ইন্টিগ্রেশনে আপনার Steadfast, Pathao বা RedX এর API যুক্ত করুন। এক মিনিটের মতো লাগে।",
    "Add tracking by hand": "হাতে ট্র্যাকিং দিন",
    "Connect courier API": "কুরিয়ার API যুক্ত করুন",
    "Send with": "যেটি দিয়ে পাঠাবেন",
    "More options…": "আরও অপশন…",
    "Set a default courier": "ডিফল্ট কুরিয়ার ঠিক করুন",
    "Courier button sends to": "কুরিয়ার বাটন পাঠাবে",
    "Pick one to send every order there in one click, or choose each time.": "একটি বেছে নিন, সব অর্ডার এক ক্লিকে সেখানে যাবে। অথবা প্রতিবার বেছে নিন।",
    "Orders go to your connected courier in one click.": "অর্ডার এক ক্লিকে আপনার যুক্ত কুরিয়ারে যাবে।",
    "Ask each time": "প্রতিবার জিজ্ঞেস করুন",
    "Orders will go to": "অর্ডার যাবে",
    "You will choose the courier each time": "প্রতিবার কুরিয়ার বেছে নেবেন",
    "Change logo": "লোগো বদলান",
    "Use default logo": "আগের লোগো ফিরিয়ে আনুন",
    "Logo updated": "লোগো আপডেট হয়েছে",
    "Default logo restored": "আগের লোগো ফিরেছে",
    "Choose a logo": "লোগো বেছে নিন",
    "Use this logo": "এই লোগো ব্যবহার করুন",
    "Click any logo to replace it with your own image.": "যেকোনো লোগোতে ক্লিক করে নিজের ছবি দিন।",
    "Ping": "পিং",
    "Bell": "বেল",
    "Bright": "ব্রাইট",
    "Pop": "পপ",
    "Soft chime": "নরম চাইম",
    "My sound": "আমার সাউন্ড",
    "Play": "বাজান",
    "Volume": "ভলিউম",
    "Upload your own sound": "নিজের সাউন্ড আপলোড করুন",
    "Remove": "সরান",
    "MP3, WAV, OGG or M4A, up to 1 MB. Short sounds (1–3 seconds) work best.": "MP3, WAV, OGG বা M4A, সর্বোচ্চ ১ MB। ছোট সাউন্ড (১–৩ সেকেন্ড) সবচেয়ে ভালো।",
    "Uploading sound…": "সাউন্ড আপলোড হচ্ছে…",
    "Sound saved": "সাউন্ড সেভ হয়েছে",
    "This file is over 1 MB. Choose a shorter sound.": "ফাইলটি ১ MB এর বেশি। ছোট সাউন্ড বেছে নিন।",
    "Plays a sound with the new order message.": "নতুন অর্ডারের মেসেজের সাথে সাউন্ড বাজবে।",
    "Stock": "স্টক",
    "History": "ইতিহাস",
    "Add stock": "স্টক যোগ করুন",
    "Stock out": "স্টক কমান",
    "Tracked": "ট্র্যাক হচ্ছে",
    "Not tracked": "ট্র্যাক হচ্ছে না",
    "Running low": "কমে আসছে",
    "Healthy": "যথেষ্ট",
    "alert below": "সতর্কতা",
    "Search product or SKU": "প্রোডাক্ট বা SKU খুঁজুন",
    "Undo changes": "পরিবর্তন বাতিল",
    "Buying price": "কেনা দাম",
    "Product · size": "প্রোডাক্ট · সাইজ",
    "Level": "অবস্থা",
    "In stock": "স্টকে",
    "Marked out of stock": "স্টক নেই হিসেবে চিহ্নিত",
    "Always shown as in stock": "সবসময় স্টকে আছে দেখায়",
    "Nothing matches this filter.": "এই ফিল্টারে কিছু নেই।",
    "No products yet. Add a product first, then add its stock here.": "এখনো কোনো প্রোডাক্ট নেই। আগে প্রোডাক্ট যোগ করুন, তারপর এখানে স্টক দিন।",
    "Stock in": "স্টক এসেছে",
    "Counted": "গোনা হয়েছে",
    "Supplier / note": "সাপ্লায়ার / নোট",
    "By": "যিনি করেছেন",
    "Type": "ধরন",
    "unit": "পিস",
    "No stock changes yet. Use “Add stock” when new goods arrive.": "এখনো স্টকে কোনো পরিবর্তন নেই। নতুন মাল এলে “স্টক যোগ করুন” ব্যবহার করুন।",
    "Record goods you received. Stock goes up and the buying price is saved for profit.": "যে মাল পেয়েছেন তা লিখুন। স্টক বাড়বে, আর লাভের হিসাবের জন্য কেনা দাম সেভ হবে।",
    "Remove damaged, lost or used items. Stock goes down.": "নষ্ট, হারানো বা ব্যবহৃত মাল বাদ দিন। স্টক কমবে।",
    "Search a product to add": "যোগ করতে প্রোডাক্ট খুঁজুন",
    "Supplier": "সাপ্লায়ার",
    "Note": "নোট",
    "Reason": "কারণ",
    "optional": "ঐচ্ছিক",
    "Add to stock": "স্টকে যোগ করুন",
    "Remove from stock": "স্টক থেকে বাদ দিন",
    "Qty": "পরিমাণ",
    "Cost / unit": "প্রতি পিস দাম",
    "Now": "এখন",
    "Not tracked yet — tracking turns on": "এখনো ট্র্যাক হচ্ছে না — ট্র্যাকিং চালু হবে",
    "Search above and pick products to add.": "উপরে খুঁজে প্রোডাক্ট বেছে নিন।",
    "Nothing found": "কিছু পাওয়া যায়নি",
    "in stock": "স্টকে",
    "Add at least one product with a quantity.": "অন্তত একটি প্রোডাক্টের পরিমাণ দিন।",
    "products restocked": "টি প্রোডাক্টের স্টক যোগ হয়েছে",
    "products updated": "টি প্রোডাক্ট আপডেট হয়েছে",
    "Single": "একক",
    "e.g. Rahim Traders": "যেমন: রহিম ট্রেডার্স",
    "e.g. Invoice #2231": "যেমন: ইনভয়েস #২২৩১",
    "e.g. Damaged in delivery": "যেমন: ডেলিভারিতে নষ্ট",
    'Pending payment': 'পেমেন্ট বাকি', 'Mark as processing': 'প্রসেসিং-এ নিন', 'Mark as completed': 'সম্পন্ন করুন', 'Complete': 'সম্পন্ন', 'Add courier & tracking': 'কুরিয়ার ও ট্র্যাকিং দিন', 'Change status to…': 'স্ট্যাটাস বদলান…', 'Change status': 'স্ট্যাটাস বদলান',
    'New orders to process': 'প্রসেস করার নতুন অর্ডার', 'Waiting for payment': 'পেমেন্টের অপেক্ষায়', 'In review': 'রিভিউতে', 'Waiting for pickup': 'পিকআপের অপেক্ষায়', 'Delivered, paid': 'ডেলিভারড, টাকা এসেছে', 'Out for delivery': 'ডেলিভারির পথে', 'Partly delivered': 'আংশিক ডেলিভারড', 'Draft': 'ড্রাফট',
    'Desktop alerts': 'ডেস্কটপ অ্যালার্ট', 'Turn on desktop alerts': 'ডেস্কটপ অ্যালার্ট চালু করুন', 'Get a pop-up on your computer for new orders, even when this tab is in the background.': 'নতুন অর্ডার এলে কম্পিউটারে পপ-আপ আসবে, এই ট্যাব পেছনে থাকলেও।', 'Turned on': 'চালু হয়েছে', 'Blocked in the browser. Allow notifications for this site in the browser settings.': 'ব্রাউজারে বন্ধ করা আছে। ব্রাউজারের সেটিংসে এই সাইটের নোটিফিকেশন চালু করুন।',
    'New sale': 'নতুন বিক্রি', 'Confirmed': 'কনফার্মড', 'In transit': 'কুরিয়ারে', 'Delivered': 'ডেলিভারড', 'Returned': 'ফেরত', 'Incomplete': 'অসম্পূর্ণ',
    'Confirm': 'কনফার্ম', 'Confirm order': 'অর্ডার কনফার্ম', 'Send to courier': 'কুরিয়ারে পাঠান', 'Mark delivered': 'ডেলিভারড করুন', 'Mark returned': 'ফেরত হিসেবে রাখুন',
    'Restock': 'স্টকে ফেরত', 'Back in stock': 'স্টকে ফেরত গেছে', 'Track parcel': 'পার্সেল ট্র্যাক', 'Check status now': 'এখন স্ট্যাটাস দেখুন', 'Put on hold': 'হোল্ডে রাখুন',
    'Courier': 'কুরিয়ার', 'Couriers': 'কুরিয়ার', 'Integrations': 'ইন্টিগ্রেশন', 'Delivery charges': 'ডেলিভারি চার্জ', 'Blocked': 'ব্লকড', 'Due': 'বাকি',
    'Receive payment': 'টাকা নিন', 'Block this number': 'এই নম্বর ব্লক করুন', 'Unblock': 'আনব্লক', 'New customer': 'নতুন কাস্টমার', 'delivered': 'ডেলিভারড',
    'returned': 'ফেরত', 'cancelled': 'বাতিল', 'Ready for courier': 'কুরিয়ারে পাঠানোর জন্য তৈরি', 'With the courier': 'কুরিয়ারের কাছে', 'Returns to restock': 'স্টকে ফেরত দিতে হবে',
    'Incomplete orders': 'অসম্পূর্ণ অর্ডার', 'Courier COD to collect': 'কুরিয়ার থেকে COD পাওনা', 'Customer dues': 'কাস্টমারের বাকি', 'Paid': 'পরিশোধ',
    'Complete sale': 'বিক্রি সম্পন্ন', 'Cart': 'কার্ট', 'Customer': 'কাস্টমার', 'Discount': 'ছাড়', 'Delivery': 'ডেলিভারি', 'Total': 'মোট', 'Change': 'ফেরত দিন',
    'Print receipt': 'রসিদ প্রিন্ট', 'Connect': 'কানেক্ট', 'Connected': 'কানেক্টেড', 'Disconnect': 'ডিসকানেক্ট', 'Coming soon': 'শীঘ্রই আসছে', 'Save': 'সেভ',
    'Mark called': 'কল করা হয়েছে', 'Create order': 'অর্ডার তৈরি', 'Called': 'কল করা হয়েছে', 'Blocklist': 'ব্লক লিস্ট', 'Careful': 'সতর্ক', 'Risky': 'ঝুঁকিপূর্ণ', 'Good': 'ভালো', 'First order': 'প্রথম অর্ডার', 'Another courier': 'অন্য কুরিয়ার', 'Other couriers': 'অন্যান্য কুরিয়ার', 'Tracking number': 'ট্র্যাকিং নম্বর', 'Type the tracking number': 'ট্র্যাকিং নম্বর লিখুন'
  });

  /* ---------- small helpers ---------- */
  function cat() { return S.courierCat || B.couriers || []; }
  function connected() { return cat().filter(function (c) { return c.connected && !c.manual; }); }
  function manualList() { return cat().filter(function (c) { return c.manual; }); }
  function cById(id) { return cat().filter(function (c) { return c.id === id; })[0]; }
  function mark(c, size) {
    size = size || 34;
    if (c.logo) return '<span class="kd-cx-logo" style="width:' + size + 'px;height:' + size + 'px"><img src="' + esc(c.logo) + '" alt="' + esc(c.name) + '"></span>';
    return '<span class="kd-cx-logo kd-cx-init" style="width:' + size + 'px;height:' + size + 'px;background:' + esc(c.color || '#3A3A40') + ';font-size:' + Math.round(size * 0.44) + 'px">' + esc(c.name.charAt(0)) + '</span>';
  }
  function val(id) { var el = document.getElementById(id); return el ? el.value : ''; }
  function phoneOk(p) { return /^01\d{9}$/.test(String(p || '').replace(/\D/g, '').replace(/^880/, '0').replace(/^88/, '')); }
  function busy(btn, on) { if (!btn) return; btn.disabled = on; if (on) { btn.dataset.l = btn.innerHTML; btn.innerHTML = '<span class="kd-spin"></span>' + t('Please wait…'); } else if (btn.dataset.l) btn.innerHTML = btn.dataset.l; }

  /* After an order changed: update the list row and the open order page. */
  function orderChanged(r) {
    if (S.o && S.o.rows) { S.o.rows = S.o.rows.map(function (x) { return x.id === r.id ? r : x; }); S.o.menu = null; if (document.getElementById('kd-olist') && S.o.tab !== 'incomplete') K.renderOrders(); }
    if (S.od && S.od.id === r.id) K.pageOrder(r.id, true);
    K.refreshBadge();
  }

  /* ================= Send to courier ================= */
  ACT.ship = function (el) {
    closeShipPick();
    api('orders/' + el.dataset.id).then(function (o) { shipModal(o, connected()); }).catch(fail);
  };
  /* One-click courier button */
  function defCourier(list) { var d = S.settings.default_courier; return list.filter(function (c) { return c.id === d; })[0] || (list.length === 1 ? list[0] : null); }
  function closeShipPick() { var m = root.querySelector('.kd-shippick'); if (m) m.remove(); document.removeEventListener('mousedown', shipPickOut, true); }
  function shipPickOut(e) { if (!e.target.closest('.kd-shippick') && !e.target.closest('[data-a="oneship"]')) closeShipPick(); }
  function quickShip(id, c, btn) {
    if (btn) { btn.disabled = true; btn.classList.add('busy'); btn.dataset.l = btn.innerHTML; btn.innerHTML = '<span class="kd-spin"></span><span>' + t('Sending…') + '</span>'; }
    return api('orders/' + id + '/ship', { method: 'POST', body: { courier: c.id } }).then(function (r) {
      toast('#' + r.number + ' → ' + c.name + (r.courier && (r.courier.consignment || r.courier.tracking) ? ' · ' + (r.courier.consignment || r.courier.tracking) : ''));
      orderChanged(r);
    }).catch(function (e) {
      if (btn && document.body.contains(btn)) { btn.disabled = false; btn.classList.remove('busy'); btn.innerHTML = btn.dataset.l; }
      fail(e);
      // Something is missing (phone, area…): open the full form for this courier so it can be fixed.
      api('orders/' + id).then(function (o) { shipModal(o, connected(), c.id, e.message); }).catch(function () {});
    });
  }
  function noApiModal(id) {
    modal('<div class="kd-noapi">' + ico('dispatch', 22, 1.8) + '</div><h3>' + t('No courier connected') + '</h3>' +
      '<p style="margin:0;color:var(--muted)">' + t('To send orders in one click, connect your Steadfast, Pathao or RedX API in Settings → Integrations. It takes about a minute.') + '</p>' +
      '<div class="kd-row" style="justify-content:flex-end;gap:8px"><button type="button" class="kd-btn" data-a="shipman" data-id="' + id + '">' + t('Add tracking by hand') + '</button><button type="button" class="kd-btn primary" data-a="mgo" data-v="settings/integrations">' + t('Connect courier API') + '</button></div>');
  }
  ACT.shipman = function (el) { root.querySelectorAll('.kd-modal-bg').forEach(function (b) { b.remove(); }); api('orders/' + el.dataset.id).then(function (o) { shipModal(o, [], '_other'); }).catch(fail); };
  ACT.oneship = function (el) {
    var id = +el.dataset.id, list = connected();
    if (root.querySelector('.kd-shippick')) { var same = root.querySelector('.kd-shippick').dataset.id === String(id); closeShipPick(); if (same) return; }
    if (!list.length) return noApiModal(id);
    var d = defCourier(list);
    if (d) return quickShip(id, d, el);
    var pop = document.createElement('div');
    pop.className = 'kd-pop kd-shippick'; pop.dataset.id = id; pop.setAttribute('role', 'menu');
    pop.innerHTML = '<div class="kd-shippick-h">' + t('Send with') + '</div>' + list.map(function (c) { return '<button class="kd-mi" role="menuitem" data-a="shipvia" data-id="' + id + '" data-v="' + esc(c.id) + '">' + mark(c, 24) + '<span style="flex:1">' + esc(c.name) + '</span>' + (c.label ? '<span class="kd-mut" style="font-size:12px">' + esc(c.label) + '</span>' : '') + '</button>'; }).join('') +
      '<span class="kd-sep"></span><button class="kd-mi" data-a="ship" data-id="' + id + '">' + ico('pencil', 16) + t('More options…') + '</button>' +
      (B.canSettings ? '<button class="kd-mi kd-mut" data-a="mgo" data-v="settings/integrations" style="font-size:12.5px">' + ico('gear', 15) + t('Set a default courier') + '</button>' : '');
    root.appendChild(pop);
    var r = el.getBoundingClientRect(), rr = root.getBoundingClientRect(), h = pop.offsetHeight, w = pop.offsetWidth;
    var top = r.bottom + 6; if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - 6 - h);
    pop.style.top = (top - rr.top) + 'px'; pop.style.left = Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8) - rr.left) + 'px';
    setTimeout(function () { document.addEventListener('mousedown', shipPickOut, true); }, 0);
  };
  ACT.shipvia = function (el) {
    var id = +el.dataset.id, c = cById(el.dataset.v); closeShipPick();
    quickShip(id, c, root.querySelector('[data-a="oneship"][data-id="' + id + '"]'));
  };
  window.addEventListener('hashchange', closeShipPick);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeShipPick(); });
  ACT.mgo = function (el) { closeShipPick(); root.querySelectorAll('.kd-modal-bg').forEach(function (b) { b.remove(); }); K.go(el.dataset.v); };
  function optCard(c, checked) {
    var sub = c.id === '_other' ? t('Sundarban, eCourier…') : (c.label || t('Connected'));
    var logo = c.id === '_other' ? '<span class="kd-cx-logo" style="width:30px;height:30px;color:var(--text2)">' + ico('truck', 17) + '</span>' : mark(c, 30);
    return '<label class="kd-cxopt"><input type="radio" name="courier" value="' + esc(c.id) + '"' + (checked ? ' checked' : '') + '>' + logo + '<span><b>' + esc(c.name) + '</b><small>' + esc(sub) + '</small></span></label>';
  }
  function shipModal(o, list, pick, err) {
    var opts = list.concat([{ id: '_other', name: t('Another courier') }]);
    pick = pick || (defCourier(list) || {}).id || opts[0].id;
    var man = manualList();
    var h = '<h3>' + t('Send to courier') + ' · #' + esc(o.number) + '</h3>' +
      '<div class="kd-cxpick" role="radiogroup" aria-label="' + t('Courier') + '">' + opts.map(function (c) { return optCard(c, c.id === pick); }).join('') + '</div>' +
      (err ? '<div class="kd-hint" style="color:#C2353A">' + ico('alert', 16) + '<span>' + esc(err) + '</span></div>' : '') +
      (!list.length ? '<div class="kd-hint">' + ico('info', 16) + '<span>' + t('Connect Pathao, Steadfast or RedX in Settings → Integrations to book parcels in one click.') + ' <button type="button" class="kd-linkbtn" style="padding:0;font-size:12.5px;color:var(--accent)" data-a="mgo" data-v="settings/integrations">' + t('Connect') + '</button></span></div>' : '') +
      '<div class="kd-shipto"><b>' + esc(o.name) + '</b> · ' + esc(o.phone || '—') + '<div class="kd-mut" style="font-size:12.5px">' + esc(o.shipAddress || t('No address on this order')) + '</div><div id="kd-phwarn"></div></div>' +
      '<div id="kd-manbox"><div class="kd-row" style="flex-wrap:nowrap;gap:10px"><label class="kd-field" style="flex:1">' + t('Courier') + '<select name="mcourier">' + man.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>'; }).join('') + '</select></label>' +
      '<label class="kd-field" style="flex:1">' + t('Tracking number') + '<input name="tracking" maxlength="60" autocomplete="off" placeholder="' + esc(t('Optional')) + '"></label></div><label class="kd-field" id="kd-mname" hidden>' + t('Courier name') + '<input name="mname" maxlength="60"></label></div>' +
      '<div class="kd-row" style="flex-wrap:nowrap;gap:10px"><label class="kd-field" style="flex:1">' + t('Cash to collect') + ' (' + esc(K.CUR) + ')<input type="number" name="cod" min="0" step="1" value="' + esc(Math.round(o.codAmount || 0)) + '"></label>' +
      '<label class="kd-field kd-apionly" style="flex:1">' + t('Weight (kg)') + '<input type="number" name="weight" min="0.1" step="0.1" value="' + esc(o.weight || 0.5) + '"></label></div>' +
      '<div id="kd-ptzone" class="kd-apionly"></div>' +
      '<label class="kd-field kd-apionly">' + t('Note for the rider') + '<input name="note" maxlength="200" value="' + esc(o.note || '') + '" placeholder="' + esc(t('e.g. Call before delivery')) + '"></label>' +
      '<div class="kd-row" style="justify-content:flex-end"><button type="button" class="kd-btn" data-close>' + t('Not now') + '</button><button type="submit" class="kd-btn primary">' + ico('truck', 16) + t('Send') + '</button></div>';
    var close = modal(h, function (fd) {
      var btn = root.querySelector('.kd-modal button[type=submit]'); busy(btn, true);
      var cid = fd.get('courier'), req;
      if (cid === '_other') {
        req = api('orders/' + o.id + '/ship-manual', { method: 'POST', body: { courier: fd.get('mcourier'), tracking: fd.get('tracking'), name: fd.get('mname'), cod: fd.get('cod') } });
      } else {
        req = api('orders/' + o.id + '/ship', { method: 'POST', body: { courier: cid, cod: fd.get('cod'), weight: fd.get('weight'), note: fd.get('note'), city: fd.get('city') || 0, zone: fd.get('zone') || 0, area: fd.get('area') || 0 } });
      }
      return req.then(function (r) {
        close();
        toast('#' + r.number + ' → ' + (r.courier ? r.courier.name + (r.courier.consignment || r.courier.tracking ? ' · ' + (r.courier.consignment || r.courier.tracking) : '') : t('In transit')));
        orderChanged(r);
      }).catch(function (e) { busy(btn, false); fail(e); });
    });
    var form = root.querySelector('.kd-modal');
    var sync = function () {
      var cid = (form.querySelector('[name=courier]:checked') || {}).value, manual = cid === '_other';
      form.querySelector('#kd-manbox').hidden = !manual;
      form.querySelectorAll('.kd-apionly').forEach(function (x) { x.hidden = manual; });
      form.querySelector('#kd-phwarn').innerHTML = !manual && !phoneOk(o.phone) ? '<div style="color:#C2353A;font-size:12.5px;margin-top:4px">' + t('The phone number must be 11 digits (01XXXXXXXXX). Edit the order first.') + '</div>' : '';
      zoneBox(cid);
    };
    var zoneBox = function (cid) {
      var box = document.getElementById('kd-ptzone'); if (!box) return;
      if (box.dataset.for === cid) return; box.dataset.for = cid;
      if (cid === 'redx') {
        box.innerHTML = '<label class="kd-field">' + t('Delivery area') + ' <small>' + t('found from the address when left empty') + '</small><select name="area"><option value="">' + t('Find from the address') + '</option></select></label>';
        var sel = box.querySelector('select');
        api('couriers/redx/areas').then(function (l) { sel.innerHTML += l.map(function (a) { return '<option value="' + a.id + '">' + esc(a.name) + (a.district ? ' — ' + esc(a.district) : '') + '</option>'; }).join(''); }).catch(function () {});
        return;
      }
      if (cid !== 'pathao') { box.innerHTML = ''; return; }
      box.innerHTML = '<div class="kd-row" style="flex-wrap:nowrap;gap:10px"><label class="kd-field" style="flex:1">' + t('City') + ' <small>' + t('optional') + '</small><select name="city"><option value="">' + t('Pathao finds it from the address') + '</option></select></label><label class="kd-field" style="flex:1">' + t('Zone') + '<select name="zone" disabled><option value="">—</option></select></label></div>';
      var city = box.querySelector('[name=city]'), zone = box.querySelector('[name=zone]');
      api('couriers/pathao/cities').then(function (l) { city.innerHTML += l.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join(''); }).catch(function () {});
      city.addEventListener('change', function () {
        zone.innerHTML = '<option value="">—</option>'; zone.disabled = !city.value; if (!city.value) return;
        api('couriers/pathao/zones/' + city.value).then(function (l) { zone.innerHTML += l.map(function (z) { return '<option value="' + z.id + '">' + esc(z.name) + '</option>'; }).join(''); }).catch(function () {});
      });
    };
    form.querySelectorAll('[name=courier]').forEach(function (r) { r.addEventListener('change', sync); });
    form.querySelector('[name=mcourier]').addEventListener('change', function (e) { form.querySelector('#kd-mname').hidden = e.target.value !== 'other'; });
    sync();
  }

  ACT.shipbulk = function () {
    var ids = Object.keys(S.o.sel).filter(function (k) { return S.o.sel[k]; }), list = connected();
    if (!ids.length) return;
    if (!list.length) return toast(t('Connect Pathao, Steadfast or RedX to send many orders at once.'), true);
    var h = '<h3>' + t('Send') + ' ' + ids.length + ' ' + t('orders to courier') + '</h3>' +
      '<div class="kd-cxpick">' + list.map(function (c, i) { var dc = defCourier(list); return '<label class="kd-cxopt"><input type="radio" name="courier" value="' + esc(c.id) + '"' + ((dc ? dc.id === c.id : i === 0) ? ' checked' : '') + '>' + mark(c, 30) + '<span><b>' + esc(c.name) + '</b><small>' + esc(c.label || t('Connected')) + '</small></span></label>'; }).join('') + '</div>' +
      '<p class="kd-sub" style="margin:0">' + t('Each order goes with its own cash amount and the customer’s address. Orders that are already with a courier are skipped.') + '</p>' +
      '<div class="kd-row" style="justify-content:flex-end"><button type="button" class="kd-btn" data-close>' + t('Not now') + '</button><button type="submit" class="kd-btn primary">' + ico('truck', 16) + t('Send all') + '</button></div>';
    var close = modal(h, function (fd) {
      var btn = root.querySelector('.kd-modal button[type=submit]'); busy(btn, true);
      return api('orders/ship-bulk', { method: 'POST', body: { ids: ids, courier: fd.get('courier') } }).then(function (r) {
        close();
        if (r.sent) toast(r.sent + ' ' + t('orders sent to courier'));
        if (r.errors && r.errors.length) modal('<h3>' + r.errors.length + ' ' + t('orders were not sent') + '</h3><ul class="kd-errlist">' + r.errors.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul><div class="kd-row" style="justify-content:flex-end"><button type="button" class="kd-btn ink" data-close>OK</button></div>');
        K.loadOrders(true); K.refreshBadge();
      }).catch(function (e) { busy(btn, false); fail(e); });
    });
  };

  ACT.track = function (el) {
    toast(t('Asking the courier…'));
    api('orders/' + el.dataset.id + '/track', { method: 'POST' }).then(function (r) { toast('#' + r.number + ' · ' + K.cstat((r.courier && r.courier.status) || '')); orderChanged(r); }).catch(fail);
  };

  ACT.restock = function (el) {
    K.confirmBox(t('Put these items back in stock?'), t('The products in this returned order are added back to your stock.'), t('Restock'), false).then(function (ok) {
      if (!ok) return;
      api('orders/' + el.dataset.id + '/restock', { method: 'POST' }).then(function (r) { toast('#' + r.number + ' · ' + t('Back in stock')); orderChanged(r); }).catch(fail);
    });
  };

  /* ================= Customer record, block, dues ================= */
  EXT.recordCard = function (o) {
    var r = o.record; if (!r || !o.phone) return '';
    var cell = function (n, l, c) { return '<div class="kd-recc"><b style="color:' + c + '">' + num(n) + '</b><span>' + t(l) + '</span></div>'; };
    return '<div class="kd-reccard"><div class="kd-row" style="justify-content:space-between;flex-wrap:nowrap"><span style="font-size:12.5px;color:var(--muted);font-weight:600">' + t('Delivery record') + '</span>' + K.recBadge(r) + '</div>' +
      '<div class="kd-recgrid">' + cell(r.delivered, 'delivered', 'var(--ok)') + cell(r.returned, 'returned', '#C2353A') + cell(r.cancelled, 'cancelled', 'var(--muted)') + '</div>' +
      (B.canEdit ? '<button class="kd-linkbtn" style="padding:0;font-size:12.5px;' + (r.blocked ? '' : 'color:#C2353A') + '" data-a="' + (r.blocked ? 'unblock' : 'block') + '" data-phone="' + esc(o.phone) + '" data-name="' + esc(o.name) + '">' + ico(r.blocked ? 'ok' : 'xcircle', 14) + t(r.blocked ? 'Unblock' : 'Block this number') + '</button>' : '') + '</div>';
  };
  EXT.courierCard = function (o) {
    var c = o.courier; if (!c) return '';
    var row = function (l, v) { return '<div class="kd-row" style="justify-content:space-between;flex-wrap:nowrap"><span style="color:var(--muted)">' + t(l) + '</span><span style="font-weight:600;text-align:right">' + v + '</span></div>'; };
    var info = cById(c.id) || { name: c.name, color: '#3A3A40', logo: c.logo };
    return '<section class="kd-box kd-stack kd-in kd-d3"><div class="kd-row" style="flex-wrap:nowrap;gap:10px">' + mark(info, 34) + '<div style="flex:1"><h2>' + esc(c.name) + '</h2><span class="kd-mut">' + t('Sent') + ' ' + (c.sent ? K.ago(c.sent) : '') + '</span></div>' + (c.url ? '<a class="kd-btn sm" href="' + esc(c.url) + '" target="_blank" rel="noopener">' + ico('ext', 14) + t('Track') + '</a>' : '') + '</div>' +
      (c.consignment ? row('Consignment', '<span class="kd-code">' + esc(c.consignment) + '</span>') : '') + (c.tracking ? row('Tracking code', esc(c.tracking)) : '') +
      (c.status ? row('Courier status', esc(K.cstat(c.status))) : '') + row('Cash to collect', money(c.cod)) + (c.fee ? row('Courier fee', money(c.fee)) : '') + '</section>';
  };
  ACT.block = function (el) {
    var phone = el.dataset.phone, name = el.dataset.name || '';
    modal('<h3>' + t('Block') + ' ' + esc(phone) + '?</h3><p style="margin:0;color:var(--muted)">' + t('Orders from this number are stopped at checkout. You can unblock any time.') + '</p>' +
      '<label class="kd-field">' + t('Reason') + ' <small>' + t('only you see this') + '</small><input name="reason" maxlength="120" placeholder="' + esc(t('e.g. Refused 3 parcels')) + '"></label>' +
      '<div class="kd-row" style="justify-content:flex-end"><button type="button" class="kd-btn" data-close>' + t('Keep') + '</button><button type="submit" class="kd-btn" style="background:#C2353A;color:#fff;border-color:transparent">' + t('Block') + '</button></div>',
      function (fd) { api('blocklist', { method: 'POST', body: { phone: phone, name: name, reason: fd.get('reason') } }).then(afterBlock(t('Number blocked'))).catch(fail); });
  };
  ACT.unblock = function (el) { api('blocklist/remove', { method: 'POST', body: { phone: el.dataset.phone } }).then(afterBlock(t('Number unblocked'))).catch(fail); };
  function afterBlock(msg) {
    return function (r) {
      toast(msg);
      if (S.od && document.querySelector('.kd-reccard')) K.pageOrder(S.od.id, true);
      if (S.c && document.getElementById('kd-clist')) K.loadCustomers(true);
      if (document.getElementById('kd-blk')) renderBlock(r.items);
    };
  }
  ACT.duerecv = function (el) {
    var due = +el.dataset.due, methods = B.payMethods || { cash: 'Cash' };
    modal('<h3>' + t('Receive payment') + '</h3><p style="margin:0;color:var(--muted)">' + esc(el.dataset.name) + ' · ' + esc(el.dataset.phone) + ' · ' + t('Due') + ' <b style="color:#B37A00">' + money(due) + '</b></p>' +
      '<label class="kd-field">' + t('Amount') + ' (' + esc(K.CUR) + ')<input type="number" name="amount" min="1" max="' + due + '" step="any" value="' + due + '" required></label>' +
      '<label class="kd-field">' + t('Paid by') + '<select name="method">' + Object.keys(methods).filter(function (k) { return k !== 'cod'; }).map(function (k) { return '<option value="' + k + '">' + esc(methods[k]) + '</option>'; }).join('') + '</select></label>' +
      '<div class="kd-row" style="justify-content:flex-end"><button type="button" class="kd-btn" data-close>' + t('Not now') + '</button><button type="submit" class="kd-btn primary">' + t('Save payment') + '</button></div>',
      function (fd) {
        return api('dues/receive', { method: 'POST', body: { phone: el.dataset.phone, amount: fd.get('amount'), method: fd.get('method') } }).then(function () {
          root.querySelectorAll('.kd-modal-bg').forEach(function (b) { b.remove(); });
          toast(t('Payment saved')); if (S.c) K.loadCustomers(true);
        }).catch(fail);
      });
  };

  /* ================= Incomplete orders ================= */
  EXT.incomplete = function () {
    var el = document.getElementById('kd-olist'); if (!el) return;
    el.innerHTML = '<div class="kd-sk" style="height:44px;margin:6px 0"></div>'.repeat(4);
    api('incomplete').then(function (r) {
      S.inc = r.items;
      var n = root.querySelector('[data-cnt="incomplete"]'); if (n) n.textContent = num(r.count);
      renderIncomplete();
    }).catch(fail);
  };
  function renderIncomplete() {
    var el = document.getElementById('kd-olist'); if (!el) return;
    var rows = S.inc || [];
    var intro = '<div class="kd-hint">' + ico('info', 16) + '<span>' + t('People who typed their phone number at checkout but did not place the order. Call them — many will still buy. They leave this list by themselves when they order.') + '</span></div>';
    if (!rows.length) { el.innerHTML = intro + K.emptyState(t('No incomplete orders right now.'), 'phone'); return; }
    el.innerHTML = intro + '<div class="kd-scroll"><table class="kd-table" style="min-width:820px"><thead><tr><th>' + t('Customer') + '</th><th>' + t('In the cart') + '</th><th>' + t('Address') + '</th><th class="r">' + t('Total') + '</th><th>' + t('Left') + '</th><th></th></tr></thead><tbody>' +
      rows.map(function (x, i) {
        var wa = String(x.phone).replace(/\D/g, '').replace(/^0/, '880');
        return '<tr><td><b>' + esc(x.name || t('No name')) + '</b><div class="kd-mut">' + esc(x.phone) + '</div>' + K.recBadge(x.record) + '</td>' +
          '<td style="color:var(--text2);max-width:240px">' + (x.cart.length ? x.cart.map(function (c) { return esc(c.name) + ' × ' + c.qty; }).join(', ') : '<span class="kd-mut">—</span>') + '</td>' +
          '<td style="color:var(--text2);max-width:200px">' + esc([x.address, x.city].filter(Boolean).join(', ') || '—') + '</td><td class="r kd-b kd-num">' + (x.total ? money(x.total) : '—') + '</td>' +
          '<td>' + K.ago(x.time) + (x.status === 'called' ? '<div class="kd-mut" style="color:var(--ok)">' + t('Called') + '</div>' : '') + '</td>' +
          '<td><div class="kd-row" style="gap:2px;flex-wrap:nowrap;justify-content:flex-end">' + K.callBtn(x.phone, false, x.name) + K.waBtn(x.phone) +
          (B.canEdit ? (x.status !== 'called' ? '<button class="kd-ibtn" data-a="inccall" data-i="' + i + '" title="' + t('Mark called') + '" aria-label="' + t('Mark called') + '">' + ico('ok', 17) + '</button>' : '') + '<button class="kd-btn sm" data-a="incorder" data-i="' + i + '">' + t('Create order') + '</button><button class="kd-ibtn red" data-a="incdel" data-i="' + i + '" title="Delete" aria-label="Delete">' + ico('trash', 17) + '</button>' : '') + '</div></td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  ACT.inccall = function (el) { var x = S.inc[+el.dataset.i]; api('incomplete/' + x.id + '/called', { method: 'POST' }).then(function () { x.status = 'called'; renderIncomplete(); }).catch(fail); };
  ACT.incdel = function (el) { var x = S.inc[+el.dataset.i]; api('incomplete/' + x.id, { method: 'DELETE' }).then(function () { S.inc.splice(+el.dataset.i, 1); renderIncomplete(); var n = root.querySelector('[data-cnt="incomplete"]'); if (n) n.textContent = num(S.inc.length); toast(t('Removed')); }).catch(fail); };
  ACT.incorder = function (el) {
    var x = S.inc[+el.dataset.i];
    S.posPrefill = { phone: x.phone, name: x.name, address: x.address, city: x.city, delivery: true, lead: x.id, cart: x.cart.map(function (c) { return { id: c.id, name: c.name, opt: '', price: c.price, qty: c.qty, stock: null }; }) };
    K.go('pos');
  };

  /* ================= New sale (POS) ================= */
  function posState() {
    if (!S.pos) S.pos = { cart: [], res: [], q: '', phone: '', name: '', address: '', city: '', delivery: false, area: 'inside', shipping: 0, discount: '', method: 'cash', paid: '', note: '', cust: null };
    return S.pos;
  }
  PAGES.pos = function () {
    if (!B.wcActive) return K.noWc();
    var P = posState();
    if (S.posPrefill) {
      var f = S.posPrefill; S.posPrefill = null;
      Object.assign(P, { phone: f.phone || '', name: f.name || '', address: f.address || '', city: f.city || '', delivery: !!f.delivery, cart: f.cart || [], method: 'cod', paid: '', cust: null });
    }
    if (!S.delivery) api('delivery').then(function (d) { S.delivery = d; if (P.delivery && !P.shipping) { setArea(P.area); } }).catch(function () {});
    var methods = B.payMethods || { cash: 'Cash' };
    K.view('<div class="kd-page"><div class="kd-row kd-in"><div class="kd-grow"><h1 class="kd-title">' + t('New sale') + '</h1><span class="kd-sub">' + t('Scan a barcode or search a product. Counter sales finish at once; sales for delivery wait in Confirmed for the courier.') + '</span></div></div>' +
      '<div class="kd-pos kd-in kd-d1">' +
      '<section class="kd-box kd-posl"><label class="kd-search" style="flex:none;max-width:none">' + ico('search', 17, 2) + '<input type="search" id="kd-posq" value="' + esc(P.q) + '" placeholder="' + esc(t('Product name, SKU or barcode…')) + '" autocomplete="off" aria-label="Find product"><span class="kd-kbd">Enter</span></label><div id="kd-posres" class="kd-posres"></div></section>' +
      '<section class="kd-box kd-posr">' +
      '<div class="kd-posblock"><div class="kd-row" style="flex-wrap:nowrap;gap:8px"><label class="kd-field" style="flex:1">' + t('Phone') + '<input id="kd-posph" inputmode="tel" maxlength="14" value="' + esc(P.phone) + '" placeholder="01XXXXXXXXX"></label><label class="kd-field" style="flex:1.2">' + t('Customer name') + '<input id="kd-posnm" value="' + esc(P.name) + '" placeholder="' + esc(t('Walk-in customer')) + '"></label></div><div id="kd-poscust"></div>' +
      '<label class="kd-row kd-postog"><span class="kd-grow"><b>' + t('Home delivery') + '</b><small>' + t('Send with a courier') + '</small></span><button type="button" class="kd-switch' + (P.delivery ? ' on' : '') + '" role="switch" aria-checked="' + P.delivery + '" data-a="posdel"><span></span></button></label><div id="kd-posdel"></div></div>' +
      '<div class="kd-posblock"><div class="kd-row" style="justify-content:space-between"><b>' + t('Cart') + '</b><button class="kd-linkbtn" style="padding:0;font-size:12.5px" data-a="posclear">' + t('Clear') + '</button></div><div id="kd-poscart"></div></div>' +
      '<div class="kd-posblock"><div class="kd-posmeth" id="kd-posmeth" role="radiogroup" aria-label="Payment">' + Object.keys(methods).map(function (k) { return '<button type="button" role="radio" aria-checked="' + (P.method === k) + '" data-a="posmeth" data-v="' + k + '" class="kd-chipbtn' + (P.method === k ? ' on' : '') + '">' + esc(k === 'cod' ? 'COD' : methods[k]) + '</button>'; }).join('') + '</div><div id="kd-postot"></div>' +
      '<button class="kd-btn primary kd-possell" data-a="possell">' + t('Complete sale') + '</button></div>' +
      '</section></div></div>');
    renderDel(); renderCart(); custInfo(); search(P.q);
    var q = document.getElementById('kd-posq');
    q.addEventListener('input', K.debounce(function () { P.q = q.value; search(q.value); }, 250));
    q.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return; e.preventDefault();
      api('pos/products', { params: { q: q.value } }).then(function (r) { P.res = r.items; renderRes(); if ((r.exact || r.items.length === 1) && r.items[0] && !r.items[0].out) { addItem(r.items[0]); q.value = ''; P.q = ''; } }).catch(fail);
    });
    var ph = document.getElementById('kd-posph'), nm = document.getElementById('kd-posnm');
    ph.addEventListener('input', function () { P.phone = ph.value; P.cust = null; if (phoneOk(ph.value)) lookup(ph.value); else custInfo(); });
    nm.addEventListener('input', function () { P.name = nm.value; });
    if (P.phone && phoneOk(P.phone)) lookup(P.phone);
    setTimeout(function () { q.focus(); }, 60);
  };
  function search(q) {
    var P = posState();
    api('pos/products', { params: { q: q } }).then(function (r) { if (P.q !== q && q !== '') return; P.res = r.items; renderRes(); }).catch(fail);
  }
  function renderRes() {
    var el = document.getElementById('kd-posres'), P = posState(); if (!el) return;
    if (!P.res.length) { el.innerHTML = K.emptyState(t('No products found.'), 'box'); return; }
    el.innerHTML = P.res.map(function (p, i) {
      return '<button class="kd-posp' + (p.out ? ' out' : '') + '" data-a="posadd" data-i="' + i + '"' + (p.out ? ' disabled' : '') + '><span class="kd-pospimg">' + (p.image ? '<img src="' + esc(p.image) + '" alt="" loading="lazy">' : ico('image', 20)) + '</span>' +
        '<span class="kd-pospname">' + esc(p.name) + (p.opt ? '<small>' + esc(p.opt) + '</small>' : '') + '</span><span class="kd-row" style="justify-content:space-between;width:100%;flex-wrap:nowrap"><b class="kd-num">' + money(p.price) + '</b><small class="kd-mut">' + (p.out ? t('Out of stock') : p.stock == null ? '' : num(p.stock) + ' ' + t('left')) + '</small></span></button>';
    }).join('');
  }
  ACT.posadd = function (el) { var p = posState().res[+el.dataset.i]; if (p && !p.out) addItem(p); };
  function addItem(p) {
    var P = posState(), ex = P.cart.filter(function (c) { return c.id === p.id; })[0];
    if (ex) { if (p.stock != null && ex.qty >= p.stock) return toast(t('Only') + ' ' + p.stock + ' ' + t('in stock'), true); ex.qty++; }
    else P.cart.push({ id: p.id, name: p.name, opt: p.opt || '', price: p.price, qty: 1, stock: p.stock });
    renderCart();
  }
  ACT.posqty = function (el) {
    var P = posState(), c = P.cart[+el.dataset.i]; if (!c) return;
    var n = c.qty + (+el.dataset.d);
    if (c.stock != null && n > c.stock) return toast(t('Only') + ' ' + c.stock + ' ' + t('in stock'), true);
    if (n < 1) P.cart.splice(+el.dataset.i, 1); else c.qty = n;
    renderCart();
  };
  ACT.posclear = function () { posState().cart = []; renderCart(); };
  ACT.posmeth = function (el) { var P = posState(); P.method = el.dataset.v; el.parentNode.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b === el); b.setAttribute('aria-checked', b === el); }); if (P.method === 'cod') P.paid = ''; renderTot(); };
  ACT.posdel = function (el) {
    var P = posState(); P.delivery = !P.delivery; el.classList.toggle('on', P.delivery); el.setAttribute('aria-checked', P.delivery);
    if (P.delivery) setArea(P.area); else P.shipping = 0;
    renderDel(); renderTot();
  };
  ACT.posarea = function (el) { setArea(el.dataset.v); K.segSet(el.parentNode, el); var s = document.getElementById('kd-posship'); if (s) s.value = posState().shipping; renderTot(); };
  function setArea(a) {
    var P = posState(), d = S.delivery || { inside: 60, suburb: 100, outside: 120 };
    P.area = a; P.shipping = +d[a] || 0;
    var s = document.getElementById('kd-posship'); if (s) s.value = P.shipping;
    renderTot();
  }
  function totals() {
    var P = posState();
    var sub = P.cart.reduce(function (a, c) { return a + (+c.price || 0) * c.qty; }, 0);
    var ship = P.delivery ? (+P.shipping || 0) : 0, disc = Math.min(+P.discount || 0, sub + ship);
    var total = Math.max(0, sub + ship - disc);
    var paid = P.method === 'cod' ? 0 : (P.paid === '' ? total : (+P.paid || 0));
    return { sub: sub, ship: ship, disc: disc, total: total, paid: paid, due: P.method === 'cod' ? 0 : Math.max(0, total - paid), change: Math.max(0, paid - total) };
  }
  function renderDel() {
    var el = document.getElementById('kd-posdel'), P = posState(); if (!el) return;
    if (!P.delivery) { el.innerHTML = ''; return; }
    el.innerHTML = '<label class="kd-field">' + t('Address') + '<input id="kd-posad" value="' + esc(P.address) + '" placeholder="' + esc(t('House, road, area')) + '"></label>' +
      '<div class="kd-row" style="flex-wrap:nowrap;gap:8px"><label class="kd-field" style="flex:1">' + t('City / district') + '<input id="kd-posct" value="' + esc(P.city) + '"></label><label class="kd-field" style="width:110px">' + t('Delivery') + ' (' + esc(K.CUR) + ')<input id="kd-posship" type="number" min="0" value="' + esc(P.shipping) + '"></label></div>' +
      '<div class="kd-seg sq" style="align-self:flex-start">' + [['inside', 'Inside Dhaka'], ['suburb', 'Dhaka suburbs'], ['outside', 'Outside Dhaka']].map(function (a) { return '<button type="button" data-a="posarea" data-v="' + a[0] + '" class="' + (P.area === a[0] ? 'on' : '') + '">' + t(a[1]) + '</button>'; }).join('') + '</div>';
    K.pills(el);
    el.querySelector('#kd-posad').addEventListener('input', function (e) { P.address = e.target.value; });
    el.querySelector('#kd-posct').addEventListener('input', function (e) { P.city = e.target.value; });
    el.querySelector('#kd-posship').addEventListener('input', function (e) { P.shipping = e.target.value; renderTot(); });
  }
  function renderCart() {
    var el = document.getElementById('kd-poscart'), P = posState(); if (!el) return;
    if (!P.cart.length) { el.innerHTML = '<div class="kd-posempty">' + ico('cart', 20) + '<span>' + t('Tap a product to add it') + '</span></div>'; renderTot(); return; }
    el.innerHTML = P.cart.map(function (c, i) {
      return '<div class="kd-posline"><div style="flex:1;min-width:0"><b>' + esc(c.name) + '</b>' + (c.opt ? '<small>' + esc(c.opt) + '</small>' : '') + '<div class="kd-row" style="gap:6px;flex-wrap:nowrap;margin-top:4px"><span class="kd-mut">' + esc(K.CUR) + '</span><input class="kd-posprice" type="number" min="0" step="any" data-pi="' + i + '" value="' + esc(c.price) + '" aria-label="Price"></div></div>' +
        '<div class="kd-qty"><button type="button" data-a="posqty" data-i="' + i + '" data-d="-1" aria-label="Less">−</button><span>' + c.qty + '</span><button type="button" data-a="posqty" data-i="' + i + '" data-d="1" aria-label="More">+</button></div><b class="kd-num" style="width:76px;text-align:right" data-lt="' + i + '">' + money((+c.price || 0) * c.qty) + '</b></div>';
    }).join('');
    el.querySelectorAll('[data-pi]').forEach(function (inp) {
      inp.addEventListener('input', function () { var c = P.cart[+inp.dataset.pi]; c.price = inp.value; var lt = el.querySelector('[data-lt="' + inp.dataset.pi + '"]'); if (lt) lt.textContent = money((+c.price || 0) * c.qty); renderTot(); });
    });
    renderTot();
  }
  function renderTot() {
    var el = document.getElementById('kd-postot'), P = posState(); if (!el) return;
    var x = totals(), row = function (l, v, s) { return '<div class="kd-row" style="justify-content:space-between;flex-wrap:nowrap"><span style="color:var(--muted)">' + l + '</span><span class="kd-num" style="font-weight:600;' + (s || '') + '">' + v + '</span></div>'; };
    var focus = document.activeElement && document.activeElement.id;
    el.innerHTML = row(t('Subtotal'), money(x.sub)) + (P.delivery ? row(t('Delivery'), money(x.ship)) : '') +
      '<div class="kd-row" style="justify-content:space-between;flex-wrap:nowrap"><span style="color:var(--muted)">' + t('Discount') + '</span><input id="kd-posdisc" class="kd-posmini" type="number" min="0" value="' + esc(P.discount) + '" placeholder="0" aria-label="Discount"></div>' +
      '<div class="kd-postotal"><span>' + t('Total') + '</span><b class="kd-num">' + money(x.total) + '</b></div>' +
      (P.method === 'cod' ? '<div class="kd-mut" style="font-size:12.5px">' + t('The courier collects') + ' ' + money(x.total) + ' ' + t('from the customer.') + '</div>' :
        '<div class="kd-row" style="justify-content:space-between;flex-wrap:nowrap"><span style="color:var(--muted)">' + t('Paid now') + '</span><input id="kd-pospaid" class="kd-posmini" type="number" min="0" value="' + esc(P.paid) + '" placeholder="' + esc(x.total) + '" aria-label="Paid now"></div>' +
        (x.due > 0 ? row(t('Due'), money(x.due), 'color:#B37A00') : '') + (x.change > 0 ? row(t('Change'), money(x.change), 'color:var(--ok)') : ''));
    var d = el.querySelector('#kd-posdisc'), p = el.querySelector('#kd-pospaid');
    d.addEventListener('input', function () { P.discount = d.value; refreshNums(); });
    if (p) p.addEventListener('input', function () { P.paid = p.value; refreshNums(); });
    if (focus === 'kd-posdisc' || focus === 'kd-pospaid') { var f = document.getElementById(focus); if (f) { f.focus(); try { f.setSelectionRange(f.value.length, f.value.length); } catch (e) {} } }
    var sell = root.querySelector('.kd-possell');
    if (sell) { sell.disabled = !P.cart.length; sell.innerHTML = (P.delivery ? t('Confirm sale') : t('Complete sale')) + (P.cart.length ? ' · ' + money(x.total) : ''); }
  }
  var refreshNums = K.debounce(renderTot, 400);
  function lookup(ph) {
    var P = posState();
    api('pos/customer', { params: { phone: ph } }).then(function (r) {
      if (P.phone !== ph) return;
      P.cust = r;
      if (r.found) {
        if (!P.name && r.name) { P.name = r.name; var nm = document.getElementById('kd-posnm'); if (nm) nm.value = r.name; }
        if (!P.address && r.address) P.address = r.address; if (!P.city && r.city) P.city = r.city;
        if (P.delivery) renderDel();
      }
      custInfo();
    }).catch(function () {});
  }
  function custInfo() {
    var el = document.getElementById('kd-poscust'), P = posState(); if (!el) return;
    var c = P.cust; if (!c) { el.innerHTML = ''; return; }
    el.innerHTML = '<div class="kd-row" style="gap:8px;margin-top:-2px">' + (c.found ? '<span class="kd-mut">' + t('Returning customer') + '</span>' : '<span class="kd-mut">' + t('New customer') + '</span>') + K.recBadge(c.record) +
      (c.due > 0 ? '<span style="font-size:12px;color:#B37A00;font-weight:600">' + t('Old due') + ' ' + money(c.due) + '</span>' : '') + '</div>';
  }
  ACT.possell = function (el, e, allowBlocked) {
    var P = posState(); if (!P.cart.length) return;
    var x = totals();
    if (P.delivery && (!phoneOk(P.phone) || String(P.address).trim().length < 8)) return toast(t('For delivery, write an 11-digit phone and the full address.'), true);
    if (x.due > 0 && !phoneOk(P.phone)) return toast(t('Write the customer’s phone number to keep a due.'), true);
    var body = { items: P.cart.map(function (c) { return { id: c.id, qty: c.qty, price: c.price }; }), phone: P.phone, name: P.name, address: P.address, city: P.city, delivery: P.delivery, shipping: x.ship, discount: x.disc, method: P.method, paid: P.method === 'cod' ? 0 : Math.min(x.paid, x.total), note: P.note, allowBlocked: !!allowBlocked };
    var btn = root.querySelector('.kd-possell'); busy(btn, true);
    api('pos/sale', { method: 'POST', body: body }).then(function (r) {
      S.pos = null; K.refreshBadge();
      PAGES.pos(); receiptModal(r);
    }).catch(function (er) {
      busy(btn, false);
      if (er.data && er.data.code === 'kdwp_blocked') {
        return K.confirmBox(t('This number is blocked'), t('You blocked this phone number. Sell to them anyway?'), t('Sell anyway'), true).then(function (ok) { if (ok) ACT.possell(el, e, true); });
      }
      fail(er);
    });
  };
  function receiptHTML(r) {
    var line = function (l, v, b) { return '<tr' + (b ? ' class="b"' : '') + '><td>' + l + '</td><td class="r">' + v + '</td></tr>'; };
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>#' + esc(r.number) + '</title><style>@page{size:80mm auto;margin:4mm}body{font:12px/1.45 "Plus Jakarta Sans","Hind Siliguri",system-ui,sans-serif;color:#111;width:72mm;margin:0 auto}h1{font-size:15px;margin:0;text-align:center}.c{text-align:center;color:#444}table{width:100%;border-collapse:collapse}td{padding:2px 0;vertical-align:top}.r{text-align:right;white-space:nowrap}.b td{font-weight:700;font-size:13px;border-top:1px dashed #999;padding-top:5px}hr{border:0;border-top:1px dashed #999;margin:6px 0}small{color:#555}</style></head><body>' +
      '<h1>' + esc(r.store.name || '') + '</h1><div class="c">' + esc(r.store.address || '') + (r.store.phone ? '<br>' + esc(r.store.phone) : '') + '</div><hr>' +
      '<table>' + line('#' + esc(r.number), new Date(r.date * 1000).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })) + (r.name ? line(esc(r.name), esc(r.phone || '')) : '') + '</table><hr><table>' +
      r.items.map(function (i) { return '<tr><td>' + esc(i.name) + '<br><small>' + i.qty + ' × ' + money(i.price) + '</small></td><td class="r">' + money(i.total) + '</td></tr>'; }).join('') + '</table><hr><table>' +
      line('Subtotal', money(r.subtotal)) + (r.shipping ? line('Delivery', money(r.shipping)) : '') + (r.discount ? line('Discount', '−' + money(r.discount)) : '') + line('Total', money(r.total), 1) +
      line('Paid (' + esc(r.method) + ')', money(r.paid)) + (r.due > 0 ? line('Due', money(r.due)) : '') + '</table><hr><div class="c">Thank you!<br><small>Served by ' + esc(r.cashier || '') + '</small></div></body></html>';
  }
  function receiptModal(r) {
    modal('<div style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px"><span class="kd-okmark">' + ico('check', 26, 2.6) + '</span><h3>' + t('Sale saved') + ' · #' + esc(r.number) + '</h3><span class="kd-sub">' + money(r.total) + (r.due > 0 ? ' · ' + t('Due') + ' ' + money(r.due) : '') + '</span></div>' +
      '<div class="kd-row" style="justify-content:center"><button type="button" class="kd-btn" data-a="mgo" data-v="orders/' + r.id + '">' + t('View order') + '</button><button type="button" class="kd-btn primary" data-a="posprint">' + ico('printer', 16) + t('Print receipt') + '</button></div>');
    S.lastReceipt = r;
  }
  ACT.posprint = function () {
    var r = S.lastReceipt; if (!r) return;
    var fr = document.createElement('iframe'); fr.style.cssText = 'position:fixed;left:-9999px;width:320px;height:600px;border:0'; root.appendChild(fr);
    var d = fr.contentWindow.document; d.open(); d.write(receiptHTML(r)); d.close();
    setTimeout(function () { fr.contentWindow.focus(); fr.contentWindow.print(); setTimeout(function () { fr.remove(); }, 2000); }, 300);
  };

  /* ================= Settings: Integrations ================= */
  EXT.sec.integrations = function () {
    return '<section class="kd-box kd-in kd-stack"><div><h2>' + t('Couriers') + '</h2><span class="kd-sub">' + t('Paste the API keys from your courier account. Then send any processing order in one click. Without a courier, change order status yourself.') + '</span></div><div id="kd-cxlist" class="kd-cxlist">' + cxAll() + '</div></section>' +
      '<section class="kd-box kd-in kd-d1 kd-stack" id="kd-ip">' + ipCard() + '</section>' +
      '<section class="kd-box kd-in kd-d1 kd-stack" id="kd-gs"><div class="kd-sk" style="height:120px"></div></section>';
  };
  function cxCard(c) {
    var head = '<div class="kd-row" style="flex-wrap:nowrap;gap:12px">' + mark(c, 40) + '<div style="flex:1;min-width:0"><b style="font-size:15px">' + esc(c.name) + '</b><div class="kd-mut">' + (c.ready ? esc(c.help) : t('Coming soon')) + '</div></div>' +
      (c.connected ? '<span class="kd-cxst on"><i></i>' + t('Connected') + '</span>' : c.ready ? '<span class="kd-cxst">' + t('Not connected') + '</span>' : '<span class="kd-cxst">' + t('Coming soon') + '</span>') + '</div>';
    if (!c.ready) return '<div class="kd-cx soon">' + head + '</div>';
    var open = S.cxOpen === c.id || (!c.connected && S.cxOpen == null && false);
    var body = '';
    if (c.connected && !open) {
      body = '<div class="kd-row" style="gap:8px">' + (c.label ? '<span class="kd-tag">' + esc(c.label) + '</span>' : '') + (c.source ? '<span class="kd-mut" style="font-size:12.5px">' + t('Keys taken from your other courier plugin') + '</span>' : '') + (c.sandbox ? '<span class="kd-mut" style="color:#B37A00">' + t('Test mode') + '</span>' : '') + '<span class="kd-grow"></span>' +
        (B.canSettings ? '<button class="kd-btn sm" data-a="cxedit" data-v="' + c.id + '">' + t('Change keys') + '</button><button class="kd-btn sm danger" data-a="cxoff" data-v="' + c.id + '">' + t('Disconnect') + '</button>' : '') + '</div>' +
        (c.id === 'pathao' || (c.id === 'redx' && (c.stores || []).length) ? '<label class="kd-field">' + t('Pickup store') + '<select data-cxstore="' + c.id + '"' + (B.canSettings ? '' : ' disabled') + '><option value="">' + t('Choose a store') + '</option>' + (c.stores || []).map(function (s) { return '<option value="' + esc(s.id) + '"' + (String(s.id) === String(c.storeId) ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select>' + (!c.storeId ? '<small style="color:#B37A00">' + t('Choose the store the courier picks parcels up from.') + '</small>' : '') + '</label>' : '');
    } else if (!c.connected && !open) {
      body = B.canSettings ? '<div><button class="kd-btn sm ink" data-a="cxedit" data-v="' + c.id + '">' + t('Connect') + ' ' + esc(c.name) + '</button></div>' : '';
    } else {
      body = '<form class="kd-cxform" data-cx="' + c.id + '">' + c.fields.map(function (f) { return '<label class="kd-field">' + esc(f.label) + '<input name="' + esc(f.key) + '" type="' + (f.secret ? 'password' : 'text') + '" autocomplete="off" spellcheck="false" placeholder="' + esc(f.hint || '') + '"' + (f.hint ? '' : ' required') + '>' + (f.hint ? '<small>' + t('Leave empty to keep the saved one.') + '</small>' : '') + '</label>'; }).join('') +
        (c.id === 'pathao' || c.id === 'redx' ? '<label class="kd-row" style="gap:8px;font-size:13px;flex-wrap:nowrap"><input type="checkbox" name="sandbox"' + (c.sandbox ? ' checked' : '') + '>' + t('Test mode (sandbox)') + '</label>' : '') +
        '<div class="kd-row" style="justify-content:flex-end"><button type="button" class="kd-btn sm" data-a="cxcancel">' + t('Cancel') + '</button><button type="submit" class="kd-btn sm primary">' + t(c.connected ? 'Save' : 'Connect') + '</button></div></form>';
    }
    return '<div class="kd-cx' + (c.connected ? ' on' : '') + '">' + head + body + '</div>';
  }
  ACT.cximport = function (el) {
    busy(el, true);
    api('couriers-import', { method: 'POST' }).then(function (r) {
      var before = connected().map(function (c) { return c.id; });
      S.courierCat = r.couriers; B.couriers = r.couriers; renderCx();
      var now = connected().filter(function (c) { return before.indexOf(c.id) < 0; });
      toast(now.length ? t('Connected') + ': ' + now.map(function (c) { return c.name; }).join(', ') : (r.found && r.found.length ? t('Keys were found but the courier did not accept them. Check them in the other plugin.') : t('No courier keys found in other plugins.')), !now.length && r.found && r.found.length);
    }).catch(function (e) { busy(el, false); fail(e); });
  };
  function cxDefault() {
    var list = connected(); if (!list.length) return '';
    var cur = list.some(function (c) { return c.id === S.settings.default_courier; }) ? S.settings.default_courier : '';
    var opt = function (id, label, logo) { return '<button type="button" class="kd-cxdef' + (cur === id ? ' on' : '') + '" data-a="cxdef" data-v="' + esc(id) + '"' + (B.canSettings ? '' : ' disabled') + '>' + logo + '<span>' + esc(label) + '</span>' + (cur === id ? K.ico('check', 15, 2.4) : '') + '</button>'; };
    return '<div class="kd-cx kd-cxdefbox"><div><b style="font-size:14px">' + t('Courier button sends to') + '</b><div class="kd-mut">' + t(list.length > 1 ? 'Pick one to send every order there in one click, or choose each time.' : 'Orders go to your connected courier in one click.') + '</div></div>' +
      '<div class="kd-cxchips">' + (list.length > 1 ? opt('', t('Ask each time'), '<span class="kd-cx-logo" style="width:22px;height:22px;color:var(--text2)">' + K.ico('list', 14) + '</span>') : '') + list.map(function (c) { return opt(c.id, c.name, mark(c, 22)); }).join('') + '</div></div>';
  }
  ACT.cxdef = function (el) { S.settings.default_courier = el.dataset.v; K.saveSetting('default_courier', el.dataset.v, false); renderCx(); toast(el.dataset.v ? t('Orders will go to') + ' ' + cById(el.dataset.v).name : t('You will choose the courier each time')); };
  /* ---------- IP calling ---------- */
  var IP_PROV = ['Alo Communications', 'Mirnet', 'Bangla Phone', 'Alpha PBX', 'Agni Systems', 'Brilliant Connect'];
  function ipCard() {
    var c = S.ip || (S.ip = Object.assign({}, B.ipcall || { mode: 'phone' })), ed = B.canSettings ? '' : ' disabled';
    var seg = '<div class="kd-seg">' + [['phone', 'Phone'], ['softphone', 'IP phone app'], ['api', 'Click-to-call API']].map(function (x) { return '<button type="button" data-a="ipmode" data-v="' + x[0] + '" class="' + (c.mode === x[0] ? 'on' : '') + '"' + ed + '>' + t(x[1]) + '</button>'; }).join('') + '</div>';
    var fmt = '<label class="kd-field" style="flex:1">' + t('Number format') + '<select name="format"' + ed + '>' + [['local', '01XXXXXXXXX'], ['intl', '8801XXXXXXXXX'], ['plus', '+8801XXXXXXXXX']].map(function (x) { return '<option value="' + x[0] + '"' + (c.format === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>' +
      '<label class="kd-field" style="flex:1"><span>' + t('Dial prefix') + ' <small>' + t('optional') + '</small></span><input name="prefix" value="' + esc(c.prefix || '') + '" placeholder="' + esc(t('e.g. 9')) + '"' + ed + '></label>';
    var help = { phone: t('Call buttons open the phone app (on mobile) or the default calling app on the computer.'), softphone: t('Call buttons open the IP phone app on this computer (MicroSIP, Zoiper or your provider’s app) and dial through your IP line.'), api: t('KartDeck asks your provider’s PBX to ring your phone first, then connects the customer. Ask your provider (Alo, Mirnet, Bangla Phone, Alpha PBX…) for the click-to-call address.') }[c.mode];
    var body = '';
    if (c.mode === 'softphone') {
      body = '<div class="kd-row" style="gap:10px;flex-wrap:nowrap"><label class="kd-field" style="flex:1">' + t('Link type') + '<select name="scheme"' + ed + '>' + [['sip', 'sip: (MicroSIP, Zoiper, most apps)'], ['callto', 'callto:'], ['tel', 'tel:']].map(function (x) { return '<option value="' + x[0] + '"' + (c.scheme === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>' + fmt + '</div>';
    } else if (c.mode === 'api') {
      body = '<label class="kd-field"><span>' + t('Provider') + ' <small>' + t('optional') + '</small></span><input name="provider" list="kd-ipprov" value="' + esc(c.provider || '') + '"' + ed + '><datalist id="kd-ipprov">' + IP_PROV.map(function (p) { return '<option value="' + esc(p) + '">'; }).join('') + '</datalist></label>' +
        '<label class="kd-field">' + t('Click-to-call address') + '<input name="url" value="' + esc(c.url || '') + '" spellcheck="false" placeholder="https://pbx.example.com/api/call?from={ext}&to={phone}"' + ed + '><small>' + t('Use {phone} for the customer, {ext} for your extension, {token} for the key.') + '</small></label>' +
        '<div class="kd-row" style="gap:10px;flex-wrap:nowrap"><label class="kd-field" style="flex:0 0 120px">' + t('Method') + '<select name="method"' + ed + '><option' + (c.method !== 'POST' ? ' selected' : '') + '>GET</option><option' + (c.method === 'POST' ? ' selected' : '') + '>POST</option></select></label>' +
        '<label class="kd-field" style="flex:1">' + t('Default extension') + '<input name="ext" value="' + esc(c.ext || '') + '" placeholder="101"' + ed + '></label></div>' +
        (c.method === 'POST' ? '<label class="kd-field"><span>' + t('Request body') + ' <small>' + t('optional') + '</small></span><textarea name="body" rows="3" spellcheck="false" placeholder=\'{"from":"{ext}","to":"{phone}"}\'' + ed + '>' + esc(c.body || '') + '</textarea></label>' : '') +
        '<div class="kd-row" style="gap:10px;flex-wrap:nowrap"><label class="kd-field" style="flex:0 0 170px">' + t('Key header') + '<input name="header" value="' + esc(c.header || 'Authorization') + '"' + ed + '></label>' +
        '<label class="kd-field" style="flex:1">' + t('API key / token') + '<input name="token" type="password" autocomplete="new-password" placeholder="' + esc(c.tokenHint || t('Paste the key from your provider')) + '"' + ed + '>' + (c.hasToken ? '<small>' + t('Leave empty to keep the saved one.') + '</small>' : '') + '</label></div>' +
        '<div class="kd-row" style="gap:10px;flex-wrap:nowrap">' + fmt + '</div>';
    }
    var me = c.mode === 'api' ? '<div class="kd-ipme"><div style="flex:1"><b>' + t('My extension') + '</b><div class="kd-mut">' + t('The phone that rings when you click Call. Each team member can set their own.') + '</div></div><input id="kd-myext" value="' + esc(c.myExt || '') + '" placeholder="' + esc(c.ext || '101') + '" style="width:110px"><button type="button" class="kd-btn sm" data-a="ipme">' + t('Save') + '</button></div>' : '';
    var test = c.mode === 'api' && c.url ? '<div class="kd-row" style="gap:8px"><input id="kd-iptest" placeholder="01XXXXXXXXX" style="width:170px"><button type="button" class="kd-btn sm" data-a="iptest">' + K.ico('ipphone', 15) + t('Test call') + '</button></div>' : '';
    return '<div class="kd-row" style="gap:12px;flex-wrap:nowrap;align-items:flex-start"><span class="kd-noapi" style="width:40px;height:40px;border-radius:12px">' + K.ico('ipphone', 19) + '</span><div style="flex:1"><h2>' + t('IP calling') + '</h2><span class="kd-sub">' + help + '</span></div></div>' + seg +
      '<form id="kd-ipform" class="kd-stack" style="gap:12px">' + body + (B.canSettings ? '<div class="kd-row" style="justify-content:flex-end;gap:8px">' + (c.mode === 'api' && c.hasToken ? '<button type="button" class="kd-btn sm" data-a="ipclear">' + t('Remove key') + '</button>' : '') + '<button type="submit" class="kd-btn sm primary">' + t('Save') + '</button></div>' : '') + '</form>' + me + test;
  }
  function renderIp() { var el = document.getElementById('kd-ip'); if (el) { el.innerHTML = ipCard(); K.pills(el); bindIp(); } }
  function ipForm() { var f = document.getElementById('kd-ipform'), o = { mode: S.ip.mode }; if (!f) return o; new FormData(f).forEach(function (v, k) { o[k] = v; }); return o; }
  function ipSave(extra) {
    return api('ipcall', { method: 'POST', body: Object.assign(ipForm(), extra || {}) }).then(function (r) { S.ip = r; B.ipcall = r; renderIp(); toast(t('Calling settings saved')); }).catch(fail);
  }
  function bindIp() {
    var f = document.getElementById('kd-ipform'); if (!f) return;
    f.addEventListener('submit', function (e) { e.preventDefault(); ipSave(); });
    var m = f.querySelector('[name=method]'); if (m) m.addEventListener('change', function () { Object.assign(S.ip, ipForm()); renderIp(); });
  }
  ACT.ipmode = function (el) {
    Object.assign(S.ip, ipForm()); S.ip.mode = el.dataset.v; renderIp();
    if (el.dataset.v !== 'api') ipSave();
  };
  ACT.ipclear = function () { ipSave({ clearToken: 1 }); };
  ACT.ipme = function () { api('ipcall/me', { method: 'POST', body: { ext: (document.getElementById('kd-myext') || {}).value || '' } }).then(function (r) { S.ip = r; B.ipcall = r; toast(t('Extension saved')); }).catch(fail); };
  ACT.iptest = function (el) {
    var ph = (document.getElementById('kd-iptest') || {}).value; if (!ph) return toast(t('Type a phone number to test.'), true);
    el.dataset.phone = ph; ACT.ipcall(el);
  };
  function cxAll() {
    var man = manualList().filter(function (c) { return c.id !== 'other'; });
    return cxDefault() + cat().filter(function (c) { return !c.manual; }).map(cxCard).join('') + cxImportRow() +
      '<div class="kd-cx kd-cxman"><div><b style="font-size:14px">' + t('Other couriers') + '</b><div class="kd-mut">' + t('These have no public API. Choose one when you send an order and type its tracking number; the order moves to In transit.') + '</div></div>' +
      '<div class="kd-cxchips">' + man.map(function (c) { return '<span class="kd-cxchip">' + mark(c, 22) + esc(c.name) + '</span>'; }).join('') + '</div></div>';
  }
  function cxImportRow() {
    return B.canSettings ? '<div class="kd-row" style="gap:10px;padding:2px 2px 0"><span class="kd-mut" style="font-size:12.5px;flex:1">' + t('Already use a Steadfast, Pathao or RedX plugin? KartDeck picks up its keys by itself.') + '</span><button type="button" class="kd-btn sm" data-a="cximport">' + K.ico('repeat', 14) + t('Check now') + '</button></div>' : '';
  }
  function renderCx() { var el = document.getElementById('kd-cxlist'); if (el) el.innerHTML = cxAll(); bindCx(); }
  function bindCx() {
    root.querySelectorAll('.kd-cxform').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var id = f.dataset.cx, body = {}, btn = f.querySelector('[type=submit]');
        new FormData(f).forEach(function (v, k) { body[k] = v; }); body.sandbox = !!f.querySelector('[name=sandbox]:checked');
        busy(btn, true);
        api('couriers/' + id, { method: 'POST', body: body }).then(function (r) { S.courierCat = r.couriers || r; S.cxOpen = null; renderCx(); toast(cById(id).name + ' ' + t('connected')); }).catch(function (er) { busy(btn, false); fail(er); });
      });
    });
    root.querySelectorAll('[data-cxstore]').forEach(function (s) {
      s.addEventListener('change', function () { api('couriers/' + s.dataset.cxstore + '/store', { method: 'POST', body: { store_id: s.value } }).then(function (r) { S.courierCat = r.couriers || r; renderCx(); toast(t('Store saved')); }).catch(fail); });
    });
  }
  ACT.cxedit = function (el) { S.cxOpen = el.dataset.v; renderCx(); var i = root.querySelector('.kd-cxform input'); if (i) i.focus(); };
  ACT.cxcancel = function () { S.cxOpen = null; renderCx(); };
  ACT.cxoff = function (el) {
    var c = cById(el.dataset.v);
    K.confirmBox(t('Disconnect') + ' ' + c.name + '?', t('Saved keys are removed. Parcels already sent keep their tracking.'), t('Disconnect'), true).then(function (ok) {
      if (ok) api('couriers/' + c.id + '/disconnect', { method: 'POST' }).then(function (r) { S.courierCat = r.couriers || r; renderCx(); }).catch(fail);
    });
  };

  /* Google Sheets */
  function renderGs(g) {
    var el = document.getElementById('kd-gs'); if (!el) return; S.gs = g;
    var title = '<div class="kd-row" style="flex-wrap:nowrap;gap:12px"><span class="kd-cx-logo kd-gsmark" style="width:40px;height:40px">' + gsIcon() + '</span><div style="flex:1"><h2>Google Sheets</h2><span class="kd-sub">' + t('Every order is added to your sheet and updated when its status changes.') + '</span></div>' + (g.connected ? '<span class="kd-cxst on"><i></i>' + t('Connected') + '</span>' : '') + '</div>';
    if (g.connected) {
      el.innerHTML = title + '<div class="kd-minis" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px">' +
        mini(t('Last sync'), g.lastOk ? K.ago(g.lastOk) : '—') + mini(t('Rows sent'), num(g.sent)) + mini(t('Waiting'), num(g.queued)) + '</div>' +
        (g.lastError ? '<div class="kd-hint bad">' + ico('alert', 16) + '<span>' + esc(g.lastError) + '</span></div>' : '') +
        (B.canSettings ? '<div class="kd-row" style="gap:8px"><button class="kd-btn sm" data-a="gssend">' + ico('repeat', 14) + t('Send now') + '</button><button class="kd-btn sm" data-a="gsold">' + ico('upload', 14) + t('Add old orders') + '</button><span class="kd-grow"></span><button class="kd-btn sm danger" data-a="gsoff">' + t('Disconnect') + '</button></div>' : '');
      return;
    }
    var step = function (n, h) { return '<li><span class="kd-gsn">' + n + '</span><div>' + h + '</div></li>'; };
    el.innerHTML = title + '<ol class="kd-gssteps">' +
      step(1, t('Open a new Google Sheet. Click') + ' <b>Extensions → Apps Script</b>.') +
      step(2, t('Delete what is there and paste this script.') + '<div class="kd-row" style="margin-top:8px;gap:8px"><button class="kd-btn sm ink" data-a="gscopy">' + ico('clip', 14) + t('Copy script') + '</button><button class="kd-linkbtn" style="padding:0;font-size:12.5px" data-a="gsshow">' + t('Show script') + '</button></div><pre id="kd-gsscript" class="kd-gsscript" hidden>' + esc(g.script) + '</pre>') +
      step(3, t('Click') + ' <b>Deploy → New deployment</b> → <b>Web app</b>. ' + t('Execute as') + ' <b>Me</b>, ' + t('who has access') + ' <b>Anyone</b>. ' + t('Allow access when Google asks.')) +
      step(4, t('Copy the web app link and paste it here.') + '<div class="kd-row" style="margin-top:8px;flex-wrap:nowrap;gap:8px"><input id="kd-gsurl" style="flex:1;min-width:0" placeholder="https://script.google.com/macros/s/…/exec"' + (B.canSettings ? '' : ' disabled') + '><button class="kd-btn primary" data-a="gssave"' + (B.canSettings ? '' : ' disabled') + '>' + t('Connect') + '</button></div>') + '</ol>';
  }
  function mini(l, v) { return '<div class="kd-gsmini"><span>' + l + '</span><b>' + v + '</b></div>'; }
  function gsIcon() { return '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0F9D58" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path fill="#87CEAC" d="M14 2v6h6z"/><path fill="#fff" d="M7 11h10v7H7zm1.5 1.5v1.25h3v-1.25zm4.5 0v1.25h3v-1.25zm-4.5 2.75v1.25h3v-1.25zm4.5 0v1.25h3v-1.25z"/></svg>'; }
  ACT.gsshow = function () { var p = document.getElementById('kd-gsscript'); if (p) p.hidden = !p.hidden; };
  ACT.gscopy = function () {
    var txt = (S.gs || {}).script || '';
    var ok = function () { toast(t('Script copied')); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, function () { K.legacyCopy(txt); ok(); }); else { K.legacyCopy(txt); ok(); }
  };
  ACT.gssave = function (el) {
    busy(el, true);
    api('sheets', { method: 'POST', body: { url: val('kd-gsurl').trim() } }).then(function (g) { renderGs(g); toast(t('Google Sheet connected')); }).catch(function (e) { busy(el, false); fail(e); });
  };
  ACT.gssend = function (el) { busy(el, true); api('sheets/send-now', { method: 'POST' }).then(function (g) { renderGs(g); toast(t('Sent')); }).catch(function (e) { busy(el, false); fail(e); }); };
  ACT.gsold = function (el) {
    K.confirmBox(t('Add old orders to the sheet?'), t('Up to 2,000 recent orders are sent in small batches. Orders already in the sheet are updated, not repeated.'), t('Add orders'), false).then(function (ok) {
      if (!ok) return; busy(el, true);
      api('sheets/sync-old', { method: 'POST' }).then(function (g) { renderGs(g); toast(t('Sending old orders…')); }).catch(function (e) { busy(el, false); fail(e); });
    });
  };
  ACT.gsoff = function () {
    K.confirmBox(t('Disconnect Google Sheets?'), t('New orders stop going to the sheet. The rows already there stay.'), t('Disconnect'), true).then(function (ok) {
      if (ok) api('sheets/disconnect', { method: 'POST' }).then(renderGs).catch(fail);
    });
  };

  /* ================= Settings: Delivery charges ================= */
  EXT.sec.delivery = function () { return '<section class="kd-box kd-in kd-stack" id="kd-dlv"><div class="kd-sk" style="height:220px"></div></section>'; };
  function renderDlv(d) {
    var el = document.getElementById('kd-dlv'); if (!el) return; S.delivery = d;
    var dis = B.canSettings ? '' : ' disabled';
    var inp = function (k, label, help) { return '<label class="kd-field" style="flex:1;min-width:150px">' + t(label) + '<div class="kd-cur"><span>' + esc(K.CUR) + '</span><input type="number" min="0" data-dl="' + k + '" value="' + esc(d[k]) + '"' + dis + '></div>' + (help ? '<small>' + t(help) + '</small>' : '') + '</label>'; };
    el.innerHTML = '<div class="kd-row" style="flex-wrap:nowrap;gap:12px"><div style="flex:1"><h2>' + t('Delivery charges') + '</h2><span class="kd-sub">' + t('Checkout picks the charge from the city the customer writes.') + '</span></div><button class="kd-switch' + (d.on ? ' on' : '') + '" role="switch" aria-checked="' + !!d.on + '" data-a="dlon"' + dis + '><span></span></button></div>' +
      '<div class="kd-row" style="gap:12px;align-items:flex-start' + (d.on ? '' : ';opacity:.55') + '">' + inp('inside', 'Inside Dhaka') + inp('suburb', 'Dhaka suburbs') + inp('outside', 'Outside Dhaka') + '</div>' +
      '<div class="kd-row" style="gap:12px;align-items:flex-start' + (d.on ? '' : ';opacity:.55') + '">' + inp('free_over', 'Free delivery over', '0 = never free') + '<label class="kd-field" style="flex:1;min-width:150px">' + t('Name at checkout') + '<input data-dl="label" value="' + esc(d.label) + '"' + dis + '></label></div>' +
      '<label class="kd-field"' + (d.on ? '' : ' style="opacity:.55"') + '>' + t('Suburb areas') + '<textarea data-dl="suburbs" rows="2"' + dis + '>' + esc(d.suburbs) + '</textarea><small>' + t('Separate with commas. Other places with “Dhaka” in the city are Inside Dhaka; everywhere else is Outside Dhaka.') + '</small></label>' +
      (B.canSettings ? '<div class="kd-row" style="justify-content:flex-end"><button class="kd-btn primary" data-a="dlsave">' + t('Save') + '</button></div>' : '') +
      '<div class="kd-hint">' + ico('info', 16) + '<span>' + t('When this is on, it replaces the shipping methods at checkout. A free-shipping coupon still makes delivery free.') + '</span></div>';
  }
  ACT.dlon = function (el) { var d = Object.assign({}, S.delivery, { on: !S.delivery.on }); api('delivery', { method: 'POST', body: { on: d.on } }).then(function (r) { renderDlv(r); toast(r.on ? t('Delivery charges on') : t('Delivery charges off')); }).catch(fail); };
  ACT.dlsave = function (el) {
    var body = {}; root.querySelectorAll('[data-dl]').forEach(function (i) { body[i.dataset.dl] = i.value; });
    busy(el, true); api('delivery', { method: 'POST', body: body }).then(function (r) { renderDlv(r); toast(t('Saved')); }).catch(function (e) { busy(el, false); fail(e); });
  };

  /* ================= Settings → Orders: Blocklist ================= */
  EXT.blockSection = function () { return '<section class="kd-box kd-in kd-d2 kd-stack" id="kd-blk" style="margin-top:16px"><div class="kd-sk" style="height:90px"></div></section>'; };
  function renderBlock(items) {
    var el = document.getElementById('kd-blk'); if (!el) return;
    el.innerHTML = '<div><h2>' + t('Blocklist') + '</h2><span class="kd-sub">' + t('Phone numbers that can’t place orders on your website. Use it for fake orders and people who refuse parcels.') + '</span></div>' +
      (B.canEdit ? '<form id="kd-blkadd" class="kd-row" style="flex-wrap:nowrap;gap:8px"><input name="phone" inputmode="tel" placeholder="01XXXXXXXXX" style="width:150px" required><input name="reason" placeholder="' + esc(t('Reason (optional)')) + '" style="flex:1;min-width:0"><button class="kd-btn ink" type="submit">' + t('Block') + '</button></form>' : '') +
      (items.length ? '<div class="kd-blklist">' + items.map(function (b) { return '<div class="kd-row" style="flex-wrap:nowrap;gap:10px"><span class="kd-avatar" style="background:color-mix(in srgb,#C2353A 12%,transparent);color:#C2353A">' + ico('xcircle', 16) + '</span><div style="flex:1;min-width:0"><b>' + esc(b.phone) + '</b>' + (b.name ? ' · ' + esc(b.name) : '') + '<div class="kd-mut">' + esc(b.reason || t('No reason written')) + (b.date ? ' · ' + K.ago(b.date) : '') + '</div></div>' + (B.canEdit ? '<button class="kd-btn sm" data-a="unblock" data-phone="' + esc(b.phone) + '">' + t('Unblock') + '</button>' : '') + '</div>'; }).join('') + '</div>' : '<p class="kd-sub" style="margin:0">' + t('No numbers blocked.') + '</p>');
    var f = document.getElementById('kd-blkadd');
    if (f) f.addEventListener('submit', function (e) { e.preventDefault(); var fd = new FormData(f); api('blocklist', { method: 'POST', body: { phone: fd.get('phone'), reason: fd.get('reason') } }).then(afterBlock(t('Number blocked'))).catch(fail); });
  }

  EXT.afterSec = function (sec) {
    if (sec === 'integrations') { bindCx(); bindIp(); api('sheets').then(renderGs).catch(function (e) { var el = document.getElementById('kd-gs'); if (el) el.innerHTML = '<p class="kd-sub">' + esc(e.message) + '</p>'; }); api('couriers').then(function (r) { S.courierCat = r.couriers || r; renderCx(); }).catch(function () {}); }
    if (sec === 'delivery') api('delivery').then(renderDlv).catch(fail);
    if (sec === 'orders') api('blocklist').then(function (r) { renderBlock(r.items); }).catch(function () {});
  };
})();
