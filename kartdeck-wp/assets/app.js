/* KartDeck WP – panel app. Plain JavaScript, no build step. */
(function () {
  'use strict';

  var B = window.KDWP || {};
  var root = document.getElementById('kd-app');
  if (!root) return;

  var S = {
    settings: B.settings || {},
    route: [],
    o: null, p: null, c: null, inv: null, m: null, set: { sec: 'general' }, dash: { period: 'today' },
    pe: null, od: null
  };

  /* ---------------- i18n ---------------- */
  var BN = {
    'Dashboard': 'ড্যাশবোর্ড', 'Orders': 'অর্ডার', 'Customers': 'কাস্টমার', 'Products': 'প্রোডাক্ট', 'Inventory': 'স্টক',
    'Money': 'হিসাব', 'Settings': 'সেটিংস', 'Sell': 'বিক্রি', 'Manage': 'ম্যানেজ', 'System': 'সিস্টেম',
    'Back to WordPress': 'ওয়ার্ডপ্রেসে ফিরুন', 'Made by': 'তৈরি করেছে', 'WooCommerce store': 'WooCommerce দোকান',
    'Search orders, products, customers…': 'অর্ডার, প্রোডাক্ট, কাস্টমার খুঁজুন…', 'View store': 'দোকান দেখুন',
    'Good morning': 'শুভ সকাল', 'Good afternoon': 'শুভ দুপুর', 'Good evening': 'শুভ সন্ধ্যা',
    'Today': 'আজ', '7 days': '৭ দিন', '30 days': '৩০ দিন', "Today's revenue": 'আজকের বিক্রি', 'Revenue': 'বিক্রি',
    'Orders received': 'অর্ডার এসেছে', 'Pending COD': 'বাকি COD', 'Low stock': 'স্টক কম', 'Products to restock': 'রিস্টক করতে হবে',
    'vs previous period': 'আগের সময়ের তুলনায়', 'Sales overview': 'বিক্রির ধারা', 'This period': 'এই সময়', 'Previous period': 'আগের সময়',
    'Orders by status': 'স্ট্যাটাস অনুযায়ী অর্ডার', 'Total orders': 'মোট অর্ডার', 'Recent orders': 'সাম্প্রতিক অর্ডার', 'View all': 'সব দেখুন',
    "Today's work": 'আজকের কাজ', 'Orders to confirm': 'কনফার্ম বাকি', 'Orders to pack': 'প্যাক বাকি', 'On hold orders': 'হোল্ডে থাকা অর্ডার',
    'Top products': 'সেরা প্রোডাক্ট', 'Restock soon': 'শিগগির রিস্টক করুন', 'Out of stock': 'স্টক শেষ', 'sold': 'বিক্রি',
    'Pending': 'পেন্ডিং', 'Processing': 'প্রসেসিং', 'On hold': 'হোল্ডে', 'Completed': 'সম্পন্ন', 'Cancelled': 'বাতিল', 'Refunded': 'রিফান্ড', 'Failed': 'ব্যর্থ', 'All': 'সব',
    'Confirm': 'কনফার্ম', 'Mark complete': 'সম্পন্ন করুন', 'Resume': 'আবার চালু', 'View details': 'বিস্তারিত', 'Put on hold': 'হোল্ডে রাখুন',
    'Print invoice': 'ইনভয়েস প্রিন্ট', 'Download invoice (PDF)': 'ইনভয়েস ডাউনলোড (PDF)', 'Cancel order': 'অর্ডার বাতিল', 'Export': 'এক্সপোর্ট',
    'Order': 'অর্ডার', 'Customer': 'কাস্টমার', 'Items': 'প্রোডাক্ট', 'Payment': 'পেমেন্ট', 'Status': 'স্ট্যাটাস', 'Total': 'মোট',
    'Search by order no, name or phone…': 'অর্ডার নং, নাম বা ফোন দিয়ে খুঁজুন…', 'More filters': 'আরও ফিল্টার', 'All payments': 'সব পেমেন্ট',
    'Any date': 'যেকোনো তারিখ', 'Yesterday': 'গতকাল', 'Last 7 days': 'শেষ ৭ দিন', 'Last 30 days': 'শেষ ৩০ দিন', 'This month': 'এই মাস', 'Last month': 'গত মাস', 'Custom range…': 'নিজে বাছুন…',
    'selected': 'টি বাছাই', 'Clear': 'মুছুন', 'Loading more orders': 'আরও অর্ডার আসছে', 'No orders here yet.': 'এখানে এখনো কোনো অর্ডার নেই।',
    'Add product': 'প্রোডাক্ট যোগ করুন', 'Hidden': 'লুকানো', 'Search name or SKU…': 'নাম বা SKU দিয়ে খুঁজুন…', 'Category': 'ক্যাটাগরি', 'Price': 'দাম', 'Stock': 'স্টক', 'On website': 'ওয়েবসাইটে',
    'All categories': 'সব ক্যাটাগরি', 'Edit': 'এডিট', 'Delete': 'মুছুন', 'Save changes': 'সেভ করুন', 'Publish': 'পাবলিশ', 'Save draft': 'ড্রাফট সেভ',
    'Top buyers': 'সেরা ক্রেতা', 'Repeat': 'বারবার কেনেন', 'New': 'নতুন', 'Returned before': 'আগে ফেরত দিয়েছেন',
    'General': 'সাধারণ', 'Branding': 'ব্র্যান্ডিং', 'Invoices': 'ইনভয়েস', 'Integrations': 'ইন্টিগ্রেশন', 'Team access': 'টিম অ্যাক্সেস',
    'All changes saved': 'সব পরিবর্তন সেভ হয়েছে', 'Language': 'ভাষা', 'Appearance': 'থিম', 'Light': 'লাইট', 'Dark': 'ডার্ক',
    'Add expense': 'খরচ যোগ করুন', 'Expenses': 'খরচ', 'Profit': 'লাভ', 'Collected': 'হাতে এসেছে', 'COD to collect': 'COD টাকা আসা বাকি',
    'This week': 'এই সপ্তাহ', 'Coupons': "কুপন", 'Reports': "রিপোর্ট", 'Edit order': "অর্ডার এডিট", 'Refund': "রিফান্ড", 'Cancel': "বাতিল", 'Save changes': "সেভ করুন", 'Saving…': "সেভ হচ্ছে…", 'Order updated': "অর্ডার আপডেট হয়েছে", 'Will be removed': "বাদ যাবে", 'Undo': "ফিরিয়ে আনুন", 'Add a product — type its name…': "প্রোডাক্ট যোগ করুন — নাম লিখুন…", 'Charges': "চার্জ", 'Delivery charge': "ডেলিভারি চার্জ", 'Extra discount': "অতিরিক্ত ছাড়", 'Coupon': "কুপন", 'is applied. Its discount is worked out again when you save.': "চালু আছে। সেভ করলে ছাড় আবার হিসাব হবে।", 'Subtotal': "সাবটোটাল", 'New total': "নতুন মোট", 'Name': "নাম", 'City / area': "শহর / এলাকা", 'Customer note': "কাস্টমারের নোট", 'Stock is adjusted by itself when you change quantities. A note is added to the order.': "পরিমাণ বদলালে স্টক নিজে থেকেই ঠিক হবে। অর্ডারে একটা নোটও যোগ হবে।", 'left': "টি বাকি", 'No products found': "কোনো প্রোডাক্ট পাওয়া যায়নি", 'An order needs at least one product.': "অর্ডারে অন্তত একটা প্রোডাক্ট থাকতে হবে।", 'Only pending, processing or on-hold orders can be edited.': "শুধু পেন্ডিং, প্রসেসিং বা হোল্ডে থাকা অর্ডার এডিট করা যায়।", 'Refund order': "অর্ডার রিফান্ড", 'Amount to refund': "কত টাকা ফেরত", 'Up to': "সর্বোচ্চ", 'Already refunded': "আগে ফেরত দেওয়া হয়েছে", 'Reason': "কারণ", 'e.g. Product was damaged': "যেমন: প্রোডাক্ট নষ্ট ছিল", 'Put the items back in stock': "প্রোডাক্টগুলো স্টকে ফেরত যাবে", 'This records the refund in WooCommerce. Send the money back to the customer yourself (bKash, Nagad, bank or cash).': "এতে WooCommerce-এ রিফান্ডের হিসাব থাকবে। টাকা কাস্টমারকে নিজে ফেরত দিন (বিকাশ, নগদ, ব্যাংক বা ক্যাশ)।", 'Refund recorded': "রিফান্ড হিসাবে উঠেছে", 'Add coupon': "কুপন যোগ করুন", 'off': "ছাড়", 'Free delivery': "ফ্রি ডেলিভারি", 'Coupons are turned off in WooCommerce, so customers can’t use them at checkout.': "WooCommerce-এ কুপন বন্ধ আছে, তাই কাস্টমার চেকআউটে ব্যবহার করতে পারবে না।", 'Turn on coupons': "কুপন চালু করুন", 'Active': "চালু", 'Turned off': "বন্ধ", 'Expired': "মেয়াদ শেষ", 'Search code…': "কোড খুঁজুন…", 'Code': "কোড", 'Discount': "ছাড়", 'Minimum order': "সর্বনিম্ন অর্ডার", 'Used': "ব্যবহার", 'Expires': "মেয়াদ", 'Copy code': "কোড কপি", 'Once per customer': "প্রতি কাস্টমার একবার", 'Never': "কখনো না", 'No coupons match.': "কোনো কুপন মেলেনি।", 'No coupons yet': "এখনো কোনো কুপন নেই", 'Make a code like EID10 to give customers a discount at checkout.': "EID10 এর মতো কোড বানিয়ে কাস্টমারকে চেকআউটে ছাড় দিন।", 'Edit coupon': "কুপন এডিট", 'New coupon': "নতুন কুপন", 'Coupon code': "কুপন কোড", 'Make one': "বানিয়ে দিন", 'needs a free-shipping method in WooCommerce': "WooCommerce-এ ফ্রি শিপিং মেথড লাগবে", 'Expires on': "মেয়াদ শেষ হবে", 'Total uses allowed': "মোট কতবার ব্যবহার করা যাবে", 'No limit': "সীমা নেই", 'Note (only you see it)': "নোট (শুধু আপনি দেখবেন)", 'Each customer can use it only once': "প্রতি কাস্টমার মাত্র একবার ব্যবহার করতে পারবে", 'Active — customers can use it now': "চালু — কাস্টমার এখনই ব্যবহার করতে পারবে", 'Save coupon': "কুপন সেভ", 'Coupon saved': "কুপন সেভ হয়েছে", 'Delete this coupon?': "কুপনটা মুছবেন?", 'Customers won’t be able to use it any more. It moves to the WordPress trash.': "কাস্টমার আর এটা ব্যবহার করতে পারবে না। এটা ওয়ার্ডপ্রেসের ট্র্যাশে যাবে।", 'Coupon deleted': "কুপন মুছে গেছে", 'Coupon turned on': "কুপন চালু হয়েছে", 'Coupon turned off': "কুপন বন্ধ হয়েছে", 'Coupons turned on': "কুপন চালু হয়েছে", 'Code copied': "কোড কপি হয়েছে", 'Optional': "ঐচ্ছিক", 'Custom': "নিজে বাছুন", 'Download CSV': "CSV ডাউনলোড", 'Show': "দেখান", 'Pick both dates.': "দুটো তারিখই দিন।", 'Sales': "বিক্রি", 'orders': "টি অর্ডার", 'after refunds': "রিফান্ডের পরে", 'including cancelled': "বাতিলসহ", 'Average order': "গড় অর্ডার", 'per order': "প্রতি অর্ডারে", 'Items sold': "বিক্রি হওয়া পণ্য", 'units': "টি", 'Discounts given': "দেওয়া ছাড়", 'Delivery charges': "ডেলিভারি চার্জ", 'Refunds': "রিফান্ড", 'Profit (estimate)': "লাভ (আনুমানিক)", 'Profit is more accurate when products have a cost price (turn on “Show cost price” in Settings → Products).': "প্রোডাক্টের কেনা দাম দিলে লাভের হিসাব ঠিক হয় (Settings → Products-এ “Show cost price” চালু করুন)।", 'Sales by month': "মাস অনুযায়ী বিক্রি", 'Sales by day': "দিন অনুযায়ী বিক্রি", 'Product': "প্রোডাক্ট", 'Sold': "বিক্রি", 'By category': "ক্যাটাগরি অনুযায়ী", 'Top areas': "সেরা এলাকা", 'No sales in this period': "এই সময়ে কোনো বিক্রি নেই", 'No orders in this period': "এই সময়ে কোনো অর্ডার নেই", 'One price': "একটাই দাম", 'Size, colour & more': "সাইজ, রঙ ইত্যাদি", 'Option name, e.g. Size': "অপশনের নাম, যেমন সাইজ", 'Add another…': "আরেকটা লিখুন…", 'Type a value, press Enter': "লিখে Enter চাপুন", 'Remove option': "অপশন সরান", 'Add option': "অপশন যোগ", 'Size': "সাইজ", 'Colour': "রঙ", 'Weight': "ওজন", 'Pack': "প্যাক", 'Other': "অন্য", 'Add values to an option (for example 250 g, 500 g) to set a price for each.': "অপশনে মান দিন (যেমন ২৫০ গ্রাম, ৫০০ গ্রাম), তারপর প্রতিটার দাম দিন।", 'Set for all': "সবগুলোতে বসান", 'Sale': "সেল দাম", 'Cost': "কেনা দাম", 'Apply': "বসান", 'Combination': "কম্বিনেশন", 'Don’t sell this combination': "এই কম্বিনেশন বিক্রি হবে না", 'Bring back removed combinations': "বাদ দেওয়া কম্বিনেশন ফিরিয়ে আনুন", 'Applied to all combinations': "সব কম্বিনেশনে বসানো হয়েছে", 'Add at least one option with values, for example Size: 250 g, 500 g.': "অন্তত একটা অপশন ও তার মান দিন, যেমন সাইজ: ২৫০ গ্রাম, ৫০০ গ্রাম।", 'options': "টি অপশন", 'Show on website': "ওয়েবসাইটে দেখান", 'Hide': "লুকান", 'Change price': "দাম বদলান", 'products updated': "টি প্রোডাক্ট আপডেট হয়েছে", 'products, including all their sizes and options.': "টি প্রোডাক্ট, সব সাইজ ও অপশনসহ।", 'Increase': "বাড়ান", 'Decrease': "কমান", 'Regular prices change. A sale price that would be higher than the new price is removed.': "নিয়মিত দাম বদলাবে। নতুন দামের চেয়ে বেশি সেল দাম থাকলে সেটা সরে যাবে।", 'Change prices': "দাম বদলান", 'products?': "টি প্রোডাক্ট মুছবেন?", 'They move to the WordPress trash, so you can restore them later.': "এগুলো ওয়ার্ডপ্রেসের ট্র্যাশে যাবে, পরে ফিরিয়ে আনা যাবে।", 'About': "পরিচিতি", 'Version': "ভার্সন", 'A calmer way to run your WooCommerce store: orders, products, stock, coupons, money and reports in one place. Your data stays in WooCommerce.': "WooCommerce দোকান চালানোর সহজ উপায়: অর্ডার, প্রোডাক্ট, স্টক, কুপন, হিসাব আর রিপোর্ট এক জায়গায়। আপনার ডেটা WooCommerce-এই থাকে।", 'Run your whole business from the KartDeck app': "পুরো ব্যবসা চালান KartDeck অ্যাপ দিয়ে", 'Connects with WordPress and your other sales channels, with an AI agent, team access and more.': "ওয়ার্ডপ্রেস আর অন্যান্য বিক্রির চ্যানেলের সাথে যুক্ত হয়, সাথে AI এজেন্ট, টিম অ্যাক্সেস আর আরও অনেক কিছু।", 'Learn more': "আরও জানুন", 'Preparing CSV…': "CSV তৈরি হচ্ছে…", 'Copy name, phone, address and items': "নাম, ফোন, ঠিকানা আর প্রোডাক্ট কপি করুন", 'Remove': 'সরান', 'Store name': 'দোকানের নাম', 'Tagline': 'ট্যাগলাইন', 'Phone': 'ফোন', 'Email': 'ইমেইল', 'Address': 'ঠিকানা', 'Invoice number starts with': 'ইনভয়েস নম্বরের শুরু', 'From computer': 'কম্পিউটার থেকে', 'Media Library': 'মিডিয়া লাইব্রেরি', 'Add main photo': 'মূল ছবি দিন', 'Main photo': 'মূল ছবি', 'Make main': 'মূল ছবি করুন', 'The first photo is the main one. You can also drag photos here.': 'প্রথম ছবিটাই মূল ছবি। চাইলে ছবি টেনে এনে এখানে ছাড়তে পারেন।', 'Uploading photo…': 'ছবি আপলোড হচ্ছে…', 'Uploading': 'আপলোড হচ্ছে', 'photos…': 'টি ছবি…', 'Photo added': 'ছবি যোগ হয়েছে', 'photos added': 'টি ছবি যোগ হয়েছে', 'Choose a JPG, PNG or WebP photo.': 'JPG, PNG বা WebP ছবি দিন।', 'Copy details': 'তথ্য কপি', 'Order details copied': 'অর্ডারের তথ্য কপি হয়েছে', 'Make a copy': 'কপি তৈরি', 'Copy made as a draft': 'ড্রাফট হিসেবে কপি তৈরি হয়েছে', 'Invoice logo': 'ইনভয়েসের লোগো', 'Business details': 'ব্যবসার তথ্য', 'Upload': 'আপলোড', 'Library': 'লাইব্রেরি', 'Only used on invoices.': 'শুধু ইনভয়েসে ব্যবহার হবে।', 'No logo yet — the first letter of your store name is used.': 'লোগো নেই — দোকানের নামের প্রথম অক্ষর দেখাবে।', 'Collect': 'নিতে হবে', 'Paid': 'পরিশোধিত', 'Notifications': 'নোটিফিকেশন', 'Unread': 'না পড়া', 'Mark all read': 'সব পড়া হয়েছে', 'New order': 'নতুন অর্ডার', 'Only': 'মাত্র', 'left. Restock soon.': 'টি বাকি। শিগগির রিস্টক করুন।', 'Customers can’t buy it now. Restock soon.': 'এখন কেনা যাচ্ছে না। শিগগির রিস্টক করুন।', 'Just now': 'এইমাত্র', 'min ago': 'মিনিট আগে', 'h ago': 'ঘণ্টা আগে', 'd ago': 'দিন আগে', 'NEW': 'নতুন', 'You are all caught up': 'সব দেখা হয়ে গেছে', 'No notifications yet': 'এখনো কোনো নোটিফিকেশন নেই', 'New orders and low stock show up here.': 'নতুন অর্ডার আর কম স্টকের খবর এখানে আসবে।', 'New order received': 'নতুন অর্ডার এসেছে', 'new orders received': 'টি নতুন অর্ডার এসেছে', 'Preparing PDF…': 'PDF তৈরি হচ্ছে…', 'PDF downloaded': 'PDF ডাউনলোড হয়েছে', 'The PDF could not be made. Use Print and choose Save as PDF.': 'PDF তৈরি করা যায়নি। Print চেপে Save as PDF বেছে নিন।', 'vs yesterday': 'গতকালের তুলনায়', 'orders not yet collected': 'টি অর্ডারের টাকা আসেনি', 'low': 'কম', 'This year': 'এই বছর', 'How customers paid': 'কাস্টমার কীভাবে পেমেন্ট করেছেন'
  };
  function t(s) { return (S.settings.lang === 'bn' && BN[s]) || s; }

  /* ---------------- helpers ---------------- */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var CUR = B.currency || '৳';
  function money(n) { n = Number(n) || 0; return CUR + n.toLocaleString('en-IN', { maximumFractionDigits: n % 1 ? 2 : 0 }); }
  function num(n) { return (Number(n) || 0).toLocaleString('en-IN'); }
  function when(ts) {
    if (!ts) return '';
    var d = new Date(ts * 1000), now = new Date();
    var time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    var day = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (d.getTime() >= day) return t('Today') + ', ' + time;
    if (d.getTime() >= day - 864e5) return t('Yesterday') + ', ' + time;
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' }) + ', ' + time;
  }
  function initials(n) { return String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join(''); }
  function debounce(fn, ms) { var h; return function () { var a = arguments, s = this; clearTimeout(h); h = setTimeout(function () { fn.apply(s, a); }, ms); }; }
  function rgb(h) { h = (h || '#000').replace('#', ''); if (h.length === 3) h = h.split('').map(function (x) { return x + x; }).join(''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function shade(hex, f) { return '#' + rgb(hex).map(function (v) { return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f).toString(16).padStart(2, '0'); }).join(''); }
  function lum(h) { var c = rgb(h).map(function (v) { return v / 255; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }

  /* WordPress REST nonces expire after ~12–24 h. When the panel stays open that long,
     calls start failing with 403; fetch a fresh nonce once and retry instead of going silent. */
  var nonceP = null;
  function renewNonce() {
    if (!nonceP) nonceP = fetch((window.ajaxurl || B.ajax || '/wp-admin/admin-ajax.php') + '?action=rest-nonce&_=' + Date.now(), { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.text(); }).then(function (n) { n = (n || '').trim(); if (/^[a-f0-9]{6,}$/i.test(n)) { B.nonce = n; return true; } return false; })
      .catch(function () { return false; }).then(function (ok) { setTimeout(function () { nonceP = null; }, 5000); return ok; });
    return nonceP;
  }
  function api(path, opt, retried) {
    opt = opt || {};
    var url = B.rest + path;
    if (opt.params) {
      var q = Object.keys(opt.params).filter(function (k) { return opt.params[k] !== '' && opt.params[k] != null && opt.params[k] !== false; })
        .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(opt.params[k]); }).join('&');
      if (q) url += (url.indexOf('?') > -1 ? '&' : '?') + q;
    }
    if (opt.fresh) url += (url.indexOf('?') > -1 ? '&' : '?') + '_=' + Date.now();
    return fetch(url, {
      method: opt.method || 'GET', credentials: 'same-origin', cache: 'no-store',
      headers: { 'X-WP-Nonce': B.nonce, 'Content-Type': 'application/json' },
      body: opt.body ? JSON.stringify(opt.body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok && !retried && (r.status === 403 || r.status === 401) && j && /nonce|rest_forbidden|rest_cookie/i.test(j.code || '')) {
          return renewNonce().then(function (ok) { if (ok) return api(path, opt, true); var e = new Error(j.message || 'Please reload the page.'); e.data = j; throw e; });
        }
        if (!r.ok) { var e = new Error((j && j.message) || 'Something went wrong. Please try again.'); e.data = j; throw e; }
        return j;
      });
    });
  }

  /* ---------------- icons (Lucide-style strokes) ---------------- */
  /* rich text: wpautop-like display for plain text, strip scripts/handlers from stored HTML */
  function rteSafe(html) {
    html = String(html || '');
    if (!/<(p|br|ul|ol|h[1-6]|div|table|blockquote)\b/i.test(html) && html.trim()) {
      html = html.split(/\n{2,}/).map(function (para) { return '<p>' + para.replace(/\n/g, '<br>') + '</p>'; }).join('');
    }
    var t = document.createElement('template'); t.innerHTML = html;
    t.content.querySelectorAll('script,style,iframe,object,embed').forEach(function (n) { n.remove(); });
    t.content.querySelectorAll('*').forEach(function (n) { Array.prototype.slice.call(n.attributes).forEach(function (a) { if (/^on/i.test(a.name) || (/^(href|src)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) n.removeAttribute(a.name); }); });
    return t.innerHTML;
  }
  function rteClean(html) {
    html = html.replace(/<div><br><\/div>/gi, '').replace(/^(<p><br><\/p>|<br>)+|(<p><br><\/p>|<br>)+$/gi, '');
    return html.replace(/<div>/gi, '<p>').replace(/<\/div>/gi, '</p>').replace(/\s?style="[^"]*"/gi, '').trim();
  }

  var IC = {
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    box: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="m7.5 4.27 9 5.15"/>',
    layers: '<path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"/><path d="M6 18h12"/><path d="M6 14h12"/><rect width="12" height="12" x="6" y="10"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    ext: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    chevL: '<path d="m15 18-6-6 6-6"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    dispatch: '<path d="M14 17V6.5A1.5 1.5 0 0 0 12.5 5h-8A1.5 1.5 0 0 0 3 6.5V17"/><path d="M14 9h3.4a1.5 1.5 0 0 1 1.2.6l2.1 2.8a1.5 1.5 0 0 1 .3.9V17h-2"/><path d="M3 17h2"/><path d="M9.5 17h5"/><circle cx="7.25" cy="17.25" r="1.75"/><circle cx="16.75" cy="17.25" r="1.75"/><path d="M6.5 9h4"/><path d="M5.5 12h3"/>',
    minus: '<path d="M5 12h14"/>',
    whatsapp: '<path d="M3.5 20.5l1.3-4.1A8.6 8.6 0 1 1 8 19.4z"/><path d="M9 8.6c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.7l-.5.6c.6 1.2 1.6 2.2 2.8 2.8l.6-.5c.2-.2.5-.2.7-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.2.6-.6.8-.6.3-1.4.4-2.2.1a8 8 0 0 1-4.9-4.9c-.3-.8-.2-1.6.1-2.2z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    appdl: '<rect x="2.5" y="3.5" width="19" height="13" rx="2.5"/><path d="M8.5 20.5h7M12 16.5v4M12 6.5v6M9.3 10l2.7 2.7 2.7-2.7"/>',
    ipphone: '<path d="M20 15.5v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 .9 2.8 2 2 0 0 1 2.9.6h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L6.9 8.4a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" transform="translate(1.5 1.6) scale(.9)"/><path d="M15 2.5a6.5 6.5 0 0 1 6.5 6.5"/><path d="M15 6a3 3 0 0 1 3 3"/>',
    play: '<path d="M7 4.8v14.4a.8.8 0 0 0 1.2.7l11.4-7.2a.8.8 0 0 0 0-1.4L8.2 4.1A.8.8 0 0 0 7 4.8z"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    dots: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    pause: '<circle cx="12" cy="12" r="10"/><path d="M10 15V9"/><path d="M14 15V9"/>',
    printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    xcircle: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    pencil: '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/><path d="m15 5 4 4"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    clip: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
    cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
    filter: '<path d="M3 6h18"/><path d="M7 12h10"/><path d="M10 18h4"/>',
    list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    menu: '<path d="M4 12h16"/><path d="M4 6h16"/><path d="M4 18h16"/>',
    money: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    spin: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    ok: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    newc: '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/>',
    tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
    chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    max: '<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
    min: '<path d="M4 14h6v6"/><path d="M20 10h-6V4"/><path d="M14 10l7-7"/><path d="M3 21l7-7"/>'
  };;
  function ico(n, size, sw, col) { return '<svg width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="' + (col || 'currentColor') + '" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none">' + (IC[n] || '') + '</svg>'; }
  var NEX = '<svg width="14" height="14" viewBox="0 0 100 100" aria-hidden="true"><path d="M48 30C28 40 12 62 12 92h36z" fill="currentColor"/><path d="M52 8c22 16 36 46 36 84H52z" fill="#B8F25C"/></svg>';

  var ST = {
    pending: { l: 'Pending payment', c: '#E3A008', i: 'clock' }, processing: { l: 'Processing', c: '#3B6FE0', i: 'box' },
    'kd-transit': { l: 'In transit', c: '#6D4AE8', i: 'truck' }, 'kd-returned': { l: 'Returned', c: '#B4561E', i: 'undo' },
    'on-hold': { l: 'On hold', c: '#A1A1A8', i: 'pause' }, completed: { l: 'Completed', c: '#17804F', i: 'ok' },
    cancelled: { l: 'Cancelled', c: '#D93A3F', i: 'xcircle' }, refunded: { l: 'Refunded', c: '#0E8A8A', i: 'repeat' },
    failed: { l: 'Failed', c: '#9F1D4F', i: 'alert' }, 'checkout-draft': { l: 'Draft', c: '#A1A1A8', i: 'clock' }
  };
  /* Names come from WooCommerce itself (wc_get_order_statuses), so they match the WooCommerce screens and its translation. */
  function stLabel(st) { var w = (B.statuses || []).find(function (x) { return x.id === st; }); return t(w ? w.label : (ST[st] || {}).l || st); }
  function status(st) { var m = ST[st] || { c: '#A1A1A8', i: 'clock' }; return '<span class="kd-status">' + ico(m.i, 16, 2, m.c) + esc(stLabel(st)) + '</span>'; }
  function apiCouriers() { return (S.courierCat || B.couriers || []).filter(function (c) { return c.connected && !c.manual; }); }
  /* Status picker: a coloured button that opens a menu (no native select). */
  function statusSelect(r, big) {
    var m = ST[r.status] || { c: '#A1A1A8', i: 'clock' };
    return '<button type="button" class="kd-stbtn' + (big ? ' big' : '') + '" style="--st:' + m.c + '" data-a="stpick" data-id="' + r.id + '" aria-haspopup="menu" aria-label="' + esc(t('Status') + ': ' + stLabel(r.status)) + '">' + ico(m.i, big ? 16 : 15, 2.1, m.c) + '<span>' + esc(stLabel(r.status)) + '</span>' + ico('chevD', 13, 2.4) + '</button>';
  }
  function closeStMenu() { var m = root.querySelector('.kd-stmenu'); if (m) m.remove(); S.stOpen = null; }
  function openStMenu(btn) {
    var id = btn.dataset.id, was = S.stOpen === id; closeStMenu(); if (was) return;
    var cur = id === 'bulk' ? '' : ((S.o && S.o.rows.find(function (x) { return String(x.id) === id; })) || S.od || {}).status;
    var pop = document.createElement('div');
    pop.className = 'kd-pop kd-stmenu'; pop.setAttribute('role', 'menu');
    pop.innerHTML = (B.statuses || []).map(function (x) {
      var m = ST[x.id] || { c: '#A1A1A8', i: 'clock' };
      return '<button class="kd-mi' + (x.id === cur ? ' on' : '') + '" role="menuitem" data-a="stset" data-id="' + esc(id) + '" data-v="' + esc(x.id) + '"><span class="kd-stdot" style="--st:' + m.c + '">' + ico(m.i, 14, 2.1, m.c) + '</span>' + esc(t(x.label)) + (x.id === cur ? '<span class="chk">' + ico('check', 15, 2.4) + '</span>' : '') + '</button>';
    }).join('');
    root.appendChild(pop); S.stOpen = id;
    var r = btn.getBoundingClientRect(), rr = root.getBoundingClientRect(), h = pop.offsetHeight, w = pop.offsetWidth;
    var top = r.bottom + 6; if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - 6 - h);
    var left = Math.min(r.left, window.innerWidth - w - 8);
    pop.style.top = (top - rr.top) + 'px'; pop.style.left = Math.max(8, left - rr.left) + 'px';
  }
  /* Courier statuses arrive as codes (in_review, Pickup_Requested…); show them as words. */
  var CSTAT = { in_review: 'In review', pending: 'Waiting for pickup', hold: 'On hold', delivered_approval_pending: 'Delivered', partial_delivered_approval_pending: 'Partly delivered', partial_delivered: 'Partly delivered', cancelled_approval_pending: 'Cancelled', delivery_payment_collected: 'Delivered, paid', 'ready-for-delivery': 'Out for delivery', 'delivery-in-progress': 'Out for delivery', 'pickup-pending': 'Waiting for pickup' };
  function cstat(x) { x = String(x || ''); var k = x.toLowerCase(); if (CSTAT[k]) return t(CSTAT[k]); x = x.replace(/[_-]+/g, ' ').trim(); return x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); }
  /* Order stages: one main action each. */
  var STAGE_OF = { pending: 'pending', 'on-hold': 'pending', processing: 'confirmed', 'kd-transit': 'transit', completed: 'delivered', 'kd-returned': 'returned', cancelled: 'cancelled', failed: 'cancelled', refunded: 'cancelled' };
  function mainAction(r, big) {
    if (!B.canEdit) return '';
    var st = r.status, cls = 'kd-btn ' + (big ? 'primary' : 'sm');
    var to = function (v, label) { return '<button class="' + cls + '" data-a="ost" data-id="' + r.id + '" data-v="' + v + '">' + t(label) + '</button>'; };
    if (st === 'pending' || st === 'on-hold') return to('processing', big ? 'Mark as processing' : 'Processing');
    if (st === 'processing') return apiCouriers().length && !r.courier ? '' : to('completed', big ? 'Mark as completed' : 'Complete');
    if (st === 'kd-transit' && !(r.courier && r.courier.consignment)) return to('completed', big ? 'Mark as completed' : 'Complete');
    if (st === 'kd-returned' && !r.restocked) return '<button class="' + cls + '" data-a="restock" data-id="' + r.id + '">' + ico('undo', 15) + t('Restock') + '</button>';
    return '';
  }
  /* Courier button: on every order. Sends in one click to the default (or only) courier,
     asks which one when several are connected, and explains how to connect when none is. */
  function courierBtn(r, big) {
    if (!B.canEdit) return '';
    var open = ['pending', 'processing', 'on-hold'].indexOf(r.status) > -1, can = open && !r.courier;
    var tip = r.courier ? t('Already with') + ' ' + r.courier.name : !open ? t('This order is closed') : t('Send to courier');
    return '<button class="kd-shipbtn' + (big ? ' big' : '') + (r.status === 'processing' && can ? ' hot' : '') + '" data-a="oneship" data-id="' + r.id + '" title="' + esc(tip) + '" aria-label="' + esc(tip) + '"' + (can ? '' : ' disabled') + '>' + ico('dispatch', big ? 17 : 16, 1.9) + '<span>' + t(big ? 'Send to courier' : 'Courier') + '</span></button>';
  }
  /* Call + WhatsApp. Calls follow Settings → Integrations → IP calling. */
  function waNum(p) { var d = String(p || '').replace(/\D/g, ''); if (d.indexOf('880') === 0) return d; if (d.indexOf('0') === 0) return '88' + d; if (d.length === 10 && d.charAt(0) === '1') return '880' + d; return d; }
  function dialNum(p, fmt, prefix) {
    var d = String(p || '').replace(/\D/g, ''), local = d.indexOf('880') === 0 ? '0' + d.slice(3) : d;
    var n = fmt === 'intl' ? (local.charAt(0) === '0' ? '88' + local : local) : fmt === 'plus' ? '+' + (local.charAt(0) === '0' ? '88' + local : local) : local;
    return (prefix || '') + n;
  }
  function callBtn(phone, big, name) {
    var c = B.ipcall || { mode: 'phone' }, lab = t('Call'), tip = c.mode === 'api' ? t('Call with IP phone') : lab;
    var cls = big ? 'kd-btn" style="flex:1' : 'kd-ibtn', inner = ico(c.mode === 'phone' ? 'phone' : 'ipphone', big ? 16 : 17) + (big ? lab : '');
    if (c.mode === 'api') return '<button type="button" class="' + cls + '" data-a="ipcall" data-phone="' + esc(phone) + '" data-name="' + esc(name || '') + '" title="' + esc(tip) + '" aria-label="' + esc(tip) + '">' + inner + '</button>';
    var href = c.mode === 'softphone' ? (c.scheme || 'sip') + ':' + dialNum(phone, c.format, c.prefix) : 'tel:' + dialNum(phone, c.format === 'plus' ? 'plus' : 'local', '');
    return '<a class="' + cls + '" href="' + esc(href) + '" title="' + esc(tip) + '" aria-label="' + esc(tip) + '">' + inner + '</a>';
  }
  function waBtn(phone, big) {
    var href = 'https://wa.me/' + waNum(phone);
    return big ? '<a class="kd-btn" style="flex:1" href="' + esc(href) + '" target="_blank" rel="noopener">' + ico('whatsapp', 16) + 'WhatsApp</a>'
      : '<a class="kd-ibtn" href="' + esc(href) + '" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp">' + ico('whatsapp', 17) + '</a>';
  }
  var REC = { good: ['#17804F', 'Good'], watch: ['#B37A00', 'Careful'], risk: ['#C2353A', 'Risky'], 'new': ['#6B6B72', 'New'] };
  function recBadge(rec) {
    if (!rec) return '';
    var bad = rec.blocked || rec.level === 'risk', sent = rec.delivered + rec.returned;
    var txt = rec.blocked ? t('Blocked') : !sent ? t('First order') : rec.delivered + '/' + sent + ' ' + t('delivered');
    var tip = rec.delivered + ' ' + t('delivered') + ' · ' + rec.returned + ' ' + t('returned') + ' · ' + rec.cancelled + ' ' + t('cancelled');
    return '<span class="kd-rec' + (bad ? ' bad' : '') + '" title="' + esc(tip) + '">' + esc(txt) + '</span>';
  }
  function courierChip(c) {
    if (!c) return '';
    return '<span class="kd-cchip">' + (c.logo ? '<img src="' + esc(c.logo) + '" alt="">' : '<b class="kd-cmark kd-c-' + esc(c.id) + '">' + esc(c.name.charAt(0)) + '</b>') + esc(c.name) + (c.status ? ' · ' + esc(cstat(c.status)) : '') + '</span>';
  }

  /* ---------------- toasts & modals ---------------- */
  function toast(msg, err) {
    var box = root.querySelector('.kd-toasts');
    if (!box) { box = document.createElement('div'); box.className = 'kd-toasts'; root.appendChild(box); }
    var el = document.createElement('div');
    el.className = 'kd-toast' + (err ? ' err' : '');
    el.innerHTML = (err ? ico('alert', 16, 2, '#FFB4B6') : ico('check', 16, 2.4, '#B8F25C')) + '<span>' + esc(msg) + '</span>';
    box.appendChild(el);
    setTimeout(function () { el.style.transition = 'opacity .4s, transform .4s'; el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; }, 3200);
    setTimeout(function () { el.remove(); }, 3700);
  }
  function fail(e) { toast(e && e.message ? e.message : 'Something went wrong.', true); }
  function modal(html, onSubmit) {
    var bg = document.createElement('div');
    bg.className = 'kd-modal-bg';
    bg.innerHTML = '<form class="kd-modal" role="dialog" aria-modal="true">' + html + '</form>';
    root.appendChild(bg);
    var form = bg.querySelector('form');
    var close = function () { bg.style.transition = 'opacity .2s'; bg.style.opacity = '0'; setTimeout(function () { bg.remove(); }, 200); };
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.closest('[data-close]')) { e.preventDefault(); close(); } });
    form.addEventListener('submit', function (e) { e.preventDefault(); var r = onSubmit && onSubmit(new FormData(form), close); if (r !== false && !(r && r.then)) close(); });
    var f = form.querySelector('input,textarea,button[type=submit]'); if (f) setTimeout(function () { f.focus(); }, 50);
    return close;
  }
  function confirmBox(title, text, okLabel, danger) {
    return new Promise(function (res) {
      var done = false;
      modal('<h3>' + esc(title) + '</h3><p style="margin:0;color:var(--muted)">' + esc(text) + '</p><div class="kd-row" style="justify-content:flex-end"><button type="button" class="kd-btn" data-close>' + 'Keep' + '</button><button type="submit" class="kd-btn ' + (danger ? 'ink' : 'primary') + '"' + (danger ? ' style="background:#C2353A;color:#fff"' : '') + '>' + esc(okLabel) + '</button></div>',
        function () { done = true; res(true); });
      var obs = new MutationObserver(function () { if (!root.querySelector('.kd-modal-bg') && !done) { res(false); obs.disconnect(); } });
      obs.observe(root, { childList: true });
    });
  }

  /* ---------------- theme & accent ---------------- */
  function applyTheme() {
    var s = S.settings, a = s.accent || '#EE5A2B';
    root.style.setProperty('--accent', a);
    root.style.setProperty('--accent-d', shade(a, -0.18));
    root.style.setProperty('--accent-l', shade(a, 0.25));
    root.style.setProperty('--on-accent', lum(a) > 0.6 ? '#161618' : '#FFFFFF');
    var th = s.theme === 'system' ? (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : (s.theme || 'light');
    root.setAttribute('data-theme', th);
    root.setAttribute('data-lang', s.lang || 'en');
    document.body.style.background = th === 'dark' ? '#121214' : '#F8F7F5';
  }

  /* ---------------- sliding pills ---------------- */
  function pills(scope) {
    (scope || root).querySelectorAll('.kd-seg').forEach(function (seg) {
      var pill = seg.querySelector('.pill');
      if (!pill) { pill = document.createElement('span'); pill.className = 'pill'; seg.insertBefore(pill, seg.firstChild); }
      var on = seg.querySelector('button.on');
      if (!on) { pill.style.opacity = '0'; return; }
      pill.style.opacity = '1';
      pill.style.width = on.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + on.offsetLeft + 'px)';
    });
  }
  function segSet(seg, btn) { seg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b === btn); }); pills(seg.parentNode); }
  window.addEventListener('resize', debounce(function () { pills(); }, 120));

  /* ---------------- shell ---------------- */
  var NAV = [
    ['Sell', [['dashboard', 'Dashboard', 'grid'], ['pos', 'New sale', 'plus'], ['orders', 'Orders', 'cart'], ['customers', 'Customers', 'users'], ['coupons', 'Coupons', 'tag']]],
    ['Manage', [['products', 'Products', 'box'], ['inventory', 'Inventory', 'layers'], ['money', 'Money', 'wallet'], ['reports', 'Reports', 'chart']]],
    ['System', [['settings', 'Settings', 'gear']]]
  ];
  function sidebarHTML() {
    var s = S.settings, cur = S.route[0] || 'dashboard';
    if (cur === 'order') cur = 'orders'; if (cur === 'product') cur = 'products';
    var mark = s.logo_url ? '<img src="' + esc(s.logo_url) + '" alt="">' : esc((s.store_name || 'S').charAt(0).toUpperCase());
    var markCls = s.logo_url ? ' has-img' : '';
    var h = '<div class="kd-brand"><img src="' + esc(B.logo) + '" alt="KartDeck"><b>KartDeck</b><span class="kd-chip">WP</span></div>';
    h += '<div class="kd-store"><span class="kd-store-mark' + markCls + '">' + mark + '</span><span style="flex:1;min-width:0"><b>' + esc(s.store_name || 'Your store') + '</b><span>' + t('WooCommerce store') + '</span></span><a class="kd-ibtn" href="' + esc(B.siteUrl) + '" target="_blank" rel="noopener" title="' + t('View store') + '" aria-label="' + t('View store') + '">' + ico('ext', 15) + '</a></div>';
    var on = (EXT.mods || []).filter(modOn), groups = NAV.slice();
    if (on.length) groups.splice(groups.length - 1, 0, ['Extra', on.map(function (m) { return [m.id, m.label, m.icon]; })]);
    groups.forEach(function (g) {
      h += '<div class="kd-navlabel">' + t(g[0]) + '</div>';
      g[1].forEach(function (n) {
        var bn = n[0] === 'orders' ? S.badge : (S.modBadge || {})[n[0]];
        var badge = bn ? '<span class="kd-badge">' + bn + '</span>' : '';
        h += '<a class="kd-nav' + (cur === n[0] ? ' on' : '') + '" href="#/' + n[0] + '">' + ico(n[2]) + t(n[1]) + badge + '</a>';
      });
    });
    h += '<div class="kd-side-foot"><a class="kd-nav" href="' + esc(B.adminUrl) + '">' + ico('back') + t('Back to WordPress') + '</a><a class="kd-credit" href="https://nexalyo.com/" target="_blank" rel="noopener" title="nexalyo.com"><span>' + t('Made by') + '</span><span style="color:var(--nex);display:flex">' + NEX + '</span><b>nexalyo</b><span style="margin-left:auto;font-size:11px">v' + esc(B.version) + '</span></a></div>';
    return h;
  }
  function headHTML() {
    return '<div class="kd-head-in"><button class="kd-round kd-menu-btn" data-a="menu" aria-label="Menu">' + ico('menu') + '</button>' +
      '<label class="kd-search kd-rel">' + ico('search', 17, 2) + '<input type="search" id="kd-q" placeholder="' + esc(t('Search orders, products, customers…')) + '" aria-label="Search" autocomplete="off"><span class="kd-kbd">Ctrl K</span><div id="kd-qres"></div></label>' +
      '<span class="kd-grow"></span>' + (S.installEv && !isApp() ? '<button class="kd-btn kd-hide-sm" data-a="appinstall" title="' + esc(t('Use KartDeck as an app on this computer')) + '">' + ico('appdl', 16) + t('Install app') + '</button>' : '') + (isApp() ? '' : '<a class="kd-btn kd-hide-sm" href="' + esc(B.siteUrl) + '" target="_blank" rel="noopener">' + ico('ext', 16) + t('View store') + '</a>') +
      '<div class="kd-rel"><button class="kd-round' + (S.nOpen ? ' on' : '') + '" data-a="notif" title="' + t('Notifications') + '" aria-label="' + t('Notifications') + '" aria-expanded="' + !!S.nOpen + '">' + ico('bell') + (S.nUnread ? '<span class="kd-dotbadge">' + (S.nUnread > 9 ? '9+' : S.nUnread) + '</span>' : '') + '</button>' + (S.nOpen ? notifHTML() : '') + '</div></div>';
  }
  function shell() {
    root.innerHTML = '<div class="kd-shell"><aside class="kd-side" id="kd-side"></aside><main class="kd-main" id="kd-main"><header class="kd-head" id="kd-head"></header><div id="kd-view"></div></main></div>';
    renderSide(); renderHead();
    document.getElementById('kd-main').addEventListener('scroll', function () { if (S.o && S.o.menu) { S.o.menu = null; var m = root.querySelector('.kd-rowmenu'); if (m) m.remove(); } if (S.stOpen) closeStMenu(); }, { passive: true });
  }
  function ago(ts) {
    var s = Math.max(0, Date.now() / 1000 - ts);
    if (s < 60) return t('Just now');
    if (s < 3600) return Math.floor(s / 60) + ' ' + t('min ago');
    if (s < 86400) return Math.floor(s / 3600) + ' ' + t('h ago');
    if (s < 86400 * 7) return Math.floor(s / 86400) + ' ' + t('d ago');
    return new Date(ts * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }
  function notifHTML() {
    var list = (S.nItems || []).filter(function (n) { return S.nTab !== 'unread' || n.unread; });
    var rows = !S.nItems ? '<div class="kd-sk" style="height:62px;border-radius:14px"></div>'.repeat(3) :
      !list.length ? '<div class="kd-nempty">' + ico('bell', 20) + '<b>' + t(S.nTab === 'unread' ? 'You are all caught up' : 'No notifications yet') + '</b><span>' + t('New orders and low stock show up here.') + '</span></div>' :
      list.map(function (n) {
        var isO = n.type === 'order';
        var title = isO ? t('New order') + ' #' + esc(n.number) : (n.stock <= 0 ? t('Out of stock') : t('Low stock')) + ': ' + esc(n.name);
        var text = isO ? money(n.amount) + (n.name ? ' · ' + esc(n.name) : '') : (n.stock <= 0 ? t('Customers can’t buy it now. Restock soon.') : t('Only') + ' ' + n.stock + ' ' + t('left. Restock soon.'));
        return '<a class="kd-nitem' + (n.unread ? ' unread' : '') + '" href="' + esc(n.link) + '" data-a="nopen" data-id="' + esc(n.id) + '"><span class="ni' + (isO ? '' : ' warn') + '">' + ico(isO ? 'bag' : (n.stock <= 0 ? 'xcircle' : 'alert'), 17) + '</span><span class="nb"><b>' + title + '</b><span>' + text + '</span><small>' + ago(n.time) + '</small></span>' + (n.unread ? '<span class="kd-new">' + t('NEW') + '</span>' : '') + '</a>';
      }).join('');
    return '<div class="kd-pop kd-notif" role="dialog" aria-label="' + t('Notifications') + '"><div class="kd-row" style="justify-content:space-between;padding:4px 6px 0"><h3 style="font-size:17px">' + t('Notifications') + '</h3></div>' +
      '<div class="kd-row" style="justify-content:space-between;padding:0 4px"><div class="kd-seg sm"><button data-a="ntab" data-v="all" class="' + (S.nTab !== 'unread' ? 'on' : '') + '">' + t('All') + '</button><button data-a="ntab" data-v="unread" class="' + (S.nTab === 'unread' ? 'on' : '') + '">' + t('Unread') + (S.nUnread ? ' <span class="n">' + S.nUnread + '</span>' : '') + '</button></div>' +
      (S.nUnread ? '<button class="kd-linkbtn" data-a="nall">' + ico('check', 15, 2.2) + t('Mark all read') + '</button>' : '') + '</div><div class="kd-nlist">' + rows + '</div></div>';
  }
  function loadNotifs() {
    if (!B.wcActive) return Promise.resolve();
    return api('notifications').then(function (r) {
      var before = S.nUnread; S.nItems = r.items; S.nUnread = r.unread;
      if (before !== S.nUnread || S.nOpen) { renderHead(); }
    }).catch(function () {});
  }
  /* Optional features (Settings → Features) add their screen to the menu when switched on. */
  function modOn(m) { return !!((S.settings.modules || {})[m.id || m]); }
  function renderSide() { var el = document.getElementById('kd-side'); if (el) el.innerHTML = sidebarHTML(); }
  function renderHead() { var el = document.getElementById('kd-head'); if (el) el.innerHTML = headHTML(); }
  function view(html) { var v = document.getElementById('kd-view'); if (v) { v.innerHTML = html; pills(v); } return v; }
  function loading() { view('<div class="kd-page"><div class="kd-sk" style="height:30px;width:220px"></div><div class="kd-grid4">' + '<div class="kd-sk" style="height:140px;border-radius:18px"></div>'.repeat(4) + '</div><div class="kd-sk" style="height:360px;border-radius:18px"></div></div>'); }

  /* New orders: a tiny /pulse call every 5 s (30 s when the tab is in the background).
     Orders are matched by id against the ones already seen, so none is missed. */
  function refreshBadge(fromPoll) {
    if (!B.wcActive) return Promise.resolve();
    var known = S.seen ? Object.keys(S.seen).slice(-30).join(',') : '';
    return api('pulse', { params: { known: known }, fresh: true }).then(function (p) {
      var rec = p.recent || [], first = !S.seen;
      if (first) S.seen = {};
      var fresh = rec.filter(function (o) { return !S.seen[o.id]; });
      rec.forEach(function (o) { S.seen[o.id] = 1; });
      var ks = Object.keys(S.seen); if (ks.length > 60) ks.slice(0, ks.length - 60).forEach(function (k) { delete S.seen[k]; });
      if (!first && fresh.length) newOrders(fresh.reverse());
      S.latest = Math.max(S.latest || 0, p.latest || 0);
      var un = p.unseen || 0;
      if (un && (S.route[0] || 'dashboard') === 'orders') { markSeen(); un = 0; }
      if (S.badge !== un) { S.badge = un; renderSide(); }
      appBadge(un);
      var mb = p.mods || {}; if (JSON.stringify(mb) !== JSON.stringify(S.modBadge || {})) { S.modBadge = mb; renderSide(); }
    }).catch(function () {});
  }
  /* The Orders badge counts new orders you have not looked at yet; opening Orders clears it.
     How many are waiting (pending, processing…) is shown on the Dashboard instead. */
  function markSeen() {
    if (S.seenBusy) return; S.seenBusy = true;
    api('orders/seen', { method: 'POST' }).then(function () { if (S.badge) { S.badge = 0; renderSide(); } appBadge(0); }).catch(function () {}).then(function () { S.seenBusy = false; });
  }
  /* Count on the app icon in the taskbar / Dock (installed app only). */
  function appBadge(n) {
    if (!isApp() || !navigator.setAppBadge) return;
    try { (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(function () {}); } catch (e) {}
  }

  /* ---------- Desktop app ----------
     The panel can be installed as an app (Chrome, Edge): its own window and taskbar icon,
     opens straight into KartDeck, stays signed in, shows system notifications. */
  function isApp() { try { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true; } catch (e) { return false; } }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); S.installEv = e; renderHead(); if (S.set && S.set.sec === 'general') renderSec(); });
  window.addEventListener('appinstalled', function () { S.installEv = null; renderHead(); toast(t('KartDeck is installed. Open it from the desktop or Start menu.')); if (S.set && S.set.sec === 'general') renderSec(); });
  function appSetup() {
    if (isApp()) {
      document.documentElement.classList.add('kd-is-app');
      try { document.cookie = 'kdwp_app=1; path=' + (B.appScope || '/') + '; max-age=31536000; samesite=lax' + (location.protocol === 'https:' ? '; secure' : ''); } catch (e) {}
      document.title = (S.settings.store_name || 'KartDeck'); TITLE0 = document.title;
    }
    if ('serviceWorker' in navigator && B.appWorker && window.isSecureContext) {
      navigator.serviceWorker.register(B.appWorker).then(function (r) { S.swReg = r; }).catch(function () {});
      navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && typeof e.data.kdGo === 'string') { window.focus(); go(e.data.kdGo.replace(/^\//, '') || 'dashboard'); } });
    }
  }
  function appRow() {
    var how;
    if (isApp()) how = '<span class="kd-status">' + ico('check', 16, 2.4, '#17804F') + t('You are using the app') + '</span>';
    else if (S.installEv) how = '<button class="kd-btn sm primary" data-a="appinstall">' + ico('appdl', 15) + t('Install app') + '</button>';
    else if (!window.isSecureContext) how = '<span class="kd-sub" style="max-width:260px;text-align:right">' + t('Needs a secure (https) website address.') + '</span>';
    else how = '<span class="kd-sub" style="max-width:280px;text-align:right">' + t('Open this page in Chrome or Edge and click the install icon at the right of the address bar. On Mac Safari: File → Add to Dock.') + '</span>';
    return setRow(t('Desktop app'), t('Install KartDeck on this computer: its own window and icon, opens without going through WordPress, stays signed in and shows order notifications.'), how);
  }
  function newOrders(list) {
    var o = list[list.length - 1];
    if (S.settings.order_alert !== false) {
      toast(list.length === 1 ? t('New order') + ' #' + (o.number || o.id) + (o.name ? ' · ' + o.name : '') + ' · ' + money(o.total) : list.length + ' ' + t('new orders received'));
      var top = Math.max.apply(null, list.map(function (x) { return x.id; }));
      if (claimAlert(top)) {
        if (S.settings.order_sound) playSound();
        var away = document.hidden || !document.hasFocus();
        if ((away || isApp()) && window.Notification && Notification.permission === 'granted') {
          var nt = list.length === 1 ? t('New order') + ' #' + (o.number || o.id) : list.length + ' ' + t('new orders received'),
            nr = list.length === 1 ? 'orders/' + o.id : 'orders',
            no = { body: list.length === 1 ? (o.name ? o.name + ' · ' : '') + money(o.total) : t('Click to open'), icon: B.appIcon || B.logo, badge: B.appIcon || B.logo, tag: 'kd-order-' + top, requireInteraction: true, data: { url: B.appStart + '#/' + nr } };
          /* Through the app worker the pop-up also stays in the computer's notification centre. */
          var plain = function () { try { var n = new Notification(nt, no); n.onclick = function () { window.focus(); go(nr); n.close(); }; } catch (e) {} };
          if (S.swReg && S.swReg.showNotification) S.swReg.showNotification(nt, no).catch(plain); else plain();
        }
      }
      if (document.hidden) { S.unread = (S.unread || 0) + list.length; titleCount(); }
    }
    S.oC = {}; S.dashC = {};
    loadNotifs();
    var r = S.route[0] || 'dashboard';
    if (r === 'orders' && !S.route[1] && S.o && !S.o.menu && !Object.keys(S.o.sel).some(function (k) { return S.o.sel[k]; }) && S.o.tab !== 'incomplete') loadOrders(true, true);
    if (r === 'dashboard' && S.dash) loadDash();
  }
  /* One alert per order even with several tabs open: the first tab (or admin page) to see it claims it. */
  function claimAlert(id) {
    try { if (id <= (+localStorage.getItem('kdwp_notified') || 0)) return false; localStorage.setItem('kdwp_notified', String(id)); } catch (e) {}
    return true;
  }
  var TITLE0 = document.title;
  function titleCount() { document.title = S.unread ? '(' + S.unread + ') ' + t('New order') + ' · ' + TITLE0 : TITLE0; }
  /* Polling keeps going at full speed in background tabs. Browsers slow down normal timers there
     (to once a minute or less), so the beat comes from a small Web Worker, which they leave alone. */
  function poll() {
    if (S.pollOn) return; S.pollOn = true;
    var beat = function () { if (!S.pollBusy) { S.pollBusy = true; refreshBadge(true).then(function () { S.pollBusy = false; }, function () { S.pollBusy = false; }); } };
    try {
      var src = 'var t;onmessage=function(e){clearInterval(t);t=setInterval(function(){postMessage(0)},e.data)}';
      S.pollW = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      S.pollW.onmessage = beat; S.pollW.postMessage(5000); return;
    } catch (e) {}
    S.pollT = setInterval(beat, 5000);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { S.unread = 0; titleCount(); if (S.pollOn) refreshBadge(true); } });
  /* Order sounds: four built in, the soft chime, or the shop's own uploaded file. */
  var SOUNDS = [['ping', 'Ping'], ['bell', 'Bell'], ['bright', 'Bright'], ['pop', 'Pop'], ['soft', 'Soft chime']];
  function soundUrl(name) {
    if (name === 'custom') return S.settings.order_sound_url || '';
    return name === 'soft' ? '' : (B.sounds || '') + name + '.mp3';
  }
  function playSound(name) {
    name = name || S.settings.order_sound_name || 'ping';
    if (name === 'custom' && !S.settings.order_sound_url) name = 'ping';
    var url = soundUrl(name), vol = Math.max(0, Math.min(100, S.settings.order_sound_vol == null ? 80 : +S.settings.order_sound_vol)) / 100;
    if (!url) return chime(vol);
    try {
      S.au = S.au || {};
      var a = S.au[url] || (S.au[url] = new Audio(url));
      a.volume = vol; a.currentTime = 0;
      var p = a.play(); if (p && p.catch) p.catch(function () { chime(vol); });
    } catch (e) { chime(vol); }
  }
  /* Browsers only allow sound after the person has clicked once: unlock on first click. */
  document.addEventListener('pointerdown', function unlock() {
    document.removeEventListener('pointerdown', unlock, true);
    try { if (window.Notification && Notification.permission === 'default' && !localStorage.getItem('kdwp_np_asked')) { localStorage.setItem('kdwp_np_asked', '1'); Notification.requestPermission().then(function () { if ((S.route[0] || '') === 'settings') renderSec(); }); } } catch (e) {}
    try { var A = window.AudioContext || window.webkitAudioContext; if (A && !S.ac) S.ac = new A(); if (S.ac && S.ac.state === 'suspended') S.ac.resume(); } catch (e) {}
  }, true);
  function chime(vol) {
    vol = vol == null ? 0.8 : vol;
    try {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      var ac = S.ac || (S.ac = new A()), now = ac.currentTime;
      [880, 1318.5].forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0, now + i * 0.14); g.gain.linearRampToValueAtTime(0.22 * vol + 0.001, now + i * 0.14 + 0.02); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.5);
        o.connect(g); g.connect(ac.destination); o.start(now + i * 0.14); o.stop(now + i * 0.14 + 0.55);
      });
    } catch (e) {}
  }

  function soundPicker(s) {
    var cur = s.order_sound_name || 'ping', off = !s.order_sound || s.order_alert === false;
    var list = SOUNDS.concat(s.order_sound_url ? [['custom', s.order_sound_title || 'My sound']] : []);
    return '<div class="kd-sndbox' + (off ? ' off' : '') + '"><div class="kd-sndgrid">' + list.map(function (x) {
      return '<div class="kd-snd' + (cur === x[0] ? ' on' : '') + '"><button type="button" class="kd-sndpick" data-a="sndset" data-v="' + x[0] + '"' + (B.canSettings ? '' : ' disabled') + '><span class="kd-sndradio"></span><span>' + esc(t(x[1])) + '</span></button><button type="button" class="kd-ibtn" data-a="sndplay" data-v="' + x[0] + '" title="' + esc(t('Play')) + '" aria-label="' + esc(t('Play')) + '">' + ico('play', 15, 2) + '</button></div>';
    }).join('') + '</div><div class="kd-row" style="gap:12px;margin-top:12px"><label class="kd-row kd-sndvol" style="gap:10px;flex:1;min-width:200px">' + ico('bell', 16) + '<input type="range" min="0" max="100" step="5" data-sndvol="1" value="' + (s.order_sound_vol == null ? 80 : s.order_sound_vol) + '" aria-label="' + esc(t('Volume')) + '"' + (B.canSettings ? '' : ' disabled') + '></label>' +
      (B.canSettings ? '<button type="button" class="kd-btn sm" data-a="sndup">' + ico('upload', 14, 2) + t('Upload your own sound') + '</button>' + (s.order_sound_url ? '<button type="button" class="kd-btn sm danger" data-a="snddel">' + t('Remove') + '</button>' : '') : '') +
      '</div><small class="kd-sub" style="display:block;margin-top:8px">' + t('MP3, WAV, OGG or M4A, up to 1 MB. Short sounds (1–3 seconds) work best.') + '</small></div>';
  }

  function unitSetsHTML() {
    var ed = B.canSettings, dis = ed ? '' : ' disabled';
    return '<section class="kd-box kd-in kd-d1 kd-stack" style="margin-top:16px"><div><h2>' + t('What you sell') + '</h2><span class="kd-sub">' + t('Turn on the measures your shop uses. They show up as ready options when you add a product. Change the values to match your own sizes.') + '</span></div><div class="kd-usets">' +
      (B.unitSets || []).map(function (x, i) {
        return '<div class="kd-uset' + (x.on ? '' : ' off') + '"><div class="kd-uset-h"><button class="kd-switch' + (x.on ? ' on' : '') + '" role="switch" aria-checked="' + !!x.on + '" data-a="usflip" data-i="' + i + '"' + dis + '><span></span></button>' +
          '<input type="text" data-usname="' + i + '" value="' + esc(t(x.name)) + '" aria-label="' + esc(t('Name')) + '" style="flex:1;min-width:0;font-weight:600"' + dis + '>' +
          '<input type="text" data-usopt="' + i + '" value="' + esc(t(x.option)) + '" aria-label="' + esc(t('Option name on the product')) + '" title="' + esc(t('Option name on the product')) + '" style="width:150px"' + dis + '>' +
          (ed ? '<button type="button" class="kd-ibtn red" data-a="usdel" data-i="' + i + '" title="' + esc(t('Delete')) + '" aria-label="' + esc(t('Delete')) + '">' + ico('trash', 16) + '</button>' : '') + '</div>' +
          '<div class="kd-chips">' + x.values.map(function (v, j) { return '<span class="kd-chip2">' + esc(v) + (ed ? '<button type="button" data-a="usvdel" data-i="' + i + '" data-j="' + j + '" aria-label="Remove ' + esc(v) + '">' + ico('x', 12, 2.4) + '</button>' : '') + '</span>'; }).join('') +
          (ed ? '<input type="text" data-usv="' + i + '" placeholder="' + esc(t('Add a value, press Enter')) + '">' : '') + '</div></div>';
      }).join('') + '</div>' + (ed ? '<div class="kd-row" style="gap:8px"><button type="button" class="kd-btn sm" data-a="usadd">' + ico('plus', 14, 2.2) + t('New set') + '</button><span class="kd-grow"></span><button type="button" class="kd-linkbtn kd-mut" data-a="usreset" style="font-size:12.5px">' + t('Restore default sets') + '</button></div>' : '') + '</section>';
  }
  var usSaveT = null;
  function usSave(now) {
    clearTimeout(usSaveT);
    usSaveT = setTimeout(function () { api('unit-sets', { method: 'POST', body: { sets: B.unitSets } }).then(function (r) { B.unitSets = r.sets; var sv = document.getElementById('kd-saved'); if (sv) { sv.style.opacity = 1; setTimeout(function () { sv.style.opacity = 0; }, 1500); } }).catch(fail); }, now ? 0 : 600);
  }

  /* ---------------- router ---------------- */
  function parse() { var h = (location.hash || '#/dashboard').replace(/^#\/?/, ''); return h.split('/').filter(Boolean); }
  function go(path) { location.hash = '#/' + path; }
  function route() {
    S.route = parse();
    var r = S.route[0] || 'dashboard';
    if (r === 'orders' && S.badge) { S.badge = 0; markSeen(); }
    renderSide();
    var m = document.getElementById('kd-main'); if (m) m.scrollTop = 0;
    var sh = root.querySelector('.kd-shell'); if (sh) sh.classList.remove('menu');
    if (r === 'orders' && S.route[1] && /^\d+$/.test(S.route[1])) return S.route[2] === 'edit' ? pageOrderEdit(S.route[1]) : pageOrder(S.route[1]);
    if (r === 'products' && S.route[1]) return pageProduct(S.route[1]);
    var mod = (EXT.mods || []).filter(function (m) { return m.id === r; })[0];
    if (mod && !modOn(mod)) return PAGES.dashboard();
    (PAGES[r] || PAGES.dashboard)();
  }

  /* ---------------- charts ---------------- */
  function spark(arr, color) {
    if (!arr || !arr.length) return '';
    var max = Math.max.apply(null, arr.concat([1])), n = arr.length;
    var pts = arr.map(function (v, i) { return (2 + i * (66 / Math.max(1, n - 1))).toFixed(1) + ' ' + (24 - (v / max) * 20).toFixed(1); });
    return '<svg width="70" height="26" viewBox="0 0 70 26" aria-hidden="true"><path class="kd-draw" d="M' + pts.join(' L') + '" fill="none" style="stroke:' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function lineChart(cur, prev, labels) {
    var noPrev = !prev; prev = prev || cur.map(function () { return 0; });
    var W = 700, H = 210, max = Math.max.apply(null, cur.concat(prev).concat([1])) * 1.1, n = cur.length;
    function pts(a) { return a.map(function (v, i) { return (i * (W / Math.max(1, n - 1))).toFixed(1) + ' ' + (H - 8 - (v / max) * (H - 24)).toFixed(1); }); }
    var c = pts(cur), p = pts(prev);
    var grid = [0.25, 0.5, 0.75].map(function (f) { return 'M0 ' + (H * f) + 'H' + W; }).join('');
    var step = Math.ceil(n / 7), lab = labels.filter(function (_, i) { return i % step === 0; });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Sales chart" style="display:block;width:100%;height:220px;margin-top:10px">' +
      '<path d="' + grid + '" stroke="var(--line)" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"/>' +
      (noPrev ? '' : '<path d="M' + p.join(' L') + '" fill="none" stroke="#A1A1A8" stroke-width="1.6" stroke-dasharray="6 6" vector-effect="non-scaling-stroke"/>') +
      '<path class="kd-fadein" d="M' + c.join(' L') + ' L' + W + ' ' + H + ' L0 ' + H + 'Z" fill="var(--accent)" fill-opacity=".08"/>' +
      '<path class="kd-draw" d="M' + c.join(' L') + '" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--muted2);margin-top:6px">' + lab.map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('') + '</div>';
  }
  var RING = [['completed', 'var(--accent)'], ['kd-transit', 'color-mix(in srgb, var(--accent) 62%, #fff)'], ['processing', 'var(--accent-l)'], ['pending', 'color-mix(in srgb, var(--accent) 32%, #fff)'], ['on-hold', '#D3D0CA'], ['kd-returned', '#7A7A80'], ['cancelled', '#3A3A40'], ['refunded', '#A1A1A8'], ['failed', '#B42A2F']];
  function donut(by) {
    var segs = RING.filter(function (r) { return by[r[0]] > 0; });
    var total = segs.reduce(function (a, r) { return a + by[r[0]]; }, 0);
    var C = 2 * Math.PI * 78, acc = 0, gap = total > 1 ? 7 : 0, base = 20;
    var circles = segs.map(function (r) {
      var len = by[r[0]] / total * C, vis = Math.max(len - gap - (segs.length > 1 ? base : 0), 0.01);
      var off = -(acc + (segs.length > 1 ? gap / 2 + base / 2 : 0)); acc += len;
      return '<circle class="kd-seg-ring" data-seg="' + r[0] + '" cx="98" cy="98" r="78" fill="none" style="stroke:' + r[1] + '" stroke-width="' + base + '" stroke-linecap="' + (segs.length > 1 ? 'round' : 'butt') + '" stroke-dasharray="' + vis.toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '" transform="rotate(-90 98 98)"/>';
    }).join('');
    var legend = segs.map(function (r) {
      var pct = Math.round(by[r[0]] / total * 100) + '%';
      return '<a href="#/orders/' + r[0] + '" class="kd-leg" data-seg="' + r[0] + '"><span style="font-size:12.5px;color:var(--muted)">' + t(ST[r[0]].l) + '</span><span style="display:flex;align-items:baseline;justify-content:space-between"><b style="font-size:17px">' + by[r[0]] + '</b><span style="font-size:12px;color:var(--muted2)">' + pct + '</span></span><span class="kd-bar"><i style="width:' + pct + ';background:' + r[1] + '"></i></span></a>';
    }).join('');
    return '<div id="kd-donut" data-total="' + total + '" style="position:relative;width:196px;height:196px;align-self:center"><svg class="kd-ring" width="196" height="196" viewBox="0 0 196 196" role="img" aria-label="' + t('Orders by status') + '" style="overflow:visible"><circle cx="98" cy="98" r="78" fill="none" stroke="var(--soft)" stroke-width="20"/>' + circles + '</svg>' +
      '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none"><b id="kd-dv" style="font-size:32px;letter-spacing:-.03em;line-height:1.1">' + total + '</b><span id="kd-dl" style="font-size:12.5px;color:var(--muted)">' + t('Total orders') + '</span></div></div>' +
      (total ? '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px">' + legend + '</div>' : '<p class="kd-sub" style="text-align:center;margin:0">No orders in this period</p>');
  }
  function donutHover(key) {
    var box = document.getElementById('kd-donut'); if (!box) return;
    var by = (S.dash.data || {}).byStatus || {};
    box.querySelectorAll('[data-seg]').forEach(function (c) { var on = c.dataset.seg === key; c.style.strokeWidth = on ? 26 : 20; c.style.opacity = key && !on ? 0.28 : 1; });
    root.querySelectorAll('.kd-leg').forEach(function (l) { l.classList.toggle('on', l.dataset.seg === key); });
    var v = document.getElementById('kd-dv'), l = document.getElementById('kd-dl'), tot = +box.dataset.total || 0;
    if (key && by[key] != null) { v.textContent = by[key]; l.textContent = t(ST[key].l) + ' · ' + (tot ? Math.round(by[key] / tot * 100) : 0) + '%'; }
    else { v.textContent = tot; l.textContent = t('Total orders'); }
  }

  /* ---------------- shared table bits ---------------- */
  function emptyState(text, icon) { return '<div class="kd-empty"><div class="ico">' + ico(icon || 'box', 20) + '</div><b>' + esc(text) + '</b></div>'; }
  function downloadPdf(ids, btn) {
    if (S.pdfBusy) return; S.pdfBusy = true;
    if (btn) btn.disabled = true;
    toast(t('Preparing PDF…'));
    var fr = document.createElement('iframe');
    fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1;
    fr.style.cssText = 'position:fixed;left:-10000px;top:0;width:900px;height:1200px;border:0;opacity:0;pointer-events:none';
    var done = function (ok) {
      window.removeEventListener('message', on); clearTimeout(timer); S.pdfBusy = false; if (btn) btn.disabled = false;
      setTimeout(function () { fr.remove(); }, 1500);
      if (ok) toast(t('PDF downloaded')); else toast(t('The PDF could not be made. Use Print and choose Save as PDF.'), true);
    };
    var on = function (e) { if (e.source === fr.contentWindow && e.data && e.data.kdwp) done(e.data.kdwp === 'pdf-done'); };
    var timer = setTimeout(function () { done(false); }, 45000);
    window.addEventListener('message', on);
    fr.src = invoiceLink(ids) + '&download=1';
    root.appendChild(fr);
  }
  function invoiceLink(ids, print) { return B.invoiceUrl + '&' + (String(ids).indexOf(',') > -1 ? 'orders=' : 'order=') + ids + (print ? '&print=1' : ''); }

  /* ================= PAGES ================= */
  var PAGES = {};

  /* ---------- Dashboard ---------- */
  PAGES.dashboard = function () {
    if (!B.wcActive) return noWc();
    var D = S.dash;
    var hr = new Date().getHours();
    var greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    view('<div class="kd-page"><div class="kd-row kd-in"><h1 style="flex:1 1 260px;font-size:17px;font-weight:600;color:var(--text2)">' + t(greet) + ', ' + esc((B.user && B.user.name) || '') + '</h1>' +
      '<div class="kd-seg" id="kd-dper">' + [['today', 'Today'], ['7', '7 days'], ['30', '30 days']].map(function (p) { return '<button data-a="dper" data-v="' + p[0] + '" class="' + (D.period === p[0] ? 'on' : '') + '">' + t(p[1]) + '</button>'; }).join('') + '</div></div><div id="kd-dbody"></div></div>');
    loadDash();
  };
  function loadDash() {
    var body = document.getElementById('kd-dbody'); if (!body) return;
    /* Show the last numbers at once, then refresh them. */
    S.dashC = S.dashC || {}; var per = S.dash.period, had = S.dashC[per];
    if (had) renderDash(had); else body.innerHTML = '<div class="kd-grid4">' + '<div class="kd-sk" style="height:140px;border-radius:18px"></div>'.repeat(4) + '</div><div class="kd-sk" style="height:380px;border-radius:18px;margin-top:16px"></div>';
    api('dashboard', { params: { period: per } }).then(function (d) { S.dashC[per] = d; if (S.dash.period !== per) return; S.dash.data = d; renderDash(d); }).catch(fail);
  }
  function renderDash(d) {
    var body = document.getElementById('kd-dbody'); if (!body) return;
    var per = S.dash.period, ch = function (a, b) { if (!b) return a ? '+100%' : '0%'; var x = Math.round((a - b) / b * 100); return (x >= 0 ? '+' : '') + x + '%'; };
    var cmpTxt = t(per === 'today' ? 'vs yesterday' : 'vs previous period');
    var labels = d.labels || d.series.map(function () { return ''; });
    var kpi = function (cls, lab, val, note, icon, sp) { return '<div class="kd-box kd-kpi kd-card kd-in ' + cls + '"><div class="kd-row" style="justify-content:space-between"><span class="lab">' + lab + '</span><span class="ic">' + ico(icon, 17) + '</span></div><div style="margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between;gap:8px"><div><div class="val">' + val + '</div><div class="note">' + note + '</div></div>' + (sp || '') + '</div></div>'; };
    var recent = d.recent.length ? '<div class="kd-scroll"><table class="kd-table" style="min-width:520px"><thead><tr><th>' + t('Order') + '</th><th>' + t('Customer') + '</th><th>' + t('Status') + '</th><th class="r">' + t('Total') + '</th></tr></thead><tbody>' +
      d.recent.map(function (o) { return '<tr><td><a href="#/orders/' + o.id + '" class="kd-b">#' + esc(o.number) + '</a><div class="kd-mut">' + when(o.date) + '</div></td><td>' + esc(o.name) + '<div class="kd-mut">' + esc(o.pay) + '</div></td><td>' + status(o.status) + '</td><td class="r kd-b kd-num">' + money(o.total) + '</td></tr>'; }).join('') + '</tbody></table></div>' : emptyState(t('No orders here yet.'), 'cart');
    var work = [['pack', 'New orders to process', 'box', '#/orders/processing'], ['confirm', 'Waiting for payment', 'clock', '#/orders/pending'], ['hold', 'On hold', 'pause', '#/orders/on-hold'], ['transit', 'In transit', 'truck', '#/orders/kd-transit'], ['returned', 'Returns to restock', 'undo', '#/orders/kd-returned'], ['incomplete', 'Incomplete orders', 'phone', '#/orders/incomplete']].filter(function (w) { return d.work[w[0]] != null && (d.work[w[0]] > 0 || w[0] === 'pack'); }).map(function (w) {
      return '<a href="' + w[3] + '" class="kd-row" style="flex-wrap:nowrap;gap:12px;padding:10px 12px;border-radius:14px;border:1px solid var(--line)"><span style="width:34px;height:34px;border-radius:10px;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;flex:none;color:var(--text2)">' + ico(w[2], 16) + '</span><span style="flex:1;font-weight:600">' + t(w[1]) + '</span><b style="font-size:16px">' + num(d.work[w[0]]) + '</b><span style="color:var(--gray);display:flex">' + ico('chevR', 16) + '</span></a>';
    }).join('');
    var top = d.top.length ? d.top.map(function (p) { return '<div class="kd-row" style="flex-wrap:nowrap;gap:10px"><span style="flex:1;font-weight:600">' + esc(p.name) + '</span><span class="kd-sub">' + num(p.qty) + ' ' + t('sold') + '</span></div>'; }).join('') : '<p class="kd-sub" style="margin:0">No sales in this period</p>';
    body.innerHTML =
      '<div class="kd-grid4">' +
      kpi('kd-hero', t(per === 'today' ? "Today's revenue" : 'Revenue'), money(d.revenue), ch(d.revenue, d.prevRevenue) + ' ' + cmpTxt, 'money', spark(d.series, '#FFFFFF')) +
      kpi('kd-d1', t('Orders received'), num(d.orders), ch(d.orders, d.prevOrders) + ' ' + cmpTxt, 'bag', spark(d.series, 'var(--accent)')) +
      kpi('kd-d2', t('Pending COD'), money(d.codTotal), num(d.codCount) + ' ' + t('parcels with the courier'), 'truck', '') +
      kpi('kd-d3', t('Low stock'), num(d.lowStock), d.outOfStock + ' ' + t('Out of stock').toLowerCase() + ' · ' + d.lowOnly + ' ' + t('low'), 'layers', '') + '</div>' +
      '<div class="kd-cols" style="margin-top:16px;align-items:stretch"><section class="kd-box kd-col2 kd-card kd-in kd-d1" style="display:flex;flex-direction:column"><div class="kd-row" style="justify-content:space-between"><div><h2>' + t('Sales overview') + '</h2><span class="kd-sub">' + t('vs previous period') + '</span></div></div>' +
      '<div class="kd-row" style="margin-top:12px;align-items:baseline"><b style="font-size:28px;letter-spacing:-.03em">' + money(d.revenue) + '</b><span class="kd-sub">' + cmpTxt + ' · ' + money(d.prevRevenue) + '</span><span class="kd-grow"></span><span class="kd-sub" style="display:flex;align-items:center;gap:6px"><i style="width:14px;height:3px;border-radius:2px;background:var(--accent);display:inline-block"></i>' + t('This period') + '</span><span class="kd-sub" style="display:flex;align-items:center;gap:6px"><i style="width:14px;border-top:2px dashed #A1A1A8;display:inline-block"></i>' + t('Previous period') + '</span></div>' +
      '<div style="margin-top:auto">' + lineChart(d.series, d.prevSeries, labels) + '</div></section>' +
      '<section class="kd-box kd-col1 kd-card kd-in kd-d2" style="display:flex;flex-direction:column;gap:16px"><div><h2>' + t('Orders by status') + '</h2><span class="kd-sub">' + t(per === 'today' ? 'Today' : per === '7' ? '7 days' : '30 days') + '</span></div>' + donut(d.byStatus) + '</section></div>' +
      '<div class="kd-cols" style="margin-top:16px"><section class="kd-box p0 kd-col2 kd-card kd-in kd-d3" style="padding:18px 12px 12px"><div class="kd-row" style="justify-content:space-between;padding:0 10px 12px"><h2>' + t('Recent orders') + '</h2><a href="#/orders" class="kd-btn sm">' + t('View all') + ico('chevR', 14) + '</a></div>' + recent + '</section>' +
      '<div class="kd-col1 kd-stack"><section class="kd-box kd-card kd-in kd-d3 kd-stack" style="gap:8px"><h2 style="margin-bottom:4px">' + t("Today's work") + '</h2>' + work + '</section>' +
      '<section class="kd-box kd-card kd-in kd-d4 kd-stack" style="gap:10px"><div><h2>' + t('Top products') + '</h2><span class="kd-sub">' + t(per === 'today' ? 'Today' : per === '7' ? '7 days' : '30 days') + '</span></div>' + top + '</section>' +
      '<section class="kd-box kd-card kd-in kd-d4 kd-stack" style="gap:6px"><div><h2>' + t('Low stock') + '</h2><span class="kd-sub">' + t('Restock soon') + '</span></div><a href="#/inventory" class="kd-row" style="justify-content:space-between;font-weight:600;padding:6px 0"><span>' + t('Out of stock') + '</span><b style="color:var(--bad)">' + d.outOfStock + '</b></a><a href="#/inventory" class="kd-row" style="justify-content:space-between;font-weight:600;padding:6px 0"><span>' + t('Low stock') + '</span><b style="color:#B37A00">' + d.lowOnly + '</b></a></section></div></div>';
  }

  /* ---------- Orders ---------- */
  var DATE_OPTS = [['all', 'Any date'], ['today', 'Today'], ['yesterday', 'Yesterday'], ['7', 'Last 7 days'], ['30', 'Last 30 days'], ['this_month', 'This month'], ['last_month', 'Last month'], ['custom', 'Custom range…']];
  /* One tab per WooCommerce status. Less used ones (refunded, failed, other plugins') show only when they have orders. */
  var O_CORE = ['all', 'pending', 'processing', 'kd-transit', 'on-hold', 'completed', 'cancelled', 'incomplete'];
  var O_OLD = { confirmed: 'processing', transit: 'kd-transit', delivered: 'completed', returned: 'kd-returned' };
  function oTabs() { return [['all', t('All')]].concat((B.statuses || []).map(function (x) { return [x.id, t(x.label)]; })).concat([['incomplete', t('Incomplete')]]); }
  function oTabVis() { var c = (S.o && S.o.counts) || {}; root.querySelectorAll('#kd-otabs [data-a=otab]').forEach(function (b) { var v = b.dataset.v; b.hidden = O_CORE.indexOf(v) < 0 && !c[v] && S.o.tab !== v; }); }
  PAGES.orders = function () {
    if (!B.wcActive) return noWc();
    var tab = S.route[1] && !/^\d+$/.test(S.route[1]) ? S.route[1] : (S.o ? S.o.tab : 'all');
    if (O_OLD[tab]) tab = O_OLD[tab];
    S.o = Object.assign({ search: '', date: 'all', from: '', to: '', pay: '', area: '', min: '', max: '', note: false, gateways: [], counts: {} }, S.o || {}, { tab: tab, page: 1, rows: [], hasMore: false, sel: {}, menu: null, dd: null });
    view('<div class="kd-page"><div class="kd-row kd-in"><h1 class="kd-title kd-grow">' + t('Orders') + '</h1><button class="kd-btn" data-a="oexport">' + ico('download', 16) + t('Export') + '</button></div>' +
      '<div class="kd-row kd-in kd-d1"><div class="kd-seg" id="kd-otabs">' + oTabs().map(function (x) { return '<button data-a="otab" data-v="' + esc(x[0]) + '" class="' + (S.o.tab === x[0] ? 'on' : '') + '"' + (O_CORE.indexOf(x[0]) < 0 && S.o.tab !== x[0] && !(S.o.counts || {})[x[0]] ? ' hidden' : '') + '>' + esc(x[1]) + ' <span class="n" data-cnt="' + esc(x[0]) + '">·</span></button>'; }).join('') + '</div></div>' +
      '<section class="kd-box kd-in kd-d2" style="padding:16px;display:flex;flex-direction:column;gap:12px"><div class="kd-row" id="kd-ofil"></div><div id="kd-obulk"></div><div id="kd-olist"></div></section></div>');
    renderOFilters(); loadOrders(true);
  };
  function renderOFilters() {
    var el = document.getElementById('kd-ofil'); if (!el) return; var o = S.o;
    var dLab = (DATE_OPTS.find(function (x) { return x[0] === o.date; }) || DATE_OPTS[0])[1];
    var pLab = o.pay ? ((o.gateways.find(function (g) { return g.id === o.pay; }) || {}).title || o.pay) : t('All payments');
    var more = (o.area ? 1 : 0) + (o.min || o.max ? 1 : 0) + (o.note ? 1 : 0);
    var dd = function (key, icon, label, on, inner, w) { return '<div class="kd-rel"><button class="kd-dd' + (o.dd === key ? ' open on' : on ? ' on' : '') + '" data-a="odd" data-v="' + key + '">' + ico(icon, 15) + esc(label) + '<span class="chev">' + ico('chevD', 14) + '</span></button>' + (o.dd === key ? '<div class="kd-pop" style="top:46px;right:0;width:' + w + 'px">' + inner + '</div>' : '') + '</div>'; };
    var dateInner = DATE_OPTS.map(function (x) { return '<button class="kd-mi" data-a="odate" data-v="' + x[0] + '">' + t(x[1]) + (o.date === x[0] ? '<span class="chk">' + ico('check', 15, 2.4) + '</span>' : '') + '</button>'; }).join('') +
      (o.date === 'custom' ? '<div class="kd-row" style="padding:8px 6px 4px;border-top:1px solid var(--line2);margin-top:4px;flex-wrap:nowrap"><input type="date" id="kd-from" value="' + esc(o.from) + '" aria-label="From" style="height:36px;flex:1;min-width:0"><input type="date" id="kd-to" value="' + esc(o.to) + '" aria-label="To" style="height:36px;flex:1;min-width:0"></div><button class="kd-btn sm ink" data-a="ocustom" style="margin:6px">Apply</button>' : '');
    var payInner = '<button class="kd-mi" data-a="opay" data-v="">' + t('All payments') + (!o.pay ? '<span class="chk">' + ico('check', 15, 2.4) + '</span>' : '') + '</button>' + o.gateways.map(function (g) { return '<button class="kd-mi" data-a="opay" data-v="' + esc(g.id) + '">' + esc(g.title) + (o.pay === g.id ? '<span class="chk">' + ico('check', 15, 2.4) + '</span>' : '') + '</button>'; }).join('');
    var moreInner = '<div style="padding:10px;display:flex;flex-direction:column;gap:14px"><div class="kd-field" style="gap:6px"><span style="font-size:12px;color:var(--muted)">Delivery area</span><div class="kd-row" style="gap:6px">' + [['', 'Anywhere'], ['inside', 'Inside Dhaka'], ['outside', 'Outside Dhaka']].map(function (a) { return '<button class="kd-chipbtn' + (o.area === a[0] ? ' on' : '') + '" data-a="oarea" data-v="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="kd-field" style="gap:6px"><span style="font-size:12px;color:var(--muted)">Order total (' + esc(CUR) + ')</span><div class="kd-row" style="flex-wrap:nowrap;gap:6px"><input type="number" id="kd-min" placeholder="Min" value="' + esc(o.min) + '" style="height:36px;flex:1;min-width:0"><span style="color:var(--muted2)">–</span><input type="number" id="kd-max" placeholder="Max" value="' + esc(o.max) + '" style="height:36px;flex:1;min-width:0"></div></div>' +
      '<label class="kd-row" style="gap:8px;font-size:13px;flex-wrap:nowrap"><input type="checkbox" id="kd-note"' + (o.note ? ' checked' : '') + '>Only orders with a customer note</label>' +
      '<div class="kd-row" style="flex-wrap:nowrap;border-top:1px solid var(--line2);padding-top:12px"><button class="kd-btn sm" style="flex:1" data-a="omreset">Reset</button><button class="kd-btn sm ink" style="flex:1" data-a="omapply">Show orders</button></div></div>';
    el.innerHTML = '<label class="kd-search" style="flex:0 1 320px">' + ico('search', 16, 2) + '<input type="search" id="kd-osearch" value="' + esc(o.search) + '" placeholder="' + esc(t('Search by order no, name or phone…')) + '" aria-label="Search orders"></label><span class="kd-grow"></span>' +
      dd('date', 'cal', t(dLab), o.date !== 'all', dateInner, 230) + dd('pay', 'card', pLab, !!o.pay, payInner, 220) +
      '<div class="kd-rel"><button class="kd-dd' + (o.dd === 'more' || more ? ' on' : '') + (o.dd === 'more' ? ' open' : '') + '" data-a="odd" data-v="more">' + ico('filter', 15, 2) + t('More filters') + (more ? '<span class="kd-chip" style="background:var(--ink);color:var(--on-ink)">' + more + '</span>' : '') + '</button>' + (o.dd === 'more' ? '<div class="kd-pop" style="top:46px;right:0;width:310px">' + moreInner + '</div>' : '') + '</div>';
  }
  function oParams() { var o = S.o; return { status: o.tab, search: o.search, date: o.date, from: o.from, to: o.to, payment: o.pay, area: o.area, min: o.min, max: o.max, has_note: o.note ? 1 : '', page: o.page, per_page: 20 }; }
  function loadOrders(reset, quiet) {
    var o = S.o; if (!o || (o.loading && !quiet)) return;
    var fil = document.getElementById('kd-ofil'); if (fil) fil.style.display = o.tab === 'incomplete' ? 'none' : '';
    if (o.tab === 'incomplete' && EXT.incomplete) { o.sel = {}; renderBulk(); return EXT.incomplete(); }
    if (o.tab === 'kd-transit' && reset && !quiet && B.canEdit && apiCouriers().length && Date.now() - (S.cxSync || 0) > 900000) {
      S.cxSync = Date.now();
      api('courier-sync', { method: 'POST' }).then(function (r) { if (r.checked && S.o && S.o.tab === 'kd-transit') loadOrders(true, true); }).catch(function () {});
    }
    var ck = JSON.stringify(Object.assign(oParams(), { page: 1 })); S.oC = S.oC || {};
    if (reset) {
      o.page = 1; o.sel = {};
      if (!quiet) {
        var hit = S.oC[ck];
        if (hit) { o.rows = hit.orders; o.hasMore = hit.hasMore; o.total = hit.total; o.counts = hit.counts; root.querySelectorAll('[data-cnt]').forEach(function (n) { n.textContent = num(hit.counts[n.dataset.cnt] || 0); }); oTabVis(); pills(); renderOrders(); quiet = true; }
        else { o.rows = []; var l = document.getElementById('kd-olist'); if (l) l.innerHTML = '<div class="kd-sk" style="height:44px;margin:6px 0"></div>'.repeat(6); }
      }
    }
    o.loading = true;
    var my = (o.req = (o.req || 0) + 1);
    api('orders', { params: oParams() }).then(function (r) {
      if (my !== o.req) return;
      if (o.page === 1) S.oC[ck] = r;
      o.loading = false; o.rows = reset ? r.orders : o.rows.concat(r.orders); o.hasMore = r.hasMore; o.total = r.total; o.counts = r.counts; o.gateways = r.gateways; S.couriers = r.couriers || [];
      root.querySelectorAll('[data-cnt]').forEach(function (n) { n.textContent = num(r.counts[n.dataset.cnt] || 0); });
      oTabVis(); pills(); renderOrders(); if (reset && !quiet) { renderOFilters(); var on = root.querySelector('#kd-otabs button.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    }).catch(function (e) { o.loading = false; fail(e); });
  }
  function renderOrders() {
    var o = S.o, el = document.getElementById('kd-olist'); if (!el) return;
    if (!o.rows.length) { el.innerHTML = emptyState(t('No orders here yet.'), 'cart'); renderBulk(); return; }
    var all = o.rows.every(function (r) { return o.sel[r.id]; });
    el.innerHTML = '<div class="kd-scroll"><table class="kd-table" style="min-width:880px"><thead><tr><th style="width:20px"><input type="checkbox" data-a="oselall"' + (all ? ' checked' : '') + ' aria-label="Select all"></th><th>' + t('Order') + '</th><th>' + t('Customer') + '</th><th>' + t('Items') + '</th><th>' + t('Payment') + '</th><th>' + t('Status') + '</th><th class="r">' + t('Total') + '</th><th></th></tr></thead><tbody>' +
      o.rows.map(orderRow).join('') + '</tbody></table></div>' +
      (o.hasMore ? '<div id="kd-more" class="kd-row" style="justify-content:center;padding:14px;color:var(--muted);font-size:13px"><span class="kd-spin"></span>' + t('Loading more orders') + ' · ' + o.rows.length + ' / ' + num(o.total) + '</div>' : '<div class="kd-row" style="justify-content:center;padding:12px;color:var(--muted2);font-size:12.5px">' + num(o.rows.length) + ' / ' + num(o.total) + '</div>');
    renderBulk(); watchMore(function () { if (S.o.hasMore && !S.o.loading) { S.o.page++; loadOrders(false); } });
    placeMenu();
  }
  function placeMenu() {
    var pop = root.querySelector('.kd-rowmenu'); if (!pop) return;
    var btn = root.querySelector('[data-a="omenu"][data-id="' + S.o.menu + '"]'); if (!btn) return;
    var r = btn.getBoundingClientRect(), rr = root.getBoundingClientRect(), h = pop.offsetHeight;
    var top = r.bottom + 6 - rr.top; if (r.bottom + 6 + h > window.innerHeight - 8) top = r.top - 6 - h - rr.top;
    pop.style.top = Math.max(8, top) + 'px'; pop.style.left = Math.max(8, r.right - pop.offsetWidth - rr.left) + 'px';
  }
  function orderRow(r) {
    var o = S.o, st = r.status, open = o.menu === r.id, c = r.courier;
    var mi = function (a, v, icon, label, red) { return '<button class="kd-mi' + (red ? ' red' : '') + '" data-a="' + a + '" data-id="' + r.id + '"' + (v ? ' data-v="' + v + '"' : '') + '>' + ico(icon, 16) + t(label) + '</button>'; };
    var extra = '';
    if (B.canEdit) {
      var open2 = ['pending', 'processing', 'on-hold'].indexOf(st) > -1;
      if (open2 && !c) extra += '<span class="kd-sep"></span>' + mi('ship', '', 'truck', apiCouriers().length ? 'Send to courier' : 'Add courier & tracking');
      if (st === 'kd-transit') extra += '<span class="kd-sep"></span>' + (c && c.url ? '<a class="kd-mi" href="' + esc(c.url) + '" target="_blank" rel="noopener">' + ico('ext', 16) + t('Track parcel') + '</a>' : '') + (c && c.consignment ? mi('track', '', 'spin', 'Check status now') : '') + mi('ost', 'completed', 'ok', 'Mark as completed') + mi('ost', 'kd-returned', 'undo', 'Mark returned');
      if (open2) extra += '<span class="kd-sep"></span>' + mi('ost', 'cancelled', 'xcircle', 'Cancel order', 1);
    }
    var menu = open ? '<div class="kd-pop kd-rowmenu" role="menu" style="position:fixed;width:224px;z-index:80">' +
      '<a class="kd-mi" href="#/orders/' + r.id + '">' + ico('eye', 16) + t('View details') + '</a>' +
      '<a class="kd-mi" href="' + esc(invoiceLink(r.id, true)) + '" target="_blank" rel="noopener">' + ico('printer', 16) + t('Print invoice') + '</a>' +
      '<button class="kd-mi" data-a="pdf" data-ids="' + r.id + '">' + ico('download', 16) + t('Download invoice (PDF)') + '</button>' + extra + '</div>' : '';
    return '<tr class="' + (o.sel[r.id] ? 'sel' : '') + '"><td><input type="checkbox" data-a="osel" data-id="' + r.id + '"' + (o.sel[r.id] ? ' checked' : '') + ' aria-label="Select order"></td>' +
      '<td><a href="#/orders/' + r.id + '" class="kd-b">#' + esc(r.number) + '</a><div class="kd-mut">' + when(r.date) + '</div></td>' +
      '<td>' + esc(r.name) + '<div class="kd-mut">' + esc(r.phone) + '</div>' + recBadge(r.record) + '</td><td style="color:var(--text2);max-width:220px">' + esc(r.items) + '</td>' +
      '<td><span class="kd-tag">' + esc(r.pay) + '</span>' + (r.due > 0 ? '<div class="kd-mut" style="color:#B37A00;font-weight:600">' + t('Due') + ' ' + money(r.due) + '</div>' : '') + '</td><td>' + (B.canEdit ? statusSelect(r) : status(r.status)) + (c ? '<div style="margin-top:5px">' + courierChip(c) + '</div>' : '') + (st === 'kd-returned' && r.restocked ? '<div class="kd-mut">' + t('Back in stock') + '</div>' : '') + '</td><td class="r kd-b kd-num">' + money(r.total) + '</td>' +
      '<td><div class="kd-rel" style="display:flex;gap:6px;align-items:center;justify-content:flex-end">' + mainAction(r) + courierBtn(r) +
      '<button class="kd-ibtn" data-a="omenu" data-id="' + r.id + '" aria-label="More actions" aria-expanded="' + open + '">' + ico('dots', 18, 2.4) + '</button>' + menu + '</div></td></tr>';
  }
  function renderBulk() {
    var el = document.getElementById('kd-obulk'); if (!el) return;
    var ids = Object.keys(S.o.sel).filter(function (k) { return S.o.sel[k]; });
    el.innerHTML = ids.length ? '<div class="kd-bulk"><b style="font-size:13px">' + ids.length + ' ' + t('selected') + '</b><button data-a="oclear" style="border:0;color:#A1A1A8">' + t('Clear') + '</button><span class="kd-grow"></span>' +
      (B.canEdit ? '<button class="kd-bulkst" data-a="stpick" data-id="bulk" aria-haspopup="menu">' + t('Change status to…') + ico('chevD', 13, 2.4) + '</button>' : '') +
      (B.canEdit && apiCouriers().length && S.o.tab !== 'kd-transit' && S.o.tab !== 'completed' ? '<button class="w" data-a="shipbulk">' + t('Send to courier') + '</button>' : '') +
      '<a href="' + esc(invoiceLink(ids.join(','), true)) + '" target="_blank" rel="noopener"><button type="button">' + t('Print invoice') + '</button></a><button data-a="pdf" data-ids="' + ids.join(',') + '">PDF</button></div>' : '';
  }
  var moreObs = null;
  function watchMore(cb) {
    if (moreObs) moreObs.disconnect();
    var s = document.getElementById('kd-more'); if (!s || !('IntersectionObserver' in window)) return;
    moreObs = new IntersectionObserver(function (en) { if (en[0].isIntersecting) cb(); }, { root: document.getElementById('kd-main'), rootMargin: '200px' });
    moreObs.observe(s);
  }
  function setOrderStatus(id, st) {
    var go2 = function () {
      return api('orders/' + id + '/status', { method: 'POST', body: { status: st } }).then(function (r) {
        if (S.o) { S.o.rows = S.o.rows.map(function (x) { return x.id === r.id ? r : x; }); S.o.menu = null; renderOrders(); }
        toast('#' + r.number + ' → ' + stLabel(st)); refreshBadge();
        if (S.od && S.od.id === +id) pageOrder(id, true);
      }).catch(fail);
    };
    if (st === 'cancelled' && S.settings.ask_cancel) {
      return confirmBox('Cancel this order?', 'The customer will see the order as cancelled. Stock goes back to your shop.', 'Cancel order', true).then(function (ok) { if (ok) go2(); else { if (S.o && document.getElementById('kd-olist')) renderOrders(); if (S.od && S.od.id === +id) pageOrder(id, true); } });
    }
    return go2();
  }
  function bulkStatus(st) {
    var ids = Object.keys(S.o.sel).filter(function (k) { return S.o.sel[k]; }); if (!ids.length) return;
    var run = function () { api('orders/bulk', { method: 'POST', body: { ids: ids, status: st } }).then(function (r) { toast(r.updated + ' ' + t('orders') + ' → ' + stLabel(st)); loadOrders(true); refreshBadge(); }).catch(fail); };
    if (st === 'cancelled' && S.settings.ask_cancel) confirmBox('Cancel ' + ids.length + ' orders?', 'The customers will see these orders as cancelled.', 'Cancel orders', true).then(function (ok) { if (ok) run(); }); else run();
  }
  function exportOrders() {
    toast('Preparing CSV…');
    var all = [], page = 1;
    var next = function () {
      var p = oParams(); p.page = page; p.per_page = 50;
      return api('orders', { params: p }).then(function (r) { all = all.concat(r.orders); if (r.hasMore && page < 40) { page++; return next(); } });
    };
    next().then(function () {
      var rows = [['Order', 'Date', 'Customer', 'Phone', 'Items', 'Payment', 'Status', 'Total']].concat(all.map(function (r) { return [r.number, new Date(r.date * 1000).toISOString().slice(0, 16).replace('T', ' '), r.name, r.phone, r.items, r.pay, stLabel(r.status), r.total]; }));
      var csv = rows.map(function (r) { return r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = 'orders-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click();
    }).catch(fail);
  }

  /* ---------- Order detail ---------- */
  function pageOrder(id, silent) {
    if (!B.wcActive) return noWc();
    if (!silent) view('<div class="kd-page"><div class="kd-sk" style="height:34px;width:300px"></div><div class="kd-sk" style="height:420px;border-radius:18px"></div></div>');
    api('orders/' + id).then(function (o) {
      S.od = o;
      /* Ask the courier for fresh news when the last check is older than 15 minutes. */
      var cc = o.courier;
      if (!silent && B.canEdit && o.status === 'kd-transit' && cc && cc.consignment && Date.now() / 1000 - (cc.checked || 0) > 900) {
        api('orders/' + o.id + '/track', { method: 'POST' }).then(function (r) { if (S.od && S.od.id === o.id && (r.status !== o.status || (r.courier || {}).status !== cc.status)) pageOrder(o.id, true); }).catch(function () {});
      }
      var pp = function (l, v, s) { return '<div class="kd-row" style="justify-content:space-between;flex-wrap:nowrap"><span style="color:var(--muted)">' + l + '</span><span style="font-weight:600;' + (s || '') + '">' + v + '</span></div>'; };
      var st = o.status, c = o.courier;
      var stepper = B.canEdit ? '<div class="kd-stpick"><span>' + t('Status') + '</span>' + statusSelect(o, true) + '</div>' : status(st);
      var side2 = '';
      if (B.canEdit) {
        if (['pending', 'processing', 'on-hold'].indexOf(st) > -1 && !c) side2 += courierBtn(o, true);
        if (st === 'kd-transit' && c && c.consignment) side2 += '<button class="kd-btn" data-a="track" data-id="' + o.id + '">' + ico('spin', 15) + t('Check status now') + '</button>';
        if (st === 'kd-transit') side2 += '<button class="kd-btn" data-a="ost" data-id="' + o.id + '" data-v="kd-returned">' + ico('undo', 15) + t('Mark returned') + '</button>' + (c && c.consignment ? '<button class="kd-btn" data-a="ost" data-id="' + o.id + '" data-v="completed">' + t('Mark as completed') + '</button>' : '');
        if ((+o.total - (+o.refunded || 0)) > 0 && ['processing', 'completed', 'on-hold', 'kd-transit'].indexOf(st) > -1) side2 += '<button class="kd-btn" data-a="orefund">' + ico('undo', 15) + t('Refund') + '</button>';
      }
      var stBtns = stepper + '<span class="kd-grow"></span>' + side2 + mainAction(o, true);
      var wa = (o.phone || '').replace(/\D/g, ''); if (wa.indexOf('0') === 0) wa = '88' + wa;
      view('<div class="kd-page"><a href="#/orders" class="kd-btn sm" style="align-self:flex-start">' + ico('chevL', 15) + t('Orders') + '</a>' +
        '<div class="kd-row kd-in"><h1 class="kd-title">' + t('Order') + ' #' + esc(o.number) + '</h1><span class="kd-sub">' + when(o.created) + '</span><span class="kd-grow"></span>' +
        (B.canEdit && ['pending', 'processing', 'on-hold'].indexOf(o.status) > -1 ? '<a class="kd-btn" href="#/orders/' + o.id + '/edit">' + ico('pencil', 16) + t('Edit order') + '</a>' : '') + '<button class="kd-btn" data-a="ocopy" title="' + t('Copy name, phone, address and items') + '">' + ico('clip', 16) + t('Copy details') + '</button><button class="kd-btn" data-a="pdf" data-ids="' + o.id + '">' + ico('download', 16) + 'PDF</button><a class="kd-btn ink" href="' + esc(invoiceLink(o.id, true)) + '" target="_blank" rel="noopener">' + ico('printer', 16) + t('Print invoice') + '</a></div>' +
        '<div class="kd-row kd-in kd-d1 kd-stagebar">' + stBtns + '</div>' +
        '<div class="kd-cols"><div class="kd-col2 kd-stack"><section class="kd-box kd-in kd-d1"><h2 style="margin-bottom:6px">' + t('Items') + '</h2>' +
        o.items.map(function (it) { return '<div class="kd-row" style="flex-wrap:nowrap;gap:14px;padding:12px 0;border-bottom:1px solid var(--line2)">' + (it.image ? '<img class="kd-thumb" src="' + esc(it.image) + '" alt="">' : '<span class="kd-thumb"></span>') + '<div style="flex:1;min-width:0"><b>' + esc(it.name) + '</b><div class="kd-mut">' + esc([it.meta, it.sku ? 'SKU ' + it.sku : ''].filter(Boolean).join(' · ')) + '</div></div><span style="color:var(--muted)">× ' + it.qty + '</span><b class="kd-num" style="width:90px;text-align:right">' + money(it.total) + '</b></div>'; }).join('') +
        '<div style="margin-top:12px;padding:14px 16px;border-radius:14px;background:var(--bg);display:flex;flex-direction:column;gap:6px" class="kd-num">' + pp('Subtotal', money(o.subtotal)) + pp(t('Delivery') + (o.shippingName && o.shippingName !== 'Delivery' ? ' · ' + esc(o.shippingName) : ''), money(o.shipping)) + (o.discount ? pp('Discount', '− ' + money(o.discount)) : '') + (o.refunded ? pp(t('Refunded'), '− ' + money(o.refunded)) : '') +
        '<div class="kd-row" style="justify-content:space-between;padding-top:8px;border-top:1px dashed var(--line);font-size:18px;font-weight:800"><span>' + t('Total') + '</span><span>' + money(o.total) + '</span></div></div></section>' +
        '<section class="kd-box kd-in kd-d2 kd-stack" style="gap:12px"><h2>Activity &amp; notes</h2>' + (o.customerNote ? '<div style="padding:10px 12px;border-radius:12px;background:var(--bg)"><b>Customer note:</b> ' + esc(o.customerNote) + '</div>' : '') +
        o.notes.map(function (n) { return '<div class="kd-row" style="flex-wrap:nowrap;align-items:flex-start;gap:12px"><span style="width:9px;height:9px;border-radius:50%;margin-top:6px;background:' + (n.customer ? 'var(--accent)' : '#A1A1A8') + ';flex:none"></span><div><div style="font-weight:600">' + esc(n.text) + '</div><div class="kd-mut">' + when(n.date) + (n.customer ? ' · sent to customer' : '') + '</div></div></div>'; }).join('') +
        (B.canEdit ? '<label class="kd-field">Add a note<textarea id="kd-note-t" rows="2" placeholder="e.g. Customer wants delivery after 5 PM"></textarea></label><div class="kd-row"><label class="kd-row" style="gap:8px;font-weight:500"><input type="checkbox" id="kd-note-c">Send to customer</label><span class="kd-grow"></span><button class="kd-btn ink sm" data-a="onote" data-id="' + o.id + '">Add note</button></div>' : '') + '</section></div>' +
        '<div class="kd-col1 kd-stack"><section class="kd-box kd-in kd-d1 kd-stack" style="gap:12px"><h2>' + t('Customer') + '</h2><div class="kd-row" style="flex-wrap:nowrap;gap:12px"><span class="kd-avatar">' + esc(initials(o.name)) + '</span><div><b>' + esc(o.name) + '</b><div class="kd-mut">' + num(o.prevOrders) + ' previous orders · ' + money(o.prevSpent) + ' spent</div>' + recBadge(o.record) + '</div></div>' +
        '<div style="display:flex;flex-direction:column;gap:3px"><span class="kd-num">' + esc(o.phone) + '</span>' + (o.email ? '<span class="kd-mut" style="font-size:13px">' + esc(o.email) + '</span>' : '') + '<span style="color:var(--text2)">' + esc(o.address) + '</span></div>' +
        (o.phone ? '<div class="kd-row" style="flex-wrap:nowrap">' + callBtn(o.phone, true, o.name) + waBtn(o.phone, true) + '</div>' : '') + (EXT.recordCard ? EXT.recordCard(o) : '') + '</section>' + (EXT.courierCard ? EXT.courierCard(o) : '') +
        '<section class="kd-box kd-in kd-d2 kd-stack" style="gap:10px"><h2>Payment &amp; delivery</h2>' + pp('Method', esc(o.payTitle || o.pay)) + (o.pos && o.payments && o.payments.length ? pp(t('Paid'), money(o.paidAmount), 'color:var(--ok)') + (o.due > 0 ? pp(t('Due'), money(o.due), 'color:#B37A00') : '') : pp(t('Payment'), o.paid ? 'Paid' : 'Due ' + money(o.courier ? o.courier.cod : o.total), o.paid ? 'color:var(--ok)' : 'color:#B37A00')) + (o.shippingName && o.shippingName !== 'Delivery' ? pp('Shipping', esc(o.shippingName)) : '') +
        '<a class="kd-btn sm" href="' + esc(o.editUrl) + '" style="margin-top:4px">' + ico('ext', 14) + 'Open in WooCommerce</a></section></div></div></div>');
    }).catch(fail);
  }

  /* ---------- Products ---------- */
  var P_TABS = [['all', 'All'], ['low', 'Low stock'], ['out', 'Out of stock'], ['hidden', 'Hidden']];
  PAGES.products = function () {
    if (!B.wcActive) return noWc();
    S.p = Object.assign({ tab: 'all', search: '', cat: '', view: 'list', cats: [] }, S.p || {}, { page: 1, rows: [], dd: null, sel: {} });
    view('<div class="kd-page"><div class="kd-row kd-in"><h1 class="kd-title kd-grow">' + t('Products') + '</h1>' + (B.canEdit ? '<a class="kd-btn primary" href="#/products/new">' + ico('plus', 15, 2.2) + t('Add product') + '</a>' : '') + '</div>' +
      '<div class="kd-row kd-in kd-d1"><div class="kd-seg">' + P_TABS.map(function (x) { return '<button data-a="ptab" data-v="' + x[0] + '" class="' + (S.p.tab === x[0] ? 'on' : '') + '">' + t(x[1]) + ' <span class="n" data-pcnt="' + x[0] + '">·</span></button>'; }).join('') + '</div><span class="kd-grow"></span>' +
      '<label class="kd-search" style="flex:0 1 240px">' + ico('search', 16, 2) + '<input type="search" id="kd-psearch" value="' + esc(S.p.search) + '" placeholder="' + esc(t('Search name or SKU…')) + '" aria-label="Search products"></label>' +
      '<div class="kd-rel" id="kd-pcat"></div><div class="kd-seg"><button data-a="pview" data-v="list" class="' + (S.p.view === 'list' ? 'on' : '') + '" aria-label="List view">' + ico('list', 16, 2) + '</button><button data-a="pview" data-v="grid" class="' + (S.p.view === 'grid' ? 'on' : '') + '" aria-label="Grid view">' + ico('grid', 16) + '</button></div></div>' +
      '<div id="kd-pbulk"></div><div id="kd-plist" class="kd-in kd-d2"></div></div>');
    renderPCat();
    api('categories').then(function (c) { S.p.cats = c; renderPCat(); }).catch(function () {});
    loadProducts(true);
  };
  function renderPCat() {
    var el = document.getElementById('kd-pcat'); if (!el) return; var p = S.p;
    var lab = p.cat ? ((p.cats.find(function (c) { return c.slug === p.cat; }) || {}).name || p.cat) : t('All categories');
    el.innerHTML = '<button class="kd-dd' + (p.cat ? ' on' : '') + (p.dd ? ' open' : '') + '" data-a="pcatdd">' + esc(lab) + '<span class="chev">' + ico('chevD', 14) + '</span></button>' + (p.dd ? '<div class="kd-pop" style="top:46px;right:0;width:220px;max-height:320px;overflow:auto"><button class="kd-mi" data-a="pcat" data-v="">' + t('All categories') + '</button>' + p.cats.map(function (c) { return '<button class="kd-mi" data-a="pcat" data-v="' + esc(c.slug) + '">' + esc(c.name) + '<span class="kd-mut" style="margin-left:auto">' + c.count + '</span></button>'; }).join('') + '</div>' : '');
  }
  function loadProducts(reset) {
    var p = S.p; if (p.loading) return;
    if (reset) { p.page = 1; p.rows = []; var l = document.getElementById('kd-plist'); if (l) l.innerHTML = '<div class="kd-box">' + '<div class="kd-sk" style="height:48px;margin:8px 0"></div>'.repeat(5) + '</div>'; }
    p.loading = true; var my = (p.req = (p.req || 0) + 1);
    api('products', { params: { tab: p.tab, search: p.search, category: p.cat, page: p.page } }).then(function (r) {
      if (my !== p.req) return;
      p.loading = false; p.rows = reset ? r.products : p.rows.concat(r.products); p.hasMore = r.hasMore;
      root.querySelectorAll('[data-pcnt]').forEach(function (n) { n.textContent = num(r.counts[n.dataset.pcnt] || 0); }); pills(); renderProducts();
    }).catch(function (e) { p.loading = false; fail(e); });
  }
  function stockLabel(pr) {
    var th = +S.settings.low_threshold || 5;
    if (pr.stockStatus === 'outofstock' || (pr.stock !== null && pr.stock <= 0)) return '<span class="kd-status">' + ico('xcircle', 16, 2, '#D93A3F') + t('Out of stock') + '</span>';
    if (pr.stock === null) return '<span class="kd-status">' + ico('ok', 16, 2, '#17804F') + 'In stock</span>';
    if (pr.stock <= th) return '<span class="kd-status">' + ico('alert', 16, 2, '#E3A008') + 'Only ' + pr.stock + ' left</span>';
    return '<span class="kd-status">' + ico('ok', 16, 2, '#17804F') + num(pr.stock) + ' in stock</span>';
  }
  function priceLabel(pr) { if (pr.min === null) return '—'; return pr.min === pr.max ? money(pr.min) : money(pr.min) + ' – ' + money(pr.max); }
  function renderProducts() {
    var p = S.p, el = document.getElementById('kd-plist'); if (!el) return;
    if (!p.rows.length) { el.innerHTML = '<div class="kd-box">' + emptyState(p.search ? 'No products match your search.' : 'No products here yet.', 'box') + '</div>'; return; }
    var more = p.hasMore ? '<div id="kd-more" class="kd-row" style="justify-content:center;padding:14px;color:var(--muted)"><span class="kd-spin"></span>Loading more products</div>' : '';
    if (p.view === 'grid') {
      el.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px">' + p.rows.map(function (pr) {
        return '<a href="#/products/' + pr.id + '" class="kd-box kd-card" style="padding:10px;display:flex;flex-direction:column;gap:10px"><div style="height:160px;border-radius:12px;background:var(--soft) ' + (pr.image ? 'url(' + esc(pr.image) + ') center/cover' : '') + '"></div><div style="padding:0 6px 6px"><b>' + esc(pr.name) + '</b><div class="kd-mut">' + esc(pr.cats.join(', ')) + '</div><div class="kd-row" style="justify-content:space-between;margin-top:6px"><b class="kd-num">' + priceLabel(pr) + '</b>' + stockLabel(pr) + '</div></div></a>';
      }).join('') + '</div>' + more;
    } else {
      el.innerHTML = '<div class="kd-box p0"><div class="kd-scroll"><table class="kd-table" style="min-width:860px"><thead><tr>' + (B.canEdit ? '<th style="width:20px"><input type="checkbox" data-a="pselall" aria-label="Select all"' + (p.rows.length && p.rows.every(function (r) { return p.sel[r.id]; }) ? ' checked' : '') + '></th>' : '') + '<th>Product</th><th>' + t('Category') + '</th><th>' + t('Price') + '</th><th>' + t('Stock') + '</th><th>' + t('On website') + '</th><th></th></tr></thead><tbody>' +
        p.rows.map(function (pr) {
          return '<tr class="' + (p.sel[pr.id] ? 'sel' : '') + '">' + (B.canEdit ? '<td><input type="checkbox" data-a="psel" data-id="' + pr.id + '"' + (p.sel[pr.id] ? ' checked' : '') + ' aria-label="Select product"></td>' : '') + '<td><div class="kd-row" style="flex-wrap:nowrap;gap:12px">' + (pr.image ? '<img class="kd-thumb" src="' + esc(pr.image) + '" alt="">' : '<span class="kd-thumb"></span>') + '<div><a href="#/products/' + pr.id + '" class="kd-b">' + esc(pr.name) + '</a><div class="kd-mut">' + esc([pr.sku ? 'SKU ' + pr.sku : '', pr.variants ? pr.variants + ' ' + t('options') : ''].filter(Boolean).join(' · ')) + '</div></div></div></td>' +
            '<td style="color:var(--text2)">' + esc(pr.cats.join(', ') || '—') + '</td><td class="kd-b kd-num">' + priceLabel(pr) + '</td><td>' + stockLabel(pr) + '</td>' +
            '<td><button class="kd-switch' + (pr.visible ? ' on' : '') + '" role="switch" aria-checked="' + pr.visible + '" aria-label="Show on website" data-a="pvis" data-id="' + pr.id + '"' + (B.canEdit ? '' : ' disabled') + '><span></span></button></td>' +
            '<td><div class="kd-row" style="justify-content:flex-end;gap:2px;flex-wrap:nowrap"><a class="kd-ibtn" href="#/products/' + pr.id + '" title="' + t('Edit') + '" aria-label="' + t('Edit') + '">' + ico('pencil', 17) + '</a>' + (B.canEdit ? '<button class="kd-ibtn" data-a="pdup" data-id="' + pr.id + '" title="' + t('Make a copy') + '" aria-label="' + t('Make a copy') + '">' + ico('layers', 17) + '</button>' : '') + (B.canEdit ? '<button class="kd-ibtn red" data-a="pdel" data-id="' + pr.id + '" title="' + t('Delete') + '" aria-label="' + t('Delete') + '">' + ico('trash', 17) + '</button>' : '') + '</div></td></tr>';
        }).join('') + '</tbody></table></div>' + more + '</div>';
    }
    watchMore(function () { if (S.p.hasMore && !S.p.loading) { S.p.page++; loadProducts(false); } });
  }

  /* ---------- Product edit ---------- */
  function pageProduct(id) {
    if (!B.wcActive) return noWc();
    loading();
    var isNew = id === 'new';
    Promise.all([isNew ? Promise.resolve(null) : api('products/' + id), api('categories'), S.pmeta ? Promise.resolve(S.pmeta) : api('product-meta').then(function (m) { S.pmeta = m; return m; }).catch(function () { return {}; })]).then(function (res) {
      var pr = res[0];
      S.pe = pr ? Object.assign({}, pr, { imageId: pr.image.id, imageUrl: pr.image.url, cats: pr.cats.map(Number) }, peFromServer(pr)) :
        { id: 0, name: '', short: '', desc: '', type: 'simple', price: '', sale: '', cost: '', stock: '', sku: '', status: 'publish', hidden: false, featured: false, cats: [], weight: '', unit: S.settings.default_unit || '', imageId: 0, imageUrl: '', gallery: [], options: [], variants: [], removed: [],
          saleFrom: '', saleTo: '', gtin: '', stockStatus: 'instock', backorders: 'no', lowStock: '', soldOne: false, length: '', width: '', height: '', shipClass: 0, upsells: [], crossSells: [], children: [],
          note: '', menuOrder: 0, reviews: true, slug: '', taxStatus: 'taxable', taxClass: '', virtual: false, downloadable: false, downloads: [], dlLimit: '', dlExpiry: '', url: '', button: '', catvis: 'visible', tags: [], brands: [], publishAt: '' };
      S.pe.allCats = res[1]; S.pe.meta = res[2] || {}; S.pe._tab = 'inventory'; S.pe._sched = !!(S.pe.saleFrom || S.pe.saleTo);
      renderPE();
    }).catch(fail);
  }
  function renderPE() {
    var e = S.pe, showCost = S.settings.show_cost;
    var rte = function (k, html, ph, small) {
      var b = function (cmd, label, title, val) { return '<button type="button" class="kd-rtb" data-rte-cmd="' + cmd + '"' + (val ? ' data-rte-val="' + val + '"' : '') + ' title="' + title + '" aria-label="' + title + '">' + label + '</button>'; };
      var svg = function (d) { return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
      return '<div class="kd-rte' + (small ? ' sm' : '') + '" data-rte-wrap="' + k + '"><div class="kd-rtbar">' +
        b('bold', '<b>B</b>', 'Bold') + b('italic', '<i>I</i>', 'Italic') + (small ? '' : b('formatBlock', 'H', 'Heading', 'h3') + b('formatBlock', '¶', 'Normal text', 'p')) +
        b('insertUnorderedList', svg('<path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'), 'Bullet list') +
        b('insertOrderedList', svg('<path d="M10 6h10"/><path d="M10 12h10"/><path d="M10 18h10"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>'), 'Numbered list') +
        b('createLink', svg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'), 'Link') +
        b('removeFormat', svg('<path d="M4 7V4h16v3"/><path d="M5 20h6"/><path d="M13 4 8 20"/><path d="m15 15 5 5"/><path d="m20 15-5 5"/>'), 'Clear formatting') +
        '<span class="kd-rtsp"></span><button type="button" class="kd-rtb kd-rtcode" data-rte-cmd="code" title="Edit HTML" aria-label="Edit HTML">HTML</button></div>' +
        '<div class="kd-rtarea" contenteditable="true" data-rte="' + k + '" data-ph="' + esc(ph) + '">' + rteSafe(html) + '</div>' +
        '<textarea class="kd-rtsrc" data-pe="' + k + '" rows="' + (small ? 3 : 8) + '" hidden>' + esc(html) + '</textarea></div>';
    };
    var inp = function (k, ph, type) { return '<input type="' + (type || 'text') + '" data-pe="' + k + '" value="' + esc(e[k]) + '" placeholder="' + esc(ph || '') + '">'; };
    view('<div class="kd-page"><div class="kd-row kd-in"><a href="#/products" class="kd-btn sm">' + ico('chevL', 15) + t('Products') + '</a><h1 class="kd-title kd-grow" style="margin-left:6px">' + (e.id ? esc(e.name) : 'New product') + '</h1>' + (e.link ? '<a class="kd-btn" href="' + esc(e.link) + '" target="_blank" rel="noopener">' + ico('ext', 15) + 'View</a>' : '') + (e.id ? '<button class="kd-btn" data-a="pdup" data-id="' + e.id + '">' + ico('layers', 15) + t('Make a copy') + '</button>' : '') + '<button class="kd-btn" data-a="pesave" data-v="draft">' + t('Save draft') + '</button><button class="kd-btn primary" data-a="pesave" data-v="publish">' + t('Publish') + '</button></div>' +
      '<div class="kd-cols"><div class="kd-col2 kd-stack"><section class="kd-box kd-in kd-stack"><h2>Basic info</h2><label class="kd-field">Product name' + inp('name', 'e.g. Premium cashew nuts') + '</label><div class="kd-field">Short description' + rte('short', e.short, 'Shows under the price on the product page', true) + '</div><div class="kd-field">Full description' + rte('desc', e.desc, 'Benefits, how to use, storage…') + '</div></section>' +
      '<section class="kd-box kd-in kd-d1 kd-stack" id="kd-photos"><div class="kd-row" style="justify-content:space-between"><div><h2>Photos</h2><span class="kd-sub">' + t('The first photo is the main one. You can also drag photos here.') + '</span></div></div><div class="kd-photos">' +
      '<div class="kd-pmain' + (e.imageUrl ? ' has' : '') + '" style="' + (e.imageUrl ? 'background-image:url(' + esc(e.imageUrl) + ')' : '') + '">' + (e.imageUrl ? '<span class="kd-pbadge">' + t('Main photo') + '</span><div class="kd-pover"><button type="button" class="kd-btn sm" data-a="peup" data-t="main">' + ico('upload', 14) + t('From computer') + '</button><button type="button" class="kd-btn sm" data-a="pemain">' + ico('image', 14) + t('Media Library') + '</button><button type="button" class="kd-ibtn red" data-a="pemaindel" aria-label="Remove main photo" title="Remove">' + ico('trash', 16) + '</button></div>' :
        '<span class="kd-pico">' + ico('image', 22) + '</span><b>' + t('Add main photo') + '</b><div class="kd-row" style="justify-content:center;gap:8px"><button type="button" class="kd-btn sm ink" data-a="peup" data-t="main">' + ico('upload', 14) + t('From computer') + '</button><button type="button" class="kd-btn sm" data-a="pemain">' + ico('image', 14) + t('Media Library') + '</button></div>') + '</div>' +
      e.gallery.map(function (g, i) { return '<div class="kd-pthumb" style="background-image:url(' + esc(g.url) + ')"><button class="kd-ibtn" data-a="pegdel" data-i="' + i + '" aria-label="Remove photo" title="Remove">' + ico('x', 14, 2) + '</button><button class="kd-pmk" data-a="pegmain" data-i="' + i + '">' + t('Make main') + '</button></div>'; }).join('') +
      '<div class="kd-padd"><button type="button" data-a="peup" data-t="gallery">' + ico('upload', 16) + t('From computer') + '</button><button type="button" data-a="pegal">' + ico('image', 16) + t('Media Library') + '</button></div></div></section>' +
      '<section class="kd-box kd-in kd-d2 kd-stack"><div class="kd-row" style="justify-content:space-between"><h2>' + t('Price & stock') + '</h2><div class="kd-seg sq kd-petype">' +
        [['simple', 'One price'], ['variable', 'Size, colour & more'], ['external', 'Affiliate link'], ['grouped', 'Group of products']].map(function (x) { return '<button data-a="petype" data-v="' + x[0] + '" class="' + (e.type === x[0] ? 'on' : '') + '">' + t(x[1]) + '</button>'; }).join('') + '</div></div>' +
      peTypeBody(e, inp, showCost) + '</section>' +
      peMore(e, inp) + '</div>' +
      '<div class="kd-col1 kd-stack"><section class="kd-box kd-in kd-d1 kd-stack" style="gap:12px"><h2>Visibility</h2><label class="kd-field">On website<select data-pe="status">' + [['publish', 'Published'], ['draft', 'Draft'], ['pending', 'Pending review'], ['private', 'Private']].concat(e.status === 'future' ? [['future', 'Scheduled']] : []).map(function (x) { return '<option value="' + x[0] + '"' + (e.status === x[0] ? ' selected' : '') + '>' + t(x[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label class="kd-field">' + t('Shown in') + '<select data-pe="catvis">' + [['visible', 'Shop and search results'], ['catalog', 'Shop only'], ['search', 'Search results only'], ['hidden', 'Hidden']].map(function (x) { return '<option value="' + x[0] + '"' + ((e.catvis || (e.hidden ? 'hidden' : 'visible')) === x[0] ? ' selected' : '') + '>' + t(x[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label class="kd-field">' + t('Publish date') + ' <small class="kd-mut" style="font-weight:500">' + t('optional — a future date schedules it') + '</small><input type="datetime-local" data-pe="publishAt" value="' + esc(e.publishAt || '') + '"></label><label class="kd-row" style="gap:10px;flex-wrap:nowrap;font-weight:500"><input type="checkbox" data-pe="featured"' + (e.featured ? ' checked' : '') + '>Featured product</label><p class="kd-sub" style="margin:0">Saves straight to WooCommerce.</p></section>' +
      '<section class="kd-box kd-in kd-d2 kd-stack" style="gap:8px"><h2>' + t('Category') + '</h2><div style="max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:8px">' + e.allCats.map(function (c) { return '<label class="kd-row" style="gap:10px;flex-wrap:nowrap;font-weight:500"><input type="checkbox" data-pcat="' + c.id + '"' + (e.cats.indexOf(c.id) > -1 ? ' checked' : '') + '>' + esc(c.name) + '</label>'; }).join('') + '</div><button class="kd-btn sm" data-a="pnewcat" style="align-self:flex-start">' + ico('plus', 14, 2.2) + 'New category</button></section>' +
      peTagsBox(e) + peBrandsBox(e) + '</div></div></div>');
  }
  /* ---- Product editor: the rest of WooCommerce's options, grouped so the page stays calm ---- */
  function peTypeBody(e, inp, showCost) {
    var M = e.meta || {}, grid = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px">';
    var price = '<label class="kd-field">' + t('Price') + ' (' + esc(CUR) + ')' + inp('price', '0', 'number') + '</label><label class="kd-field">' + t('Sale price') + inp('sale', t('Optional'), 'number') + '</label>';
    var sched = (e.type === 'simple' || e.type === 'external') ? (e._sched ? '<div class="kd-pesched"><label class="kd-field">' + t('Sale starts') + '<input type="date" data-pe="saleFrom" value="' + esc(e.saleFrom || '') + '"></label><label class="kd-field">' + t('Sale ends') + '<input type="date" data-pe="saleTo" value="' + esc(e.saleTo || '') + '"></label><button type="button" class="kd-ibtn" data-a="pesched" data-v="0" title="' + t('Remove schedule') + '" aria-label="' + t('Remove schedule') + '">' + ico('x', 15, 2) + '</button></div>'
      : '<button type="button" class="kd-linkbtn" data-a="pesched" data-v="1">' + ico('calendar', 14) + t('Schedule the sale price') + '</button>') : '';
    if (e.type === 'simple') return grid + price + (showCost ? '<label class="kd-field">' + t('Cost') + inp('cost', t('For profit'), 'number') + '</label>' : '') + '<label class="kd-field">' + t('Stock') + inp('stock', t('Not tracked'), 'number') + '</label>' + unitSelect(e) + '</div>' + sched +
      '<div class="kd-pechecks">' + peCheck('virtual', 'Virtual', 'No delivery, e.g. a service') + peCheck('downloadable', 'Downloadable', 'Customer gets a file to download') + '</div>';
    if (e.type === 'external') return grid + price + '</div>' + sched + '<div style="display:grid;grid-template-columns:2fr 1fr;gap:12px"><label class="kd-field">' + t('Product link') + '<input type="url" data-pe="url" value="' + esc(e.url) + '" placeholder="https://"></label><label class="kd-field">' + t('Button text') + '<input type="text" data-pe="button" value="' + esc(e.button) + '" placeholder="' + esc(t('Buy product')) + '"></label></div><p class="kd-sub" style="margin:0">' + t('The Buy button sends customers to this link, for example your Daraz or partner page.') + '</p>';
    if (e.type === 'grouped') return '<p class="kd-sub" style="margin:0">' + t('Shows several products on one page, each with its own price and Buy button.') + '</p>' + linkPicker('children', t('Products in this group'));
    return optionsHTML();
  }
  function peCheck(k, label, help) { return '<label class="kd-pecheck"><input type="checkbox" data-pe="' + k + '" data-pere="1"' + (S.pe[k] ? ' checked' : '') + '><span><b>' + t(label) + '</b><small>' + t(help) + '</small></span></label>'; }
  function peTabs(e) {
    var list = [['inventory', 'Inventory'], ['shipping', 'Shipping'], ['linked', 'Linked products']];
    if (e.type === 'simple' && e.downloadable) list.push(['downloads', 'Downloads']);
    list.push(['advanced', 'Advanced']);
    if (!list.some(function (x) { return x[0] === e._tab; })) e._tab = 'inventory';
    return list;
  }
  function peMore(e, inp) {
    var M = e.meta || {}, tab = (peTabs(e), e._tab), body = '', two = function (a, b) { return '<div class="kd-pegrid">' + a + b + '</div>'; };
    var sel = function (k, opts) { return '<select data-pe="' + k + '" data-pere="1">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(e[k]) === String(o[0]) ? ' selected' : '') + '>' + esc(t(o[1])) + '</option>'; }).join('') + '</select>'; };
    var tracked = e.type === 'simple' ? String(e.stock).trim() !== '' : e.type === 'variable';
    if (tab === 'inventory') {
      body = two('<label class="kd-field">SKU' + inp('sku', t('Optional')) + '</label>', M.gtin ? '<label class="kd-field">' + t('Barcode (GTIN, EAN, UPC, ISBN)') + inp('gtin', t('Optional')) + '</label>' : '') +
        (e.type === 'grouped' || e.type === 'external' ? '' : tracked ? two('<label class="kd-field">' + t('When out of stock') + sel('backorders', [['no', 'Stop selling'], ['notify', 'Keep selling, tell the customer'], ['yes', 'Keep selling']]) + '</label>', '<label class="kd-field">' + t('Low stock alert at') + inp('lowStock', t('Store default') + ' (' + (S.settings.low_threshold || 2) + ')', 'number') + '</label>')
          : two('<label class="kd-field">' + t('Stock status') + sel('stockStatus', [['instock', 'In stock'], ['outofstock', 'Out of stock'], ['onbackorder', 'On backorder']]) + '</label>', '')) +
        (e.type === 'grouped' ? '' : setRow(t('One per order'), t('Customers can buy only one of this in an order.'), '<button type="button" class="kd-switch' + (e.soldOne ? ' on' : '') + '" role="switch" aria-checked="' + !!e.soldOne + '" data-a="peflip" data-k="soldOne"><span></span></button>'));
    } else if (tab === 'shipping') {
      body = e.virtual ? '<p class="kd-sub" style="margin:0">' + t('Virtual products are not delivered, so there is nothing to set here.') + '</p>' :
        two('<label class="kd-field">' + t('Weight') + ' (' + esc(M.weightUnit || 'kg') + ')' + inp('weight', '0.5', 'number') + '</label>', '<label class="kd-field">' + t('Shipping class') + sel('shipClass', [['0', 'No class']].concat((M.shipClasses || []).map(function (c) { return [c.id, c.name]; }))) + '</label>') +
        '<div class="kd-field">' + t('Size') + ' (' + esc(M.dimUnit || 'cm') + ')<div class="kd-pedims">' + inp('length', t('Length'), 'number') + '<span>×</span>' + inp('width', t('Width'), 'number') + '<span>×</span>' + inp('height', t('Height'), 'number') + '</div></div>';
    } else if (tab === 'linked') {
      body = linkPicker('upsells', t('Upsells'), t('Better or pricier products shown on this product’s page.')) + linkPicker('crossSells', t('Cross-sells'), t('Products suggested in the cart, bought together with this one.'));
    } else if (tab === 'downloads') {
      body = '<div class="kd-stack" style="gap:8px">' + (e.downloads.length ? e.downloads.map(function (f, i) { return '<div class="kd-pedl"><input type="text" data-dl="' + i + '" data-dk="name" value="' + esc(f.name) + '" placeholder="' + esc(t('File name')) + '"><input type="url" data-dl="' + i + '" data-dk="file" value="' + esc(f.file) + '" placeholder="https://…"><button type="button" class="kd-btn sm" data-a="pedlpick" data-i="' + i + '">' + ico('upload', 14) + t('Choose file') + '</button><button type="button" class="kd-ibtn" data-a="pedldel" data-i="' + i + '" title="' + t('Remove') + '" aria-label="' + t('Remove') + '">' + ico('trash', 15) + '</button></div>'; }).join('') : '<p class="kd-sub" style="margin:0">' + t('No files yet.') + '</p>') +
        '<button type="button" class="kd-btn sm" data-a="pedladd" style="align-self:flex-start">' + ico('plus', 14, 2.2) + t('Add file') + '</button></div>' +
        two('<label class="kd-field">' + t('Download limit') + inp('dlLimit', t('Unlimited'), 'number') + '</label>', '<label class="kd-field">' + t('Link works for (days)') + inp('dlExpiry', t('Never expires'), 'number') + '</label>');
    } else {
      body = '<label class="kd-field">' + t('Note after purchase') + ' <small class="kd-mut" style="font-weight:500">' + t('sent with the order email') + '</small><textarea data-pe="note" rows="3" placeholder="' + esc(t('e.g. Keep in a cool, dry place.')) + '">' + esc(e.note || '') + '</textarea></label>' +
        two('<label class="kd-field">' + t('Web address') + inp('slug', t('Made from the name')) + '</label>', '<label class="kd-field">' + t('Position in shop') + inp('menuOrder', '0', 'number') + '</label>') +
        (M.taxOn ? two('<label class="kd-field">' + t('Tax') + sel('taxStatus', [['taxable', 'Taxable'], ['shipping', 'Delivery only'], ['none', 'No tax']]) + '</label>', '<label class="kd-field">' + t('Tax class') + sel('taxClass', (M.taxClasses || []).map(function (c) { return [c.id, c.name]; })) + '</label>') : '') +
        setRow(t('Customer reviews'), t('Let customers rate and review this product.'), '<button type="button" class="kd-switch' + (e.reviews ? ' on' : '') + '" role="switch" aria-checked="' + !!e.reviews + '" data-a="peflip" data-k="reviews"><span></span></button>');
    }
    return '<section class="kd-box kd-in kd-d3 kd-stack" id="kd-pemore"><div class="kd-row" style="justify-content:space-between"><h2>' + t('More options') + '</h2><div class="kd-seg sq">' +
      peTabs(e).map(function (x) { return '<button type="button" data-a="petab" data-v="' + x[0] + '" class="' + (tab === x[0] ? 'on' : '') + '">' + t(x[1]) + '</button>'; }).join('') + '</div></div>' + body + '</section>';
  }
  function linkPicker(k, label, help) {
    var list = S.pe[k] || [];
    return '<div class="kd-field kd-rel">' + label + (help ? ' <small class="kd-mut" style="font-weight:500">' + help + '</small>' : '') +
      '<div class="kd-plink">' + list.map(function (x) { return '<span class="kd-plchip">' + (x.image ? '<img src="' + esc(x.image) + '" alt="">' : '') + esc(x.name) + '<button type="button" data-a="plinkdel" data-k="' + k + '" data-id="' + x.id + '" aria-label="' + t('Remove') + '">' + ico('x', 12, 2.2) + '</button></span>'; }).join('') +
      '<input type="search" data-plink="' + k + '" placeholder="' + esc(t('Search products to add…')) + '" autocomplete="off"></div><div class="kd-plres" data-plres="' + k + '"></div></div>';
  }
  function peTagsBox(e) {
    var sug = ((e.meta || {}).tags || []).filter(function (x) { return e.tags.indexOf(x) < 0; }).slice(0, 8);
    return '<section class="kd-box kd-in kd-d3 kd-stack" style="gap:10px"><h2>' + t('Tags') + '</h2><div class="kd-plink">' + e.tags.map(function (x, i) { return '<span class="kd-plchip">' + esc(x) + '<button type="button" data-a="ptagdel" data-i="' + i + '" aria-label="' + t('Remove') + '">' + ico('x', 12, 2.2) + '</button></span>'; }).join('') +
      '<input type="text" data-ptag="1" placeholder="' + esc(t('Add a tag, press Enter')) + '"></div>' + (sug.length ? '<div class="kd-row" style="gap:6px">' + sug.map(function (x) { return '<button type="button" class="kd-chipbtn" data-a="ptagadd" data-v="' + esc(x) + '">+ ' + esc(x) + '</button>'; }).join('') + '</div>' : '') + '</section>';
  }
  function peBrandsBox(e) {
    var M = e.meta || {}; if (!M.hasBrands) return '';
    return '<section class="kd-box kd-in kd-d3 kd-stack" style="gap:8px"><h2>' + t('Brand') + '</h2>' + ((M.brands || []).length ? '<div style="max-height:180px;overflow:auto;display:flex;flex-direction:column;gap:8px">' + M.brands.map(function (b) { return '<label class="kd-row" style="gap:10px;flex-wrap:nowrap;font-weight:500"><input type="checkbox" data-pbrand="' + b.id + '"' + (e.brands.indexOf(b.id) > -1 ? ' checked' : '') + '>' + esc(b.name) + '</label>'; }).join('') + '</div>' : '<p class="kd-sub" style="margin:0">' + t('No brands yet. Add them in Products → Brands in WooCommerce.') + '</p>') + '</section>';
  }
  function peKeep(fn) { var y = (document.getElementById('kd-main') || {}).scrollTop; fn(); var m = document.getElementById('kd-main'); if (m && y != null) m.scrollTop = y; }
  var plinkFind = debounce(function (inp) {
    var k = inp.dataset.plink, box = root.querySelector('[data-plres="' + k + '"]'); if (!box) return;
    var q = inp.value.trim(); if (!q) { box.innerHTML = ''; return; }
    api('products/find', { params: { q: q } }).then(function (r) {
      var have = (S.pe[k] || []).map(function (x) { return x.id; });
      var items = (r.items || []).filter(function (x) { return x.id !== S.pe.id && have.indexOf(x.id) < 0; });
      box.innerHTML = '<div class="kd-pop kd-results" style="left:0;right:0;top:4px;position:absolute">' + (items.length ? items.map(function (x) { return '<button type="button" class="kd-mi" data-a="plinkadd" data-k="' + k + '" data-p="' + esc(JSON.stringify(x)) + '">' + (x.image ? '<img src="' + esc(x.image) + '" alt="" style="width:26px;height:26px;border-radius:7px;object-fit:cover">' : '<span class="kd-thumb" style="width:26px;height:26px"></span>') + '<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(x.name) + '</span></button>'; }).join('') : '<div class="kd-empty" style="padding:14px">' + t('Nothing found') + '</div>') + '</div>';
    }).catch(function () {});
  }, 250);
  function mediaPick(multiple, cb) {
    if (!window.wp || !wp.media) { toast('Media Library is not available here.', true); return; }
    var f = wp.media({ title: multiple ? 'Add photos' : 'Choose a photo', library: { type: 'image' }, multiple: multiple, button: { text: 'Use photo' } });
    f.on('select', function () { cb(f.state().get('selection').toJSON()); });
    f.on('open', function () { try { f.content.mode('browse'); } catch (e) {} });
    f.open();
  }
  function uploadPhotos(files, cb) {
    files = Array.prototype.slice.call(files || []).filter(function (f) { return /^image\//.test(f.type); });
    if (!files.length) return toast(t('Choose a JPG, PNG or WebP photo.'), true);
    toast(files.length > 1 ? t('Uploading') + ' ' + files.length + ' ' + t('photos…') : t('Uploading photo…'));
    var out = [];
    files.reduce(function (chain, f) {
      return chain.then(function () {
        var fd = new FormData(); fd.append('file', f, f.name);
        return fetch(B.rest + 'upload', { method: 'POST', credentials: 'same-origin', headers: { 'X-WP-Nonce': B.nonce }, body: fd })
          .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || 'Upload failed.'); out.push(j); }); });
      });
    }, Promise.resolve()).then(function () { cb(out); toast(out.length > 1 ? out.length + ' ' + t('photos added') : t('Photo added')); }).catch(fail);
  }
  function pickFiles(multiple, cb) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = !!multiple;
    inp.onchange = function () { if (inp.files.length) cb(inp.files); }; inp.click();
  }
  function addPhotos(list, main) {
    list = list.map(function (x) { return { id: x.id, url: x.url || x.thumb }; });
    if (main && list[0]) { S.pe.imageId = list[0].id; S.pe.imageUrl = list[0].url; list = list.slice(1); }
    list.forEach(function (x) { if (!S.pe.imageId) { S.pe.imageId = x.id; S.pe.imageUrl = x.url; } else S.pe.gallery.push(x); });
    renderPE();
  }
  function legacyCopy(txt) { var ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; root.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); }
  function savePE(status) {
    var e = S.pe;
    root.querySelectorAll('[data-ov]').forEach(function (inp) { if (inp.value.trim()) { var o = e.options[+inp.dataset.ov]; inp.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (v) { if (o.values.indexOf(v) < 0) o.values.push(v); }); inp.value = ''; } });
    var pt = root.querySelector('[data-ptag]'); if (pt && pt.value.trim()) pt.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (x) { if (e.tags.indexOf(x) < 0) e.tags.push(x); });
    if (e.type === 'variable') rebuildVariants();
    if (e.type === 'grouped' && !e.children.length) return toast(t('Add the products that belong to this group.'), true);
    if (!e.name.trim()) return toast('Give the product a name first.', true);
    var body = { id: e.id, name: e.name, short: e.short, desc: e.desc, type: e.type, price: e.price, sale: e.sale, cost: e.cost, stock: e.stock, sku: e.sku, status: status === 'draft' ? 'draft' : (e.status === 'draft' || e.status === 'future' ? 'publish' : e.status), hidden: (e.catvis || 'visible') === 'hidden', catvis: e.catvis || 'visible',
      saleFrom: e._sched ? e.saleFrom : '', saleTo: e._sched ? e.saleTo : '', gtin: e.gtin, stockStatus: e.stockStatus, backorders: e.backorders, lowStock: e.lowStock, soldOne: e.soldOne, length: e.length, width: e.width, height: e.height, shipClass: e.shipClass,
      upsells: e.upsells, crossSells: e.crossSells, children: e.children, note: e.note, menuOrder: e.menuOrder, reviews: e.reviews, slug: e.slug, taxStatus: e.taxStatus, taxClass: e.taxClass, virtual: e.virtual, downloadable: e.downloadable, downloads: e.downloads, dlLimit: e.dlLimit, dlExpiry: e.dlExpiry,
      url: e.url, button: e.button, tags: e.tags, brands: e.brands, publishAt: e.publishAt, featured: e.featured, cats: e.cats, weight: e.weight, unit: e.type === 'simple' ? (e.unit || '') : '', imageId: e.imageId, galleryIds: e.gallery.map(function (g) { return g.id; }),
      options: e.options.filter(function (o) { return o.name.trim() && o.values.length; }),
      variants: e.variants.map(function (v) { var a = {}; e.options.forEach(function (o, i) { a[o.name] = v.vals[i]; }); return { id: v.id, attrs: a, price: v.price, sale: v.sale, cost: v.cost, stock: v.stock, sku: v.sku }; }) };
    if (e.type === 'variable' && !body.variants.length) return toast(t('Add at least one option with values, for example Size: 250 g, 500 g.'), true);
    api('products', { method: 'POST', body: body }).then(function (r) { toast(status === 'draft' ? 'Draft saved' : 'Saved to WooCommerce'); if (!e.id) { go('products/' + r.id); } else { pageProduct(r.id); } }).catch(fail);
  }

  /* ---------- Customers ---------- */
  var C_TABS = [['all', 'All'], ['vip', 'Top buyers'], ['repeat', 'Repeat'], ['new', 'New'], ['due', 'Due'], ['blocked', 'Blocked']];
  var TAGS = { vip: ['Top buyer', 'star', '#EE5A2B'], repeat: ['Repeat', 'repeat', '#3B6FE0'], new: ['New', 'newc', '#17804F'], risk: ['Returned before', 'undo', '#D93A3F'] };
  PAGES.customers = function () {
    if (!B.wcActive) return noWc();
    S.c = Object.assign({ tab: 'all', search: '' }, S.c || {}, { page: 1, rows: [] });
    view('<div class="kd-page"><div class="kd-row kd-in"><h1 class="kd-title kd-grow">' + t('Customers') + '</h1><button class="kd-btn" data-a="cexport">' + ico('download', 16) + t('Export') + '</button></div>' +
      '<div class="kd-row kd-in kd-d1"><div class="kd-seg">' + C_TABS.map(function (x) { return '<button data-a="ctab" data-v="' + x[0] + '" class="' + (S.c.tab === x[0] ? 'on' : '') + '">' + t(x[1]) + ' <span class="n" data-ccnt="' + x[0] + '">·</span></button>'; }).join('') + '</div><span class="kd-grow"></span><label class="kd-search" style="flex:0 1 280px">' + ico('search', 16, 2) + '<input type="search" id="kd-csearch" value="' + esc(S.c.search) + '" placeholder="Search name or phone…" aria-label="Search customers"></label></div>' +
      '<div class="kd-grid4" id="kd-cstats"></div><div id="kd-clist" class="kd-in kd-d2"></div><p class="kd-sub" style="margin:0">Customers are collected from your WooCommerce orders, matched by phone number.</p></div>');
    loadCustomers(true);
  };
  function loadCustomers(reset) {
    var c = S.c; if (c.loading) return;
    if (reset) { c.page = 1; c.rows = []; var l = document.getElementById('kd-clist'); if (l) l.innerHTML = '<div class="kd-box">' + '<div class="kd-sk" style="height:46px;margin:8px 0"></div>'.repeat(6) + '</div>'; }
    c.loading = true; var my = (c.req = (c.req || 0) + 1);
    api('customers', { params: { tab: c.tab, search: c.search, page: c.page } }).then(function (r) {
      if (my !== c.req) return;
      c.loading = false; c.rows = reset ? r.customers : c.rows.concat(r.customers); c.hasMore = r.hasMore;
      root.querySelectorAll('[data-ccnt]').forEach(function (n) { n.textContent = num(r.counts[n.dataset.ccnt] || 0); }); pills();
      var st = document.getElementById('kd-cstats');
      if (st && reset) st.innerHTML = [['Total customers', num(r.stats.total)], ['New this month', num(r.stats.new)], ['Ordered again', r.stats.repeat + '%'], ['Avg. order value', money(r.stats.aov)]].map(function (k, i) { return '<div class="kd-box kd-card kd-in kd-d' + (i + 1) + '"><div style="font-weight:600;color:var(--text2)">' + k[0] + '</div><div style="font-size:26px;font-weight:800;letter-spacing:-.02em">' + k[1] + '</div></div>'; }).join('');
      renderCustomers();
    }).catch(function (e) { c.loading = false; fail(e); });
  }
  function renderCustomers() {
    var c = S.c, el = document.getElementById('kd-clist'); if (!el) return;
    if (!c.rows.length) { el.innerHTML = '<div class="kd-box">' + emptyState('No customers here yet.', 'users') + '</div>'; return; }
    el.innerHTML = '<div class="kd-box p0"><div class="kd-scroll"><table class="kd-table" style="min-width:820px"><thead><tr><th>' + t('Customer') + '</th><th>Area</th><th>' + t('Orders') + '</th><th>Spent</th><th>' + t('Due') + '</th><th>Last order</th><th>Tag</th><th></th></tr></thead><tbody>' +
      c.rows.map(function (x) {
        var tg = TAGS[x.tag] || TAGS.new, wa = (x.phone || '').replace(/\D/g, ''); if (wa.indexOf('0') === 0) wa = '88' + wa;
        return '<tr><td><div class="kd-row" style="flex-wrap:nowrap;gap:12px"><span class="kd-avatar">' + esc(initials(x.name)) + '</span><div><b>' + esc(x.name) + '</b><div class="kd-mut">' + esc(x.phone || x.email) + '</div>' + recBadge(x.record) + '</div></div></td><td style="color:var(--text2)">' + esc(x.city || '—') + '</td><td class="kd-b">' + x.orders + '</td><td class="kd-b kd-num">' + money(x.spent) + '</td><td>' + (x.due > 0 ? '<b class="kd-num" style="color:#B37A00">' + money(x.due) + '</b>' + (B.canEdit ? '<div><button class="kd-linkbtn" style="padding:0;color:var(--accent);font-size:12.5px;font-weight:600" data-a="duerecv" data-phone="' + esc(x.phone) + '" data-name="' + esc(x.name) + '" data-due="' + x.due + '">' + t('Receive payment') + '</button></div>' : '') : '<span class="kd-mut">—</span>') + '</td><td style="color:var(--text2)">' + when(x.last).split(',')[0] + '</td>' +
          '<td><span class="kd-status">' + ico(tg[1], 16, 2, tg[2]) + t(tg[0]) + '</span></td><td><div class="kd-row" style="justify-content:flex-end;gap:2px;flex-wrap:nowrap">' + (x.phone ? callBtn(x.phone, false, x.name) + waBtn(x.phone) : '') + '<a class="kd-ibtn" href="#/orders" data-a="corders" data-q="' + esc(x.phone || x.name) + '" title="Orders" aria-label="See orders">' + ico('cart', 17) + '</a>' + (B.canEdit && x.phone ? '<button class="kd-ibtn' + (x.blocked ? '' : ' red') + '" data-a="' + (x.blocked ? 'unblock' : 'block') + '" data-phone="' + esc(x.phone) + '" data-name="' + esc(x.name) + '" title="' + t(x.blocked ? 'Unblock' : 'Block this number') + '" aria-label="' + t(x.blocked ? 'Unblock' : 'Block this number') + '">' + ico(x.blocked ? 'ok' : 'xcircle', 17) + '</button>' : '') + '</div></td></tr>';
      }).join('') + '</tbody></table></div>' + (c.hasMore ? '<div id="kd-more" class="kd-row" style="justify-content:center;padding:14px;color:var(--muted)"><span class="kd-spin"></span>Loading more</div>' : '') + '</div>';
    watchMore(function () { if (S.c.hasMore && !S.c.loading) { S.c.page++; loadCustomers(false); } });
  }

  /* ---------- Inventory ---------- */
  PAGES.inventory = function () {
    if (!B.wcActive) return noWc();
    var keep = S.inv || {};
    if (!keep.d) loading();
    api('inventory').then(function (d) { S.inv = { d: d, dirty: {}, f: keep.f || 'all', q: keep.q || '', tab: keep.tab || 'stock', log: keep.log }; renderInv(); }).catch(fail);
  };
  function invName(r) { return r.name + (r.size ? ' — ' + r.size : ''); }
  function invRows() {
    var I = S.inv, q = (I.q || '').toLowerCase();
    return I.d.rows.filter(function (r) {
      if (q && (invName(r) + ' ' + (r.sku || '')).toLowerCase().indexOf(q) < 0) return false;
      if (I.f === 'low') return r.tracked && r.stock > 0 && r.stock <= r.alert;
      if (I.f === 'out') return r.tracked && r.stock <= 0;
      if (I.f === 'off') return !r.tracked;
      if (I.f === 'on') return r.tracked;
      return true;
    });
  }
  function renderInv() {
    var I = S.inv, d = I.d, dirtyN = Object.keys(I.dirty).length;
    var head = '<div class="kd-row kd-in"><h1 class="kd-title kd-grow">' + t('Inventory') + '</h1>' +
      '<div class="kd-seg">' + [['stock', 'Stock'], ['log', 'History']].map(function (x) { return '<button data-a="itab" data-v="' + x[0] + '" class="' + (I.tab === x[0] ? 'on' : '') + '">' + t(x[1]) + '</button>'; }).join('') + '</div>' +
      (B.canEdit ? '<button class="kd-btn" data-a="imove" data-v="out">' + ico('minus', 15, 2.2) + t('Stock out') + '</button><button class="kd-btn primary" data-a="imove" data-v="in">' + ico('plus', 15, 2.2) + t('Add stock') + '</button>' : '') + '</div>';
    var kpi = '<div class="kd-grid4">' + [['Stock value (at cost)', money(d.value)], ['Units in stock', num(d.units)], [t('Low stock'), num(d.low), '#B37A00', 'low'], [t('Out of stock'), num(d.out), 'var(--bad)', 'out']].map(function (k, i) { return '<div class="kd-box kd-card kd-in kd-d' + (i + 1) + '"' + (k[3] ? ' data-a="ifil" data-v="' + k[3] + '" style="cursor:pointer"' : '') + '><div style="font-weight:600;color:var(--text2)">' + t(k[0]) + '</div><div style="font-size:26px;font-weight:800;letter-spacing:-.02em;color:' + (k[2] || 'var(--text)') + '">' + k[1] + '</div></div>'; }).join('') + '</div>';
    if (I.tab === 'log') { view('<div class="kd-page">' + head + kpi + '<section class="kd-box p0 kd-in kd-d3" id="kd-ilog"><div class="kd-sk" style="height:200px;margin:14px;border-radius:12px"></div></section></div>'); return loadInvLog(); }
    var list = invRows();
    var rows = list.map(function (r) {
      var img = r.image ? '<img class="kd-thumb" style="width:40px;height:40px" src="' + esc(r.image) + '" alt="">' : '<span class="kd-thumb" style="width:40px;height:40px;display:grid;place-items:center;color:var(--muted2)">' + ico('box', 16) + '</span>';
      var nameCell = '<td><div class="kd-row" style="flex-wrap:nowrap;gap:12px">' + img + '<div><b>' + esc(r.name) + '</b><div class="kd-mut">' + esc(r.size || t('Single')) + '</div></div></div></td><td style="font:12.5px ui-monospace,monospace;color:var(--text2)">' + esc(r.sku || '—') + '</td>';
      if (!r.tracked) {
        return '<tr>' + nameCell + '<td><span class="kd-status" style="color:var(--muted)">' + ico('info', 15, 2) + t('Not tracked') + '</span><div class="kd-mut">' + t(r.status === 'outofstock' ? 'Marked out of stock' : 'Always shown as in stock') + '</div></td><td>' + (B.canEdit ? '<button class="kd-btn sm" data-a="imove" data-v="in" data-id="' + r.id + '">' + ico('plus', 14, 2.2) + t('Add stock') + '</button>' : '—') + '</td><td style="color:var(--text2)">' + (r.cost ? money(r.cost) : '—') + '</td><td></td></tr>';
      }
      var q = I.dirty[r.id] != null ? I.dirty[r.id] : r.stock, low = q > 0 && q <= r.alert, out = q <= 0;
      var col = out ? '#D93A3F' : low ? '#E3A008' : '#17804F', w = Math.min(100, Math.round(Math.max(0, q) / Math.max(r.alert * 4, 1) * 100));
      return '<tr>' + nameCell +
        '<td style="width:190px"><div class="kd-bar" style="height:8px"><i style="width:' + w + '%;background:' + col + '"></i></div><div style="font-size:12px;font-weight:700;color:' + col + ';margin-top:4px">' + t(out ? 'Out of stock' : low ? 'Running low' : 'Healthy') + ' · ' + t('alert below') + ' ' + r.alert + '</div></td>' +
        '<td><div style="display:inline-flex;align-items:center;border:1px solid ' + (I.dirty[r.id] != null ? 'var(--text)' : 'var(--line)') + ';border-radius:999px;padding:3px"><button class="kd-ibtn" style="width:30px;height:30px;border-radius:50%;background:var(--soft)" data-a="istep" data-id="' + r.id + '" data-v="-1" aria-label="Decrease"' + (B.canEdit ? '' : ' disabled') + '>−</button><input type="number" min="0" data-inv="' + r.id + '" value="' + q + '" aria-label="Stock" style="width:58px;height:30px;border:0;text-align:center;font-weight:800;padding:0;background:transparent"' + (B.canEdit ? '' : ' disabled') + '><button class="kd-ibtn" style="width:30px;height:30px;border-radius:50%;background:var(--soft)" data-a="istep" data-id="' + r.id + '" data-v="1" aria-label="Increase"' + (B.canEdit ? '' : ' disabled') + '>+</button></div></td>' +
        '<td style="color:var(--text2)">' + (r.cost ? money(r.cost) : '—') + '</td>' +
        '<td class="r">' + (B.canEdit ? '<button class="kd-ibtn" data-a="imove" data-v="in" data-id="' + r.id + '" title="' + esc(t('Add stock')) + '" aria-label="' + esc(t('Add stock')) + '">' + ico('plus', 16) + '</button>' : '') + '</td></tr>';
    }).join('');
    var filters = '<div class="kd-row kd-in kd-d2" style="gap:10px"><div class="kd-seg">' + [['all', 'All'], ['on', 'Tracked'], ['low', 'Low stock'], ['out', 'Out of stock'], ['off', 'Not tracked']].map(function (x) { var n = x[0] === 'off' ? d.untracked : x[0] === 'low' ? d.low : x[0] === 'out' ? d.out : 0; return '<button data-a="ifil" data-v="' + x[0] + '" class="' + (I.f === x[0] ? 'on' : '') + '">' + t(x[1]) + (n ? ' <span style="opacity:.6">' + n + '</span>' : '') + '</button>'; }).join('') + '</div><span class="kd-grow"></span>' +
      '<label class="kd-search" style="flex:0 1 300px">' + ico('search', 16) + '<input id="kd-isearch" type="search" placeholder="' + esc(t('Search product or SKU')) + '" value="' + esc(I.q) + '"></label>' +
      (dirtyN ? '<button class="kd-btn" data-a="ireset">' + t('Undo changes') + '</button>' : '') + (B.canEdit && dirtyN ? '<button class="kd-btn primary" data-a="isave">' + t('Save changes') + ' (' + dirtyN + ')</button>' : '') + '</div>';
    var body = !d.rows.length ? emptyState(t('No products yet. Add a product first, then add its stock here.'), 'layers')
      : rows ? '<div class="kd-scroll"><table class="kd-table" style="min-width:860px"><thead><tr><th>' + t('Product · size') + '</th><th>SKU</th><th>' + t('Level') + '</th><th>' + t('In stock') + '</th><th>' + t('Buying price') + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      : emptyState(t('Nothing matches this filter.'), 'search');
    var hadFocus = document.activeElement && document.activeElement.id === 'kd-isearch', pos = hadFocus ? document.activeElement.selectionStart : 0;
    view('<div class="kd-page">' + head + kpi + filters + '<section class="kd-box p0 kd-in kd-d3">' + body + '</section></div>');
    if (hadFocus) { var sb = document.getElementById('kd-isearch'); if (sb) { sb.focus(); try { sb.setSelectionRange(pos, pos); } catch (e) {} } }
  }
  function loadInvLog() {
    api('inventory/log').then(function (r) {
      var el = document.getElementById('kd-ilog'); if (!el) return;
      var TY = { 'in': ['Stock in', 'plus', '#17804F'], out: ['Stock out', 'minus', '#C2353A'], set: ['Counted', 'pencil', '#3B6FE0'] };
      el.innerHTML = r.log.length ? '<div class="kd-scroll"><table class="kd-table" style="min-width:760px"><thead><tr><th>' + t('Date') + '</th><th>' + t('Type') + '</th><th>' + t('Products') + '</th><th>' + t('Supplier / note') + '</th><th>' + t('By') + '</th></tr></thead><tbody>' + r.log.map(function (x) {
        var ty = TY[x.type] || TY.set;
        return '<tr><td style="white-space:nowrap">' + when(x.time) + '</td><td><span class="kd-status">' + ico(ty[1], 15, 2.2, ty[2]) + t(ty[0]) + '</span></td><td>' + x.items.map(function (it) {
          var diff = it.after - it.before;
          return '<div style="margin:2px 0"><b>' + esc(it.name) + '</b> <span class="kd-num" style="color:' + (diff >= 0 ? '#17804F' : '#C2353A') + ';font-weight:700">' + (diff >= 0 ? '+' : '') + diff + '</span> <span class="kd-mut">(' + it.before + ' → ' + it.after + (it.cost != null ? ' · ' + money(it.cost) + '/' + t('unit') : '') + ')</span></div>';
        }).join('') + '</td><td style="color:var(--text2)">' + esc([x.supplier, x.note].filter(Boolean).join(' · ') || '—') + '</td><td class="kd-mut">' + esc(x.user || '—') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : emptyState(t('No stock changes yet. Use “Add stock” when new goods arrive.'), 'clock');
    }).catch(fail);
  }
  /* Stock in / out sheet */
  function stockSheet(type, preId) {
    S.mv = { type: type, lines: [] };
    if (preId) { var pr = S.inv.d.rows.find(function (x) { return x.id === preId; }); if (pr) S.mv.lines.push({ id: pr.id, qty: '', cost: pr.cost || '' }); }
    var isIn = type === 'in';
    modal('<h3>' + t(isIn ? 'Add stock' : 'Stock out') + '</h3><p style="margin:-6px 0 0;color:var(--muted)">' + t(isIn ? 'Record goods you received. Stock goes up and the buying price is saved for profit.' : 'Remove damaged, lost or used items. Stock goes down.') + '</p>' +
      '<div style="position:relative"><label class="kd-search" style="flex:none;width:100%">' + ico('search', 16) + '<input id="kd-mvq" type="search" autocomplete="off" placeholder="' + esc(t('Search a product to add')) + '"></label><div id="kd-mvres"></div></div>' +
      '<div id="kd-mvlines"></div>' +
      (isIn ? '<label class="kd-field"><span>' + t('Supplier') + ' <small>' + t('optional') + '</small></span><input type="text" name="supplier" placeholder="' + esc(t('e.g. Rahim Traders')) + '"></label>' : '') +
      '<label class="kd-field"><span>' + t(isIn ? 'Note' : 'Reason') + ' <small>' + t('optional') + '</small></span><input type="text" name="note" placeholder="' + esc(t(isIn ? 'e.g. Invoice #2231' : 'e.g. Damaged in delivery')) + '"></label>' +
      '<div class="kd-row" style="justify-content:flex-end"><button type="button" class="kd-btn" data-close>' + t('Cancel') + '</button><button class="kd-btn primary" type="submit">' + t(isIn ? 'Add to stock' : 'Remove from stock') + '</button></div>',
      function (fd, close) {
        var items = S.mv.lines.filter(function (l) { return +l.qty > 0; }).map(function (l) { return { id: l.id, qty: +l.qty, cost: l.cost }; });
        if (!items.length) { toast(t('Add at least one product with a quantity.'), true); return false; }
        return api('inventory/move', { method: 'POST', body: { type: type, items: items, note: fd.get('note') || '', supplier: fd.get('supplier') || '' } }).then(function (r) {
          close(); toast(r.updated + ' ' + t(isIn ? 'products restocked' : 'products updated')); S.inv.log = null; PAGES.inventory();
        }).catch(fail);
      });
    root.querySelector('.kd-modal').classList.add('kd-mvsheet');
    renderMvLines();
    if (preId) setTimeout(function () { var q = root.querySelector('[data-mvq]'); if (q) q.focus(); }, 80);
  }
  function renderMvLines() {
    var el = document.getElementById('kd-mvlines'); if (!el) return;
    var isIn = S.mv.type === 'in';
    el.innerHTML = S.mv.lines.length ? '<div class="kd-mvl">' + S.mv.lines.map(function (l, i) {
      var r = S.inv.d.rows.find(function (x) { return x.id === l.id; }) || {};
      return '<div class="kd-mvrow"><div class="kd-grow" style="min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(invName(r)) + '</b><span class="kd-mut">' + (r.tracked ? t('Now') + ': ' + r.stock : t('Not tracked yet — tracking turns on')) + '</span></div>' +
        '<label class="kd-mvf"><span>' + t('Qty') + '</span><input type="number" min="1" step="1" data-mvq="' + i + '" value="' + esc(l.qty) + '" required></label>' +
        (isIn ? '<label class="kd-mvf"><span>' + t('Cost / unit') + '</span><input type="number" min="0" step="any" data-mvc="' + i + '" value="' + esc(l.cost) + '" placeholder="' + esc(CUR) + '"></label>' : '') +
        '<button type="button" class="kd-ibtn" data-a="mvdel" data-v="' + i + '" aria-label="Remove">' + ico('x', 15) + '</button></div>';
    }).join('') + '</div>' : '<div class="kd-mut" style="padding:14px;text-align:center;border:1px dashed var(--line);border-radius:12px">' + t('Search above and pick products to add.') + '</div>';
  }
  function mvSearch(q) {
    var box = document.getElementById('kd-mvres'); if (!box) return;
    q = (q || '').toLowerCase().trim();
    if (!q) { box.innerHTML = ''; return; }
    var hits = S.inv.d.rows.filter(function (r) { return (invName(r) + ' ' + (r.sku || '')).toLowerCase().indexOf(q) > -1; }).slice(0, 8);
    box.innerHTML = '<div class="kd-pop kd-results" style="left:0;right:0;top:46px">' + (hits.length ? hits.map(function (r) { return '<button type="button" class="kd-mi" data-a="mvadd" data-id="' + r.id + '"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">' + esc(invName(r)) + '</span><span class="kd-mut">' + (r.tracked ? r.stock + ' ' + t('in stock') : t('Not tracked')) + '</span></button>'; }).join('') : '<div class="kd-empty" style="padding:16px">' + t('Nothing found') + '</div>') + '</div>';
  }

  /* ---------- Money ---------- */
  PAGES.money = function () {
    if (!B.wcActive) return noWc();
    S.m = S.m || { period: 'month' };
    view('<div class="kd-page"><div class="kd-row kd-in"><h1 class="kd-title kd-grow">' + t('Money') + '</h1><div class="kd-seg">' + [['week', 'This week'], ['month', 'This month'], ['year', 'This year']].map(function (p) { return '<button data-a="mper" data-v="' + p[0] + '" class="' + (S.m.period === p[0] ? 'on' : '') + '">' + t(p[1]) + '</button>'; }).join('') + '</div>' + (B.canEdit ? '<button class="kd-btn primary" data-a="madd">' + ico('plus', 15, 2.2) + t('Add expense') + '</button>' : '') + '</div><div id="kd-mbody"></div></div>');
    loadMoney();
  };
  function loadMoney() {
    var el = document.getElementById('kd-mbody'); if (!el) return;
    el.innerHTML = '<div class="kd-grid4">' + '<div class="kd-sk" style="height:140px;border-radius:18px"></div>'.repeat(4) + '</div>';
    api('money', { params: { period: S.m.period } }).then(function (d) {
      var colors = ['var(--accent)', 'var(--ink)', 'var(--accent-l)', '#A1A1A8', '#D3D0CA'];
      el.innerHTML = '<div class="kd-grid4">' +
        '<div class="kd-box kd-kpi kd-hero kd-in"><span class="lab">Sales</span><div style="margin-top:auto"><div class="val">' + money(d.sales) + '</div><div class="note">' + num(d.orders) + ' orders</div></div></div>' +
        [[t('Collected'), money(d.collected), 'Money in hand', 'var(--text)'], [t('COD with courier'), money(d.cod), num(d.codCount) + ' ' + t('parcels on the way') + (d.due > 0 ? ' · ' + t('Customer dues') + ' ' + money(d.due) : ''), '#B37A00'], [t('Profit'), money(d.profit), 'Sales − cost − expenses', 'var(--text)']].map(function (k, i) { return '<div class="kd-box kd-kpi kd-card kd-in kd-d' + (i + 1) + '"><span class="lab">' + k[0] + '</span><div style="margin-top:auto"><div class="val" style="color:' + k[3] + '">' + k[1] + '</div><div class="note">' + k[2] + '</div></div></div>'; }).join('') + '</div>' +
        '<div class="kd-cols" style="margin-top:16px"><section class="kd-box kd-col1 kd-card kd-in kd-d2 kd-stack"><h2>' + t('How customers paid') + '</h2>' + (d.methods.length ? d.methods.map(function (m, i) { return '<div><div class="kd-row" style="justify-content:space-between;margin-bottom:6px"><b>' + esc(m.label) + '</b><span class="kd-num"><b>' + money(m.amount) + '</b> <span class="kd-mut">· ' + m.pct + '%</span></span></div><div class="kd-bar" style="height:10px"><i style="width:' + m.pct + '%;background:' + colors[i % colors.length] + '"></i></div></div>'; }).join('') : '<p class="kd-sub" style="margin:0">No sales in this period</p>') + '</section>' +
        '<section class="kd-box kd-col1 kd-card kd-in kd-d3 kd-stack" style="gap:10px"><div class="kd-row" style="justify-content:space-between"><h2>' + t('Expenses') + '</h2><b>' + money(d.expenseTotal) + '</b></div>' + (d.expenses.length ? d.expenses.map(function (x) { return '<div class="kd-row" style="flex-wrap:nowrap;padding:10px 12px;border-radius:14px;border:1px solid var(--line2)"><span style="flex:1"><b style="display:block">' + esc(x.label) + '</b><span class="kd-mut">' + new Date(x.date * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</span></span><b class="kd-num">' + money(x.amount) + '</b>' + (B.canEdit ? '<button class="kd-ibtn red" data-a="mdel" data-id="' + esc(x.id) + '" aria-label="Delete expense">' + ico('trash', 16) + '</button>' : '') + '</div>'; }).join('') : '<p class="kd-sub" style="margin:0">No expenses added for this period. Add ads, packaging or delivery costs to see real profit.</p>') + '</section></div>' +
        '<section class="kd-box p0 kd-in kd-d4" style="margin-top:16px;padding:18px 12px 12px"><h2 style="padding:0 10px 12px">' + t('Courier COD to collect') + '</h2>' + (d.codOrders.length ? '<div class="kd-scroll"><table class="kd-table" style="min-width:620px"><thead><tr><th>' + t('Order') + '</th><th>' + t('Customer') + '</th><th>' + t('Courier') + '</th><th>' + t('Status') + '</th><th class="r">Amount</th></tr></thead><tbody>' + d.codOrders.map(function (o) { return '<tr><td><a class="kd-b" href="#/orders/' + o.id + '">#' + esc(o.number) + '</a><div class="kd-mut">' + when(o.date) + '</div></td><td>' + esc(o.name) + '</td><td>' + (o.courier ? courierChip({ id: o.courier.id, name: o.courier.name, logo: o.courier.logo }) : '<span class="kd-mut">—</span>') + '</td><td>' + status(o.status) + (o.courier && o.courier.status ? '<div class="kd-mut">' + esc(String(o.courier.status).replace(/_/g, ' ')) + '</div>' : '') + '</td><td class="r kd-b kd-num">' + money(o.courier ? o.courier.cod : o.total) + '</td></tr>'; }).join('') + '</tbody></table></div>' : emptyState('No cash-on-delivery money waiting.', 'truck')) + '</section>';
    }).catch(fail);
  }

  /* ---------- Settings ---------- */
  var SECTIONS = [['general', 'General'], ['branding', 'Branding'], ['invoices', 'Invoices'], ['orders', 'Orders'], ['products', 'Products'], ['integrations', 'Integrations'], ['features', 'Features'], ['delivery', 'Delivery charges'], ['team', 'Team access'], ['about', 'About']];
  var EXT = { sec: {} };
  PAGES.settings = function () {
    if (S.route[1]) S.set.sec = S.route[1];
    view('<div class="kd-page"><div class="kd-row kd-in"><h1 class="kd-title kd-grow">' + t('Settings') + '</h1><span id="kd-saved" class="kd-sub" style="color:var(--ok);font-weight:600;opacity:0;transition:opacity .3s">' + t('All changes saved') + '</span></div>' +
      '<div class="kd-cols" style="gap:20px"><nav class="kd-setnav" aria-label="Settings sections">' + SECTIONS.map(function (x) { return '<button data-a="ssec" data-v="' + x[0] + '" class="' + (S.set.sec === x[0] ? 'on' : '') + '">' + t(x[1]) + '</button>'; }).join('') + '</nav><div style="flex:999 1 460px;min-width:0" id="kd-sbody"></div></div></div>');
    renderSec();
  };
  function sw(key, on, dis) { return '<button class="kd-switch' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-a="sflip" data-k="' + key + '"' + (dis || !B.canSettings ? ' disabled' : '') + '><span></span></button>'; }
  function setRow(title, help, control) { return '<div class="kd-setrow"><div class="t"><b>' + title + '</b><span>' + help + '</span></div>' + control + '</div>'; }
  var SWATCHES = [['Kart Orange', '#EE5A2B'], ['Rose', '#E0314B'], ['Green', '#17804F'], ['Blue', '#2563EB'], ['Violet', '#6D4AE8'], ['Charcoal', '#2B2B30']];
  function renderSec() {
    var el = document.getElementById('kd-sbody'); if (!el) return;
    var s = S.settings, sec = S.set.sec, h = '';
    var txt = function (k, ph) { return '<input type="text" data-s="' + k + '" value="' + esc(s[k]) + '" placeholder="' + esc(ph || '') + '" style="flex:1 1 240px"' + (B.canSettings ? '' : ' disabled') + '>'; };
    if (sec === 'general') {
      h = '<section class="kd-box kd-in kd-stack"><div><h2>' + t('Language') + '</h2><span class="kd-sub">Menus and screens in this panel.</span></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">' + [['en', 'English', 'Aa'], ['bn', 'বাংলা', 'অ']].map(function (l) { return '<button class="kd-choice' + (s.lang === l[0] ? ' on' : '') + '" data-a="sset" data-k="lang" data-v="' + l[0] + '"><span class="kd-avatar" style="width:32px;height:32px;border-radius:9px">' + l[2] + '</span><b>' + l[1] + '</b><span class="kd-radio"></span></button>'; }).join('') + '</div>' +
        '<div style="margin-top:8px"><h2>' + t('Appearance') + '</h2><span class="kd-sub">Light, dark, or follow the computer.</span></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">' + [['light', 'Light', '#FFFFFF'], ['dark', 'Dark', '#1D1D20'], ['system', 'System', 'linear-gradient(90deg,#FFFFFF 50%,#1D1D20 50%)']].map(function (x) { return '<button class="kd-choice' + (s.theme === x[0] ? ' on' : '') + '" data-a="sset" data-k="theme" data-v="' + x[0] + '" style="flex-direction:column;align-items:stretch"><span style="height:56px;border-radius:9px;background:' + x[2] + ';border:1px solid var(--line)"></span><span class="kd-row"><b>' + t(x[1]) + '</b><span class="kd-radio"></span></span></button>'; }).join('') + '</div></section>' +
        '<section class="kd-box kd-in kd-d1" style="padding:6px 22px;margin-top:16px">' + setRow('WooCommerce', 'Orders, products and customers come straight from your store — it is the same data.', '<span class="kd-status">' + (B.wcActive ? ico('check', 16, 2.4, '#17804F') + 'Connected' : ico('alert', 16, 2, '#D93A3F') + 'Not active') + '</span>') + setRow('Launch animation', 'Show the KartDeck animation when the panel opens.', sw('splash', s.splash)) + '</section>' +
        '<section class="kd-box kd-in kd-d2" style="padding:6px 22px;margin-top:16px">' + appRow() + setRow('Open KartDeck after login', 'Go straight to this panel when you log in to WordPress.', sw('open_on_login', s.open_on_login)) + '</section>' +
        (B.canSettings ? '<section class="kd-box kd-in kd-d3" style="padding:6px 22px;margin-top:16px">' + setRow('Reset panel settings', 'Brings colours, invoice design and options back to default. Your store name, logo, orders and products stay as they are.', '<button class="kd-btn sm danger" data-a="sreset">Reset</button>') + '</section>' : '');
    } else if (sec === 'branding') {
      h = '<div class="kd-cols"><section class="kd-box kd-col2 kd-in" style="padding:6px 22px">' +
        setRow('Logo', 'Shown in this panel’s menu. You can crop and zoom it after choosing. (Invoices have their own logo in Settings → Invoices.)', '<div class="kd-row"><span class="kd-store-mark' + (s.logo_url ? ' has-img' : '') + '" style="width:52px;height:52px;border-radius:14px;font-size:19px">' + (s.logo_url ? '<img src="' + esc(s.logo_url) + '" alt="">' : esc((s.store_name || 'S').charAt(0))) + '</span>' + (B.canSettings ? '<button class="kd-btn sm" data-a="slogo">' + ico('upload', 15) + t('From computer') + '</button><button class="kd-btn sm" data-a="slogolib">' + ico('image', 15) + t('Media Library') + '</button>' + (s.logo_url ? '<button class="kd-ibtn red" data-a="slogodel" title="Remove logo" aria-label="Remove logo">' + ico('trash', 16) + '</button>' : '') : '') + '</div>') +
        setRow('Brand colour', 'Buttons, charts and highlights use this colour.', '<div class="kd-row">' + SWATCHES.map(function (c) { var on = (s.accent || '').toLowerCase() === c[1].toLowerCase(); return '<button class="kd-sw" data-a="sset" data-k="accent" data-v="' + c[1] + '" aria-label="' + c[0] + '" aria-pressed="' + on + '" style="background:' + c[1] + ';box-shadow:' + (on ? '0 0 0 3px var(--surface),0 0 0 5px ' + c[1] : 'none') + '"></button>'; }).join('') + (function () { var custom = !SWATCHES.some(function (c) { return c[1].toLowerCase() === (s.accent || '').toLowerCase(); }); return '<button type="button" class="kd-sw kd-swc' + (custom ? ' on' : '') + '" data-a="cpick" data-k="accent" title="Any colour" aria-label="Pick any colour" style="' + (custom ? 'background:' + esc(s.accent) + ';box-shadow:0 0 0 3px var(--surface),0 0 0 5px ' + esc(s.accent) : '') + '">' + (custom ? '' : ico('plus', 15, 2)) + '</button>'; })() + '</div>') +
        setRow('Store name', 'Shown at the top of the menu and on invoices.', txt('store_name', 'Your store name')) + '</section>' +
        '<aside class="kd-box kd-col1 kd-in kd-d1 kd-stack" style="gap:12px"><span class="kd-navlabel" style="padding:0">Live preview</span><div class="kd-box kd-kpi kd-hero" style="min-height:110px"><span class="lab">' + t("Today's revenue") + '</span><div style="margin-top:auto"><div class="val">' + money(48250) + '</div><div class="note">+12% vs yesterday</div></div></div><div class="kd-store" style="margin:0"><span class="kd-store-mark' + (s.logo_url ? ' has-img' : '') + '">' + (s.logo_url ? '<img src="' + esc(s.logo_url) + '" alt="">' : esc((s.store_name || 'S').charAt(0).toUpperCase())) + '</span><span style="flex:1;min-width:0"><b>' + esc(s.store_name || 'Your store') + '</b><span>' + t('WooCommerce store') + '</span></span></div><div class="kd-row"><span class="kd-btn primary sm">' + ico('plus', 14, 2.2) + t('Add product') + '</span></div></aside></div>';
    } else if (sec === 'invoices') {
      h = renderInvoiceSettings();
    } else if (sec === 'orders') {
      h = '<section class="kd-box kd-in" style="padding:6px 22px">' + setRow('New order alert', 'Shows a message when a new order comes in while this panel is open.', sw('order_alert', s.order_alert)) +
        setRow('Alert sound', 'Plays a sound with the new order message.', sw('order_sound', s.order_sound, !s.order_alert)) +
        soundPicker(s) +
        (window.Notification ? setRow(t('Desktop alerts'), t('Get a pop-up on your computer for new orders, even when this tab is in the background.'), Notification.permission === 'granted' ? '<span class="kd-sub" style="font-weight:600;color:var(--ok)">' + t('Turned on') + '</span>' : Notification.permission === 'denied' ? '<span class="kd-sub" style="max-width:220px;text-align:right">' + t('Blocked in the browser. Allow notifications for this site in the browser settings.') + '</span>' : '<button class="kd-btn sm" data-a="deskon">' + t('Turn on desktop alerts') + '</button>') : '') +
        setRow('Ask before cancelling an order', 'Shows a confirmation so orders aren’t cancelled by mistake.', sw('ask_cancel', s.ask_cancel)) + '</section>' + (EXT.blockSection ? EXT.blockSection() : '') +
        '<p class="kd-sub" style="margin:12px 2px 0">Order emails and payment settings stay in WooCommerce → Settings, so nothing changes for your customers.</p>';
    } else if (sec === 'products') {
      h = '<section class="kd-box kd-in" style="padding:6px 22px">' + setRow('Track stock', 'Stock goes down by itself when an order is placed. (WooCommerce setting)', sw('track_stock', s.track_stock)) +
        setRow('Low stock means fewer than', 'Units left before you are warned. (WooCommerce setting)', '<input type="number" min="0" data-s="low_threshold" value="' + esc(s.low_threshold) + '" style="width:110px"' + (B.canSettings ? '' : ' disabled') + '>') +
        setRow('Show cost price', 'Lets you record what you paid, so Money can show profit.', sw('show_cost', s.show_cost)) +
        setRow('Hide out-of-stock products', 'Customers won’t see them on your website. (WooCommerce setting)', sw('hide_out', s.hide_out)) +
        setRow(t('Show the unit after the price'), t('For example ৳450 / kg on your website, when a product has “Sold by” set.'), sw('show_unit', s.show_unit)) + '</section>' + unitSetsHTML();
    } else if (sec === 'about') {
      h = '<section class="kd-box kd-in kd-about"><div class="kd-row" style="flex-wrap:nowrap;gap:14px"><img src="' + esc(B.logo) + '" alt="" style="width:52px;height:52px;border-radius:14px"><div><h2 style="font-size:19px">KartDeck WP</h2><span class="kd-sub">' + t('Version') + ' ' + esc(B.version) + ' · ' + t('Made by') + ' <a href="https://nexalyo.com/" target="_blank" rel="noopener" style="font-weight:700;color:var(--text)">Nexalyo</a></span></div></div>' +
        '<p style="margin:14px 0 0;color:var(--text2)">' + t('A calmer way to run your WooCommerce store: orders, products, stock, coupons, money and reports in one place. Your data stays in WooCommerce.') + '</p></section>' +
        '<section class="kd-box kd-in kd-d1 kd-promo"><div><span class="kd-chip" style="background:rgba(255,255,255,.2);color:#fff">KartDeck app</span><h2 style="color:#fff;font-size:20px;margin-top:10px">' + t('Run your whole business from the KartDeck app') + '</h2><p>' + t('Connects with WordPress and your other sales channels, with an AI agent, team access and more.') + '</p></div><a class="kd-btn" href="https://kartdeck.vercel.app/" target="_blank" rel="noopener">' + t('Learn more') + ico('ext', 15) + '</a></section>';
    } else if (sec === 'team') {
      h = '<section class="kd-box kd-in" style="padding:6px 22px"><div style="padding:16px 0 4px"><h2>Who can open this panel</h2><span class="kd-sub">Uses your existing WordPress users. No new passwords.</span></div>' +
        setRow('Administrator', 'Always has full access.', sw('admin', true, true)) + setRow('Shop manager', 'Can manage orders, products and stock.', sw('role_shop_manager', s.role_shop_manager)) + setRow('Editor', 'Can view orders and products, but not change them.', sw('role_editor', s.role_editor)) + '</section>';
    }
    if (!h && EXT.sec[sec]) h = EXT.sec[sec]();
    el.innerHTML = h; pills(el);
    if (EXT.afterSec) EXT.afterSec(sec);
  }
  function invData(over) {
    var s = S.settings;
    return Object.assign({
      tpl: s.invoice_tpl, paper: s.invoice_paper, dark: s.invoice_dark, accent: s.invoice_accent, show: s.invoice_show,
      store: { name: s.store_name, tagline: s.store_tagline, phone: s.store_phone, email: s.store_email, address: s.store_address, logoUrl: s.invoice_logo_url },
      o: { num: (s.invoice_prefix || 'INV-') + '1001', name: 'Sabbir Ahmed', phone: '+880 1712-345678', addr: 'Flat 4B, Road 2, Mirpur 10, Dhaka', date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), method: 'Cash on delivery', payState: 'Due on delivery', sub: money(3800), del: money(60), disc: '', total: money(3860), note: 'Please call before delivery.' },
      items: [{ n: 1, name: 'Sundarban Honey', v: '500 g jar', p: money(850), q: 2, t: money(1700) }, { n: 2, name: 'Roasted Cashew Nuts', v: '250 g pack', p: money(650), q: 1, t: money(650) }, { n: 3, name: 'Medjool Dates', v: '1 kg box', p: money(1450), q: 1, t: money(1450) }],
      terms: s.invoice_terms, signName: s.invoice_sign_name, signRole: s.invoice_sign_role
    }, over || {});
  }
  function renderInvoiceSettings() {
    var s = S.settings, KI = window.KDInvoice, ed = S.set.invEdit;
    if (!KI) return '<div class="kd-box">Invoice templates could not load.</div>';
    if (!ed) {
      return '<section class="kd-box kd-in kd-stack"><div><h2>Invoice template</h2><span class="kd-sub">Pick one of 8 designs. Every invoice you print or download from Orders uses it, with your logo and colours. Double-click a design to customise it.</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:16px">' + KI.templates.map(function (x, i) {
          var on = s.invoice_tpl === x[0];
          return '<div class="kd-tcard kd-in' + (on ? ' on' : '') + '" data-dbl="' + x[0] + '" style="animation-delay:' + (i * 0.04) + 's"><div class="kd-tthumb"><div class="pg"><div>' + KI.render(invData({ tpl: x[0] })) + '</div></div>' + (on ? '<span class="kd-inuse">' + ico('check', 12, 3) + 'In use</span>' : '') + '</div>' +
            '<div class="kd-row" style="flex-wrap:nowrap;gap:6px;padding:0 2px"><b style="flex:1">' + x[1] + '</b><button class="kd-ibtn" data-a="iedit" data-v="' + x[0] + '" title="Customise" aria-label="Customise ' + x[1] + '">' + ico('pencil', 15) + '</button></div>' +
            '<button class="kd-btn sm ' + (on ? '' : 'ink') + '" data-a="iuse" data-v="' + x[0] + '"' + (on || !B.canSettings ? ' disabled' : '') + '>' + (on ? 'In use' : 'Use this design') + '</button></div>';
        }).join('') + '</div></section>';
    }
    var name = (KI.templates.find(function (x) { return x[0] === ed; }) || ['', ''])[1];
    var shows = [['logo', 'Logo'], ['pay', 'Payment details'], ['terms', 'Terms & conditions'], ['sign', 'Signature line'], ['contacts', 'Contact strip'], ['thanks', 'Thank-you line'], ['notes', 'Customer note']];
    var hgt = Math.round(({ A4: 842, A5: 842, Letter: 770 })[s.invoice_paper] * 0.8);
    return '<div class="kd-cols"><section class="kd-box kd-in kd-stack" style="flex:1 1 260px;max-width:300px;gap:14px"><button class="kd-btn sm" data-a="iback" style="align-self:flex-start">' + ico('chevL', 15) + 'All templates</button><div><span class="kd-sub">Customising</span><div style="font-size:17px;font-weight:800">' + name + '</div></div>' +
      '<div class="kd-field" style="gap:8px"><span style="font-size:12px;color:var(--muted)">' + t('Invoice logo') + '</span><div class="kd-row" style="flex-wrap:nowrap;gap:10px"><span class="kd-store-mark' + (s.invoice_logo_url ? ' has-img' : '') + '" style="width:48px;height:48px;border-radius:12px;font-size:18px">' + (s.invoice_logo_url ? '<img src="' + esc(s.invoice_logo_url) + '" alt="">' : esc((s.store_name || 'S').charAt(0).toUpperCase())) + '</span><div class="kd-row" style="gap:6px;flex-wrap:nowrap"><button class="kd-btn sm" data-a="ilogo" title="' + t('From computer') + '">' + ico('upload', 14) + t('Upload') + '</button><button class="kd-btn sm" data-a="ilogolib" title="' + t('Media Library') + '">' + ico('image', 14) + t('Library') + '</button>' + '</div></div><small>' + (s.invoice_logo_url ? t('Only used on invoices.') + ' <button type="button" class="kd-linkbtn" style="padding:0 0 0 4px;color:var(--bad);font-size:12px" data-a="ilogodel">' + t('Remove') + '</button>' : t('No logo yet — the first letter of your store name is used.')) + '</small></div>' +
      '<div class="kd-field" style="gap:8px"><span style="font-size:12px;color:var(--muted)">' + t('Business details') + '</span>' +
      [['store_name', 'Store name'], ['store_tagline', 'Tagline'], ['store_phone', 'Phone'], ['store_email', 'Email'], ['store_address', 'Address'], ['invoice_prefix', 'Invoice number starts with']].map(function (f) { return '<label class="kd-field kd-mini">' + esc(t(f[1])) + '<input type="text" data-s="' + f[0] + '" value="' + esc(s[f[0]]) + '"></label>'; }).join('') + '</div>' +
      '<div class="kd-field" style="gap:8px"><span style="font-size:12px;color:var(--muted)">Paper size</span><div class="kd-seg sq" style="display:flex">' + ['A4', 'A5', 'Letter'].map(function (p) { return '<button style="flex:1;justify-content:center" data-a="sset" data-k="invoice_paper" data-v="' + p + '" class="' + (s.invoice_paper === p ? 'on' : '') + '">' + p + '</button>'; }).join('') + '</div></div>' +
      '<div class="kd-field" style="gap:8px"><span style="font-size:12px;color:var(--muted)">Colours</span><div class="kd-row" style="flex-wrap:nowrap"><button type="button" class="kd-btn sm" style="flex:1" data-a="cpick" data-k="invoice_dark"><span class="dot" style="width:16px;height:16px;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);background:' + esc(s.invoice_dark) + '"></span>Main</button><button type="button" class="kd-btn sm" style="flex:1" data-a="cpick" data-k="invoice_accent"><span class="dot" style="width:16px;height:16px;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);background:' + esc(s.invoice_accent) + '"></span>Accent</button></div></div>' +
      '<div class="kd-field" style="gap:0"><span style="font-size:12px;color:var(--muted);margin-bottom:4px">Show on invoice</span>' + shows.map(function (x) { var on = s.invoice_show[x[0]]; return '<div class="kd-row" style="flex-wrap:nowrap;padding:9px 0;border-bottom:1px solid var(--line2)"><span style="flex:1;font-weight:500">' + x[1] + '</span><button class="kd-switch' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" data-a="ishow" data-k="' + x[0] + '"><span></span></button></div>'; }).join('') + '</div>' +
      '<label class="kd-field">Terms<textarea data-s="invoice_terms" rows="3">' + esc(s.invoice_terms) + '</textarea></label><label class="kd-field">Signed by<input type="text" data-s="invoice_sign_name" value="' + esc(s.invoice_sign_name) + '" placeholder="Leave empty for a blank line"></label><label class="kd-field">Role<input type="text" data-s="invoice_sign_role" value="' + esc(s.invoice_sign_role) + '"></label>' +
      '<button class="kd-btn primary" data-a="iuse" data-v="' + ed + '">Save &amp; use this design</button></section>' +
      '<div class="kd-in kd-d1 kd-stack" style="flex:999 1 420px;min-width:0;gap:12px"><div class="kd-row" style="justify-content:flex-end"><button class="kd-btn sm" data-a="pdf" data-ids="0">' + ico('download', 15) + 'Download sample PDF</button><a class="kd-btn sm" target="_blank" rel="noopener" href="' + esc(B.invoiceUrl + '&print=1') + '">' + ico('printer', 15) + 'Print sample</a></div><div class="kd-paperwrap"><div class="kd-paper" id="kd-ipaper" style="height:' + hgt + 'px"><div>' + KI.render(invData({ tpl: ed })) + '</div></div></div><p class="kd-sub" style="margin:0">The sample uses your saved store details. Real invoices use each order’s customer and items.</p></div></div>';
  }
  var pushSettings = debounce(function (patch) {
    api('settings', { method: 'POST', body: patch }).then(function (r) {
      S.settings = r; applyTheme(); renderSide();
      var sv = document.getElementById('kd-saved'); if (sv) { sv.style.opacity = '1'; clearTimeout(sv._h); sv._h = setTimeout(function () { sv.style.opacity = '0'; }, 2000); }
    }).catch(fail);
  }, 350);
  var pending = {};
  function saveSetting(k, v, rerender) {
    S.settings[k] = v; pending[k] = v;
    var patch = pending; pending = {};
    pushSettings(patch);
    applyTheme();
    if (rerender !== false) { renderSec(); renderSide(); }
  }

  /* ---------- No WooCommerce ---------- */
  function noWc() {
    view('<div class="kd-page" style="align-items:center;text-align:center;padding-top:80px"><div class="kd-empty" style="max-width:460px"><div class="ico">' + ico('cart', 20) + '</div><b style="font-size:18px">WooCommerce is not active</b><p>KartDeck works with your WooCommerce store. Install or turn on WooCommerce, then come back — everything connects by itself.</p><div class="kd-row" style="justify-content:center"><a class="kd-btn primary" href="' + esc(B.installWc) + '">Install WooCommerce</a><a class="kd-btn" href="' + esc(B.adminUrl + 'plugins.php') + '">Go to Plugins</a></div></div></div>');
  }

  /* ---------- Setup (first time only) ---------- */
  function setup() {
    var s = S.settings, st = { name: s.store_name || '', lang: s.lang || 'en', accent: s.accent || '#EE5A2B' };
    var draw = function () {
      root.innerHTML = '<div class="kd-setup"><section class="kd-setup-left"><div class="kd-row kd-in" style="flex-wrap:nowrap"><img src="' + esc(B.logo) + '" alt="KartDeck" style="width:34px;height:34px;filter:drop-shadow(0 4px 10px rgba(110,28,0,.35))"><b style="font-size:20px;letter-spacing:-.03em">KartDeck</b><span class="kd-chip" style="background:rgba(255,255,255,.18);color:#fff">WP</span></div>' +
        '<div class="kd-in kd-d1" style="margin-top:56px;max-width:460px"><h1 style="color:#fff;font-size:44px;line-height:1.06;font-weight:800;letter-spacing:-.035em">Your whole shop,<br>in one calm place.</h1><p style="font-size:16px;opacity:.92;margin:12px 0 0">Orders, products, stock and money from your WooCommerce store — in one tidy screen.</p></div>' +
        '<div class="kd-row kd-in kd-d2" style="margin-top:22px;font-size:13px;font-weight:600"><span style="opacity:.85">Made by</span><a href="https://nexalyo.com/" target="_blank" rel="noopener" title="nexalyo.com" style="display:inline-flex;align-items:flex-end;gap:6px;padding:6px 12px 6px 10px;border-radius:10px;background:#fff;color:#0C2A1E">' + NEX.replace('width="14" height="14"', 'width="17" height="17"') + '<b style="font:700 17px/1 Outfit,sans-serif;letter-spacing:-.03em">nexalyo</b></a><span style="opacity:.85">for KartDeck</span></div>' +
        '<div class="kd-shot" aria-hidden="true"><div style="display:flex;height:100%"><div style="width:150px;padding:16px 12px;background:#FBFAF8;border-right:1px solid #EFEDE9;display:flex;flex-direction:column;gap:6px;font-size:11.5px;color:#161618"><b style="font-size:13px;margin-bottom:8px">KartDeck</b><span style="padding:6px 8px;border-radius:7px;background:#F0EEEA;font-weight:700">Dashboard</span><span style="padding:6px 8px">Orders</span><span style="padding:6px 8px">Customers</span><span style="padding:6px 8px">Products</span><span style="padding:6px 8px">Inventory</span><span style="padding:6px 8px">Money</span></div>' +
        '<div style="flex:1;padding:18px;display:flex;flex-direction:column;gap:12px;color:#161618"><span style="font-size:12px;color:#55555B;font-weight:600">Good morning</span><div style="display:flex;gap:10px"><div style="flex:1.2;padding:12px;border-radius:12px;background:linear-gradient(140deg,#F48A62,#EE5A2B 55%,#C9431A);color:#fff"><div style="font-size:10.5px;font-weight:600">Today\'s revenue</div><div style="font-size:20px;font-weight:700">' + money(42850) + '</div></div><div style="flex:1;padding:12px;border-radius:12px;background:#fff;border:1px solid #EEECE8"><div style="font-size:10.5px;color:#55555B;font-weight:600">Orders</div><div style="font-size:20px;font-weight:700">24</div></div></div>' +
        '<div style="flex:1;padding:14px;border-radius:12px;background:#fff;border:1px solid #EEECE8;display:flex;align-items:flex-end;gap:8px">' + [34, 46, 40, 62, 56, 74, 92].map(function (h, i) { return '<span style="flex:1;height:' + h + '%;border-radius:4px;background:' + (i === 6 ? '#EE5A2B' : '#F9CDBB') + ';transform-origin:bottom;animation:kdGrowY .9s cubic-bezier(.16,1,.3,1) ' + (0.9 + i * 0.05) + 's backwards"></span>'; }).join('') + '</div></div></div></div></section>' +
        '<section class="kd-setup-right"><form class="kd-stack" id="kd-setupf" style="width:100%;max-width:500px;gap:20px"><div class="kd-in"><span class="kd-sub">Step 1 of 1</span><h2 style="font-size:30px;font-weight:800;letter-spacing:-.03em;margin-top:4px">Set up your panel</h2><p class="kd-sub" style="font-size:14px;margin:6px 0 0">Takes about a minute. You can change all of this later in Settings.</p></div>' +
        '<div class="kd-box kd-in kd-d1 kd-row" style="padding:14px 16px;flex-wrap:nowrap;gap:14px"><span class="kd-avatar" style="border-radius:11px">' + ico('cart', 19) + '</span><span style="flex:1"><b style="display:block">' + (B.wcActive ? 'WooCommerce is connected' : 'WooCommerce is not active yet') + '</b><span class="kd-sub" id="kd-setupc">' + (B.wcActive ? 'Checking your store…' : 'Install WooCommerce to see orders and products.') + '</span></span>' + (B.wcActive ? ico('ok', 20, 2, '#17804F') : '') + '</div>' +
        '<label class="kd-field kd-in kd-d2">Store name<input type="text" id="kd-sname" value="' + esc(st.name) + '" placeholder="e.g. Nexalyo" style="height:48px"><small>Shown at the top of the menu and on invoices.</small></label>' +
        '<div class="kd-field kd-in kd-d2">Language<div class="kd-seg sq" style="display:flex">' + [['en', 'English'], ['bn', 'বাংলা']].map(function (l) { return '<button type="button" style="flex:1;justify-content:center;height:36px" data-a="xlang" data-v="' + l[0] + '" class="' + (st.lang === l[0] ? 'on' : '') + '">' + l[1] + '</button>'; }).join('') + '</div></div>' +
        '<div class="kd-field kd-in kd-d3">Brand colour<div class="kd-row">' + SWATCHES.slice(0, 5).map(function (c) { var on = st.accent === c[1]; return '<button type="button" class="kd-sw" data-a="xacc" data-v="' + c[1] + '" aria-label="' + c[0] + '" style="width:32px;height:32px;background:' + c[1] + ';box-shadow:' + (on ? '0 0 0 3px var(--bg),0 0 0 5px ' + c[1] : 'none') + '"></button>'; }).join('') + '<small>You can pick any colour later in Settings.</small></div></div>' +
        '<div class="kd-row kd-in kd-d4"><button type="submit" class="kd-btn primary" style="flex:1;height:52px;font-size:16px;background:' + st.accent + '">Finish setup' + ico('chevR', 17, 2.2) + '</button></div></form></section></div>';
      if (B.wcActive) api('bootstrap').then(function (b) { var c = document.getElementById('kd-setupc'); if (c) c.textContent = 'We found ' + num(b.counts.products) + ' products and ' + num(b.counts.orders) + ' orders. Nothing else to connect.'; }).catch(function () {});
      pills();
      var f = document.getElementById('kd-setupf');
      f.addEventListener('submit', function (e) {
        e.preventDefault(); st.name = document.getElementById('kd-sname').value;
        api('setup', { method: 'POST', body: { store_name: st.name, lang: st.lang, accent: st.accent } }).then(function (r) { S.settings = r; applyTheme(); start(true); }).catch(fail);
      });
    };
    S.setupState = st; S.setupDraw = draw; draw();
  }

  /* ---------- Splash ---------- */
  function splash(done) {
    var el = document.createElement('div');
    el.className = 'kd-splash';
    el.innerHTML = '<div class="kd-splash-col"><div class="kd-sicon"><span class="shadow"></span><div class="im"><img src="' + esc(B.logo) + '" alt="KartDeck"><span class="sh"></span></div></div><div class="kd-sword" aria-label="KartDeck">' + 'KartDeck'.split('').map(function (c, i) { return '<span style="animation-delay:' + (0.55 + i * 0.045).toFixed(3) + 's">' + c + '</span>'; }).join('') + '</div><div class="kd-ssub">WP · for WooCommerce</div><div class="kd-strack"><i></i></div><div class="kd-sstep" id="kd-sstep">Connecting to your store…</div></div>';
    root.appendChild(el);
    var stepEl = el.querySelector('#kd-sstep');
    setTimeout(function () { stepEl.textContent = 'Loading orders and products…'; }, 1900);
    var finish = function () {
      if (el._done) return; el._done = true;
      stepEl.textContent = 'Ready';
      var icon = el.querySelector('.kd-sicon'), target = root.querySelector('.kd-brand img');
      if (target) {
        var a = icon.getBoundingClientRect(), b = target.getBoundingClientRect();
        icon.style.transform = 'translate(' + (b.left + b.width / 2 - (a.left + a.width / 2)) + 'px,' + (b.top + b.height / 2 - (a.top + a.height / 2)) + 'px) scale(' + (b.width / a.width) + ')';
      }
      el.classList.add('fly');
      setTimeout(function () { el.classList.add('done'); }, 950);
      setTimeout(function () { el.remove(); if (done) done(); }, 1600);
    };
    setTimeout(finish, 3000);
    el.addEventListener('click', finish);
  }

  /* ---------- colour picker (square + hue bar + one hex box) ---------- */
  function hexToHsv(hex) {
    var c = rgb(hex).map(function (v) { return v / 255; }), mx = Math.max.apply(null, c), mn = Math.min.apply(null, c), d = mx - mn, h = 0;
    if (d) { h = mx === c[0] ? ((c[1] - c[2]) / d) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4; h *= 60; if (h < 0) h += 360; }
    return { h: h, s: mx ? d / mx : 0, v: mx };
  }
  function hsvToHex(h, s, v) {
    var f = function (n) { var k = (n + h / 60) % 6; return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255); };
    return '#' + [f(5), f(3), f(1)].map(function (x) { return x.toString(16).padStart(2, '0'); }).join('').toUpperCase();
  }
  function closePicker(save) {
    var p = root.querySelector('.kd-cpick'); if (!p) return;
    p.remove(); document.removeEventListener('pointerdown', pickerOutside, true);
    if (save !== false) renderSec();
  }
  function pickerOutside(e) { if (!e.target.closest('.kd-cpick') && !e.target.closest('[data-a="cpick"]')) closePicker(); }
  function openPicker(btn) {
    closePicker(false);
    var key = btn.dataset.k, start = (S.settings[key] || '#EE5A2B').toUpperCase(), st = hexToHsv(start);
    var pop = document.createElement('div');
    pop.className = 'kd-cpick';
    pop.innerHTML = '<div class="sv"><div class="knob"></div></div><div class="hue"><div class="knob"></div></div>' +
      '<div class="kd-row" style="flex-wrap:nowrap;gap:8px"><span class="prev"></span><label class="hex"><span>#</span><input type="text" maxlength="7" spellcheck="false" aria-label="Colour code"></label><button type="button" class="kd-btn sm ink" data-done>Done</button></div>' +
      '<div class="recent">' + SWATCHES.map(function (c) { return '<button type="button" data-hex="' + c[1] + '" title="' + c[0] + '" style="background:' + c[1] + '"></button>'; }).join('') + '</div>';
    root.appendChild(pop);
    var sv = pop.querySelector('.sv'), hue = pop.querySelector('.hue'), hex = pop.querySelector('input'), prev = pop.querySelector('.prev');
    var r = btn.getBoundingClientRect(), rr = root.getBoundingClientRect(), H = pop.offsetHeight, W = pop.offsetWidth;
    var top = r.bottom + 8 - rr.top; if (r.bottom + 8 + H > window.innerHeight - 8) top = r.top - 8 - H - rr.top;
    pop.style.top = Math.max(8, top) + 'px'; pop.style.left = Math.max(8, Math.min(rr.width - W - 8, r.right - W - rr.left)) + 'px';
    function paint(fromHex) {
      var c = hsvToHex(st.h, st.s, st.v);
      sv.style.background = 'linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,' + hsvToHex(st.h, 1, 1) + ')';
      sv.firstChild.style.left = (st.s * 100) + '%'; sv.firstChild.style.top = ((1 - st.v) * 100) + '%'; sv.firstChild.style.background = c;
      hue.firstChild.style.left = (st.h / 360 * 100) + '%'; hue.firstChild.style.background = hsvToHex(st.h, 1, 1);
      prev.style.background = c; if (!fromHex) hex.value = c.slice(1);
      apply(c);
    }
    function apply(c) {
      S.settings[key] = c; saveSetting(key, c, false);
      btn.style.setProperty('--sw', c);
      var sp = btn.querySelector('.dot'); if (sp) sp.style.background = c;
      if (S.set.sec === 'invoices' && S.set.invEdit) { var pp = document.getElementById('kd-ipaper'); if (pp) pp.firstChild.innerHTML = window.KDInvoice.render(invData({ tpl: S.set.invEdit })); }
    }
    function drag(el, fn) {
      el.addEventListener('pointerdown', function (e) {
        el.setPointerCapture(e.pointerId); fn(e);
        var mv = function (ev) { fn(ev); }, up = function () { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); };
        el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up);
      });
    }
    drag(sv, function (e) { var b = sv.getBoundingClientRect(); st.s = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)); st.v = 1 - Math.max(0, Math.min(1, (e.clientY - b.top) / b.height)); paint(); });
    drag(hue, function (e) { var b = hue.getBoundingClientRect(); st.h = Math.max(0, Math.min(359.9, (e.clientX - b.left) / b.width * 360)); paint(); });
    hex.addEventListener('input', function () {
      var v = hex.value.replace(/[^0-9a-f]/gi, '');
      if (v.length === 3) v = v.split('').map(function (x) { return x + x; }).join('');
      if (v.length === 6) { st = hexToHsv('#' + v); paint(true); }
    });
    hex.addEventListener('paste', function () { setTimeout(function () { hex.value = hex.value.replace('#', ''); hex.dispatchEvent(new Event('input')); }, 0); });
    hex.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); closePicker(); } });
    pop.querySelector('[data-done]').addEventListener('click', function () { closePicker(); });
    pop.querySelectorAll('[data-hex]').forEach(function (b) { b.addEventListener('click', function () { st = hexToHsv(b.dataset.hex); paint(); }); });
    paint();
    setTimeout(function () { document.addEventListener('pointerdown', pickerOutside, true); hex.focus(); hex.select(); }, 0);
  }

  /* ---------- logo cropper ---------- */
  function pickLogoFile(target) {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      if (f.size > 15 * 1024 * 1024) return toast('This image is too large. Pick one under 15 MB.', true);
      var r = new FileReader(); r.onload = function () { cropLogo(r.result, target); }; r.readAsDataURL(f);
    };
    inp.click();
  }
  function cropLogo(src, target) {
    target = target || 'panel';
    var F = 280, st = { z: 1, x: 0, y: 0, bg: 'none', w: 0, h: 0, base: 1, zmin: 1 };
    var close = modal('<h3>' + (target === 'invoice' ? 'Crop invoice logo' : 'Crop your logo') + '</h3><p class="kd-sub" style="margin:-6px 0 0">Drag to move. Use the slider or scroll to zoom.</p>' +
      '<div class="kd-crop" id="kd-crop"><img id="kd-cimg" alt=""></div>' +
      '<div class="kd-zoom"><span style="display:flex;color:var(--muted)">' + ico('image', 14) + '</span><input type="range" id="kd-cz" min="0" max="100" value="0" aria-label="Zoom"><span style="display:flex;color:var(--muted)">' + ico('image', 20) + '</span></div>' +
      '<div class="kd-field" style="gap:6px"><span style="font-size:12px;color:var(--muted)">Background</span><div class="kd-seg sq" style="display:flex">' + [['none', 'Transparent'], ['#FFFFFF', 'White'], ['accent', 'Brand colour']].map(function (b, i) { return '<button type="button" data-cbg="' + b[0] + '" style="flex:1;justify-content:center" class="' + (i ? '' : 'on') + '">' + b[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="kd-row" style="justify-content:space-between"><button type="button" class="kd-btn sm" id="kd-cother">' + ico('upload', 14) + 'Choose another</button><span class="kd-row"><button type="button" class="kd-btn" data-close>Cancel</button><button type="submit" class="kd-btn primary" id="kd-csave">Save logo</button></span></div>',
      function (fd, done) { saveCrop(done); return false; });
    var box = document.getElementById('kd-crop'), img = document.getElementById('kd-cimg'), zr = document.getElementById('kd-cz');
    setTimeout(function () { pills(box.parentNode); }, 30);
    function size() { return { w: st.w * st.base * st.z, h: st.h * st.base * st.z }; }
    function clamp() {
      var z = size();
      st.x = z.w >= F ? Math.min(0, Math.max(F - z.w, st.x)) : Math.max(0, Math.min(F - z.w, st.x));
      st.y = z.h >= F ? Math.min(0, Math.max(F - z.h, st.y)) : Math.max(0, Math.min(F - z.h, st.y));
    }
    function draw() {
      clamp();
      img.style.transform = 'translate(' + st.x + 'px,' + st.y + 'px) scale(' + (st.base * st.z) + ')';
      box.style.background = st.bg === 'none' ? '' : (st.bg === 'accent' ? S.settings.accent : st.bg);
    }
    function zoomTo(z, cx, cy) {
      z = Math.max(st.zmin, Math.min(4, z)); cx = cx == null ? F / 2 : cx; cy = cy == null ? F / 2 : cy;
      var k = z / st.z; st.x = cx - (cx - st.x) * k; st.y = cy - (cy - st.y) * k; st.z = z;
      zr.value = Math.round((Math.log(z / st.zmin) / Math.log(4 / st.zmin)) * 100) || 0; draw();
    }
    img.onload = function () {
      st.w = img.naturalWidth || 512; st.h = img.naturalHeight || 512;
      img.style.width = st.w + 'px'; img.style.height = st.h + 'px';
      st.base = F / Math.min(st.w, st.h); st.zmin = Math.min(st.w, st.h) / Math.max(st.w, st.h); st.z = st.zmin;
      var z = size(); st.x = (F - z.w) / 2; st.y = (F - z.h) / 2; zr.value = 0; draw();
    };
    img.onerror = function () { toast('This image could not be opened. Try a PNG or JPG.', true); close(); };
    img.src = src;
    zr.addEventListener('input', function () { zoomTo(st.zmin * Math.pow(4 / st.zmin, zr.value / 100)); });
    box.addEventListener('wheel', function (e) { e.preventDefault(); var r = box.getBoundingClientRect(); zoomTo(st.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    var drag = null;
    box.addEventListener('pointerdown', function (e) { drag = { x: e.clientX - st.x, y: e.clientY - st.y }; box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', function (e) { if (!drag) return; st.x = e.clientX - drag.x; st.y = e.clientY - drag.y; draw(); });
    box.addEventListener('pointerup', function () { drag = null; });
    box.parentNode.querySelectorAll('[data-cbg]').forEach(function (b) { b.addEventListener('click', function () { st.bg = b.dataset.cbg; segSet(b.parentNode, b); draw(); }); });
    document.getElementById('kd-cother').addEventListener('click', function () { close(); pickLogoFile(target); });
    function saveCrop(done) {
      var btn = document.getElementById('kd-csave'); btn.disabled = true; btn.textContent = 'Saving…';
      var out = 512, r = out / F, c = document.createElement('canvas'); c.width = c.height = out;
      var g = c.getContext('2d');
      if (st.bg !== 'none') { g.fillStyle = st.bg === 'accent' ? S.settings.accent : st.bg; g.fillRect(0, 0, out, out); }
      g.imageSmoothingQuality = 'high';
      var z = size(); g.drawImage(img, st.x * r, st.y * r, z.w * r, z.h * r);
      var data;
      try { data = c.toDataURL('image/png'); } catch (e) { btn.disabled = false; btn.textContent = 'Save logo'; return toast('This image could not be saved. Try another.', true); }
      api('logo', { method: 'POST', body: { image: data, target: target } }).then(function (res) { S.settings = res; applyTheme(); renderSide(); renderSec(); done(); toast('Logo saved'); })
        .catch(function (e) { btn.disabled = false; btn.textContent = 'Save logo'; fail(e); });
    }
  }

  /* ================= ORDER EDIT ================= */
  function pageOrderEdit(id) {
    if (!B.wcActive) return noWc();
    loading();
    api('orders/' + id + '/edit').then(function (d) {
      if (!d.editable) { toast(t('Only pending, processing or on-hold orders can be edited.'), true); return go('orders/' + id); }
      S.oe = { id: d.id, number: d.number, name: d.name, phone: d.phone, email: d.email, address: d.address, city: d.city, note: d.note, shipping: d.shipping, discount: d.discount, coupons: d.coupons, couponOff: d.couponOff,
        items: d.items.map(function (x) { return { itemId: x.itemId, name: x.name, meta: x.meta, qty: x.qty, price: x.price, image: x.image, orig: x.qty }; }), add: [], pick: null, q: '' };
      renderOE();
    }).catch(fail);
  }
  function oeTotals() {
    var e = S.oe, sub = 0;
    e.items.forEach(function (x) { if (x.qty > 0) sub += (+x.price || 0) * x.qty; });
    e.add.forEach(function (x) { sub += (+x.price || 0) * x.qty; });
    var ship = +e.shipping || 0, disc = +e.discount || 0;
    return { sub: sub, total: Math.max(0, sub + ship - disc - (e.coupons.length ? e.couponOff : 0)) };
  }
  function oeRow(x, i, isNew) {
    var gone = !isNew && x.qty <= 0;
    return '<div class="kd-oerow' + (gone ? ' gone' : '') + '">' + (x.image ? '<img class="kd-thumb" src="' + esc(x.image) + '" alt="">' : '<span class="kd-thumb"></span>') +
      '<div style="flex:1 1 200px;min-width:0"><b>' + esc(x.name) + '</b>' + (isNew ? ' <span class="kd-new" style="margin-left:4px">' + t('NEW') + '</span>' : '') + '<div class="kd-mut">' + esc(x.meta || '') + (gone ? (x.meta ? ' · ' : '') + t('Will be removed') : '') + '</div></div>' +
      (isNew ? '<span class="kd-num" style="width:96px;text-align:right;color:var(--muted)">' + money(x.price) + '</span>' : '<label class="kd-money"><span>' + esc(CUR) + '</span><input type="number" min="0" step="any" data-oe-price="' + i + '" value="' + esc(x.price) + '" aria-label="Unit price"' + (gone ? ' disabled' : '') + '></label>') +
      '<div class="kd-step"><button type="button" data-a="oeq" data-i="' + i + '" data-new="' + (isNew ? 1 : 0) + '" data-v="-1" aria-label="Less">−</button><b>' + Math.max(0, x.qty) + '</b><button type="button" data-a="oeq" data-i="' + i + '" data-new="' + (isNew ? 1 : 0) + '" data-v="1" aria-label="More">+</button></div>' +
      '<b class="kd-num" style="width:96px;text-align:right">' + money((+x.price || 0) * Math.max(0, x.qty)) + '</b>' +
      (gone ? '<button type="button" class="kd-btn sm" data-a="oeundo" data-i="' + i + '">' + t('Undo') + '</button>' : '<button type="button" class="kd-ibtn red" data-a="oerm" data-i="' + i + '" data-new="' + (isNew ? 1 : 0) + '" aria-label="Remove" title="' + t('Remove') + '">' + ico('trash', 16) + '</button>') + '</div>';
  }
  function renderOE() {
    var e = S.oe, tt = oeTotals();
    var f = function (k, label, type) { return '<label class="kd-field">' + t(label) + (type === 'area' ? '<textarea rows="2" data-oe="' + k + '">' + esc(e[k]) + '</textarea>' : '<input type="' + (type || 'text') + '" data-oe="' + k + '" value="' + esc(e[k]) + '">') + '</label>'; };
    view('<div class="kd-page"><div class="kd-row kd-in"><a href="#/orders/' + e.id + '" class="kd-btn sm">' + ico('chevL', 15) + t('Order') + ' #' + esc(e.number) + '</a><h1 class="kd-title kd-grow" style="margin-left:6px">' + t('Edit order') + '</h1><a class="kd-btn" href="#/orders/' + e.id + '">' + t('Cancel') + '</a><button class="kd-btn primary" data-a="oesave">' + t('Save changes') + '</button></div>' +
      '<div class="kd-cols"><div class="kd-col2 kd-stack"><section class="kd-box kd-in kd-stack" style="gap:6px"><h2 style="margin-bottom:6px">' + t('Items') + '</h2>' +
      e.items.map(function (x, i) { return oeRow(x, i, false); }).join('') + e.add.map(function (x, i) { return oeRow(x, i, true); }).join('') +
      '<div class="kd-rel" style="margin-top:10px"><label class="kd-search" style="flex:none">' + ico('search', 16, 2) + '<input type="search" id="kd-oepick" value="' + esc(e.q) + '" placeholder="' + esc(t('Add a product — type its name…')) + '" autocomplete="off"></label><div id="kd-oepickres"></div></div></section>' +
      '<section class="kd-box kd-in kd-d1 kd-stack" style="gap:12px"><h2>' + t('Charges') + '</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px">' +
      '<label class="kd-field">' + t('Delivery charge') + ' (' + esc(CUR) + ')<input type="number" min="0" step="any" data-oe="shipping" value="' + esc(e.shipping) + '"></label><label class="kd-field">' + t('Extra discount') + ' (' + esc(CUR) + ')<input type="number" min="0" step="any" data-oe="discount" value="' + esc(e.discount || '') + '" placeholder="0"></label></div>' +
      (e.coupons.length ? '<p class="kd-sub" style="margin:0">' + ico('tag', 14) + ' ' + t('Coupon') + ' <b>' + esc(e.coupons.join(', ')) + '</b> ' + t('is applied. Its discount is worked out again when you save.') + '</p>' : '') +
      '<div class="kd-oesum kd-num"><div><span>' + t('Subtotal') + '</span><b id="kd-oesub">' + money(tt.sub) + '</b></div><div class="big"><span>' + t('New total') + '</span><b id="kd-oetot">' + money(tt.total) + '</b></div></div></section></div>' +
      '<div class="kd-col1 kd-stack"><section class="kd-box kd-in kd-d1 kd-stack" style="gap:12px"><h2>' + t('Customer') + '</h2>' + f('name', 'Name') + f('phone', 'Phone', 'tel') + f('email', 'Email', 'email') + f('address', 'Address') + f('city', 'City / area') + f('note', 'Customer note', 'area') + '</section>' +
      '<p class="kd-sub" style="margin:0 4px">' + t('Stock is adjusted by itself when you change quantities. A note is added to the order.') + '</p></div></div></div>');
  }
  function oeRefreshTotals() { var tt = oeTotals(), a = document.getElementById('kd-oesub'), b = document.getElementById('kd-oetot'); if (a) a.textContent = money(tt.sub); if (b) b.textContent = money(tt.total); }
  var oePickSearch = debounce(function (q) {
    var box = document.getElementById('kd-oepickres'); if (!box) return;
    if (!q || q.length < 1) { box.innerHTML = ''; return; }
    api('pick', { params: { q: q } }).then(function (list) {
      box.innerHTML = '<div class="kd-pop kd-results" style="left:0;right:0;top:48px">' + (list.length ? list.map(function (p) {
        return '<button type="button" class="kd-mi" data-a="oeadd" data-p="' + esc(JSON.stringify(p)) + '"' + (p.out ? ' disabled' : '') + '>' + (p.image ? '<img src="' + esc(p.image) + '" alt="" style="width:30px;height:30px;border-radius:8px;object-fit:cover">' : '<span class="kd-thumb" style="width:30px;height:30px"></span>') + '<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(p.name) + '</span><span class="kd-mut">' + (p.out ? t('Out of stock') : money(p.price) + (p.stock !== null ? ' · ' + p.stock + ' ' + t('left') : '')) + '</span></button>';
      }).join('') : '<div class="kd-empty" style="padding:16px">' + t('No products found') + '</div>') + '</div>';
    }).catch(function () {});
  }, 250);
  function saveOE() {
    var e = S.oe;
    var keep = e.items.filter(function (x) { return x.qty > 0; }).length + e.add.length;
    if (!keep) return toast(t('An order needs at least one product.'), true);
    var body = { name: e.name, phone: e.phone, email: e.email, address: e.address, city: e.city, note: e.note, shipping: e.shipping, discount: e.discount || 0,
      items: e.items.map(function (x) { return { itemId: x.itemId, qty: x.qty, price: x.price }; }), add: e.add.map(function (x) { return { productId: x.id, qty: x.qty }; }) };
    var b = root.querySelector('[data-a="oesave"]'); if (b) { b.disabled = true; b.textContent = t('Saving…'); }
    api('orders/' + e.id + '/edit', { method: 'POST', body: body }).then(function () { toast(t('Order updated')); refreshBadge(); go('orders/' + e.id); })
      .catch(function (er) { if (b) { b.disabled = false; b.textContent = t('Save changes'); } fail(er); });
  }

  /* ================= REFUND ================= */
  function refundOrder(o) {
    var left = Math.max(0, (+o.total || 0) - (+o.refunded || 0));
    var close = modal('<h3>' + t('Refund order') + ' #' + esc(o.number) + '</h3>' +
      '<label class="kd-field">' + t('Amount to refund') + ' (' + esc(CUR) + ')<input type="number" name="amount" min="1" max="' + left + '" step="any" value="' + left + '" required><small>' + t('Up to') + ' ' + money(left) + (o.refunded ? ' · ' + t('Already refunded') + ' ' + money(o.refunded) : '') + '</small></label>' +
      '<label class="kd-field">' + t('Reason') + '<input type="text" name="reason" placeholder="' + esc(t('e.g. Product was damaged')) + '"></label>' +
      '<label class="kd-row" style="gap:10px;flex-wrap:nowrap;font-weight:500"><input type="checkbox" name="restock" checked>' + t('Put the items back in stock') + '</label>' +
      '<p class="kd-note">' + ico('alert', 15, 2) + '<span>' + t('This records the refund in WooCommerce. Send the money back to the customer yourself (bKash, Nagad, bank or cash).') + '</span></p>' +
      '<div class="kd-row" style="justify-content:flex-end"><button type="button" class="kd-btn" data-close>' + t('Cancel') + '</button><button type="submit" class="kd-btn primary">' + t('Refund') + '</button></div>',
      function (fd, done) {
        api('orders/' + o.id + '/refund', { method: 'POST', body: { amount: fd.get('amount'), reason: fd.get('reason'), restock: !!fd.get('restock') } })
          .then(function () { done(); toast(t('Refund recorded')); pageOrder(o.id, true); refreshBadge(); }).catch(fail);
        return false;
      });
    return close;
  }

  /* ================= COUPONS ================= */
  PAGES.coupons = function () {
    if (!B.wcActive) return noWc();
    S.cp = Object.assign({ tab: 'all', q: '' }, S.cp || {}, { list: null });
    view('<div class="kd-page"><div class="kd-row kd-in"><h1 class="kd-title kd-grow">' + t('Coupons') + '</h1>' + (B.canEdit ? '<button class="kd-btn primary" data-a="cpnew">' + ico('plus', 15, 2.2) + t('Add coupon') + '</button>' : '') + '</div><div id="kd-cpbody"><div class="kd-box">' + '<div class="kd-sk" style="height:46px;margin:8px 0"></div>'.repeat(4) + '</div></div></div>');
    api('coupons').then(function (r) { S.cp.list = r.coupons; S.cp.enabled = r.enabled; renderCoupons(); }).catch(fail);
  };
  function couponState(c) { return c.expired ? 'expired' : c.active ? 'active' : 'off'; }
  function renderCoupons() {
    var el = document.getElementById('kd-cpbody'); if (!el) return;
    var cp = S.cp, cnt = { all: cp.list.length, active: 0, off: 0, expired: 0 };
    cp.list.forEach(function (c) { cnt[couponState(c)]++; });
    var rows = cp.list.filter(function (c) { return (cp.tab === 'all' || couponState(c) === cp.tab) && (!cp.q || c.code.indexOf(cp.q.toLowerCase()) > -1); });
    var off = function (c) { return (c.amount ? (c.type === 'percent' ? c.amount + '% ' + t('off') : money(c.amount) + ' ' + t('off')) : '') + (c.freeShipping ? (c.amount ? ' + ' : '') + t('Free delivery') : ''); };
    el.innerHTML = (!cp.enabled ? '<div class="kd-banner kd-in">' + ico('alert', 18, 2) + '<span style="flex:1">' + t('Coupons are turned off in WooCommerce, so customers can’t use them at checkout.') + '</span>' + (B.canSettings ? '<button class="kd-btn sm ink" data-a="cpenable">' + t('Turn on coupons') + '</button>' : '') + '</div>' : '') +
      '<div class="kd-row kd-in kd-d1" style="margin-top:' + (cp.enabled ? 0 : 14) + 'px"><div class="kd-seg">' + [['all', 'All'], ['active', 'Active'], ['off', 'Turned off'], ['expired', 'Expired']].map(function (x) { return '<button data-a="cptab" data-v="' + x[0] + '" class="' + (cp.tab === x[0] ? 'on' : '') + '">' + t(x[1]) + ' <span class="n">' + cnt[x[0]] + '</span></button>'; }).join('') + '</div><span class="kd-grow"></span><label class="kd-search" style="flex:0 1 260px">' + ico('search', 16, 2) + '<input type="search" id="kd-cpq" value="' + esc(cp.q) + '" placeholder="' + esc(t('Search code…')) + '" aria-label="Search coupons"></label></div>' +
      '<section class="kd-box p0 kd-in kd-d2" style="margin-top:14px">' + (rows.length ? '<div class="kd-scroll"><table class="kd-table" style="min-width:820px"><thead><tr><th>' + t('Code') + '</th><th>' + t('Discount') + '</th><th>' + t('Minimum order') + '</th><th>' + t('Used') + '</th><th>' + t('Expires') + '</th><th>' + t('Active') + '</th><th></th></tr></thead><tbody>' +
        rows.map(function (c) {
          var st = couponState(c);
          return '<tr><td><span class="kd-code">' + esc(c.code.toUpperCase()) + '</span><button class="kd-ibtn" data-a="cpcopy" data-v="' + esc(c.code.toUpperCase()) + '" title="' + t('Copy code') + '" aria-label="' + t('Copy code') + '" style="width:30px;height:30px;margin-left:2px">' + ico('clip', 15) + '</button>' + (c.description ? '<div class="kd-mut">' + esc(c.description) + '</div>' : '') + '</td>' +
            '<td class="kd-b">' + off(c) + '</td><td style="color:var(--text2)">' + (c.minimum !== '' ? money(c.minimum) : '—') + '</td><td>' + c.used + (c.usageLimit ? ' / ' + c.usageLimit : '') + (c.perUser ? '<div class="kd-mut">' + t('Once per customer') + '</div>' : '') + '</td>' +
            '<td>' + (c.expires ? (st === 'expired' ? '<span class="kd-status">' + ico('alert', 16, 2, '#D93A3F') + esc(c.expires) + '</span>' : esc(c.expires)) : '<span class="kd-mut">' + t('Never') + '</span>') + '</td>' +
            '<td><button class="kd-switch' + (c.active ? ' on' : '') + '" role="switch" aria-checked="' + c.active + '" data-a="cpflip" data-id="' + c.id + '" aria-label="Active"' + (B.canEdit ? '' : ' disabled') + '><span></span></button></td>' +
            '<td><div class="kd-row" style="justify-content:flex-end;gap:2px;flex-wrap:nowrap">' + (B.canEdit ? '<button class="kd-ibtn" data-a="cpedit" data-id="' + c.id + '" title="' + t('Edit') + '" aria-label="' + t('Edit') + '">' + ico('pencil', 17) + '</button><button class="kd-ibtn red" data-a="cpdel" data-id="' + c.id + '" title="' + t('Delete') + '" aria-label="' + t('Delete') + '">' + ico('trash', 17) + '</button>' : '') + '</div></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="kd-empty"><div class="ico">' + ico('tag', 20) + '</div><b>' + t(cp.list.length ? 'No coupons match.' : 'No coupons yet') + '</b><p>' + t('Make a code like EID10 to give customers a discount at checkout.') + '</p>' + (B.canEdit && !cp.list.length ? '<button class="kd-btn primary" data-a="cpnew">' + ico('plus', 15, 2.2) + t('Add coupon') + '</button>' : '') + '</div>') + '</section>';
    pills(el);
  }
  function couponForm(c) {
    c = c || { id: 0, code: '', type: 'percent', amount: '', freeShipping: false, minimum: '', expires: '', usageLimit: '', perUser: false, active: true, description: '' };
    var close = modal('<h3>' + t(c.id ? 'Edit coupon' : 'New coupon') + '</h3>' +
      '<label class="kd-field">' + t('Coupon code') + '<div class="kd-row" style="flex-wrap:nowrap;gap:8px"><input type="text" name="code" value="' + esc(c.code.toUpperCase()) + '" placeholder="EID10" required style="flex:1;text-transform:uppercase;font-weight:700;letter-spacing:.04em"><button type="button" class="kd-btn sm" id="kd-cpgen">' + t('Make one') + '</button></div></label>' +
      '<div class="kd-field" style="gap:8px">' + t('Discount') + '<div class="kd-row" style="flex-wrap:nowrap;gap:8px"><div class="kd-seg sq" id="kd-cptype"><button type="button" data-t="percent" class="' + (c.type === 'percent' ? 'on' : '') + '">% ' + t('off') + '</button><button type="button" data-t="fixed" class="' + (c.type !== 'percent' ? 'on' : '') + '">' + esc(CUR) + ' ' + t('off') + '</button></div><input type="number" name="amount" min="0" step="any" value="' + esc(c.amount) + '" placeholder="10" style="flex:1"></div></div>' +
      '<label class="kd-row" style="gap:10px;flex-wrap:nowrap;font-weight:500"><input type="checkbox" name="freeShipping"' + (c.freeShipping ? ' checked' : '') + '>' + t('Free delivery') + ' <span class="kd-mut">(' + t('needs a free-shipping method in WooCommerce') + ')</span></label>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><label class="kd-field">' + t('Minimum order') + ' (' + esc(CUR) + ')<input type="number" name="minimum" min="0" step="any" value="' + esc(c.minimum) + '" placeholder="' + esc(t('Optional')) + '"></label><label class="kd-field">' + t('Expires on') + '<input type="date" name="expires" value="' + esc(c.expires) + '"></label>' +
      '<label class="kd-field">' + t('Total uses allowed') + '<input type="number" name="usageLimit" min="0" value="' + esc(c.usageLimit) + '" placeholder="' + esc(t('No limit')) + '"></label><label class="kd-field">' + t('Note (only you see it)') + '<input type="text" name="description" value="' + esc(c.description) + '"></label></div>' +
      '<label class="kd-row" style="gap:10px;flex-wrap:nowrap;font-weight:500"><input type="checkbox" name="perUser"' + (c.perUser ? ' checked' : '') + '>' + t('Each customer can use it only once') + '</label>' +
      '<label class="kd-row" style="gap:10px;flex-wrap:nowrap;font-weight:500"><input type="checkbox" name="active"' + (c.active ? ' checked' : '') + '>' + t('Active — customers can use it now') + '</label>' +
      '<div class="kd-row" style="justify-content:flex-end"><button type="button" class="kd-btn" data-close>' + t('Cancel') + '</button><button type="submit" class="kd-btn primary">' + t('Save coupon') + '</button></div>',
      function (fd, done) {
        var type = root.querySelector('#kd-cptype .on').dataset.t;
        api('coupons', { method: 'POST', body: { id: c.id, code: fd.get('code'), type: type, amount: fd.get('amount'), freeShipping: !!fd.get('freeShipping'), minimum: fd.get('minimum'), expires: fd.get('expires'), usageLimit: fd.get('usageLimit'), perUser: !!fd.get('perUser'), active: !!fd.get('active'), description: fd.get('description') } })
          .then(function () { done(); toast(t('Coupon saved')); PAGES.coupons(); }).catch(fail);
        return false;
      });
    var m = root.querySelector('.kd-modal'); m.style.maxWidth = '520px';
    setTimeout(function () { pills(m); }, 30);
    m.querySelectorAll('#kd-cptype button').forEach(function (b) { b.addEventListener('click', function () { segSet(b.parentNode, b); }); });
    m.querySelector('#kd-cpgen').addEventListener('click', function () { var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)]; m.querySelector('[name=code]').value = s; });
    return close;
  }

  /* ================= REPORTS ================= */
  var R_PRESETS = [['7', '7 days'], ['30', '30 days'], ['this_month', 'This month'], ['last_month', 'Last month'], ['this_year', 'This year'], ['custom', 'Custom']];
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function rangeOf(p) {
    var n = new Date(), y = n.getFullYear(), m = n.getMonth();
    if (p === '7') return [ymd(new Date(y, m, n.getDate() - 6)), ymd(n)];
    if (p === 'this_month') return [ymd(new Date(y, m, 1)), ymd(n)];
    if (p === 'last_month') return [ymd(new Date(y, m - 1, 1)), ymd(new Date(y, m, 0))];
    if (p === 'this_year') return [ymd(new Date(y, 0, 1)), ymd(n)];
    return [ymd(new Date(y, m, n.getDate() - 29)), ymd(n)];
  }
  PAGES.reports = function () {
    if (!B.wcActive) return noWc();
    S.rp = S.rp || { p: '30', from: '', to: '' };
    if (S.rp.p !== 'custom') { var r = rangeOf(S.rp.p); S.rp.from = r[0]; S.rp.to = r[1]; }
    view('<div class="kd-page"><div class="kd-row kd-in"><h1 class="kd-title kd-grow">' + t('Reports') + '</h1><button class="kd-btn" data-a="rpcsv">' + ico('download', 16) + t('Download CSV') + '</button></div>' +
      '<div class="kd-row kd-in kd-d1"><div class="kd-seg">' + R_PRESETS.map(function (x) { return '<button data-a="rpp" data-v="' + x[0] + '" class="' + (S.rp.p === x[0] ? 'on' : '') + '">' + t(x[1]) + '</button>'; }).join('') + '</div>' +
      (S.rp.p === 'custom' ? '<div class="kd-row" style="gap:8px;flex-wrap:nowrap"><input type="date" id="kd-rpf" value="' + esc(S.rp.from) + '" aria-label="From" style="height:40px"><span class="kd-mut">–</span><input type="date" id="kd-rpt" value="' + esc(S.rp.to) + '" aria-label="To" style="height:40px"><button class="kd-btn sm ink" data-a="rpgo">' + t('Show') + '</button></div>' : '<span class="kd-sub">' + esc(S.rp.from) + ' → ' + esc(S.rp.to) + '</span>') + '</div><div id="kd-rpbody"></div></div>');
    loadReport();
  };
  function loadReport() {
    var el = document.getElementById('kd-rpbody'); if (!el) return;
    el.innerHTML = '<div class="kd-grid4">' + '<div class="kd-sk" style="height:130px;border-radius:18px"></div>'.repeat(4) + '</div><div class="kd-sk" style="height:320px;border-radius:18px;margin-top:16px"></div>';
    api('reports', { params: { from: S.rp.from, to: S.rp.to } }).then(function (d) { S.rp.data = d; renderReport(d); }).catch(fail);
  }
  function bars(list, colors, withOrders) {
    var max = list.reduce(function (a, x) { return Math.max(a, x.amount); }, 0) || 1;
    return list.length ? list.map(function (x, i) { return '<div><div class="kd-row" style="justify-content:space-between;margin-bottom:6px;flex-wrap:nowrap"><span style="font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(x.label) + '</span><span class="kd-num" style="white-space:nowrap"><b>' + money(x.amount) + '</b>' + (withOrders && x.orders != null ? ' <span class="kd-mut">· ' + x.orders + ' ' + t('orders') + '</span>' : '') + '</span></div><div class="kd-bar" style="height:8px"><i style="width:' + Math.max(2, Math.round(x.amount / max * 100)) + '%;background:' + colors[i % colors.length] + '"></i></div></div>'; }).join('') : '<p class="kd-sub" style="margin:0">' + t('No sales in this period') + '</p>';
  }
  function renderReport(d) {
    var el = document.getElementById('kd-rpbody'); if (!el) return;
    var cols = ['var(--accent)', 'var(--ink)', 'var(--accent-l)', '#A1A1A8', 'color-mix(in srgb, var(--accent) 32%, #fff)', '#D3D0CA'];
    var k = function (lab, val, note, cls) { return '<div class="kd-box kd-kpi kd-card kd-in ' + (cls || '') + '"><span class="lab">' + lab + '</span><div style="margin-top:auto"><div class="val">' + val + '</div><div class="note">' + note + '</div></div></div>'; };
    var small = function (lab, val, color) { return '<div class="kd-mini-kpi"><span>' + lab + '</span><b style="color:' + (color || 'var(--text)') + '">' + val + '</b></div>'; };
    var st = Object.keys(d.statuses).sort(function (a, b) { return d.statuses[b] - d.statuses[a]; });
    el.innerHTML = '<div class="kd-grid4">' + k(t('Sales'), money(d.sales), num(d.orders) + ' ' + t('orders') + ' · ' + t('after refunds'), 'kd-hero') + k(t('Orders'), num(d.orders), num(d.allOrders) + ' ' + t('including cancelled'), 'kd-d1') + k(t('Average order'), money(d.aov), t('per order'), 'kd-d2') + k(t('Items sold'), num(d.items), t('units'), 'kd-d3') + '</div>' +
      '<section class="kd-box kd-in kd-d2 kd-minis" style="margin-top:16px">' + small(t('Discounts given'), money(d.discounts)) + small(t('Delivery charges'), money(d.shipping)) + small(t('Refunds'), money(d.refunds)) + small(t('Expenses'), money(d.expenses)) + small(t('Profit (estimate)'), money(d.profit), d.profit >= 0 ? 'var(--accent)' : 'var(--bad)') + '</section>' +
      (!d.hasCost ? '<p class="kd-sub" style="margin:8px 4px 0">' + t('Profit is more accurate when products have a cost price (turn on “Show cost price” in Settings → Products).') + '</p>' : '') +
      '<section class="kd-box kd-in kd-d3" style="margin-top:16px"><div class="kd-row" style="justify-content:space-between"><h2>' + t(d.byMonth ? 'Sales by month' : 'Sales by day') + '</h2><span class="kd-sub">' + esc(d.from) + ' → ' + esc(d.to) + '</span></div>' + lineChart(d.series, null, d.labels) + '</section>' +
      '<div class="kd-cols" style="margin-top:16px"><section class="kd-box p0 kd-col2 kd-in kd-d3" style="padding:18px 12px 12px"><h2 style="padding:0 10px 12px">' + t('Top products') + '</h2>' + (d.products.length ? '<div class="kd-scroll"><table class="kd-table" style="min-width:420px"><thead><tr><th>' + t('Product') + '</th><th class="r">' + t('Sold') + '</th><th class="r">' + t('Sales') + '</th></tr></thead><tbody>' + d.products.map(function (p) { return '<tr><td>' + (p.id ? '<a class="kd-b" href="#/products/' + p.id + '">' + esc(p.name) + '</a>' : esc(p.name)) + '</td><td class="r">' + num(p.qty) + '</td><td class="r kd-b kd-num">' + money(p.revenue) + '</td></tr>'; }).join('') + '</tbody></table></div>' : emptyState(t('No sales in this period'), 'box')) + '</section>' +
      '<div class="kd-col1 kd-stack"><section class="kd-box kd-in kd-d3 kd-stack"><h2>' + t('By category') + '</h2>' + bars(d.categories, cols) + '</section><section class="kd-box kd-in kd-d4 kd-stack"><h2>' + t('How customers paid') + '</h2>' + bars(d.payments, cols) + '</section></div></div>' +
      '<div class="kd-cols" style="margin-top:16px"><section class="kd-box kd-col2 kd-in kd-d4 kd-stack"><h2>' + t('Top areas') + '</h2>' + bars(d.areas, ['var(--accent)'], true) + '</section>' +
      '<section class="kd-box kd-col1 kd-in kd-d4 kd-stack" style="gap:10px"><h2>' + t('Orders by status') + '</h2>' + (st.length ? st.map(function (s) { return '<div class="kd-row" style="justify-content:space-between">' + status(s) + '<b>' + d.statuses[s] + '</b></div>'; }).join('') : '<p class="kd-sub" style="margin:0">' + t('No orders in this period') + '</p>') + '</section></div>';
  }
  function reportCsv() {
    var d = S.rp && S.rp.data; if (!d) return;
    var rows = [['KartDeck report', d.from + ' to ' + d.to], [], ['Sales', d.sales], ['Orders', d.orders], ['Average order', Math.round(d.aov * 100) / 100], ['Items sold', d.items], ['Discounts', d.discounts], ['Delivery charges', d.shipping], ['Refunds', d.refunds], ['Expenses', d.expenses], ['Profit (estimate)', d.profit], [],
      [d.byMonth ? 'Month' : 'Day', 'Sales', 'Orders']].concat(d.labels.map(function (l, i) { return [l, d.series[i], d.orderSeries[i]]; }))
      .concat([[], ['Product', 'Sold', 'Sales']]).concat(d.products.map(function (p) { return [p.name, p.qty, p.revenue]; }))
      .concat([[], ['Category', 'Sales']]).concat(d.categories.map(function (x) { return [x.label, x.amount]; }))
      .concat([[], ['Payment', 'Sales']]).concat(d.payments.map(function (x) { return [x.label, x.amount]; }))
      .concat([[], ['Area', 'Orders', 'Sales']]).concat(d.areas.map(function (x) { return [x.label, x.orders, x.amount]; }));
    csvDownload(rows, 'report-' + d.from + '-to-' + d.to + '.csv');
  }
  function csvDownload(rows, name) {
    var csv = rows.map(function (r) { return r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = name; root.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 100);
  }

  /* ================= PRODUCT OPTIONS ================= */
  function peFromServer(pr) {
    var opts = (pr.options || []).map(function (o) { return { name: o.name, values: o.values.slice() }; });
    var vars = (pr.variants || []).map(function (v) {
      return { id: v.id, vals: opts.map(function (o) { return (v.attrs || {})[o.name] || ''; }), price: v.price, sale: v.sale, cost: v.cost, stock: v.stock, sku: v.sku || '' };
    });
    return { options: opts, variants: vars, removed: [] };
  }
  function vkey(vals) { return vals.join('\u0001'); }
  function rebuildVariants() {
    var e = S.pe, opts = e.options.filter(function (o) { return o.name.trim() && o.values.length; });
    var combos = [[]];
    opts.forEach(function (o) { var next = []; combos.forEach(function (c) { o.values.forEach(function (v) { next.push(c.concat([v])); }); }); combos = next; });
    if (!opts.length) combos = [];
    var idx = e.options.map(function (o) { return opts.indexOf(o); });
    var byKey = {}, byPart = {}, usedIds = {};
    var had = e.options.map(function (o, i) { return e.variants.some(function (v) { return v.vals[i] != null && v.vals[i] !== ''; }); });
    var partKey = function (vals) { return vkey(e.options.map(function (o, i) { return had[i] && opts.indexOf(o) > -1 ? vals[i] : null; }).filter(function (x) { return x !== null; })); };
    e.variants.forEach(function (v) {
      var k = vkey(e.options.map(function (o, i) { return opts.indexOf(o) > -1 ? v.vals[i] : null; }).filter(function (x) { return x !== null; }));
      if (!byKey[k]) byKey[k] = v; var pk = partKey(v.vals); if (!byPart[pk]) byPart[pk] = v;
    });
    e.variants = combos.filter(function (c) { return e.removed.indexOf(vkey(c)) < 0; }).map(function (c) {
      var full = e.options.map(function (o) { var j = opts.indexOf(o); return j > -1 ? c[j] : ''; });
      var old = byKey[vkey(c)] || byPart[partKey(full)];
      if (!old) return { id: 0, vals: full, price: '', sale: '', cost: '', stock: '', sku: '' };
      var keepId = old.id && !usedIds[old.id]; if (keepId) usedIds[old.id] = 1;
      return Object.assign({}, old, { vals: full, id: keepId ? old.id : 0, sku: keepId ? old.sku : '' });
    });
  }
  /* Unit sets (Settings → Products → What you sell) */
  function onSets() { return (B.unitSets || []).filter(function (x) { return x.on && x.values.length; }); }
  function setOf(o) {
    var n = (o.name || '').trim().toLowerCase();
    return (B.unitSets || []).filter(function (x) { return x.id === o.set || (n && (x.option.toLowerCase() === n || t(x.option).toLowerCase() === n)); })[0];
  }
  function optSugg(o, i) {
    var st = setOf(o); if (!st) return '';
    var left = st.values.filter(function (v) { return o.values.indexOf(v) < 0; }); if (!left.length) return '';
    return '<div class="kd-optsugg"><span class="kd-sub" style="font-size:12px">' + t('Your') + ' ' + esc(t(st.name)) + ':</span>' + left.map(function (v) { return '<button type="button" class="kd-chipbtn" data-a="poval" data-i="' + i + '" data-v="' + esc(v) + '">+ ' + esc(v) + '</button>'; }).join('') +
      (left.length > 1 ? '<button type="button" class="kd-chipbtn" data-a="povall" data-i="' + i + '" style="font-weight:700">' + t('Add all') + '</button>' : '') + '</div>';
  }
  function unitSelect(e) {
    var U = B.sellUnits || {};
    return '<label class="kd-field">' + t('Sold by') + '<select data-pe="unit"><option value="">' + t('No unit') + '</option>' + Object.keys(U).filter(Boolean).map(function (k) { return '<option value="' + k + '"' + (e.unit === k ? ' selected' : '') + '>' + esc(t(U[k])) + '</option>'; }).join('') + '</select></label>';
  }
  function optionsHTML() {
    var e = S.pe, showCost = S.settings.show_cost;
    var used = e.options.map(function (o) { return o.name.toLowerCase(); });
    var sets = onSets(), sugg = sets.length ? [] : ['Size', 'Colour', 'Weight', 'Pack'].filter(function (s) { return used.indexOf(s.toLowerCase()) < 0; });
    var setBtns = sets.filter(function (st) { return !e.options.some(function (o) { return setOf(o) === st; }); }).map(function (st) { return '<button type="button" class="kd-chipbtn" data-a="poadd" data-set="' + esc(st.id) + '" data-v="' + esc(st.option) + '" title="' + esc(st.values.join(', ')) + '">+ ' + esc(t(st.option)) + '</button>'; }).join('');
    var h = '<div class="kd-opts">' + e.options.map(function (o, i) {
      return '<div class="kd-opt"><input type="text" class="kd-optname" data-on="' + i + '" value="' + esc(o.name) + '" placeholder="' + esc(t('Option name, e.g. Size')) + '" aria-label="Option name">' +
        '<div class="kd-chips" data-chips="' + i + '">' + o.values.map(function (v, j) { return '<span class="kd-chip2">' + esc(v) + '<button type="button" data-a="povdel" data-i="' + i + '" data-j="' + j + '" aria-label="Remove ' + esc(v) + '">' + ico('x', 12, 2.4) + '</button></span>'; }).join('') +
        '<input type="text" data-ov="' + i + '" placeholder="' + esc(o.values.length ? t('Add another…') : t('Type a value, press Enter')) + '" aria-label="Add value"></div>' +
        '<button type="button" class="kd-ibtn red" data-a="podel" data-i="' + i + '" aria-label="Remove option" title="' + t('Remove option') + '">' + ico('trash', 16) + '</button></div>' + optSugg(o, i);
    }).join('') +
      (e.options.length < 3 ? '<div class="kd-row" style="gap:6px"><span class="kd-sub">' + t('Add option') + ':</span>' + setBtns + sugg.map(function (s) { return '<button type="button" class="kd-chipbtn" data-a="poadd" data-v="' + s + '">+ ' + t(s) + '</button>'; }).join('') + '<button type="button" class="kd-chipbtn" data-a="poadd" data-v="">+ ' + t('Other') + '</button></div>' : '') + '</div>';
    if (!e.variants.length) return h + '<p class="kd-sub" style="margin:4px 0 0">' + t('Add values to an option (for example 250 g, 500 g) to set a price for each.') + '</p>';
    h += '<div class="kd-row kd-fillall"><b style="font-size:13px">' + t('Set for all') + '</b><input type="number" id="kd-fa-price" placeholder="' + esc(t('Price')) + '"><input type="number" id="kd-fa-sale" placeholder="' + esc(t('Sale')) + '"><input type="number" id="kd-fa-stock" placeholder="' + esc(t('Stock')) + '"><button type="button" class="kd-btn sm" data-a="pvall">' + t('Apply') + '</button></div>';
    h += '<div class="kd-scroll"><table class="kd-vtable"><thead><tr><th>' + t('Combination') + '</th><th>' + t('Price') + '</th><th>' + t('Sale') + '</th>' + (showCost ? '<th>' + t('Cost') + '</th>' : '') + '<th>' + t('Stock') + '</th><th>SKU</th><th></th></tr></thead><tbody>' +
      e.variants.map(function (v, i) {
        var cell = function (k, ph, type) { return '<td><input type="' + (type || 'number') + '" data-pv="' + i + '" data-k="' + k + '" value="' + esc(v[k]) + '" placeholder="' + ph + '"></td>'; };
        return '<tr><td><span class="kd-vlabel">' + v.vals.filter(Boolean).map(esc).join(' <i>/</i> ') + '</span></td>' + cell('price', '0') + cell('sale', '—') + (showCost ? cell('cost', '0') : '') + cell('stock', '—') + cell('sku', '', 'text') + '<td><button type="button" class="kd-ibtn red" data-a="pvdel" data-i="' + i + '" aria-label="Remove combination" title="' + t('Don’t sell this combination') + '">' + ico('trash', 16) + '</button></td></tr>';
      }).join('') + '</tbody></table></div>' +
      (e.removed.length ? '<button type="button" class="kd-linkbtn" data-a="pvrestore" style="align-self:flex-start">' + ico('undo', 14) + t('Bring back removed combinations') + ' (' + e.removed.length + ')</button>' : '');
    return h;
  }
  function addOptionValue(i, raw) {
    var o = S.pe.options[i]; if (!o) return false;
    var added = false;
    String(raw).split(',').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (v) {
      if (!o.values.some(function (x) { return x.toLowerCase() === v.toLowerCase(); })) { o.values.push(v); added = true; }
    });
    if (added) { rebuildVariants(); renderPE(); var inp = root.querySelector('[data-ov="' + i + '"]'); if (inp) inp.focus(); }
    return added;
  }

  /* ================= PRODUCT BULK ================= */
  function renderPBulk() {
    var el = document.getElementById('kd-pbulk'); if (!el) return;
    var ids = Object.keys(S.p.sel || {}).filter(function (k) { return S.p.sel[k]; });
    el.innerHTML = ids.length ? '<div class="kd-bulk" style="margin-bottom:12px"><b style="font-size:13px">' + ids.length + ' ' + t('selected') + '</b><button data-a="pbclear" style="border:0;color:#A1A1A8">' + t('Clear') + '</button><span class="kd-grow"></span>' +
      '<button data-a="pbulk" data-v="show">' + t('Show on website') + '</button><button data-a="pbulk" data-v="hide">' + t('Hide') + '</button><button class="w" data-a="pbprice">' + t('Change price') + '</button><button class="r" data-a="pbulk" data-v="delete">' + t('Delete') + '</button></div>' : '';
  }
  function bulkProducts(action, extra) {
    var ids = Object.keys(S.p.sel).filter(function (k) { return S.p.sel[k]; });
    return api('products/bulk', { method: 'POST', body: Object.assign({ ids: ids, action: action }, extra || {}) }).then(function (r) {
      toast(r.updated + ' ' + t('products updated')); S.p.sel = {}; renderPBulk(); loadProducts(true);
    }).catch(fail);
  }
  function priceModal() {
    var n = Object.keys(S.p.sel).filter(function (k) { return S.p.sel[k]; }).length;
    var close = modal('<h3>' + t('Change price') + '</h3><p class="kd-sub" style="margin:-6px 0 0">' + n + ' ' + t('products, including all their sizes and options.') + '</p>' +
      '<div class="kd-seg sq" id="kd-bpdir" style="display:flex"><button type="button" class="on" data-v="up" style="flex:1;justify-content:center">' + t('Increase') + '</button><button type="button" data-v="down" style="flex:1;justify-content:center">' + t('Decrease') + '</button></div>' +
      '<div class="kd-row" style="flex-wrap:nowrap;gap:8px"><input type="number" name="value" min="0" step="any" placeholder="10" required style="flex:1"><div class="kd-seg sq" id="kd-bpby"><button type="button" class="on" data-v="percent">%</button><button type="button" data-v="amount">' + esc(CUR) + '</button></div></div>' +
      '<p class="kd-note">' + ico('alert', 15, 2) + '<span>' + t('Regular prices change. A sale price that would be higher than the new price is removed.') + '</span></p>' +
      '<div class="kd-row" style="justify-content:flex-end"><button type="button" class="kd-btn" data-close>' + t('Cancel') + '</button><button type="submit" class="kd-btn primary">' + t('Change prices') + '</button></div>',
      function (fd, done) {
        var dir = root.querySelector('#kd-bpdir .on').dataset.v, by = root.querySelector('#kd-bpby .on').dataset.v;
        bulkProducts('price', { mode: dir, by: by, value: fd.get('value') }).then(done);
        return false;
      });
    var m = root.querySelector('.kd-modal'); setTimeout(function () { pills(m); }, 30);
    m.querySelectorAll('#kd-bpdir button, #kd-bpby button').forEach(function (b) { b.addEventListener('click', function () { segSet(b.parentNode, b); }); });
    return close;
  }

  /* ================= EVENTS ================= */
  var ACT = {
    menu: function () { root.querySelector('.kd-shell').classList.toggle('menu'); },
    dper: function (el) { S.dash.period = el.dataset.v; segSet(el.parentNode, el); loadDash(); },
    otab: function (el) { S.o.tab = el.dataset.v; segSet(el.parentNode, el); history.replaceState(null, '', '#/orders/' + (S.o.tab === 'all' ? '' : S.o.tab)); loadOrders(true); },
    odd: function (el) { S.o.dd = S.o.dd === el.dataset.v ? null : el.dataset.v; renderOFilters(); },
    odate: function (el) { S.o.date = el.dataset.v; if (S.o.date !== 'custom') { S.o.dd = null; loadOrders(true); } renderOFilters(); },
    ocustom: function () { S.o.from = (document.getElementById('kd-from') || {}).value || ''; S.o.to = (document.getElementById('kd-to') || {}).value || ''; S.o.dd = null; renderOFilters(); loadOrders(true); },
    opay: function (el) { S.o.pay = el.dataset.v; S.o.dd = null; renderOFilters(); loadOrders(true); },
    oarea: function (el) { S.o.area = el.dataset.v; renderOFilters(); },
    omreset: function () { S.o.area = ''; S.o.min = ''; S.o.max = ''; S.o.note = false; S.o.dd = null; renderOFilters(); loadOrders(true); },
    omapply: function () { S.o.min = document.getElementById('kd-min').value; S.o.max = document.getElementById('kd-max').value; S.o.note = document.getElementById('kd-note').checked; S.o.dd = null; renderOFilters(); loadOrders(true); },
    osel: function (el) { S.o.sel[el.dataset.id] = el.checked; el.closest('tr').classList.toggle('sel', el.checked); renderBulk(); },
    oselall: function (el) { S.o.sel = {}; if (el.checked) S.o.rows.forEach(function (r) { S.o.sel[r.id] = true; }); renderOrders(); },
    oclear: function () { S.o.sel = {}; renderOrders(); },
    omenu: function (el) { S.o.menu = S.o.menu === +el.dataset.id ? null : +el.dataset.id; renderOrders(); },
    ost: function (el) { setOrderStatus(el.dataset.id, el.dataset.v); },
    appinstall: function () {
      var ev = S.installEv; if (!ev) return;
      ev.prompt(); (ev.userChoice || Promise.resolve({})).then(function (c) { if (c.outcome === 'accepted') { S.installEv = null; renderHead(); if (S.set && S.set.sec === 'general') renderSec(); } });
    },
    deskon: function () { Notification.requestPermission().then(function () { renderSec(); }); },
    obulk: function (el) { bulkStatus(el.dataset.v); },
    oexport: exportOrders,
    onote: function (el) {
      var tEl = document.getElementById('kd-note-t'), c = document.getElementById('kd-note-c');
      if (!tEl.value.trim()) return toast('Write a note first.', true);
      api('orders/' + el.dataset.id + '/note', { method: 'POST', body: { note: tEl.value, customer: c && c.checked } }).then(function () { toast('Note added'); pageOrder(el.dataset.id, true); }).catch(fail);
    },
    ptab: function (el) { S.p.tab = el.dataset.v; segSet(el.parentNode, el); loadProducts(true); },
    pview: function (el) { S.p.view = el.dataset.v; segSet(el.parentNode, el); renderProducts(); },
    pcatdd: function () { S.p.dd = !S.p.dd; renderPCat(); },
    pcat: function (el) { S.p.cat = el.dataset.v; S.p.dd = false; renderPCat(); loadProducts(true); },
    pvis: function (el) {
      var on = !el.classList.contains('on'); el.classList.toggle('on', on); el.setAttribute('aria-checked', on);
      api('products/' + el.dataset.id + '/visibility', { method: 'POST', body: { visible: on } }).then(function () { toast(on ? 'Showing on your website' : 'Hidden from your website'); }).catch(function (e) { el.classList.toggle('on', !on); fail(e); });
    },
    pdel: function (el) {
      confirmBox('Delete this product?', 'It moves to the WordPress trash, so you can restore it later.', 'Delete', true).then(function (ok) {
        if (!ok) return; api('products/' + el.dataset.id, { method: 'DELETE' }).then(function () { toast('Moved to trash'); S.p.rows = S.p.rows.filter(function (r) { return r.id !== +el.dataset.id; }); renderProducts(); }).catch(fail);
      });
    },
    petab: function (el) { S.pe._tab = el.dataset.v; peKeep(renderPE); },
    pesched: function (el) { S.pe._sched = el.dataset.v === '1'; if (!S.pe._sched) { S.pe.saleFrom = ''; S.pe.saleTo = ''; } peKeep(renderPE); },
    peflip: function (el) { var k = el.dataset.k; S.pe[k] = !S.pe[k]; el.classList.toggle('on', S.pe[k]); el.setAttribute('aria-checked', S.pe[k]); },
    plinkadd: function (el) { var k = el.dataset.k, x = JSON.parse(el.dataset.p); S.pe[k] = (S.pe[k] || []).concat([x]); peKeep(renderPE); var i = root.querySelector('[data-plink="' + k + '"]'); if (i) i.focus(); },
    plinkdel: function (el) { var k = el.dataset.k, id = +el.dataset.id; S.pe[k] = (S.pe[k] || []).filter(function (x) { return x.id !== id; }); peKeep(renderPE); },
    ptagadd: function (el) { if (S.pe.tags.indexOf(el.dataset.v) < 0) S.pe.tags.push(el.dataset.v); peKeep(renderPE); },
    ptagdel: function (el) { S.pe.tags.splice(+el.dataset.i, 1); peKeep(renderPE); },
    pedladd: function () { S.pe.downloads.push({ id: '', name: '', file: '' }); peKeep(renderPE); },
    pedldel: function (el) { S.pe.downloads.splice(+el.dataset.i, 1); peKeep(renderPE); },
    pedlpick: function (el) {
      if (!window.wp || !wp.media) return toast(t('Media Library is not available here.'), true);
      var i = +el.dataset.i, f = wp.media({ title: t('Choose file'), multiple: false, button: { text: t('Use this file') } });
      f.on('select', function () { var a = f.state().get('selection').first().toJSON(); var d = S.pe.downloads[i]; d.file = a.url; if (!d.name) d.name = a.title || a.filename || ''; peKeep(renderPE); });
      f.open();
    },
    petype: function (el) { S.pe.type = el.dataset.v; if (S.pe.type === 'variable' && !S.pe.options.length) S.pe.options = [{ name: t('Size') === 'Size' ? 'Size' : t('Size'), values: [] }]; renderPE(); },
    usflip: function (el) { var x = B.unitSets[+el.dataset.i]; x.on = !x.on; usSave(true); renderSec(); },
    usdel: function (el) { B.unitSets.splice(+el.dataset.i, 1); usSave(true); renderSec(); },
    usvdel: function (el) { B.unitSets[+el.dataset.i].values.splice(+el.dataset.j, 1); usSave(true); renderSec(); },
    usadd: function () { B.unitSets.push({ id: '', name: t('New set'), option: t('Size'), on: true, values: [] }); renderSec(); var f = root.querySelector('[data-usname="' + (B.unitSets.length - 1) + '"]'); if (f) { f.focus(); f.select(); } },
    usreset: function () { confirmBox(t('Restore default sets?'), t('Your own sets and values are replaced with the ready-made ones.'), t('Restore')).then(function (ok) { if (!ok) return; api('unit-sets', { method: 'POST', body: { sets: [] } }).then(function () { location.reload(); }); }); },
    poval: function (el) { var o = S.pe.options[+el.dataset.i]; if (o.values.indexOf(el.dataset.v) < 0) o.values.push(el.dataset.v); rebuildVariants(); renderPE(); },
    povall: function (el) { var o = S.pe.options[+el.dataset.i], st = setOf(o); if (st) st.values.forEach(function (v) { if (o.values.indexOf(v) < 0) o.values.push(v); }); rebuildVariants(); renderPE(); },
    poadd: function (el) { if (S.pe.options.length >= 3) return; S.pe.options.push({ name: el.dataset.v ? t(el.dataset.v) : '', values: [], set: el.dataset.set || '' }); rebuildVariants(); renderPE(); var i = S.pe.options.length - 1, f = root.querySelector(el.dataset.v ? '[data-ov="' + i + '"]' : '[data-on="' + i + '"]'); if (f) f.focus(); },
    podel: function (el) { var i = +el.dataset.i; S.pe.options.splice(i, 1); S.pe.variants.forEach(function (v) { v.vals.splice(i, 1); }); S.pe.removed = []; rebuildVariants(); renderPE(); },
    povdel: function (el) { var o = S.pe.options[+el.dataset.i]; o.values.splice(+el.dataset.j, 1); rebuildVariants(); renderPE(); },
    pvdel: function (el) { var v = S.pe.variants[+el.dataset.i]; var opts = S.pe.options.filter(function (o) { return o.name.trim() && o.values.length; }); S.pe.removed.push(vkey(S.pe.options.map(function (o, i) { return opts.indexOf(o) > -1 ? v.vals[i] : null; }).filter(function (x) { return x !== null; }))); rebuildVariants(); renderPE(); },
    pvrestore: function () { S.pe.removed = []; rebuildVariants(); renderPE(); },
    pvall: function () { var pr = document.getElementById('kd-fa-price').value, sa = document.getElementById('kd-fa-sale').value, stv = document.getElementById('kd-fa-stock').value; S.pe.variants.forEach(function (v) { if (pr !== '') v.price = pr; if (sa !== '') v.sale = sa; if (stv !== '') v.stock = stv; }); renderPE(); toast(t('Applied to all combinations')); },
    peup: function (el) {
      var main = el.dataset.t === 'main';
      pickFiles(!main, function (files) { uploadPhotos(main ? [files[0]] : files, function (list) { addPhotos(list, main); }); });
    },
    pemaindel: function () { S.pe.imageId = 0; S.pe.imageUrl = ''; renderPE(); },
    pegmain: function (el) {
      var i = +el.dataset.i, g = S.pe.gallery[i], old = S.pe.imageId ? { id: S.pe.imageId, url: S.pe.imageUrl } : null;
      S.pe.imageId = g.id; S.pe.imageUrl = g.url; S.pe.gallery.splice(i, 1); if (old) S.pe.gallery.unshift(old); renderPE();
    },
    pdup: function (el) {
      api('products/' + el.dataset.id + '/duplicate', { method: 'POST' }).then(function (r) { toast(t('Copy made as a draft')); go('products/' + r.id); }).catch(fail);
    },
    ocopy: function () {
      var o = S.od; if (!o) return;
      var txt = [o.name, o.phone, o.address, o.items.map(function (i) { return i.name + (i.meta ? ' (' + i.meta + ')' : '') + ' x' + i.qty; }).join(', '), t('Total') + ': ' + money(o.total) + (o.paid ? ' (' + t('Paid') + ')' : ' (' + t('Collect') + ' ' + money(o.total) + ')'), o.customerNote ? 'Note: ' + o.customerNote : ''].filter(Boolean).join('\n');
      var ok = function () { toast(t('Order details copied')); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, function () { legacyCopy(txt); ok(); }); else { legacyCopy(txt); ok(); }
    },
    ilogo: function () { pickLogoFile('invoice'); },
    ilogolib: function () { mediaPick(false, function (sel) { cropLogo(sel[0].url, 'invoice'); }); },
    ilogodel: function () { S.settings.invoice_logo_url = ''; saveSetting('invoice_logo_id', 0); },
    slogolib: function () { mediaPick(false, function (sel) { cropLogo(sel[0].url, 'panel'); }); },
    pemain: function () { mediaPick(false, function (sel) { addPhotos(sel.map(function (x) { return { id: x.id, url: (x.sizes && (x.sizes.medium || x.sizes.full) || {}).url || x.url }; }), true); }); },
    pegal: function () { mediaPick(true, function (sel) { addPhotos(sel.map(function (x) { return { id: x.id, url: (x.sizes && (x.sizes.medium || x.sizes.full) || {}).url || x.url }; }), false); }); },
    pegdel: function (el) { S.pe.gallery.splice(+el.dataset.i, 1); renderPE(); },
    pesave: function (el) { savePE(el.dataset.v); },
    pnewcat: function () {
      modal('<h3>New category</h3><label class="kd-field">Name<input type="text" name="name" required></label><div class="kd-row" style="justify-content:flex-end"><button type="button" class="kd-btn" data-close>Cancel</button><button class="kd-btn primary" type="submit">Add</button></div>', function (fd) {
        api('categories', { method: 'POST', body: { name: fd.get('name') } }).then(function (c) { S.pe.allCats.push({ id: c.id, name: c.name }); S.pe.cats.push(c.id); renderPE(); toast('Category added'); }).catch(fail);
      });
    },
    ctab: function (el) { S.c.tab = el.dataset.v; segSet(el.parentNode, el); loadCustomers(true); },
    corders: function (el, e) { e.preventDefault(); S.o = Object.assign(S.o || {}, { search: el.dataset.q }); go('orders'); },
    cexport: function () {
      toast(t('Preparing CSV…'));
      var all = [], page = 1;
      var next = function () { return api('customers', { params: { tab: S.c.tab, search: S.c.search, page: page } }).then(function (r) { all = all.concat(r.customers); if (r.hasMore && page < 50) { page++; return next(); } }); };
      next().then(function () { csvDownload([['Name', 'Phone', 'Email', 'City', 'Orders', 'Spent', 'Last order']].concat(all.map(function (x) { return [x.name, x.phone, x.email, x.city, x.orders, x.spent, x.last ? new Date(x.last * 1000).toISOString().slice(0, 10) : '']; })), 'customers-' + new Date().toISOString().slice(0, 10) + '.csv'); }).catch(fail);
    },
    stpick: function (el) { openStMenu(el); },
    ipcall: function (el) {
      if (el.disabled) return;
      var lbl = el.innerHTML; el.disabled = true; el.innerHTML = '<span class="kd-spin"></span>' + (el.classList.contains('kd-btn') ? t('Calling…') : '');
      api('call', { method: 'POST', body: { phone: el.dataset.phone } }).then(function (r) {
        toast(r.ext ? t('Pick up your phone') + ' (' + t('ext.') + ' ' + r.ext + ') — ' + t('calling') + ' ' + (el.dataset.name || r.number) : t('Calling') + ' ' + (el.dataset.name || r.number));
      }).catch(fail).then(function () { el.disabled = false; el.innerHTML = lbl; });
    },
    sndplay: function (el) { playSound(el.dataset.v); },
    sndset: function (el) { S.settings.order_sound_name = el.dataset.v; saveSetting('order_sound_name', el.dataset.v, false); playSound(el.dataset.v); renderSec(); },
    sndup: function () {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/ogg,audio/mp4,audio/x-m4a,.mp3,.wav,.ogg,.m4a';
      inp.onchange = function () {
        var f = inp.files[0]; if (!f) return;
        if (f.size > 1024 * 1024) return toast(t('This file is over 1 MB. Choose a shorter sound.'), true);
        var fd = new FormData(); fd.append('file', f, f.name); toast(t('Uploading sound…'));
        fetch(B.rest + 'sound', { method: 'POST', credentials: 'same-origin', headers: { 'X-WP-Nonce': B.nonce }, body: fd })
          .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || 'Upload failed.'); return j; }); })
          .then(function (res) { S.settings = res; renderSec(); playSound('custom'); toast(t('Sound saved')); }).catch(fail);
      };
      inp.click();
    },
    snddel: function () { api('sound', { method: 'DELETE' }).then(function (res) { S.settings = res; renderSec(); }).catch(fail); },
    stset: function (el) {
      var id = el.dataset.id, st = el.dataset.v; closeStMenu();
      if (id === 'bulk') return bulkStatus(st);
      var cur = (S.o && S.o.rows.find(function (x) { return String(x.id) === id; })) || S.od;
      if (cur && cur.status === st) return;
      setOrderStatus(+id, st);
    },
    itab: function (el) { S.inv.tab = el.dataset.v; renderInv(); },
    ifil: function (el) { S.inv.f = el.dataset.v; S.inv.tab = 'stock'; renderInv(); },
    imove: function (el) { stockSheet(el.dataset.v, el.dataset.id ? +el.dataset.id : 0); },
    mvadd: function (el) { var id = +el.dataset.id; if (!S.mv.lines.some(function (l) { return l.id === id; })) { var r = S.inv.d.rows.find(function (x) { return x.id === id; }); S.mv.lines.push({ id: id, qty: '', cost: (r && r.cost) || '' }); } var q = document.getElementById('kd-mvq'); if (q) q.value = ''; mvSearch(''); renderMvLines(); var inp = root.querySelector('[data-mvq="' + S.mv.lines.findIndex(function (l) { return l.id === id; }) + '"]'); if (inp) inp.focus(); },
    mvdel: function (el) { S.mv.lines.splice(+el.dataset.v, 1); renderMvLines(); },
    istep: function (el) { var r = S.inv.d.rows.find(function (x) { return x.id === +el.dataset.id; }); var cur = S.inv.dirty[r.id] != null ? S.inv.dirty[r.id] : r.stock; var v = Math.max(0, cur + (+el.dataset.v)); if (v === r.stock) delete S.inv.dirty[r.id]; else S.inv.dirty[r.id] = v; renderInv(); },
    ireset: function () { S.inv.dirty = {}; renderInv(); },
    isave: function () {
      var items = Object.keys(S.inv.dirty).map(function (k) { return { id: +k, stock: S.inv.dirty[k] }; });
      api('inventory', { method: 'POST', body: { items: items } }).then(function (r) { toast(r.updated + ' stock levels saved to WooCommerce'); PAGES.inventory(); }).catch(fail);
    },
    mper: function (el) { S.m.period = el.dataset.v; segSet(el.parentNode, el); loadMoney(); },
    madd: function () {
      modal('<h3>Add expense</h3><label class="kd-field">What was it for?<input type="text" name="label" placeholder="e.g. Facebook ads" required></label><label class="kd-field">Amount (' + esc(CUR) + ')<input type="number" name="amount" min="1" step="any" required></label><label class="kd-field">Date<input type="date" name="date" value="' + new Date().toISOString().slice(0, 10) + '"></label><div class="kd-row" style="justify-content:flex-end"><button type="button" class="kd-btn" data-close>Cancel</button><button class="kd-btn primary" type="submit">Add expense</button></div>', function (fd) {
        api('expenses', { method: 'POST', body: { label: fd.get('label'), amount: fd.get('amount'), date: fd.get('date') } }).then(function () { toast('Expense added'); loadMoney(); }).catch(fail);
      });
    },
    mdel: function (el) { api('expenses/' + el.dataset.id, { method: 'DELETE' }).then(function () { toast('Expense removed'); loadMoney(); }).catch(fail); },
    ssec: function (el) { closePicker(false); S.set.sec = el.dataset.v; S.set.invEdit = null; root.querySelectorAll('.kd-setnav button').forEach(function (b) { b.classList.toggle('on', b === el); }); history.replaceState(null, '', '#/settings/' + S.set.sec); renderSec(); },
    sset: function (el) { if (!B.canSettings) return; saveSetting(el.dataset.k, el.dataset.v); if (el.dataset.k === 'lang') { renderHead(); PAGES.settings(); } },
    sflip: function (el) { var k = el.dataset.k; saveSetting(k, !S.settings[k]); },
    slogo: function () { pickLogoFile('panel'); },
    orefund: function () { if (S.od) refundOrder(S.od); },
    oeq: function (el) { var list = el.dataset.new === '1' ? S.oe.add : S.oe.items, x = list[+el.dataset.i]; x.qty = Math.max(el.dataset.new === '1' ? 1 : 0, x.qty + (+el.dataset.v)); renderOE(); },
    oerm: function (el) { if (el.dataset.new === '1') S.oe.add.splice(+el.dataset.i, 1); else S.oe.items[+el.dataset.i].qty = 0; renderOE(); },
    oeundo: function (el) { var x = S.oe.items[+el.dataset.i]; x.qty = x.orig || 1; renderOE(); },
    oeadd: function (el) { var pr = JSON.parse(el.dataset.p), ex = S.oe.add.find(function (x) { return x.id === pr.id; }); if (ex) ex.qty++; else S.oe.add.push({ id: pr.id, name: pr.name, price: pr.price, image: pr.image, qty: 1, meta: '' }); S.oe.q = ''; renderOE(); },
    oesave: function () { saveOE(); },
    cpnew: function () { couponForm(); },
    cpedit: function (el) { couponForm(S.cp.list.find(function (c) { return c.id === +el.dataset.id; })); },
    cpdel: function (el) { confirmBox(t('Delete this coupon?'), t('Customers won’t be able to use it any more. It moves to the WordPress trash.'), t('Delete'), true).then(function (ok) { if (ok) api('coupons/' + el.dataset.id, { method: 'DELETE' }).then(function () { toast(t('Coupon deleted')); PAGES.coupons(); }).catch(fail); }); },
    cpflip: function (el) { var c = S.cp.list.find(function (x) { return x.id === +el.dataset.id; }); var on = !c.active; el.classList.toggle('on', on); api('coupons', { method: 'POST', body: Object.assign({}, c, { active: on }) }).then(function (r) { Object.assign(c, r); toast(on ? t('Coupon turned on') : t('Coupon turned off')); renderCoupons(); }).catch(function (e) { el.classList.toggle('on', !on); fail(e); }); },
    cptab: function (el) { S.cp.tab = el.dataset.v; renderCoupons(); },
    cpenable: function () { api('coupons/enable', { method: 'POST' }).then(function () { S.cp.enabled = true; renderCoupons(); toast(t('Coupons turned on')); }).catch(fail); },
    cpcopy: function (el) { var v = el.dataset.v; if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(v); else legacyCopy(v); toast(t('Code copied') + ': ' + v); },
    rpp: function (el) { S.rp.p = el.dataset.v; PAGES.reports(); },
    rpgo: function () { S.rp.from = document.getElementById('kd-rpf').value; S.rp.to = document.getElementById('kd-rpt').value; if (!S.rp.from || !S.rp.to) return toast(t('Pick both dates.'), true); PAGES.reports(); },
    rpcsv: function () { reportCsv(); },
    psel: function (el) { S.p.sel[el.dataset.id] = el.checked; el.closest('tr').classList.toggle('sel', el.checked); renderPBulk(); },
    pselall: function (el) { S.p.sel = {}; if (el.checked) S.p.rows.forEach(function (r) { S.p.sel[r.id] = true; }); renderProducts(); renderPBulk(); },
    pbclear: function () { S.p.sel = {}; renderProducts(); renderPBulk(); },
    pbulk: function (el) {
      var a = el.dataset.v, n = Object.keys(S.p.sel).filter(function (k) { return S.p.sel[k]; }).length;
      if (a === 'delete') return confirmBox(t('Delete') + ' ' + n + ' ' + t('products?'), t('They move to the WordPress trash, so you can restore them later.'), t('Delete'), true).then(function (ok) { if (ok) bulkProducts('delete'); });
      bulkProducts(a);
    },
    pbprice: function () { priceModal(); },
    notif: function () { S.nOpen = !S.nOpen; renderHead(); if (S.nOpen) { setTimeout(function () { pills(document.getElementById('kd-head')); }, 0); loadNotifs().then(function () { if (S.nOpen) { renderHead(); pills(document.getElementById('kd-head')); } }); } },
    ntab: function (el) { S.nTab = el.dataset.v; renderHead(); pills(document.getElementById('kd-head')); },
    nall: function () { api('notifications/read', { method: 'POST', body: { all: true } }).then(function (r) { S.nItems = r.items; S.nUnread = r.unread; renderHead(); pills(document.getElementById('kd-head')); }).catch(fail); },
    nopen: function (el) { S.nOpen = false; var n = (S.nItems || []).find(function (x) { return x.id === el.dataset.id; }); if (n && n.unread) { n.unread = false; S.nUnread = Math.max(0, S.nUnread - 1); api('notifications/read', { method: 'POST', body: { ids: [n.id] } }).catch(function () {}); } renderHead(); },
    sreset: function () {
      confirmBox('Reset panel settings?', 'Colours, invoice design and options go back to default. Store name, logo, orders and products are not touched.', 'Reset', true).then(function (ok) {
        if (!ok) return; api('settings/reset', { method: 'POST' }).then(function (r) { S.settings = r; applyTheme(); renderSide(); renderHead(); PAGES.settings(); toast('Settings reset'); }).catch(fail);
      });
    },
    pdf: function (el) { if (S.o) S.o.menu = null; var m = root.querySelector('.kd-rowmenu'); if (m) m.remove(); downloadPdf(el.dataset.ids, el.closest('.kd-rowmenu') ? null : el); },
    cpick: function (el) { if (root.querySelector('.kd-cpick')) return closePicker(); openPicker(el); },
    slogodel: function () { S.settings.logo_url = ''; saveSetting('logo_id', 0); },
    iedit: function (el) { S.set.invEdit = el.dataset.v; renderSec(); },
    iback: function () { S.set.invEdit = null; renderSec(); },
    iuse: function (el) { S.set.invEdit = null; saveSetting('invoice_tpl', el.dataset.v); toast('Invoice design saved'); },
    ishow: function (el) { var sh = Object.assign({}, S.settings.invoice_show); sh[el.dataset.k] = !sh[el.dataset.k]; saveSetting('invoice_show', sh); },
    xlang: function (el) { S.setupState.lang = el.dataset.v; segSet(el.parentNode, el); },
    xacc: function (el) { S.setupState.accent = el.dataset.v; S.setupState.name = document.getElementById('kd-sname').value; S.setupDraw(); }
  };

  root.addEventListener('click', function (e) {
    if (e.target.classList && e.target.classList.contains('kd-shell')) e.target.classList.remove('menu');
    if (S.nOpen && !e.target.closest('.kd-notif') && !e.target.closest('[data-a="notif"]')) { S.nOpen = false; renderHead(); }
    var el = e.target.closest('[data-a]');
    // Close open menus when clicking elsewhere.
    if (S.stOpen && !e.target.closest('.kd-stmenu') && !e.target.closest('[data-a="stpick"]')) closeStMenu();
    if (!e.target.closest('.kd-pop') && !e.target.closest('[data-a="odd"],[data-a="omenu"],[data-a="pcatdd"]')) {
      if (S.o && (S.o.dd || S.o.menu)) { var hadDd = S.o.dd, hadM = S.o.menu; S.o.dd = null; S.o.menu = null; if (hadDd) renderOFilters(); if (hadM) renderOrders(); }
      if (S.p && S.p.dd) { S.p.dd = false; renderPCat(); }
    }
    if (!el || !ACT[el.dataset.a]) return;
    if (el.tagName === 'BUTTON' && el.type !== 'submit') e.preventDefault();
    if (el.tagName === 'INPUT' && el.type === 'checkbox') { ACT[el.dataset.a](el, e); return; }
    ACT[el.dataset.a](el, e);
  });
  root.addEventListener('keydown', function (e) {
    var el = e.target;
    if (el.dataset && el.dataset.usv != null && e.key === 'Enter') { e.preventDefault(); var v = el.value.trim(), us = B.unitSets[+el.dataset.usv]; if (v && us.values.indexOf(v) < 0) { us.values.push(v); usSave(true); } renderSec(); var nf = root.querySelector('[data-usv="' + el.dataset.usv + '"]'); if (nf) nf.focus(); return; }
    if (el.dataset && el.dataset.ptag && (e.key === 'Enter' || e.key === ',')) { e.preventDefault(); el.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (x) { if (S.pe.tags.indexOf(x) < 0) S.pe.tags.push(x); }); peKeep(renderPE); var ti = root.querySelector('[data-ptag]'); if (ti) ti.focus(); return; }
    if (el.dataset && el.dataset.plink && e.key === 'Enter') { e.preventDefault(); var fr = root.querySelector('[data-plres="' + el.dataset.plink + '"] [data-a="plinkadd"]'); if (fr) fr.click(); return; }
    if (el.id === 'kd-mvq' && e.key === 'Enter') { e.preventDefault(); var first = root.querySelector('#kd-mvres [data-a="mvadd"]'); if (first) first.click(); return; }
    if (el.dataset && el.dataset.ov != null) {
      if (e.key === 'Enter') { e.preventDefault(); if (el.value.trim()) addOptionValue(+el.dataset.ov, el.value); }
      else if (e.key === 'Backspace' && !el.value) { var o = S.pe.options[+el.dataset.ov]; if (o && o.values.length) { o.values.pop(); rebuildVariants(); renderPE(); var f = root.querySelector('[data-ov="' + el.dataset.ov + '"]'); if (f) f.focus(); } }
    }
    if (el.dataset && el.dataset.on != null && e.key === 'Enter') { e.preventDefault(); var nx = root.querySelector('[data-ov="' + el.dataset.on + '"]'); if (nx) nx.focus(); }
  });
  root.addEventListener('focusout', function (e) {
    var el = e.target;
    if (el.dataset && el.dataset.ov != null && el.value.trim()) { var i = +el.dataset.ov, v = el.value; setTimeout(function () { if (S.pe && S.pe.options[i]) addOptionValue(i, v); }, 0); }
    if (el.id === 'kd-oepick') setTimeout(function () { var b = document.getElementById('kd-oepickres'); if (b && !b.contains(document.activeElement)) b.innerHTML = ''; }, 200);
  });
  root.addEventListener('dragover', function (e) { var z = e.target.closest('#kd-photos'); if (z) { e.preventDefault(); z.classList.add('drop'); } });
  root.addEventListener('dragleave', function (e) { var z = e.target.closest('#kd-photos'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('drop'); });
  root.addEventListener('drop', function (e) { var z = e.target.closest('#kd-photos'); if (!z) return; e.preventDefault(); z.classList.remove('drop'); uploadPhotos(e.dataTransfer.files, function (list) { addPhotos(list, false); }); });
  root.addEventListener('dblclick', function (e) { var c = e.target.closest('[data-dbl]'); if (c) { S.set.invEdit = c.dataset.dbl; renderSec(); } });
  root.addEventListener('mouseover', function (e) { var s = e.target.closest('[data-seg]'); if (s) donutHover(s.dataset.seg); });
  root.addEventListener('mouseout', function (e) { var s = e.target.closest('[data-seg]'); if (s && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('[data-seg]'))) donutHover(null); });

  var oSearch = debounce(function (v) { S.o.search = v; loadOrders(true); }, 350);
  var pSearch = debounce(function (v) { S.p.search = v; loadProducts(true); }, 350);
  var cSearch = debounce(function (v) { S.c.search = v; loadCustomers(true); }, 350);
  var gSearch = debounce(globalSearch, 250);
  var iSearch = debounce(function () { renderInv(); }, 200);
  root.addEventListener('input', function (e) {
    var el = e.target;
    if (el.id === 'kd-osearch') return oSearch(el.value);
    if (el.id === 'kd-psearch') return pSearch(el.value);
    if (el.id === 'kd-csearch') return cSearch(el.value);
    if (el.id === 'kd-q') return gSearch(el.value);
    if (el.dataset.rte) { S.pe[el.dataset.rte] = rteClean(el.innerHTML); var src = el.parentNode.querySelector('.kd-rtsrc'); if (src) src.value = S.pe[el.dataset.rte]; return; }
    if (el.dataset.plink) { plinkFind(el); return; }
    if (el.dataset.dl) { S.pe.downloads[+el.dataset.dl][el.dataset.dk] = el.value; return; }
    if (el.dataset.pe) { S.pe[el.dataset.pe] = el.type === 'checkbox' ? el.checked : el.value; if (el.classList.contains('kd-rtsrc')) { var ar = el.parentNode.querySelector('.kd-rtarea'); if (ar) ar.innerHTML = rteSafe(el.value); } return; }
    if (el.dataset.pv) { S.pe.variants[+el.dataset.pv][el.dataset.k] = el.value; return; }
    if (el.dataset.on) { S.pe.options[+el.dataset.on].name = el.value; return; }
    if (el.dataset.ov && el.value.indexOf(',') > -1) { addOptionValue(+el.dataset.ov, el.value); return; }
    if (el.dataset.oe) { S.oe[el.dataset.oe] = el.value; if (el.dataset.oe === 'shipping' || el.dataset.oe === 'discount') oeRefreshTotals(); return; }
    if (el.dataset.oePrice) { S.oe.items[+el.dataset.oePrice].price = el.value; oeRefreshTotals(); var row = el.closest('.kd-oerow'), x = S.oe.items[+el.dataset.oePrice]; if (row) row.querySelector('b.kd-num').textContent = money((+x.price || 0) * x.qty); return; }
    if (el.id === 'kd-oepick') { S.oe.q = el.value; return oePickSearch(el.value); }
    if (el.id === 'kd-cpq') { S.cp.q = el.value; var pos = el.selectionStart; renderCoupons(); var q = document.getElementById('kd-cpq'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (e2) {} } return; }
    if (el.dataset.usname != null) { B.unitSets[+el.dataset.usname].name = el.value; return usSave(); }
    if (el.dataset.usopt != null) { B.unitSets[+el.dataset.usopt].option = el.value; return usSave(); }
    if (el.dataset.usv != null && el.value.indexOf(',') > -1) { var us = B.unitSets[+el.dataset.usv]; el.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (v) { if (us.values.indexOf(v) < 0) us.values.push(v); }); usSave(true); renderSec(); var nf = root.querySelector('[data-usv="' + el.dataset.usv + '"]'); if (nf) nf.focus(); return; }
    if (el.id === 'kd-isearch') { S.inv.q = el.value; return iSearch(); }
    if (el.id === 'kd-mvq') return mvSearch(el.value);
    if (el.dataset.mvq != null) { S.mv.lines[+el.dataset.mvq].qty = el.value; return; }
    if (el.dataset.mvc != null) { S.mv.lines[+el.dataset.mvc].cost = el.value; return; }
    if (el.dataset.inv) { var r = S.inv.d.rows.find(function (x) { return x.id === +el.dataset.inv; }); var v = Math.max(0, parseInt(el.value, 10) || 0); if (v === r.stock) delete S.inv.dirty[r.id]; else S.inv.dirty[r.id] = v; return; }
    if (el.dataset.s) {
      var k = el.dataset.s, val = el.type === 'number' ? (parseInt(el.value, 10) || 0) : el.value;
      var live = el.type === 'color';
      saveSetting(k, val, false);
      if (S.set.sec === 'invoices' && S.set.invEdit) { var pp = document.getElementById('kd-ipaper'); if (pp) pp.firstChild.innerHTML = window.KDInvoice.render(invData({ tpl: S.set.invEdit })); }
      if (k === 'store_name') renderSide();
    }
  });
  /* rich text toolbar */
  root.addEventListener('mousedown', function (e) {
    var b = e.target.closest && e.target.closest('[data-rte-cmd]'); if (!b) return;
    e.preventDefault();
    var wrap = b.closest('.kd-rte'), area = wrap.querySelector('.kd-rtarea'), src = wrap.querySelector('.kd-rtsrc'), cmd = b.dataset.rteCmd;
    if (cmd === 'code') {
      var on = !src.hidden; src.hidden = on; area.hidden = !on; b.classList.toggle('on', !on);
      wrap.querySelectorAll('.kd-rtb:not(.kd-rtcode)').forEach(function (x) { x.disabled = !on; });
      if (!on) { src.value = S.pe[area.dataset.rte] != null ? S.pe[area.dataset.rte] : src.value; src.focus(); } else { area.innerHTML = rteSafe(src.value); area.focus(); }
      return;
    }
    if (document.activeElement !== area) area.focus();
    if (cmd === 'createLink') { var u = window.prompt('Link address', 'https://'); if (!u || u === 'https://') return; document.execCommand('createLink', false, u); }
    else if (cmd === 'formatBlock') document.execCommand('formatBlock', false, '<' + b.dataset.rteVal + '>');
    else document.execCommand(cmd, false, null);
    area.dispatchEvent(new Event('input', { bubbles: true }));
  });
  root.addEventListener('paste', function (e) {
    var area = e.target.closest && e.target.closest('.kd-rtarea'); if (!area) return;
    var cd = e.clipboardData; if (!cd) return;
    var html = cd.getData('text/html');
    e.preventDefault();
    if (html) {
      var t = document.createElement('template'); t.innerHTML = rteSafe(html);
      t.content.querySelectorAll('meta,link,title,o\\:p').forEach(function (n) { n.remove(); });
      t.content.querySelectorAll('*').forEach(function (n) { ['style', 'class', 'id', 'lang', 'dir'].forEach(function (a) { n.removeAttribute(a); }); if (/^(SPAN|FONT)$/.test(n.tagName)) n.replaceWith.apply(n, Array.prototype.slice.call(n.childNodes)); });
      document.execCommand('insertHTML', false, t.innerHTML);
    } else document.execCommand('insertText', false, cd.getData('text/plain'));
  });
  root.addEventListener('change', function (e) {
    var el = e.target;
    if (el.dataset.pe) S.pe[el.dataset.pe] = el.type === 'checkbox' ? el.checked : el.value;
    if (el.dataset.pe && S.pe && (el.dataset.pere || (el.dataset.pe === 'stock' && S.pe._tab === 'inventory'))) peKeep(renderPE);
    if (el.dataset.pbrand) { var bid = +el.dataset.pbrand; S.pe.brands = el.checked ? S.pe.brands.concat([bid]) : S.pe.brands.filter(function (x) { return x !== bid; }); }
    if (el.dataset.pcat) { var id = +el.dataset.pcat; S.pe.cats = el.checked ? S.pe.cats.concat([id]) : S.pe.cats.filter(function (x) { return x !== id; }); }
    if (el.dataset.inv) renderInv();
    if (el.dataset.sndvol) { S.settings.order_sound_vol = +el.value; saveSetting('order_sound_vol', +el.value, false); playSound(); }
  });

  /* ---------- global search ---------- */
  function globalSearch(q) {
    var box = document.getElementById('kd-qres'); if (!box) return;
    if (!q || q.length < 2) { box.innerHTML = ''; return; }
    api('search', { params: { q: q } }).then(function (r) {
      var h = '';
      if (r.orders.length) h += '<div class="grp">' + t('Orders') + '</div>' + r.orders.map(function (o) { return '<a class="kd-mi" href="#/orders/' + o.id + '"><b>#' + esc(o.number) + '</b><span style="flex:1">' + esc(o.name) + '</span>' + status(o.status) + '</a>'; }).join('');
      if (r.products.length) h += '<div class="grp">' + t('Products') + '</div>' + r.products.map(function (p) { return '<a class="kd-mi" href="#/products/' + p.id + '">' + esc(p.name) + '<span class="kd-mut" style="margin-left:auto">' + priceLabel(p) + '</span></a>'; }).join('');
      if (r.customers.length) h += '<div class="grp">' + t('Customers') + '</div>' + r.customers.map(function (c) { return '<a class="kd-mi" href="#/orders" data-a="corders" data-q="' + esc(c.phone || c.name) + '">' + esc(c.name) + '<span class="kd-mut" style="margin-left:auto">' + esc(c.phone) + '</span></a>'; }).join('');
      box.innerHTML = '<div class="kd-pop kd-results">' + (h || '<div class="kd-empty" style="padding:20px">Nothing found for “' + esc(q) + '”</div>') + '</div>';
    }).catch(function () {});
  }
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { var q = document.getElementById('kd-q'); if (q) { e.preventDefault(); q.focus(); } }
    if (e.key === 'Escape') { if (S.stOpen) { closeStMenu(); return; } if (S.nOpen) { S.nOpen = false; renderHead(); } closePicker(); var b = document.getElementById('kd-qres'); if (b) b.innerHTML = ''; var m = root.querySelector('.kd-modal-bg'); if (m) m.click(); }
  });
  root.addEventListener('focusout', function (e) { if (e.target.id === 'kd-q') setTimeout(function () { var b = document.getElementById('kd-qres'); if (b && !b.contains(document.activeElement)) b.innerHTML = ''; }, 200); });
  window.addEventListener('hashchange', function () { closeStMenu(); var b = document.getElementById('kd-qres'); if (b) b.innerHTML = ''; if (S.nOpen) { S.nOpen = false; renderHead(); } route(); });
  if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  /* ---------- start ---------- */
  function start(fromSetup) {
    applyTheme();
    if (!S.settings.setup_done) return setup();
    S.latest = B.latest || 0; S.badge = B.unseen || 0;
    appSetup(); shell(); route(); refreshBadge(); loadNotifs(); poll();
    if (S.settings.splash !== false) splash();
  }
  /* Shared with app-ext.js (new screens: New sale, couriers, Google Sheets, incomplete orders…). */
  window.KDApp = {
    S: S, B: B, BN: BN, EXT: EXT, PAGES: PAGES, ACT: ACT, NAV: NAV, SECTIONS: SECTIONS, ST: ST, STAGE_OF: STAGE_OF, stLabel: stLabel, apiCouriers: apiCouriers, cstat: cstat,
    api: api, view: view, modal: modal, toast: toast, fail: fail, confirmBox: confirmBox, ico: ico, esc: esc, money: money, num: num, when: when, ago: ago, t: t,
    status: status, recBadge: recBadge, courierChip: courierChip, mainAction: mainAction, courierBtn: courierBtn, saveSetting: saveSetting, callBtn: callBtn, waBtn: waBtn, renderSide: renderSide, renderHead: renderHead, route: route, go: go,
    pills: pills, segSet: segSet, setRow: setRow, sw: sw, emptyState: emptyState, initials: initials, debounce: debounce, loading: loading, noWc: noWc,
    loadOrders: loadOrders, renderOrders: renderOrders, renderBulk: renderBulk, pageOrder: pageOrder, refreshBadge: refreshBadge, loadCustomers: loadCustomers,
    renderSec: renderSec, modOn: modOn, legacyCopy: legacyCopy, csvDownload: csvDownload, CUR: CUR
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { start(false); });
  else start(false);
})();
