<?php
defined( 'ABSPATH' ) || exit;

/**
 * Incomplete orders: people who typed their phone number at checkout but did not
 * place the order. Saved in a small table, removed as soon as the same phone
 * places an order, and cleared after 30 days.
 */
class KDWP_Leads {

	const DB_VERSION = '1';
	const CRON       = 'kdwp_leads_cleanup';

	public static function table() {
		global $wpdb;
		return $wpdb->prefix . 'kdwp_incomplete';
	}

	public static function init() {
		add_action( 'init', array( __CLASS__, 'maybe_install' ) );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'assets' ) );
		add_action( 'wp_ajax_kdwp_lead', array( __CLASS__, 'capture' ) );
		add_action( 'wp_ajax_nopriv_kdwp_lead', array( __CLASS__, 'capture' ) );
		add_action( 'woocommerce_new_order', array( __CLASS__, 'order_placed' ), 30 );
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
		add_action( self::CRON, array( __CLASS__, 'cleanup' ) );
	}

	public static function maybe_install() {
		if ( get_option( 'kdwp_leads_db' ) === self::DB_VERSION ) {
			if ( ! wp_next_scheduled( self::CRON ) ) { wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', self::CRON ); }
			return;
		}
		global $wpdb;
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		$t = self::table();
		$c = $wpdb->get_charset_collate();
		dbDelta( "CREATE TABLE {$t} (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			phone varchar(32) NOT NULL DEFAULT '',
			name varchar(190) NOT NULL DEFAULT '',
			email varchar(190) NOT NULL DEFAULT '',
			address text NULL,
			city varchar(120) NOT NULL DEFAULT '',
			cart longtext NULL,
			total decimal(12,2) NOT NULL DEFAULT 0,
			status varchar(20) NOT NULL DEFAULT 'open',
			created int(10) unsigned NOT NULL DEFAULT 0,
			updated int(10) unsigned NOT NULL DEFAULT 0,
			PRIMARY KEY  (id),
			KEY phone (phone),
			KEY updated (updated)
		) {$c};" );
		update_option( 'kdwp_leads_db', self::DB_VERSION );
	}

	public static function assets() {
		if ( ! function_exists( 'is_checkout' ) || ! is_checkout() || is_order_received_page() ) { return; }
		wp_enqueue_script( 'kdwp-leads', KDWP_URL . 'assets/checkout-leads.js', array(), KDWP_VERSION, true );
		wp_localize_script( 'kdwp-leads', 'KDWPLead', array( 'ajax' => admin_url( 'admin-ajax.php' ) ) );
	}

	/** Called from the checkout page (guests too). Light rate limit per visitor. */
	public static function capture() {
		$phone = KDWP_Flow::phone( sanitize_text_field( wp_unslash( $_POST['phone'] ?? '' ) ) ); // phpcs:ignore WordPress.Security.NonceVerification
		if ( ! preg_match( '/^0\d{10}$/', $phone ) && strlen( $phone ) < 8 ) {
			wp_send_json( array( 'ok' => false ) );
		}
		$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
		$key = 'kdwp_lr_' . md5( $ip );
		$hit = (int) get_transient( $key );
		if ( $hit > 30 ) { wp_send_json( array( 'ok' => false ) ); }
		set_transient( $key, $hit + 1, HOUR_IN_SECONDS );

		$cart  = array();
		$total = 0;
		if ( function_exists( 'WC' ) && WC()->cart ) {
			foreach ( WC()->cart->get_cart() as $line ) {
				$p = $line['data'] ?? null;
				if ( ! $p ) { continue; }
				$cart[] = array( 'id' => $p->get_id(), 'name' => wp_strip_all_tags( $p->get_name() ), 'qty' => (int) $line['quantity'], 'price' => (float) $p->get_price() );
			}
			$total = (float) WC()->cart->get_total( 'edit' );
		}
		$f = function ( $k, $max = 190 ) { return mb_substr( sanitize_text_field( wp_unslash( $_POST[ $k ] ?? '' ) ), 0, $max ); }; // phpcs:ignore WordPress.Security.NonceVerification
		global $wpdb;
		$t   = self::table();
		$now = time();
		$row = array(
			'phone' => $phone, 'name' => $f( 'name' ), 'email' => sanitize_email( $f( 'email' ) ),
			'address' => $f( 'address', 500 ), 'city' => $f( 'city', 120 ),
			'cart' => wp_json_encode( $cart ), 'total' => $total, 'status' => 'open', 'updated' => $now,
		);
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$id = (int) $wpdb->get_var( $wpdb->prepare( "SELECT id FROM {$t} WHERE phone = %s AND status = 'open' AND updated > %d ORDER BY id DESC LIMIT 1", $phone, $now - DAY_IN_SECONDS ) );
		if ( $id ) {
			if ( ! $cart ) { unset( $row['cart'], $row['total'] ); }
			$wpdb->update( $t, $row, array( 'id' => $id ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		} else {
			$row['created'] = $now;
			$wpdb->insert( $t, $row ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		}
		wp_send_json( array( 'ok' => true ) );
	}

	/** An order from the same phone means the lead is not incomplete any more. */
	public static function order_placed( $order_id ) {
		$o = wc_get_order( $order_id );
		if ( ! $o ) { return; }
		$ph = KDWP_Flow::phone( $o->get_billing_phone() );
		if ( ! $ph ) { return; }
		global $wpdb;
		$wpdb->delete( self::table(), array( 'phone' => $ph, 'status' => 'open' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}

	public static function cleanup() {
		global $wpdb;
		$t = self::table();
		$wpdb->query( $wpdb->prepare( "DELETE FROM {$t} WHERE updated < %d", time() - 30 * DAY_IN_SECONDS ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	}

	/* ---------- REST ---------- */

	public static function routes() {
		$r = function ( $path, $methods, $cb, $perm = 'open' ) {
			register_rest_route( 'kartdeck/v1', $path, array(
				'methods'             => $methods,
				'callback'            => array( __CLASS__, $cb ),
				'permission_callback' => array( 'KDWP_Rest', 'perm_' . $perm ),
			) );
		};
		$r( '/incomplete', 'GET', 'rest_list' );
		$r( '/incomplete/(?P<id>\d+)', 'DELETE', 'rest_delete', 'edit' );
		$r( '/incomplete/(?P<id>\d+)/called', 'POST', 'rest_called', 'edit' );
	}

	public static function count_open() {
		global $wpdb;
		$t = self::table();
		return (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$t} WHERE status IN ('open','called')" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	}

	public static function rest_list() {
		global $wpdb;
		$t    = self::table();
		$rows = $wpdb->get_results( "SELECT * FROM {$t} WHERE status IN ('open','called') ORDER BY updated DESC LIMIT 200", ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		$out  = array();
		foreach ( (array) $rows as $r ) {
			$cart  = json_decode( (string) $r['cart'], true );
			$out[] = array(
				'id' => (int) $r['id'], 'phone' => $r['phone'], 'name' => $r['name'], 'email' => $r['email'],
				'address' => $r['address'], 'city' => $r['city'], 'cart' => is_array( $cart ) ? $cart : array(),
				'total' => (float) $r['total'], 'status' => $r['status'], 'time' => (int) $r['updated'],
				'record' => KDWP_Flow::record_for( $r['phone'] ),
			);
		}
		return array( 'items' => $out, 'count' => count( $out ) );
	}

	public static function rest_delete( WP_REST_Request $req ) {
		global $wpdb;
		$wpdb->delete( self::table(), array( 'id' => (int) $req['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		return self::rest_list();
	}

	public static function rest_called( WP_REST_Request $req ) {
		global $wpdb;
		$wpdb->update( self::table(), array( 'status' => 'called' ), array( 'id' => (int) $req['id'] ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		return self::rest_list();
	}
}
