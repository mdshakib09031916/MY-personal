<?php
defined( 'ABSPATH' ) || exit;

/**
 * Google Sheets: every order is written to the "Orders" tab of the store owner's
 * own sheet, and updated in place when its status changes.
 *
 * Connection is a Google Apps Script web app the owner pastes into their sheet
 * (the panel shows the script with a secret already filled in). Orders wait in a
 * small queue and are sent in batches, so a slow or failed request never loses one.
 */
class KDWP_Sheets {

	const OPTION = 'kdwp_sheets';
	const QUEUE  = 'kdwp_sheets_queue';
	const CRON   = 'kdwp_sheets_send';

	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
		add_action( 'woocommerce_new_order', array( __CLASS__, 'queue_order' ), 20 );
		add_action( 'woocommerce_order_status_changed', array( __CLASS__, 'queue_order' ), 20 );
		add_action( 'woocommerce_update_order', array( __CLASS__, 'queue_order_soft' ), 20 );
		add_action( self::CRON, array( __CLASS__, 'send' ) );
	}

	public static function conf() {
		$c = get_option( self::OPTION, array() );
		$c = is_array( $c ) ? $c : array();
		if ( empty( $c['secret'] ) ) {
			$c['secret'] = wp_generate_password( 24, false );
			update_option( self::OPTION, $c, false );
		}
		return array_merge( array( 'url' => '', 'on' => false, 'last_ok' => 0, 'last_error' => '', 'sent' => 0 ), $c );
	}

	private static function save( $c ) {
		update_option( self::OPTION, $c, false );
	}

	public static function header() {
		return array( 'Order', 'Date', 'Status', 'Customer', 'Phone', 'Address', 'City', 'Items', 'Qty', 'Delivery', 'Discount', 'Total', 'Payment', 'Courier', 'Tracking', 'Note', 'Source' );
	}

	/* ---------- queue ---------- */

	public static function queue_order( $order_id ) {
		$c = self::conf();
		if ( empty( $c['on'] ) || empty( $c['url'] ) ) { return; }
		$q = (array) get_option( self::QUEUE, array() );
		$q[] = (int) $order_id;
		update_option( self::QUEUE, array_slice( array_values( array_unique( $q ) ), -2000 ), false );
		if ( ! wp_next_scheduled( self::CRON ) ) {
			wp_schedule_single_event( time() + 15, self::CRON );
		}
	}

	/** Edits (address, items…) also update the row, at most once a minute per order. */
	public static function queue_order_soft( $order_id ) {
		$key = 'kdwp_sq_' . (int) $order_id;
		if ( get_transient( $key ) ) { return; }
		set_transient( $key, 1, MINUTE_IN_SECONDS );
		self::queue_order( $order_id );
	}

	public static function row( $o ) {
		$items = array();
		$qty   = 0;
		foreach ( $o->get_items() as $it ) {
			$items[] = $it->get_name() . ' × ' . $it->get_quantity();
			$qty    += (int) $it->get_quantity();
		}
		$st    = wc_get_order_status_name( $o->get_status() );
		$c     = $o->get_date_created();
		$addr  = trim( implode( ', ', array_filter( array( $o->get_billing_address_1(), $o->get_billing_address_2() ) ) ) );
		$disc  = (float) $o->get_discount_total();
		foreach ( $o->get_fees() as $fee ) { if ( (float) $fee->get_total() < 0 ) { $disc += -1 * (float) $fee->get_total(); } }
		$via   = $o->get_created_via();
		return array(
			(string) $o->get_order_number(),
			$c ? wp_date( 'Y-m-d H:i', $c->getTimestamp() ) : '',
			$st,
			trim( $o->get_billing_first_name() . ' ' . $o->get_billing_last_name() ),
			"'" . $o->get_billing_phone(),
			$addr,
			$o->get_billing_city(),
			implode( ', ', $items ),
			$qty,
			(float) $o->get_shipping_total(),
			$disc,
			(float) $o->get_total(),
			KDWP_Rest::pay_short( $o->get_payment_method(), $o->get_payment_method_title() ),
			$o->get_meta( '_kdwp_courier' ) ? KDWP_Courier::name( $o->get_meta( '_kdwp_courier' ) ) : '',
			(string) $o->get_meta( '_kdwp_consignment' ),
			$o->get_customer_note(),
			'kartdeck-pos' === $via ? 'POS' : ( 'checkout' === $via || 'store-api' === $via ? 'Website' : ( $via ? ucfirst( $via ) : 'Website' ) ),
		);
	}

	/** Sends up to 100 queued orders. Failed ones stay in the queue and are tried again later. */
	public static function send() {
		$c = self::conf();
		if ( empty( $c['on'] ) || empty( $c['url'] ) || ! kdwp_wc_active() ) { return; }
		$q = array_values( array_unique( array_map( 'absint', (array) get_option( self::QUEUE, array() ) ) ) );
		if ( ! $q ) { return; }
		$batch = array_slice( $q, 0, 100 );
		$rows  = array();
		foreach ( $batch as $id ) {
			$o = wc_get_order( $id );
			if ( $o && 'shop_order' === $o->get_type() && 'checkout-draft' !== $o->get_status() ) { $rows[] = self::row( $o ); }
		}
		$res = $rows ? self::post( $c['url'], array( 'secret' => $c['secret'], 'sheet' => 'Orders', 'header' => self::header(), 'rows' => $rows ) ) : true;
		if ( is_wp_error( $res ) ) {
			$c['last_error'] = $res->get_error_message();
			self::save( $c );
			wp_schedule_single_event( time() + 10 * MINUTE_IN_SECONDS, self::CRON );
			return;
		}
		$left = array_values( array_diff( (array) get_option( self::QUEUE, array() ), $batch ) );
		update_option( self::QUEUE, $left, false );
		$c['last_ok']    = time();
		$c['last_error'] = '';
		$c['sent']       = (int) $c['sent'] + count( $rows );
		self::save( $c );
		if ( $left ) { wp_schedule_single_event( time() + 20, self::CRON ); }
	}

	/**
	 * Posts JSON to the Apps Script web app. Google answers a POST with a redirect
	 * to the result, so the redirect is followed with a GET by hand.
	 */
	public static function post( $url, $body ) {
		$res = wp_remote_post( $url, array(
			'timeout'     => 30,
			'redirection' => 0,
			'headers'     => array( 'Content-Type' => 'application/json' ),
			'body'        => wp_json_encode( $body ),
		) );
		if ( is_wp_error( $res ) ) { return new WP_Error( 'kdwp_sheet', 'Google did not answer: ' . $res->get_error_message() ); }
		$code = (int) wp_remote_retrieve_response_code( $res );
		if ( in_array( $code, array( 301, 302, 303, 307 ), true ) ) {
			$loc = wp_remote_retrieve_header( $res, 'location' );
			if ( ! $loc ) { return new WP_Error( 'kdwp_sheet', 'Google sent an empty answer.' ); }
			$res  = wp_remote_get( $loc, array( 'timeout' => 30 ) );
			if ( is_wp_error( $res ) ) { return new WP_Error( 'kdwp_sheet', 'Google did not answer: ' . $res->get_error_message() ); }
			$code = (int) wp_remote_retrieve_response_code( $res );
		}
		$text = wp_remote_retrieve_body( $res );
		$json = json_decode( $text, true );
		if ( $code >= 400 || ! is_array( $json ) ) {
			if ( false !== stripos( $text, 'accounts.google.com' ) || false !== stripos( $text, '<html' ) ) {
				return new WP_Error( 'kdwp_sheet', 'Google asked for a sign-in. In Deploy, set “Who has access” to “Anyone”, then deploy again.' );
			}
			return new WP_Error( 'kdwp_sheet', 'The sheet did not answer correctly (' . $code . '). Check the web app link.' );
		}
		if ( empty( $json['ok'] ) ) {
			return new WP_Error( 'kdwp_sheet', ! empty( $json['error'] ) ? (string) $json['error'] : 'The sheet refused the data.' );
		}
		return true;
	}

	/* ---------- REST ---------- */

	public static function routes() {
		$r = function ( $path, $methods, $cb, $perm = 'settings' ) {
			register_rest_route( 'kartdeck/v1', $path, array(
				'methods'             => $methods,
				'callback'            => array( __CLASS__, $cb ),
				'permission_callback' => array( 'KDWP_Rest', 'perm_' . $perm ),
			) );
		};
		$r( '/sheets', 'GET', 'rest_get' );
		$r( '/sheets', 'POST', 'rest_save' );
		$r( '/sheets/disconnect', 'POST', 'rest_disconnect' );
		$r( '/sheets/sync-old', 'POST', 'rest_sync_old' );
		$r( '/sheets/send-now', 'POST', 'rest_send_now' );
	}

	public static function for_app() {
		$c = self::conf();
		return array(
			'connected' => ! empty( $c['on'] ) && ! empty( $c['url'] ),
			'url'       => $c['url'],
			'lastOk'    => (int) $c['last_ok'],
			'lastError' => (string) $c['last_error'],
			'sent'      => (int) $c['sent'],
			'queued'    => count( (array) get_option( self::QUEUE, array() ) ),
			'script'    => self::script( $c['secret'] ),
		);
	}

	public static function rest_get() {
		return self::for_app();
	}

	public static function rest_save( WP_REST_Request $req ) {
		$url = esc_url_raw( trim( (string) $req->get_param( 'url' ) ) );
		if ( ! preg_match( '#^https://script\.google(usercontent)?\.com/#', $url ) ) {
			return new WP_Error( 'kdwp_bad', 'Paste the web app link that starts with https://script.google.com/', array( 'status' => 400 ) );
		}
		$c   = self::conf();
		$res = self::post( $url, array( 'secret' => $c['secret'], 'test' => true, 'sheet' => 'Orders', 'header' => self::header() ) );
		if ( is_wp_error( $res ) ) {
			return new WP_Error( 'kdwp_bad', $res->get_error_message(), array( 'status' => 400 ) );
		}
		$c['url']        = $url;
		$c['on']         = true;
		$c['last_ok']    = time();
		$c['last_error'] = '';
		self::save( $c );
		return self::for_app();
	}

	public static function rest_disconnect() {
		$c       = self::conf();
		$c['on'] = false;
		$c['url'] = '';
		self::save( $c );
		delete_option( self::QUEUE );
		return self::for_app();
	}

	/** Puts recent orders (up to 2,000) in the queue. */
	public static function rest_sync_old() {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$c = self::conf();
		if ( empty( $c['on'] ) ) { return new WP_Error( 'kdwp_bad', 'Connect your sheet first.', array( 'status' => 400 ) ); }
		$ids = wc_get_orders( array( 'type' => 'shop_order', 'limit' => 2000, 'orderby' => 'date', 'order' => 'ASC', 'return' => 'ids', 'status' => array_diff( array_keys( wc_get_order_statuses() ), array( 'wc-checkout-draft' ) ) ) );
		$q   = array_values( array_unique( array_merge( (array) get_option( self::QUEUE, array() ), array_map( 'absint', $ids ) ) ) );
		update_option( self::QUEUE, $q, false );
		self::send();
		return self::for_app();
	}

	public static function rest_send_now() {
		self::send();
		return self::for_app();
	}

	/** The Apps Script the owner pastes into Extensions → Apps Script. */
	public static function script( $secret ) {
		return "// KartDeck → Google Sheets. Paste this in Extensions → Apps Script, then Deploy → New deployment → Web app.\n" .
			"// Execute as: Me · Who has access: Anyone. Copy the web app link into KartDeck.\n" .
			"const SECRET = '" . $secret . "';\n\n" .
			"function doPost(e) {\n" .
			"  const body = JSON.parse(e.postData.contents || '{}');\n" .
			"  if (body.secret !== SECRET) return out({ ok: false, error: 'The secret does not match. Copy the script from KartDeck again.' });\n" .
			"  const ss = SpreadsheetApp.getActiveSpreadsheet();\n" .
			"  const sh = ss.getSheetByName(body.sheet || 'Orders') || ss.insertSheet(body.sheet || 'Orders');\n" .
			"  const head = body.header || [];\n" .
			"  if (sh.getLastRow() === 0 && head.length) {\n" .
			"    sh.appendRow(head);\n" .
			"    sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#F3F2EF');\n" .
			"    sh.setFrozenRows(1);\n" .
			"  }\n" .
			"  if (body.test) return out({ ok: true });\n" .
			"  const lock = LockService.getScriptLock();\n" .
			"  lock.waitLock(25000);\n" .
			"  try {\n" .
			"    const last = sh.getLastRow();\n" .
			"    const ids = last > 1 ? sh.getRange(2, 1, last - 1, 1).getDisplayValues().map(function (r) { return String(r[0]); }) : [];\n" .
			"    (body.rows || []).forEach(function (row) {\n" .
			"      const i = ids.indexOf(String(row[0]));\n" .
			"      if (i > -1) sh.getRange(i + 2, 1, 1, row.length).setValues([row]);\n" .
			"      else { sh.appendRow(row); ids.push(String(row[0])); }\n" .
			"    });\n" .
			"  } finally { lock.releaseLock(); }\n" .
			"  return out({ ok: true, count: (body.rows || []).length });\n" .
			"}\n\n" .
			"function out(o) {\n" .
			"  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);\n" .
			"}\n";
	}
}
