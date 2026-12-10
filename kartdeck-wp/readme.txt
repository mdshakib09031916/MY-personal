=== KartDeck WP – Store panel for WooCommerce ===
Contributors: nexalyo
Tags: woocommerce, orders, admin panel, inventory, invoice
Requires at least: 6.0
Tested up to: 6.7
Requires PHP: 7.4
Stable tag: 1.6.0
License: GPLv2 or later

A calm, full-screen panel for your WooCommerce store: orders, products, customers, stock, money and invoices. By KartDeck × Nexalyo.

== Description ==
KartDeck WP works directly on your WooCommerce data. Couriers and Google Sheets are optional: connect them in Settings → Integrations.

* Dashboard with today's sales, orders by status and today's work
* Orders in clear stages: Pending → Confirmed → In transit → Delivered, plus Returned, Cancelled and Incomplete
* Pathao, Steadfast and RedX: paste your API keys, then send orders to the courier in one click. Parcel status updates by itself
* Any other courier (Sundarban, SA Paribahan, eCourier, Paperfly, Carrybee…): choose it when sending and type the tracking number
* New sale (POS) screen with barcode search, discount, cash / bKash / Nagad / card, dues and 80 mm receipt
* Customer delivery record by phone number, blocklist for fake orders, and dues (baki) tracking
* Google Sheets: every order is added to your sheet and updated when its status changes
* Delivery charges for Inside Dhaka, Dhaka suburbs and Outside Dhaka
* Products: one price or options (size, colour…), photos from the computer or Media Library, bulk actions
* Coupons, refunds, order editing and reports
* Customers collected from orders, Inventory with quick stock changes, Money with expenses and profit
* 8 invoice designs with your logo and colours
* English and বাংলা, light and dark theme, your own brand colour

== Installation ==
1. Plugins → Add New → Upload Plugin → choose kartdeck-wp.zip → Install → Activate.
2. WooCommerce must be active.
3. The panel opens by itself. Later, open it from the KartDeck item in the WordPress menu.

== Changelog ==
= 1.6.0 =
* Desktop app: install KartDeck from Chrome or Edge (address-bar icon, or Settings → General → Desktop app). It opens straight into the panel in its own window, keeps you signed in (a WordPress login already in the browser is reused and kept for 180 days), shows system notifications that stay in the notification centre, a new-order count on the app icon, and a clean offline screen.
* Product editor: every WooCommerce option, tidied into tabs. Affiliate and grouped products, sale schedule, virtual and downloadable products with files, barcode (GTIN), backorders, low-stock level, one per order, dimensions and shipping class, upsells and cross-sells, purchase note, web address, menu order, reviews, tax, shop visibility, publish date (scheduling), tags and brands.
* Settings → Features: optional screens you switch on — Reviews (approve, reply, spam, review rules), Messages (customer notes from checkout, with a count of new ones) and Payments (turn payment methods on or off). The main menu stays the same.
* Bangla now covers every screen of the panel.
* Hover and press effects redone: smooth colour fades, a slight press on click, and a gentle lift only on cards you can click.
* Fixed a stray "NaN" under Launch animation in Settings → General.
= 1.5.0 =
* New-order alerts now arrive in background tabs too. Polling keeps its 5-second pace when the tab is hidden, a desktop pop-up appears whenever you are away from the panel, the tab title shows the count, and every other wp-admin page now plays the sound and shows the pop-up as well. One alert per order, even with several tabs open.
* IP calling (Settings → Integrations): call buttons can dial through a softphone (sip / callto) or your IP-PBX provider's click-to-call API. The API key stays on the server.
* WhatsApp button replaces the message icon on orders, customers and incomplete orders.
* Product units: "Sold by" (kg, litre, piece, dozen…) shown after the price, plus option sets (weight, liquid, clothing sizes, shoe sizes…) that you edit in Settings → Products. Variant weights fill in from labels like "500 g".
* The Orders badge and bell count only new orders, and opening Orders clears them. Waiting orders are counted on the Dashboard.
* Courier keys saved by another courier plugin (Steadfast, Pathao, RedX) connect automatically. "Check now" searches again.
* Courier deliveries mark orders Completed faster.
* Updated official courier logos. Logo editing removed.
* No focus outline anywhere in the panel; gentle hover effects.
= 1.4.0 =
* Inventory: every product and size is listed, also ones that do not track stock yet. New "Add stock" (stock in with supplier and buying price, average cost kept for profit), "Stock out" (damaged / lost) and a History tab.
* Courier button on every order. One click sends to the default courier; with several couriers connected it asks which one; with none connected it explains how to connect. Default courier is set in Settings → Integrations.
* Order status picker: coloured button with an icon for each status, instead of the plain dropdown. Also in bulk actions and on the order page.
* New order sounds: four built in plus your own upload, with volume. Settings → Orders.
* Every courier logo can be replaced with your own image.
* New orders show faster and more reliably: checked every 5 seconds, never cached by page-cache plugins, login nonce renewed by itself when the panel stays open for a long time, and block-checkout orders are no longer missed.
* No orange focus outline anywhere (search box included).
* Notification sounds: Pixabay (Pixabay Content License).

= 1.3.0 =
* Orders use WooCommerce's own statuses and names (Pending payment, Processing, On hold, Completed, Cancelled, Refunded, Failed, plus In transit and Returned, and any status another plugin adds). Counts match WooCommerce exactly.
* Every order has a status picker in the list and on the order page, and many orders can be changed at once.
* Without a courier connected there is no courier button: Processing orders get "Complete", and an order can still get a courier name and tracking number by hand. With Pathao, Steadfast or RedX connected, "Send to courier" appears and the courier's own status is shown in plain words. It refreshes when you open the order or the In transit tab.
* New orders now show within about 10 seconds (a light check instead of reloading the whole dashboard), with the order number, name and amount. Optional desktop pop-ups (Settings → Orders).
* Checkout drafts from the block checkout are no longer counted as orders or announced.
* Much faster: dashboard, order list, order page, customers and money read only the columns they need in one query (HPOS and classic order storage). On a store with 2,000 orders the order list went from about 320 ms to 30–50 ms and the order page from about 310 ms to 20 ms.
* Lists and the dashboard show the last loaded data at once and refresh in the background.

= 1.2.1 =
* Fixed: the Orders page showed a "critical error" on some stores.
* Product descriptions now have a simple editor (bold, italic, heading, lists, link). No HTML needed; an HTML button is there for anyone who wants it. Pasted text from Word or Google Docs is cleaned up.

= 1.2.0 =
* Order stages shown as tabs: Pending, Confirmed, In transit, Delivered, Returned, Cancelled, Incomplete. Each stage has one main action.
* Couriers: Pathao, Steadfast and RedX by API, with their own logos. Every other Bangladeshi courier can be picked at send time with a tracking number. Send one order or many; choose the courier when both are connected. Status is checked every hour; delivered and returned parcels move by themselves.
* Returned orders: put the items back in stock with one click.
* New sale (POS): search or scan, edit prices, discount, home delivery, payment method, part payment with due, receipt print.
* Dues: see who owes money in Customers → Due and record payments.
* Delivery record next to every phone number (delivered / returned / cancelled) and a blocklist that stops orders at checkout.
* Incomplete orders: people who typed their phone at checkout but did not order, with Call, WhatsApp and Create order.
* Google Sheets sync with a ready Apps Script.
* Delivery charges by area at checkout.
* The WordPress menu shows the coloured KartDeck icon.
* New icon set and calmer, shorter animations.

= 1.1.0 =
* Edit orders: customer details, items, quantities, prices, delivery charge and extra discount. Stock adjusts by itself.
* Refunds with optional restock.
* Coupons: create, edit, turn on/off, limits, expiry, free delivery.
* Product options: size, colour and more (up to 3), with a price and stock for each combination.
* Bulk product actions: show, hide, change price, delete.
* Reports for any date range with CSV download.
* Everything follows your brand colour.
* Fix: notifications no longer break after a refund.

= 1.0.2 =
* Invoices have their own logo and business details (Settings → Invoices).
* Product and logo photos: upload from the computer, pick from the Media Library, or drag and drop.
* Make a copy of a product; copy an order's customer and item details in one click.
* Ticked checkboxes now show clearly; Nexalyo mark visible in dark mode.

= 1.0.1 =
* Nexalyo logo links to nexalyo.com.
* Crop and zoom your logo when uploading.
* Notifications for new orders and low stock, with optional sound.
* Invoice PDF downloads straight to your computer; print keeps the design.
* New colour picker with a single colour code box.
* New settings: open KartDeck after login, reset panel settings.
* Courier and SMS options removed.
* Smaller fixes.

= 1.0.0 =
* First release.
