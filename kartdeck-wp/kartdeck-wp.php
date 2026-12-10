<?php
/**
 * Plugin Name:       KartDeck WP – Store panel for WooCommerce
 * Plugin URI:        https://kartdeck.vercel.app/
 * Description:       A calm, modern panel for your WooCommerce store: orders, products, customers, stock, money and invoices in one place. Made by Nexalyo for KartDeck.
 * Version:           1.6.0
 * Requires at least: 6.2
 * Requires PHP:      7.4
 * Author:            Nexalyo
 * Author URI:        https://nexalyo.com/
 * License:           GPL-2.0-or-later
 * Text Domain:       kartdeck-wp
 * WC requires at least: 7.0
 * WC tested up to:   9.5
 */

defined( 'ABSPATH' ) || exit;

define( 'KDWP_VERSION', '1.6.0' );
define( 'KDWP_FILE', __FILE__ );
define( 'KDWP_DIR', plugin_dir_path( __FILE__ ) );
define( 'KDWP_URL', plugin_dir_url( __FILE__ ) );
define( 'KDWP_SLUG', 'kartdeck' );

require_once KDWP_DIR . 'includes/class-kdwp-settings.php';
require_once KDWP_DIR . 'includes/class-kdwp-access.php';
require_once KDWP_DIR . 'includes/class-kdwp-data.php';
require_once KDWP_DIR . 'includes/class-kdwp-rest.php';
require_once KDWP_DIR . 'includes/class-kdwp-commerce.php';
require_once KDWP_DIR . 'includes/class-kdwp-invoice.php';
require_once KDWP_DIR . 'includes/class-kdwp-admin.php';
require_once KDWP_DIR . 'includes/class-kdwp-flow.php';
require_once KDWP_DIR . 'includes/class-kdwp-courier.php';
require_once KDWP_DIR . 'includes/class-kdwp-sheets.php';
require_once KDWP_DIR . 'includes/class-kdwp-pos.php';
require_once KDWP_DIR . 'includes/class-kdwp-leads.php';
require_once KDWP_DIR . 'includes/class-kdwp-delivery.php';
require_once KDWP_DIR . 'includes/class-kdwp-call.php';
require_once KDWP_DIR . 'includes/class-kdwp-app.php';
require_once KDWP_DIR . 'includes/class-kdwp-product.php';
require_once KDWP_DIR . 'includes/class-kdwp-modules.php';

/** Declare compatibility with WooCommerce High-Performance Order Storage. */
add_action( 'before_woocommerce_init', function () {
	if ( class_exists( '\Automattic\WooCommerce\Utilities\FeaturesUtil' ) ) {
		\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
	}
} );

register_activation_hook( __FILE__, function () {
	add_option( 'kdwp_settings', KDWP_Settings::defaults() );
	add_option( 'kdwp_expenses', array() );
	set_transient( 'kdwp_activation_redirect', 1, 60 );
} );

/** Nothing is deleted on deactivation: store data always stays in WooCommerce. Only scheduled checks stop. */
register_deactivation_hook( __FILE__, function () {
	foreach ( array( 'kdwp_courier_sync', 'kdwp_sheets_send', 'kdwp_leads_cleanup' ) as $hook ) {
		wp_clear_scheduled_hook( $hook );
	}
} );

add_action( 'plugins_loaded', function () {
	KDWP_Admin::init();
	KDWP_Rest::init();
	KDWP_Commerce::init();
	KDWP_Invoice::init();
	KDWP_Flow::init();
	KDWP_Courier::init();
	KDWP_Sheets::init();
	KDWP_Pos::init();
	KDWP_Leads::init();
	KDWP_Delivery::init();
	KDWP_Call::init();
	KDWP_App::init();
	KDWP_Modules::init();
} );

/** Helper: is WooCommerce active? */
function kdwp_wc_active() {
	return class_exists( 'WooCommerce' ) && function_exists( 'wc_get_orders' );
}
