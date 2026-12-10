/* KartDeck — Bangla for every screen.
   Many labels are written straight into the page. Rather than miss any, this file holds their
   Bangla and a small translator that swaps them as they appear (menus, modals, toasts, settings).
   Store data (product and customer names, notes, invoices) is never touched. */
(function () {
  'use strict';
  var K = window.KDApp; if (!K) return;

  Object.assign(K.BN, {
    /* Header, dashboard */
    'Menu': 'মেনু', 'Search': 'খুঁজুন', 'Sales chart': 'বিক্রির চার্ট', 'No orders in this period': 'এই সময়ে কোনো অর্ডার নেই', 'No sales in this period': 'এই সময়ে কোনো বিক্রি নেই',
    'Enter': 'এন্টার',
    /* New sale */
    'Scan a barcode or search a product. Counter sales finish at once; sales for delivery wait in Confirmed for the courier.': 'বারকোড স্ক্যান করুন বা প্রোডাক্ট খুঁজুন। কাউন্টারের বিক্রি সঙ্গে সঙ্গে শেষ হয়; ডেলিভারির বিক্রি কোরিয়ারের জন্য "কনফার্মড"-এ অপেক্ষা করে।',
    'Customer name': 'কাস্টমারের নাম', 'Home delivery': 'হোম ডেলিভারি', 'Send with a courier': 'কোরিয়ারে পাঠান', 'Tap a product to add it': 'যোগ করতে প্রোডাক্টে ট্যাপ করুন',
    'Cash': 'ক্যাশ', 'bKash': 'বিকাশ', 'Nagad': 'নগদ', 'Card': 'কার্ড', 'Bank transfer': 'ব্যাংক ট্রান্সফার', 'COD': 'ক্যাশ অন ডেলিভারি', 'Paid now': 'এখন পরিশোধ',
    'Product name, SKU or barcode…': 'প্রোডাক্টের নাম, SKU বা বারকোড…', 'Find product': 'প্রোডাক্ট খুঁজুন', 'Walk-in customer': 'সরাসরি আসা কাস্টমার', 'Payment': 'পেমেন্ট', 'Discount': 'ডিসকাউন্ট',
    /* Orders */
    'Search orders': 'অর্ডার খুঁজুন', 'Select all': 'সব বাছুন', 'Select order': 'অর্ডার বাছুন', 'More actions': 'আরও অপশন',
    'People who typed their phone number at checkout but did not place the order. Call them — many will still buy. They leave this list by themselves when they order.': 'যারা চেকআউটে ফোন নম্বর লিখেছেন কিন্তু অর্ডার করেননি। তাদের কল করুন — অনেকেই কিনবেন। অর্ডার করলে নিজে থেকেই এই তালিকা থেকে সরে যাবেন।',
    'No incomplete orders right now.': 'এখন কোনো অসম্পূর্ণ অর্ডার নেই।', 'Subtotal': 'সাবটোটাল', 'Activity & notes': 'কার্যক্রম ও নোট', 'Add a note': 'নোট লিখুন', 'Send to customer': 'কাস্টমারকে পাঠান', 'Add note': 'নোট যোগ করুন',
    'Delivery record': 'ডেলিভারির রেকর্ড', 'Payment & delivery': 'পেমেন্ট ও ডেলিভারি', 'Method': 'পদ্ধতি', 'Cash on delivery': 'ক্যাশ অন ডেলিভারি', 'Open in WooCommerce': 'WooCommerce-এ খুলুন',
    'e.g. Customer wants delivery after 5 PM': 'যেমন: কাস্টমার বিকেল ৫টার পর ডেলিভারি চান', 'Unit price': 'একক দাম', 'Less': 'কমান', 'More': 'বাড়ান', 'Remove': 'সরান',
    /* Customers */
    'Total customers': 'মোট কাস্টমার', 'New this month': 'এই মাসে নতুন', 'Ordered again': 'আবার অর্ডার করেছেন', 'Avg. order value': 'গড় অর্ডারের মূল্য', 'Area': 'এলাকা', 'Spent': 'খরচ করেছেন',
    'Last order': 'শেষ অর্ডার', 'Tag': 'ট্যাগ', 'Loading more': 'আরও লোড হচ্ছে', 'Customers are collected from your WooCommerce orders, matched by phone number.': 'কাস্টমারদের তালিকা আপনার WooCommerce অর্ডার থেকে, ফোন নম্বর মিলিয়ে তৈরি।',
    'Search name or phone…': 'নাম বা ফোন নম্বর খুঁজুন…', 'Search customers': 'কাস্টমার খুঁজুন', 'See orders': 'অর্ডার দেখুন', 'Search coupons': 'কুপন খুঁজুন',
    /* Products */
    'Product': 'প্রোডাক্ট', 'Search products': 'প্রোডাক্ট খুঁজুন', 'List view': 'তালিকা', 'Grid view': 'গ্রিড', 'Select product': 'প্রোডাক্ট বাছুন', 'Show on website': 'ওয়েবসাইটে দেখান',
    'New product': 'নতুন প্রোডাক্ট', 'Basic info': 'প্রাথমিক তথ্য', 'Product name': 'প্রোডাক্টের নাম', 'Short description': 'ছোট বিবরণ', 'Full description': 'পূর্ণ বিবরণ', 'Photos': 'ছবি',
    'Price & stock': 'দাম ও স্টক', 'Sale price': 'অফার দাম', 'Cost': 'কেনা দাম', 'Stock': 'স্টক', 'Visibility': 'দৃশ্যমানতা', 'On website': 'ওয়েবসাইটে', 'Published': 'প্রকাশিত', 'Draft': 'ড্রাফট', 'Private': 'প্রাইভেট',
    'Hide from shop pages': 'শপ পেজে লুকান', 'Featured product': 'ফিচার্ড প্রোডাক্ট', 'Saves straight to WooCommerce.': 'সরাসরি WooCommerce-এ সেভ হয়।', 'Uncategorized': 'ক্যাটাগরি ছাড়া', 'New category': 'নতুন ক্যাটাগরি',
    'Shipping': 'শিপিং', 'Weight (kg)': 'ওজন (কেজি)', 'e.g. Premium cashew nuts': 'যেমন: প্রিমিয়াম কাজুবাদাম', 'Bold': 'বোল্ড', 'Italic': 'ইটালিক', 'Bullet list': 'বুলেট তালিকা', 'Numbered list': 'নম্বর তালিকা',
    'Link': 'লিংক', 'Clear formatting': 'ফরম্যাট মুছুন', 'Edit HTML': 'HTML এডিট', 'Heading': 'শিরোনাম', 'Normal text': 'সাধারণ লেখা', 'Optional': 'ঐচ্ছিক', 'For profit': 'লাভের হিসাবের জন্য', 'Not tracked': 'ট্র্যাক হয় না',
    /* Inventory, money */
    'View': 'দেখুন', 'Stock value (at cost)': 'স্টকের মূল্য (কেনা দামে)', 'Units in stock': 'স্টকে মোট একক', 'Decrease': 'কমান', 'Increase': 'বাড়ান', 'Date': 'তারিখ', 'Sales': 'বিক্রি',
    'Money in hand': 'হাতে থাকা টাকা', 'COD with courier': 'কোরিয়ারের কাছে COD', 'Sales − cost − expenses': 'বিক্রি − কেনা দাম − খরচ',
    'No expenses added for this period. Add ads, packaging or delivery costs to see real profit.': 'এই সময়ে কোনো খরচ যোগ করা হয়নি। আসল লাভ দেখতে বিজ্ঞাপন, প্যাকেজিং বা ডেলিভারির খরচ যোগ করুন।', 'Amount': 'পরিমাণ',
    /* Settings: general, branding */
    'Settings sections': 'সেটিংসের অংশ', 'Menus and screens in this panel.': 'এই প্যানেলের মেনু আর স্ক্রিন।', 'Light, dark, or follow the computer.': 'লাইট, ডার্ক, অথবা কম্পিউটারের মতো।',
    'Orders, products and customers come straight from your store — it is the same data.': 'অর্ডার, প্রোডাক্ট আর কাস্টমার সরাসরি আপনার স্টোর থেকে আসে — একই ডেটা।', 'Connected': 'কানেক্টেড', 'Not active': 'চালু নেই',
    'Launch animation': 'শুরুর অ্যানিমেশন', 'Show the KartDeck animation when the panel opens.': 'প্যানেল খোলার সময় KartDeck অ্যানিমেশন দেখান।', 'Open KartDeck after login': 'লগইনের পর KartDeck খুলুন',
    'Go straight to this panel when you log in to WordPress.': 'ওয়ার্ডপ্রেসে লগইন করলে সরাসরি এই প্যানেলে আসুন।', 'Reset panel settings': 'প্যানেলের সেটিংস রিসেট',
    'Brings colours, invoice design and options back to default. Your store name, logo, orders and products stay as they are.': 'রং, ইনভয়েস ডিজাইন আর অপশন আগের অবস্থায় ফেরে। স্টোরের নাম, লোগো, অর্ডার আর প্রোডাক্ট যেমন আছে তেমনই থাকবে।', 'Reset': 'রিসেট',
    'Logo': 'লোগো', 'Shown in this panel’s menu. You can crop and zoom it after choosing. (Invoices have their own logo in Settings → Invoices.)': 'এই প্যানেলের মেনুতে দেখায়। বাছাইয়ের পর ক্রপ ও জুম করা যায়। (ইনভয়েসের লোগো আলাদা, সেটিংস → ইনভয়েসে।)',
    'Brand colour': 'ব্র্যান্ডের রং', 'Buttons, charts and highlights use this colour.': 'বোতাম, চার্ট আর হাইলাইটে এই রং ব্যবহার হয়।', 'Store name': 'স্টোরের নাম', 'Shown at the top of the menu and on invoices.': 'মেনুর ওপরে আর ইনভয়েসে দেখায়।',
    'Live preview': 'সরাসরি প্রিভিউ', 'Kart Orange': 'কার্ট কমলা', 'Rose': 'গোলাপি', 'Green': 'সবুজ', 'Blue': 'নীল', 'Violet': 'বেগুনি', 'Charcoal': 'চারকোল', 'Any colour': 'যেকোনো রং', 'Pick any colour': 'যেকোনো রং বাছুন', 'Your store name': 'আপনার স্টোরের নাম',
    /* Settings: invoices */
    'Invoice template': 'ইনভয়েস টেমপ্লেট', 'Pick one of 8 designs. Every invoice you print or download from Orders uses it, with your logo and colours. Double-click a design to customise it.': '৮টি ডিজাইন থেকে একটি বাছুন। অর্ডার থেকে প্রিন্ট বা ডাউনলোড করা সব ইনভয়েসে এটি আপনার লোগো আর রংসহ ব্যবহার হবে। ডিজাইন কাস্টমাইজ করতে ডাবল-ক্লিক করুন।',
    'In use': 'ব্যবহার হচ্ছে', 'Use this design': 'এই ডিজাইন নিন', 'Customise': 'কাস্টমাইজ',
    /* Settings: orders */
    'New order alert': 'নতুন অর্ডারের অ্যালার্ট', 'Shows a message when a new order comes in while this panel is open.': 'প্যানেল খোলা থাকা অবস্থায় নতুন অর্ডার এলে বার্তা দেখায়।', 'Alert sound': 'অ্যালার্টের শব্দ',
    'Plays a sound with the new order message.': 'নতুন অর্ডারের বার্তার সঙ্গে শব্দ বাজে।', 'Ask before cancelling an order': 'অর্ডার বাতিলের আগে জিজ্ঞেস করুন', 'Shows a confirmation so orders aren’t cancelled by mistake.': 'ভুল করে অর্ডার বাতিল না হয়, তাই নিশ্চিত করতে বলে।',
    'Phone numbers that can’t place orders on your website. Use it for fake orders and people who refuse parcels.': 'যেসব ফোন নম্বর থেকে ওয়েবসাইটে অর্ডার করা যাবে না। ভুয়া অর্ডার আর পার্সেল ফেরত দেওয়া লোকদের জন্য।',
    'Block': 'ব্লক', 'No numbers blocked.': 'কোনো নম্বর ব্লক করা নেই।', 'Order emails and payment settings stay in WooCommerce → Settings, so nothing changes for your customers.': 'অর্ডারের ইমেইল আর পেমেন্ট সেটিংস WooCommerce → Settings-এই থাকে, তাই কাস্টমারদের জন্য কিছু বদলায় না।', 'Reason (optional)': 'কারণ (ঐচ্ছিক)',
    /* Settings: products */
    'Track stock': 'স্টক ট্র্যাক করুন', 'Stock goes down by itself when an order is placed. (WooCommerce setting)': 'অর্ডার হলে স্টক নিজে থেকেই কমে। (WooCommerce সেটিং)', 'Low stock means fewer than': 'কম স্টক মানে এর চেয়ে কম',
    'Units left before you are warned. (WooCommerce setting)': 'কতগুলো বাকি থাকলে সতর্ক করবে। (WooCommerce সেটিং)', 'Show cost price': 'কেনা দাম দেখান', 'Lets you record what you paid, so Money can show profit.': 'কেনা দাম লিখে রাখা যায়, তাই টাকার হিসাবে লাভ দেখা যায়।',
    'Hide out-of-stock products': 'স্টক শেষ হওয়া প্রোডাক্ট লুকান', 'Customers won’t see them on your website. (WooCommerce setting)': 'কাস্টমাররা ওয়েবসাইটে এগুলো দেখবেন না। (WooCommerce সেটিং)',
    /* Settings: integrations */
    'Paste the API keys from your courier account. Then send any processing order in one click. Without a courier, change order status yourself.': 'কোরিয়ার অ্যাকাউন্টের API key পেস্ট করুন। তারপর যেকোনো প্রসেসিং অর্ডার এক ক্লিকে পাঠান। কোরিয়ার ছাড়া অর্ডারের স্ট্যাটাস নিজে বদলাতে হবে।',
    'Steadfast portal → API → copy the API key and Secret key.': 'Steadfast পোর্টাল → API → API key আর Secret key কপি করুন।', 'Not connected': 'কানেক্ট করা নেই',
    'Pathao merchant panel → Developers API → copy the Client ID and Client secret. Use the email and password you log in with.': 'Pathao মার্চেন্ট প্যানেল → Developers API → Client ID আর Client secret কপি করুন। লগইনের ইমেইল আর পাসওয়ার্ড দিন।',
    'RedX merchant panel → Developer API → generate the access token.': 'RedX মার্চেন্ট প্যানেল → Developer API → access token তৈরি করুন।',
    'Already use a Steadfast, Pathao or RedX plugin? KartDeck picks up its keys by itself.': 'আগে থেকেই Steadfast, Pathao বা RedX প্লাগইন আছে? KartDeck নিজেই তার key নিয়ে নেবে।', 'Check now': 'এখন দেখুন',
    'These have no public API. Choose one when you send an order and type its tracking number; the order moves to In transit.': 'এদের পাবলিক API নেই। অর্ডার পাঠানোর সময় বাছুন আর ট্র্যাকিং নম্বর লিখুন; অর্ডার "পথে আছে"-তে যাবে।',
    'Every order is added to your sheet and updated when its status changes.': 'প্রতিটি অর্ডার আপনার শিটে যোগ হয়, স্ট্যাটাস বদলালে আপডেট হয়।', 'Open a new Google Sheet. Click': 'একটি নতুন Google Sheet খুলুন। ক্লিক করুন',
    'Delete what is there and paste this script.': 'যা আছে মুছে এই স্ক্রিপ্ট পেস্ট করুন।', 'Copy script': 'স্ক্রিপ্ট কপি', 'Show script': 'স্ক্রিপ্ট দেখুন', 'Click': 'ক্লিক করুন', '. Execute as': '। Execute as',
    ', who has access': ', who has access', '. Allow access when Google asks.': '। Google জিজ্ঞেস করলে Allow দিন।', 'Copy the web app link and paste it here.': 'ওয়েব অ্যাপের লিংক কপি করে এখানে পেস্ট করুন।',
    /* Settings: delivery */
    'Checkout picks the charge from the city the customer writes.': 'কাস্টমার যে শহর লেখেন, চেকআউট সেই অনুযায়ী চার্জ নেয়।', 'Inside Dhaka': 'ঢাকার ভেতরে', 'Dhaka suburbs': 'ঢাকার আশপাশ', 'Outside Dhaka': 'ঢাকার বাইরে',
    'Free delivery over': 'এর বেশি হলে ফ্রি ডেলিভারি', '0 = never free': '০ = কখনো ফ্রি নয়', 'Name at checkout': 'চেকআউটে নাম', 'Suburb areas': 'আশপাশের এলাকা',
    'Separate with commas. Other places with “Dhaka” in the city are Inside Dhaka; everywhere else is Outside Dhaka.': 'কমা দিয়ে আলাদা করুন। শহরের নামে "Dhaka" থাকলে ঢাকার ভেতরে; বাকি সব ঢাকার বাইরে।',
    'When this is on, it replaces the shipping methods at checkout. A free-shipping coupon still makes delivery free.': 'চালু থাকলে চেকআউটের শিপিং পদ্ধতির জায়গায় এটি বসে। ফ্রি-শিপিং কুপন দিলে ডেলিভারি তবুও ফ্রি হবে।',
    /* Settings: team, about */
    'Who can open this panel': 'কারা এই প্যানেল খুলতে পারবেন', 'Uses your existing WordPress users. No new passwords.': 'আপনার ওয়ার্ডপ্রেস ইউজারই ব্যবহার হয়। নতুন পাসওয়ার্ড লাগে না।', 'Administrator': 'অ্যাডমিনিস্ট্রেটর',
    'Always has full access.': 'সবসময় পূর্ণ অ্যাক্সেস।', 'Shop manager': 'শপ ম্যানেজার', 'Can manage orders, products and stock.': 'অর্ডার, প্রোডাক্ট আর স্টক সামলাতে পারেন।', 'Editor': 'এডিটর',
    'Can view orders and products, but not change them.': 'অর্ডার আর প্রোডাক্ট দেখতে পারেন, বদলাতে পারেন না।', 'KartDeck app': 'KartDeck অ্যাপ',
    /* Product editor: more options */
    'Affiliate link': 'অ্যাফিলিয়েট লিংক', 'Group of products': 'প্রোডাক্টের গ্রুপ', 'Price': 'দাম', 'Sale starts': 'অফার শুরু', 'Sale ends': 'অফার শেষ', 'Remove schedule': 'সময়সূচি সরান', 'Schedule the sale price': 'অফার দামের সময় ঠিক করুন',
    'Virtual': 'ভার্চুয়াল', 'No delivery, e.g. a service': 'ডেলিভারি লাগে না, যেমন সার্ভিস', 'Downloadable': 'ডাউনলোডযোগ্য', 'Customer gets a file to download': 'কাস্টমার একটি ফাইল ডাউনলোড করবেন',
    'Product link': 'প্রোডাক্টের লিংক', 'Button text': 'বোতামের লেখা', 'Buy product': 'কিনুন', 'The Buy button sends customers to this link, for example your Daraz or partner page.': 'কিনুন বোতাম কাস্টমারকে এই লিংকে নিয়ে যাবে, যেমন আপনার Daraz বা পার্টনারের পেজ।',
    'Shows several products on one page, each with its own price and Buy button.': 'এক পেজে কয়েকটি প্রোডাক্ট দেখায়, প্রতিটির আলাদা দাম আর কিনুন বোতাম।', 'Products in this group': 'এই গ্রুপের প্রোডাক্ট', 'Add the products that belong to this group.': 'এই গ্রুপের প্রোডাক্টগুলো যোগ করুন।',
    'Inventory': 'ইনভেন্টরি', 'Linked products': 'সম্পর্কিত প্রোডাক্ট', 'Downloads': 'ডাউনলোড', 'Advanced': 'অ্যাডভান্সড', 'More options': 'আরও অপশন',
    'Barcode (GTIN, EAN, UPC, ISBN)': 'বারকোড (GTIN, EAN, UPC, ISBN)', 'When out of stock': 'স্টক শেষ হলে', 'Stop selling': 'বিক্রি বন্ধ', 'Keep selling, tell the customer': 'বিক্রি চলবে, কাস্টমারকে জানাবে', 'Keep selling': 'বিক্রি চলবে',
    'Low stock alert at': 'কম স্টকের সতর্কতা', 'Store default': 'স্টোরের ডিফল্ট', 'Stock status': 'স্টকের অবস্থা', 'In stock': 'স্টকে আছে', 'Out of stock': 'স্টক শেষ', 'On backorder': 'অর্ডার নেওয়া চলছে',
    'One per order': 'প্রতি অর্ডারে একটি', 'Customers can buy only one of this in an order.': 'একটি অর্ডারে কাস্টমার এটি মাত্র একটি কিনতে পারবেন।',
    'Virtual products are not delivered, so there is nothing to set here.': 'ভার্চুয়াল প্রোডাক্ট ডেলিভারি হয় না, তাই এখানে কিছু সেট করার নেই।', 'Weight': 'ওজন', 'Shipping class': 'শিপিং ক্লাস', 'No class': 'কোনো ক্লাস নেই',
    'Size': 'সাইজ', 'Length': 'দৈর্ঘ্য', 'Width': 'প্রস্থ', 'Height': 'উচ্চতা', 'Upsells': 'আপসেল', 'Better or pricier products shown on this product’s page.': 'এই প্রোডাক্টের পেজে দেখানো আরও ভালো বা দামি প্রোডাক্ট।',
    'Cross-sells': 'ক্রস-সেল', 'Products suggested in the cart, bought together with this one.': 'কার্টে সাজেস্ট করা প্রোডাক্ট, যা এটির সঙ্গে কেনা হয়।', 'Search products to add…': 'যোগ করতে প্রোডাক্ট খুঁজুন…',
    'File name': 'ফাইলের নাম', 'Choose file': 'ফাইল বাছুন', 'Use this file': 'এই ফাইল নিন', 'No files yet.': 'এখনো কোনো ফাইল নেই।', 'Add file': 'ফাইল যোগ করুন', 'Download limit': 'ডাউনলোডের সীমা', 'Unlimited': 'সীমাহীন',
    'Link works for (days)': 'লিংক কত দিন চলবে', 'Never expires': 'কখনো শেষ হবে না', 'Note after purchase': 'কেনার পর নোট', 'sent with the order email': 'অর্ডারের ইমেইলের সঙ্গে যায়', 'e.g. Keep in a cool, dry place.': 'যেমন: ঠান্ডা ও শুকনো জায়গায় রাখুন।',
    'Web address': 'ওয়েব ঠিকানা', 'Made from the name': 'নাম থেকে তৈরি হবে', 'Position in shop': 'শপে অবস্থান', 'Tax': 'ট্যাক্স', 'Taxable': 'ট্যাক্স প্রযোজ্য', 'Delivery only': 'শুধু ডেলিভারিতে', 'No tax': 'ট্যাক্স নেই', 'Tax class': 'ট্যাক্স ক্লাস',
    'Customer reviews': 'কাস্টমার রিভিউ', 'Let customers rate and review this product.': 'কাস্টমাররা এই প্রোডাক্টে রেটিং আর রিভিউ দিতে পারবেন।', 'Tags': 'ট্যাগ', 'Add a tag, press Enter': 'ট্যাগ লিখে এন্টার চাপুন', 'Brand': 'ব্র্যান্ড',
    'No brands yet. Add them in Products → Brands in WooCommerce.': 'এখনো কোনো ব্র্যান্ড নেই। WooCommerce-এ Products → Brands থেকে যোগ করুন।', 'Pending review': 'রিভিউয়ের অপেক্ষায়', 'Scheduled': 'নির্ধারিত সময়ে',
    'Shown in': 'যেখানে দেখাবে', 'Shop and search results': 'শপ ও সার্চ ফলাফলে', 'Shop only': 'শুধু শপে', 'Search results only': 'শুধু সার্চ ফলাফলে', 'Hidden': 'লুকানো', 'Publish date': 'প্রকাশের তারিখ', 'optional — a future date schedules it': 'ঐচ্ছিক — ভবিষ্যতের তারিখ দিলে সেই সময়ে প্রকাশ হবে',
    /* Colours in unit sets */
    'Black': 'কালো', 'White': 'সাদা', 'Red': 'লাল'
  });

  /* Labels with numbers or names inside them. */
  var BD = function (s) { return String(s).replace(/[0-9]/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); };
  var PAT = [
    [/^(\d[\d,]*) parcels with the courier$/, function (m) { return BD(m[1]) + 'টি পার্সেল কোরিয়ারের কাছে'; }],
    [/^(\d[\d,]*) orders?$/, function (m) { return BD(m[1]) + 'টি অর্ডার'; }],
    [/^(\d[\d,]*) previous orders? · (.+) spent$/, function (m) { return 'আগের ' + BD(m[1]) + 'টি অর্ডার · ' + m[2] + ' খরচ'; }],
    [/^Due (.+)$/, function (m) { return 'বাকি ' + m[1]; }],
    [/^([+−-]?\d+%) vs yesterday$/, function (m) { return 'গতকালের তুলনায় ' + m[1]; }],
    [/^Remove (.+)$/, function (m) { return m[1] + ' সরান'; }],
    [/^Customise (.+)$/, function (m) { return m[1] + ' কাস্টমাইজ'; }],
    [/^Price \((.+)\)$/, function (m) { return 'দাম (' + m[1] + ')'; }]
  ];
  var SKIP = '.kd-rte,[contenteditable],textarea,script,style,pre,code,.kd-tthumb,#kd-ipaper,.kd-table td .kd-pname,.kd-noconv';

  function tr(v) {
    var k = v.trim(); if (!k || /[ঀ-৿]/.test(k)) return null;
    if (K.BN[k]) return v.replace(k, K.BN[k]);
    for (var i = 0; i < PAT.length; i++) { var m = k.match(PAT[i][0]); if (m) return v.replace(k, PAT[i][1](m)); }
    return null;
  }
  function attrs(n) { ['placeholder', 'title', 'aria-label'].forEach(function (a) { var v = n.getAttribute(a); if (v) { var z = tr(v); if (z !== null) n.setAttribute(a, z); } }); }
  function run(node) {
    if (K.S.settings.lang !== 'bn' || !node) return;
    if (node.nodeType === 3) { if (!(node.parentElement && node.parentElement.closest(SKIP))) { var x = tr(node.nodeValue); if (x !== null) node.nodeValue = x; } return; }
    if (node.nodeType !== 1) return;
    if (node.closest(SKIP)) { if (!node.closest('[contenteditable]')) attrs(node); return; }
    var w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: function (n) { if (n.nodeType === 1 && n.matches(SKIP)) { attrs(n); n.querySelectorAll('[title],[aria-label]').forEach(function (e) { if (!e.closest('[contenteditable]')) attrs(e); }); return NodeFilter.FILTER_REJECT; } return NodeFilter.FILTER_ACCEPT; } }), n = node;
    do {
      if (n.nodeType === 3) { var y = tr(n.nodeValue); if (y !== null) n.nodeValue = y; }
      else attrs(n);
    } while ((n = w.nextNode()));
  }
  var root = document.getElementById('kd-app'); if (!root || !window.MutationObserver) return;
  new MutationObserver(function (list) {
    if (K.S.settings.lang !== 'bn') return;
    for (var i = 0; i < list.length; i++) for (var j = 0; j < list[i].addedNodes.length; j++) run(list[i].addedNodes[j]);
  }).observe(root, { childList: true, subtree: true });
  run(root);
})();
