=== KartDeck WP – Store panel for WooCommerce ===
Contributors: nexalyo
Tags: woocommerce, orders, admin panel, inventory, invoice
Requires at least: 6.0
Tested up to: 6.7
Requires PHP: 7.4
Stable tag: 1.2.1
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
