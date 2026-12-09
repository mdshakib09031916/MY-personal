<?php
defined( 'ABSPATH' ) || exit;

/**
 * Courier integration: Steadfast, Pathao and RedX by API. Every other Bangladeshi
 * courier (Sundarban, SA Paribahan, eCourier, Paperfly…) can be chosen at send time
 * with the tracking number typed by hand.
 *
 * Keys are saved in their own option (never sent back to the browser in full).
 * "Send to courier" books the parcel, saves the consignment ID and tracking code on
 * the order and moves it to In transit. Every hour (and on demand) parcels in transit
 * are checked: delivered parcels become Delivered, returned or cancelled ones Returned.
 */
class KDWP_Courier {

	const OPTION = 'kdwp_couriers';
	const CRON   = 'kdwp_courier_sync';

	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
		add_action( self::CRON, array( __CLASS__, 'sync' ) );
		add_action( 'kdwp_courier_sync_now', array( __CLASS__, 'sync' ) );
		add_action( 'init', array( __CLASS__, 'schedule' ) );
	}

	/**
	 * Keys already saved by another courier plugin on this site (official Steadfast,
	 * Pathao or RedX plugins, multi-courier plugins…). Option names differ between
	 * plugins, so saved options that mention the courier are searched and their
	 * fields matched by name. Returns [courier => [field => value, 'source' => option]].
	 */
	public static function detect_external() {
		global $wpdb;
		$rows = $wpdb->get_results( "SELECT option_name, option_value FROM {$wpdb->options} WHERE ( option_name LIKE '%steadfast%' OR option_name LIKE '%stead_fast%' OR option_name LIKE '%pathao%' OR option_name LIKE '%redx%' ) AND option_name NOT LIKE 'kdwp\_%' AND option_name NOT LIKE '\_transient%' AND option_name NOT LIKE '\_site\_transient%' LIMIT 80", ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$want = array(
			'steadfast' => array( 'api_key' => '/(^|_|-)api_?key$|apikey$/i', 'secret_key' => '/secret/i' ),
			'pathao'    => array( 'client_id' => '/client_?id$/i', 'client_secret' => '/client_?secret$/i', 'username' => '/(user_?name|email|user)$/i', 'password' => '/pass(word)?$/i' ),
			'redx'      => array( 'token' => '/(access_?token|api_?token|token|api_?key)$/i' ),
		);
		$found = array();
		foreach ( (array) $rows as $r ) {
			$name = strtolower( $r['option_name'] );
			$cid  = false !== strpos( $name, 'pathao' ) ? 'pathao' : ( false !== strpos( $name, 'redx' ) ? 'redx' : 'steadfast' );
			$flat = array();
			$val  = maybe_unserialize( $r['option_value'] );
			if ( is_string( $val ) && '' !== $val && '{' === $val[0] ) { $j = json_decode( $val, true ); if ( is_array( $j ) ) { $val = $j; } }
			if ( is_array( $val ) ) {
				array_walk_recursive( $val, function ( $v, $k ) use ( &$flat ) { if ( is_scalar( $v ) ) { $flat[ (string) $k ] = trim( (string) $v ); } } );
			} elseif ( is_scalar( $val ) ) {
				$flat[ $name ] = trim( (string) $val );
			}
			foreach ( $flat as $k => $v ) {
				if ( '' === $v || strlen( $v ) > 300 ) { continue; }
				$k = strtolower( $k );
				foreach ( $want[ $cid ] as $field => $re ) {
					if ( 'api_key' === $field && false !== strpos( $k, 'secret' ) ) { continue; }
					if ( preg_match( $re, $k ) && empty( $found[ $cid ][ $field ] ) && ( 'username' === $field || strlen( $v ) >= 6 ) ) {
						$found[ $cid ][ $field ] = $v;
						$found[ $cid ]['source'] = $r['option_name'];
					}
				}
			}
		}
		foreach ( $found as $cid => $f ) {
			foreach ( array_keys( $want[ $cid ] ) as $field ) {
				if ( empty( $f[ $field ] ) ) { unset( $found[ $cid ] ); break; }
			}
		}
		return $found;
	}

	/** Connect couriers that another plugin already has keys for (checked once every 6 hours). */
	public static function maybe_import( $force = false ) {
		if ( ! $force && get_transient( 'kdwp_cx_import' ) ) { return; }
		set_transient( 'kdwp_cx_import', 1, 6 * HOUR_IN_SECONDS );
		$off = (array) get_option( 'kdwp_courier_noimport', array() );
		foreach ( self::detect_external() as $cid => $f ) {
			$cur = self::get( $cid );
			if ( ! empty( $cur['connected'] ) || ! empty( $off[ $cid ] ) ) { continue; }
			$data = array_merge( $cur, $f );
			unset( $data['token'], $data['refresh'], $data['expires'] );
			if ( 'redx' === $cid ) { $data['token'] = $f['token']; }
			$test = self::test( $cid, $data );
			if ( is_wp_error( $test ) ) { continue; }
			$data = array_merge( $data, $test );
			$data['connected'] = true;
			self::put( $cid, $data );
		}
	}

	/** Called by the panel's 5-second check: keeps courier statuses fresh even when WP-Cron is late. */
	public static function nudge() {
		if ( ! self::connected() || get_transient( 'kdwp_cx_nudge' ) ) { return; }
		set_transient( 'kdwp_cx_nudge', 1, 15 * MINUTE_IN_SECONDS );
		if ( ! wp_next_scheduled( 'kdwp_courier_sync_now' ) ) {
			wp_schedule_single_event( time(), 'kdwp_courier_sync_now' );
			if ( function_exists( 'spawn_cron' ) ) { spawn_cron(); }
		}
	}

	public static function schedule() {
		if ( ! wp_next_scheduled( self::CRON ) ) {
			wp_schedule_event( time() + 600, 'hourly', self::CRON );
		}
	}

	/** The couriers KartDeck knows. 'ready' => false shows as "Coming soon". */
	public static function catalog() {
		return array(
			'steadfast' => array(
				'name'   => 'Steadfast',
				'color'  => '#16A34A',
				'ready'  => true,
				'fields' => array(
					array( 'key' => 'api_key', 'label' => 'API key', 'secret' => false ),
					array( 'key' => 'secret_key', 'label' => 'Secret key', 'secret' => true ),
				),
				'help'   => 'Steadfast portal → API → copy the API key and Secret key.',
			),
			'pathao' => array(
				'name'   => 'Pathao',
				'color'  => '#E11D2E',
				'ready'  => true,
				'fields' => array(
					array( 'key' => 'client_id', 'label' => 'Client ID', 'secret' => false ),
					array( 'key' => 'client_secret', 'label' => 'Client secret', 'secret' => true ),
					array( 'key' => 'username', 'label' => 'Merchant email', 'secret' => false ),
					array( 'key' => 'password', 'label' => 'Merchant password', 'secret' => true ),
				),
				'help'   => 'Pathao merchant panel → Developers API → copy the Client ID and Client secret. Use the email and password you log in with.',
			),
			'redx'      => array(
				'name'   => 'RedX',
				'color'  => '#E2231A',
				'ready'  => true,
				'fields' => array(
					array( 'key' => 'api_token', 'label' => 'API access token', 'secret' => true ),
				),
				'help'   => 'RedX merchant panel → Developer API → generate the access token.',
			),
		) + self::manual_catalog();
	}

	/** Couriers without a public API: chosen at send time, tracking number typed by hand. */
	public static function manual_catalog() {
		$list = array(
			'sundarban'     => array( 'Sundarban Courier', '#0E7A3E' ),
			'saparibahan'   => array( 'SA Paribahan', '#D62828' ),
			'ecourier'      => array( 'eCourier', '#5B2D90' ),
			'paperfly'      => array( 'Paperfly', '#3A3F8F' ),
			'carrybee'      => array( 'Carrybee', '#F5B800' ),
			'deliverytiger' => array( 'Delivery Tiger', '#F26522' ),
			'janani'        => array( 'Janani Express', '#1D4E89' ),
			'karatoa'       => array( 'Karatoa Courier', '#0B6E99' ),
			'ajr'           => array( 'AJR Parcel', '#C0392B' ),
			'other'         => array( 'Other courier', '#55555B' ),
		);
		$out = array();
		foreach ( $list as $id => $x ) {
			$out[ $id ] = array( 'name' => $x[0], 'color' => $x[1], 'ready' => false, 'manual' => true, 'fields' => array(), 'help' => '' );
		}
		return $out;
	}

	public static function all() {
		$c = get_option( self::OPTION, array() );
		return is_array( $c ) ? $c : array();
	}

	public static function get( $id ) {
		$all = self::all();
		return isset( $all[ $id ] ) && is_array( $all[ $id ] ) ? $all[ $id ] : array();
	}

	private static function put( $id, $data ) {
		$all        = self::all();
		$all[ $id ] = $data;
		update_option( self::OPTION, $all, false );
	}

	public static function connected() {
		$out = array();
		foreach ( self::all() as $id => $c ) {
			if ( ! empty( $c['connected'] ) ) { $out[] = $id; }
		}
		return $out;
	}

	/** Logo URL: the courier's own logo file in assets/couriers/, else '' (a letter mark is shown). */
	public static function logo( $id ) {
		foreach ( array( 'svg', 'png', 'webp', 'jpg' ) as $ext ) {
			if ( file_exists( KDWP_DIR . 'assets/couriers/' . $id . '.' . $ext ) ) {
				return KDWP_URL . 'assets/couriers/' . $id . '.' . $ext;
			}
		}
		return '';
	}

	/** What the panel may see: no secrets, only the last 4 characters of each key. */
	public static function for_app() {
		$out = array();
		foreach ( self::catalog() as $id => $cat ) {
			$c      = self::get( $id );
			$fields = array();
			foreach ( $cat['fields'] as $f ) {
				$v = (string) ( $c[ $f['key'] ] ?? '' );
				$fields[] = array(
					'key'    => $f['key'],
					'label'  => $f['label'],
					'secret' => $f['secret'],
					'hint'   => '' === $v ? '' : ( $f['secret'] ? '•••• ' . substr( $v, -4 ) : ( 'username' === $f['key'] ? $v : '•••• ' . substr( $v, -4 ) ) ),
				);
			}
			$out[] = array(
				'id'        => $id,
				'name'      => $cat['name'],
				'color'     => $cat['color'],
				'logo'      => self::logo( $id ),
				'ready'     => $cat['ready'],
				'manual'    => ! empty( $cat['manual'] ),
				'help'      => $cat['help'],
				'fields'    => $fields,
				'connected' => ! empty( $c['connected'] ),
				'label'     => (string) ( $c['label'] ?? '' ),
				'storeId'   => (string) ( $c['store_id'] ?? '' ),
				'stores'    => isset( $c['stores'] ) ? $c['stores'] : array(),
				'sandbox'   => ! empty( $c['sandbox'] ),
				'source'    => (string) ( $c['source'] ?? '' ),
			);
		}
		return $out;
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
		$r( '/couriers', 'GET', 'rest_list' );
		$r( '/couriers/(?P<cid>[a-z]+)', 'POST', 'rest_connect', 'settings' );
		$r( '/couriers/(?P<cid>[a-z]+)/disconnect', 'POST', 'rest_disconnect', 'settings' );
		$r( '/couriers/(?P<cid>[a-z]+)/store', 'POST', 'rest_store', 'settings' );
		$r( '/couriers/pathao/cities', 'GET', 'rest_pathao_cities' );
		$r( '/couriers/pathao/zones/(?P<city>\d+)', 'GET', 'rest_pathao_zones' );
		$r( '/couriers/redx/areas', 'GET', 'rest_redx_areas' );
		$r( '/orders/(?P<id>\d+)/ship-manual', 'POST', 'rest_ship_manual', 'edit' );
		$r( '/orders/(?P<id>\d+)/ship', 'POST', 'rest_ship', 'edit' );
		$r( '/orders/ship-bulk', 'POST', 'rest_ship_bulk', 'edit' );
		$r( '/orders/(?P<id>\d+)/track', 'POST', 'rest_track', 'edit' );
		$r( '/courier-sync', 'POST', 'rest_sync', 'edit' );
		$r( '/couriers-import', 'POST', 'rest_import', 'settings' );
	}

	public static function rest_import() {
		delete_option( 'kdwp_courier_noimport' );
		self::maybe_import( true );
		$out = self::rest_list();
		$out['found'] = array_keys( self::detect_external() );
		return $out;
	}

	public static function rest_list() {
		self::maybe_import();
		return array( 'couriers' => self::for_app(), 'connected' => self::connected() );
	}

	public static function rest_connect( WP_REST_Request $req ) {
		$id  = sanitize_key( $req['cid'] );
		$cat = self::catalog();
		if ( empty( $cat[ $id ] ) || ! $cat[ $id ]['ready'] ) {
			return new WP_Error( 'kdwp_bad', 'This courier is not available yet.', array( 'status' => 400 ) );
		}
		$old  = self::get( $id );
		$data = $old;
		foreach ( $cat[ $id ]['fields'] as $f ) {
			$v = trim( (string) $req->get_param( $f['key'] ) );
			if ( '' !== $v ) { $data[ $f['key'] ] = sanitize_text_field( $v ); }
			if ( empty( $data[ $f['key'] ] ) ) {
				return new WP_Error( 'kdwp_bad', sprintf( 'Write the %s.', strtolower( $f['label'] ) ), array( 'status' => 400 ) );
			}
		}
		if ( 'pathao' === $id || 'redx' === $id ) {
			$data['sandbox'] = (bool) $req->get_param( 'sandbox' );
			unset( $data['token'], $data['refresh'], $data['expires'] );
		}
		$test = self::test( $id, $data );
		if ( is_wp_error( $test ) ) {
			return new WP_Error( 'kdwp_bad', 'Could not connect: ' . $test->get_error_message(), array( 'status' => 400 ) );
		}
		$data              = array_merge( $data, $test );
		$data['connected'] = true;
		unset( $data['source'] );
		self::put( $id, $data );
		$off = (array) get_option( 'kdwp_courier_noimport', array() );
		unset( $off[ $id ] );
		update_option( 'kdwp_courier_noimport', $off, false );
		return self::rest_list();
	}

	public static function rest_disconnect( WP_REST_Request $req ) {
		$id  = sanitize_key( $req['cid'] );
		$all = self::all();
		unset( $all[ $id ] );
		update_option( self::OPTION, $all, false );
		// Do not bring keys back from another plugin after the shop chose to disconnect.
		$off = (array) get_option( 'kdwp_courier_noimport', array() );
		$off[ $id ] = 1;
		update_option( 'kdwp_courier_noimport', $off, false );
		return self::rest_list();
	}

	public static function rest_store( WP_REST_Request $req ) {
		$id = sanitize_key( $req['cid'] );
		$c  = self::get( $id );
		if ( empty( $c['connected'] ) ) {
			return new WP_Error( 'kdwp_bad', 'Connect the courier first.', array( 'status' => 400 ) );
		}
		$c['store_id'] = sanitize_text_field( (string) $req->get_param( 'store_id' ) );
		self::put( $id, $c );
		return self::rest_list();
	}

	/* ---------- HTTP ---------- */

	private static function http( $method, $url, $headers = array(), $body = null ) {
		$args = array(
			'method'  => $method,
			'timeout' => 25,
			'headers' => array_merge( array( 'Accept' => 'application/json', 'Content-Type' => 'application/json' ), $headers ),
		);
		if ( null !== $body ) { $args['body'] = wp_json_encode( $body ); }
		$res = wp_remote_request( $url, $args );
		if ( is_wp_error( $res ) ) {
			return new WP_Error( 'kdwp_http', 'The courier did not answer (' . $res->get_error_message() . '). Try again in a minute.' );
		}
		$code = (int) wp_remote_retrieve_response_code( $res );
		$json = json_decode( wp_remote_retrieve_body( $res ), true );
		if ( $code >= 400 || ! is_array( $json ) ) {
			$msg = is_array( $json ) ? self::error_text( $json ) : '';
			if ( 401 === $code || 403 === $code ) { $msg = $msg ? $msg : 'The keys were not accepted.'; }
			return new WP_Error( 'kdwp_http', $msg ? $msg : 'The courier answered with an error (' . $code . ').', array( 'code' => $code ) );
		}
		return $json;
	}

	private static function error_text( $json ) {
		if ( ! empty( $json['errors'] ) && is_array( $json['errors'] ) ) {
			$parts = array();
			foreach ( $json['errors'] as $k => $v ) { $parts[] = is_array( $v ) ? implode( ' ', $v ) : (string) $v; }
			return implode( ' ', $parts );
		}
		foreach ( array( 'message', 'error', 'error_description' ) as $k ) {
			if ( ! empty( $json[ $k ] ) && is_string( $json[ $k ] ) ) { return $json[ $k ]; }
		}
		return '';
	}

	/* ---------- Steadfast ---------- */

	const SF_BASE = 'https://portal.packzy.com/api/v1';

	private static function sf_headers( $c ) {
		return array( 'Api-Key' => $c['api_key'] ?? '', 'Secret-Key' => $c['secret_key'] ?? '' );
	}

	/* ---------- Pathao ---------- */

	private static function pt_base( $c ) {
		return ! empty( $c['sandbox'] ) ? 'https://courier-api-sandbox.pathao.com' : 'https://api-hermes.pathao.com';
	}

	/** Returns a valid access token, issuing or refreshing it when needed. */
	private static function pt_token( &$c, $save = true ) {
		if ( ! empty( $c['token'] ) && ! empty( $c['expires'] ) && $c['expires'] > time() + 300 ) {
			return $c['token'];
		}
		$body = array( 'client_id' => $c['client_id'] ?? '', 'client_secret' => $c['client_secret'] ?? '' );
		if ( ! empty( $c['refresh'] ) ) {
			$body['grant_type']    = 'refresh_token';
			$body['refresh_token'] = $c['refresh'];
			$res = self::http( 'POST', self::pt_base( $c ) . '/aladdin/api/v1/issue-token', array(), $body );
		}
		if ( empty( $res ) || is_wp_error( $res ) || empty( $res['access_token'] ) ) {
			$body               = array( 'client_id' => $c['client_id'] ?? '', 'client_secret' => $c['client_secret'] ?? '' );
			$body['grant_type'] = 'password';
			$body['username']   = $c['username'] ?? '';
			$body['password']   = $c['password'] ?? '';
			$res = self::http( 'POST', self::pt_base( $c ) . '/aladdin/api/v1/issue-token', array(), $body );
		}
		if ( is_wp_error( $res ) ) { return $res; }
		if ( empty( $res['access_token'] ) ) {
			return new WP_Error( 'kdwp_http', 'Pathao did not accept these details.' );
		}
		$c['token']   = $res['access_token'];
		$c['refresh'] = $res['refresh_token'] ?? '';
		$c['expires'] = time() + (int) ( $res['expires_in'] ?? 3600 );
		if ( $save && ! empty( $c['connected'] ) ) { self::put( 'pathao', $c ); }
		return $c['token'];
	}

	private static function pt_get( $path ) {
		$c   = self::get( 'pathao' );
		$tok = self::pt_token( $c );
		if ( is_wp_error( $tok ) ) { return $tok; }
		return self::http( 'GET', self::pt_base( $c ) . $path, array( 'Authorization' => 'Bearer ' . $tok ) );
	}

	public static function rest_pathao_cities() {
		$cached = get_transient( 'kdwp_pt_cities' );
		if ( is_array( $cached ) ) { return $cached; }
		$r = self::pt_get( '/aladdin/api/v1/city-list' );
		if ( is_wp_error( $r ) ) { return $r; }
		$out = array();
		foreach ( (array) ( $r['data']['data'] ?? array() ) as $x ) {
			$out[] = array( 'id' => (int) $x['city_id'], 'name' => (string) $x['city_name'] );
		}
		set_transient( 'kdwp_pt_cities', $out, DAY_IN_SECONDS );
		return $out;
	}

	public static function rest_pathao_zones( WP_REST_Request $req ) {
		$city   = (int) $req['city'];
		$cached = get_transient( 'kdwp_pt_zones_' . $city );
		if ( is_array( $cached ) ) { return $cached; }
		$r = self::pt_get( '/aladdin/api/v1/cities/' . $city . '/zone-list' );
		if ( is_wp_error( $r ) ) { return $r; }
		$out = array();
		foreach ( (array) ( $r['data']['data'] ?? array() ) as $x ) {
			$out[] = array( 'id' => (int) $x['zone_id'], 'name' => (string) $x['zone_name'] );
		}
		set_transient( 'kdwp_pt_zones_' . $city, $out, DAY_IN_SECONDS );
		return $out;
	}

	/* ---------- RedX ---------- */

	private static function rx_base( $c ) {
		return ! empty( $c['sandbox'] ) ? 'https://sandbox.redx.com.bd/v1.0.0-beta' : 'https://openapi.redx.com.bd/v1.0.0-beta';
	}

	private static function rx_headers( $c ) {
		return array( 'API-ACCESS-TOKEN' => 'Bearer ' . ( $c['api_token'] ?? '' ) );
	}

	/** RedX delivery areas: [ [id, name, district] ]. Cached for a day. */
	public static function rx_areas() {
		$cached = get_transient( 'kdwp_rx_areas' );
		if ( is_array( $cached ) && $cached ) { return $cached; }
		$c = self::get( 'redx' );
		$r = self::http( 'GET', self::rx_base( $c ) . '/areas', self::rx_headers( $c ) );
		if ( is_wp_error( $r ) ) { return $r; }
		$out = array();
		foreach ( (array) ( $r['areas'] ?? array() ) as $a ) {
			$out[] = array( 'id' => (int) $a['id'], 'name' => (string) $a['name'], 'district' => (string) ( $a['district_name'] ?? ( $a['division_name'] ?? '' ) ) );
		}
		if ( $out ) { set_transient( 'kdwp_rx_areas', $out, DAY_IN_SECONDS ); }
		return $out;
	}

	public static function rest_redx_areas() {
		return self::rx_areas();
	}

	/** Finds the RedX area named in an address (longest name first), or null. */
	private static function rx_match( $text ) {
		$areas = self::rx_areas();
		if ( is_wp_error( $areas ) ) { return null; }
		$text = ' ' . strtolower( preg_replace( '/[^\p{L}\p{N}]+/u', ' ', $text ) ) . ' ';
		usort( $areas, function ( $a, $b ) { return strlen( $b['name'] ) - strlen( $a['name'] ); } );
		foreach ( $areas as $a ) {
			$n = strtolower( trim( preg_replace( '/[^\p{L}\p{N}]+/u', ' ', $a['name'] ) ) );
			if ( strlen( $n ) >= 4 && false !== strpos( $text, ' ' . $n . ' ' ) ) { return $a; }
		}
		return null;
	}

	/* ---------- test connection ---------- */

	/** Checks the keys. Returns extra data to save (e.g. Pathao stores) or a WP_Error. */
	private static function test( $id, $c ) {
		if ( 'steadfast' === $id ) {
			$r = self::http( 'GET', self::SF_BASE . '/get_balance', self::sf_headers( $c ) );
			if ( is_wp_error( $r ) ) { return $r; }
			if ( isset( $r['status'] ) && 200 !== (int) $r['status'] ) {
				return new WP_Error( 'kdwp_http', self::error_text( $r ) ? self::error_text( $r ) : 'The keys were not accepted.' );
			}
			return array( 'label' => isset( $r['current_balance'] ) ? 'Balance ' . $r['current_balance'] : '' );
		}
		if ( 'pathao' === $id ) {
			$tok = self::pt_token( $c, false );
			if ( is_wp_error( $tok ) ) { return $tok; }
			$r = self::http( 'GET', self::pt_base( $c ) . '/aladdin/api/v1/stores', array( 'Authorization' => 'Bearer ' . $tok ) );
			if ( is_wp_error( $r ) ) { return $r; }
			$stores = array();
			foreach ( (array) ( $r['data']['data'] ?? array() ) as $s ) {
				$stores[] = array( 'id' => (string) $s['store_id'], 'name' => (string) $s['store_name'] );
			}
			if ( ! $stores ) {
				return new WP_Error( 'kdwp_http', 'Connected, but there is no store in your Pathao account. Add a store in the Pathao merchant panel first.' );
			}
			$keep = '';
			foreach ( $stores as $s ) { if ( $s['id'] === ( $c['store_id'] ?? '' ) ) { $keep = $s['id']; } }
			return array(
				'token' => $c['token'], 'refresh' => $c['refresh'], 'expires' => $c['expires'],
				'stores' => $stores, 'store_id' => $keep ? $keep : $stores[0]['id'],
			);
		}
		if ( 'redx' === $id ) {
			$r = self::http( 'GET', self::rx_base( $c ) . '/pickup/stores', self::rx_headers( $c ) );
			if ( is_wp_error( $r ) ) { return $r; }
			$stores = array();
			foreach ( (array) ( $r['pickup_stores'] ?? array() ) as $s ) {
				$stores[] = array( 'id' => (string) $s['id'], 'name' => (string) $s['name'] );
			}
			delete_transient( 'kdwp_rx_areas' );
			$keep = '';
			foreach ( $stores as $s ) { if ( $s['id'] === ( $c['store_id'] ?? '' ) ) { $keep = $s['id']; } }
			return array( 'stores' => $stores, 'store_id' => $keep ? $keep : ( $stores ? $stores[0]['id'] : '' ) );
		}
		return new WP_Error( 'kdwp_bad', 'Unknown courier.' );
	}

	/* ---------- booking ---------- */

	public static function order_address( $o ) {
		$parts = array_filter( array(
			$o->get_shipping_address_1() ? $o->get_shipping_address_1() : $o->get_billing_address_1(),
			$o->get_shipping_address_1() ? $o->get_shipping_address_2() : $o->get_billing_address_2(),
			$o->get_shipping_city() ? $o->get_shipping_city() : $o->get_billing_city(),
		) );
		return trim( implode( ', ', $parts ) );
	}

	/** What is still to collect from the customer: the total for COD, 0 when paid online. */
	public static function cod_amount( $o ) {
		$left = (float) $o->get_total() - (float) $o->get_total_refunded();
		if ( 'cod' === $o->get_payment_method() ) { return max( 0, $left ); }
		if ( $o->is_paid() ) { return 0; }
		$due = $o->get_meta( '_kdwp_due' );
		if ( '' !== $due && null !== $due && 'kartdeck-pos' === $o->get_created_via() ) { return max( 0, (float) $due ); }
		return max( 0, $left );
	}

	/**
	 * Books one order with a courier. $opt: cod, weight, note, city, zone.
	 * Returns the updated order summary or a WP_Error.
	 */
	public static function ship( $order_id, $courier, $opt = array() ) {
		$o = wc_get_order( $order_id );
		if ( ! $o || 'shop_order' !== $o->get_type() ) {
			return new WP_Error( 'kdwp_bad', 'Order not found.' );
		}
		if ( $o->get_meta( '_kdwp_consignment' ) && 'kd-returned' !== $o->get_status() ) {
			return new WP_Error( 'kdwp_bad', sprintf( 'Order #%s is already with %s.', $o->get_order_number(), self::name( $o->get_meta( '_kdwp_courier' ) ) ) );
		}
		$c = self::get( $courier );
		if ( empty( $c['connected'] ) ) {
			return new WP_Error( 'kdwp_bad', 'Connect this courier in Settings → Integrations first.' );
		}
		$name = trim( ( $o->get_shipping_first_name() ? $o->get_shipping_first_name() . ' ' . $o->get_shipping_last_name() : $o->get_billing_first_name() . ' ' . $o->get_billing_last_name() ) );
		$phone = KDWP_Flow::phone( method_exists( $o, 'get_shipping_phone' ) && $o->get_shipping_phone() ? $o->get_shipping_phone() : $o->get_billing_phone() );
		$addr  = self::order_address( $o );
		if ( ! preg_match( '/^01\d{9}$/', $phone ) ) {
			return new WP_Error( 'kdwp_bad', sprintf( 'Order #%s: the phone number must be 11 digits (01XXXXXXXXX).', $o->get_order_number() ) );
		}
		if ( strlen( $addr ) < 8 ) {
			return new WP_Error( 'kdwp_bad', sprintf( 'Order #%s: the address is too short for the courier.', $o->get_order_number() ) );
		}
		$cod    = isset( $opt['cod'] ) && '' !== $opt['cod'] ? max( 0, (float) $opt['cod'] ) : self::cod_amount( $o );
		$note   = sanitize_text_field( $opt['note'] ?? $o->get_customer_note() );
		$qty    = 0;
		$desc   = array();
		$weight = 0;
		foreach ( $o->get_items() as $it ) {
			$qty   += (int) $it->get_quantity();
			$desc[] = $it->get_name() . ' x' . $it->get_quantity();
			$p      = $it->get_product();
			if ( $p && $p->get_weight() ) { $weight += (float) $p->get_weight() * (int) $it->get_quantity(); }
		}
		if ( ! empty( $opt['weight'] ) ) { $weight = (float) $opt['weight']; }
		$weight = min( 10, max( 0.5, $weight ? $weight : 0.5 ) );

		if ( 'steadfast' === $courier ) {
			$body = array(
				'invoice'           => (string) $o->get_order_number() . '-' . $o->get_id(),
				'recipient_name'    => mb_substr( $name ? $name : 'Customer', 0, 100 ),
				'recipient_phone'   => $phone,
				'recipient_address' => mb_substr( $addr, 0, 250 ),
				'cod_amount'        => round( $cod ),
				'note'              => mb_substr( $note, 0, 250 ),
				'item_description'  => mb_substr( implode( ', ', $desc ), 0, 250 ),
			);
			$r = self::http( 'POST', self::SF_BASE . '/create_order', self::sf_headers( $c ), $body );
			if ( is_wp_error( $r ) ) { return $r; }
			if ( empty( $r['consignment']['consignment_id'] ) ) {
				return new WP_Error( 'kdwp_http', self::error_text( $r ) ? self::error_text( $r ) : 'Steadfast did not create the parcel.' );
			}
			$cid   = (string) $r['consignment']['consignment_id'];
			$track = (string) ( $r['consignment']['tracking_code'] ?? '' );
			$cstat = (string) ( $r['consignment']['status'] ?? 'in_review' );
		} elseif ( 'pathao' === $courier ) {
			$tok = self::pt_token( $c );
			if ( is_wp_error( $tok ) ) { return $tok; }
			if ( empty( $c['store_id'] ) ) {
				return new WP_Error( 'kdwp_bad', 'Choose your Pathao store in Settings → Integrations.' );
			}
			$body = array(
				'store_id'            => (int) $c['store_id'],
				'merchant_order_id'   => (string) $o->get_order_number(),
				'recipient_name'      => mb_substr( $name ? $name : 'Customer', 0, 100 ),
				'recipient_phone'     => $phone,
				'recipient_address'   => mb_substr( $addr, 0, 220 ),
				'delivery_type'       => 48,
				'item_type'           => 2,
				'special_instruction' => mb_substr( $note, 0, 250 ),
				'item_quantity'       => max( 1, $qty ),
				'item_weight'         => $weight,
				'item_description'    => mb_substr( implode( ', ', $desc ), 0, 250 ),
				'amount_to_collect'   => (int) round( $cod ),
			);
			if ( ! empty( $opt['city'] ) ) { $body['recipient_city'] = (int) $opt['city']; }
			if ( ! empty( $opt['zone'] ) ) { $body['recipient_zone'] = (int) $opt['zone']; }
			$r = self::http( 'POST', self::pt_base( $c ) . '/aladdin/api/v1/orders', array( 'Authorization' => 'Bearer ' . $tok ), $body );
			if ( is_wp_error( $r ) ) { return $r; }
			if ( empty( $r['data']['consignment_id'] ) ) {
				return new WP_Error( 'kdwp_http', self::error_text( $r ) ? self::error_text( $r ) : 'Pathao did not create the parcel.' );
			}
			$cid   = (string) $r['data']['consignment_id'];
			$track = $cid;
			$cstat = (string) ( $r['data']['order_status'] ?? 'Pending' );
			if ( isset( $r['data']['delivery_fee'] ) ) { $o->update_meta_data( '_kdwp_courier_fee', (float) $r['data']['delivery_fee'] ); }
		} elseif ( 'redx' === $courier ) {
			$area = null;
			if ( ! empty( $opt['area'] ) ) {
				$areas = self::rx_areas();
				foreach ( is_wp_error( $areas ) ? array() : $areas as $a ) { if ( (int) $a['id'] === (int) $opt['area'] ) { $area = $a; } }
			}
			if ( ! $area ) { $area = self::rx_match( $addr ); }
			if ( ! $area ) {
				return new WP_Error( 'kdwp_bad', sprintf( 'Order #%s: choose the RedX delivery area (it could not be found in the address).', $o->get_order_number() ) );
			}
			$parts = array();
			foreach ( $o->get_items() as $it ) { $parts[] = array( 'name' => mb_substr( $it->get_name(), 0, 100 ), 'category' => 'General', 'value' => (float) $it->get_total() ); }
			$body = array(
				'customer_name'          => mb_substr( $name ? $name : 'Customer', 0, 100 ),
				'customer_phone'         => $phone,
				'delivery_area'          => $area['name'],
				'delivery_area_id'       => (int) $area['id'],
				'customer_address'       => mb_substr( $addr, 0, 250 ),
				'merchant_invoice_id'    => (string) $o->get_order_number(),
				'cash_collection_amount' => (string) round( $cod ),
				'parcel_weight'          => (int) round( $weight * 1000 ),
				'instruction'            => mb_substr( $note, 0, 250 ),
				'value'                  => (string) round( (float) $o->get_total() ),
				'parcel_details_json'    => $parts,
			);
			if ( ! empty( $c['store_id'] ) ) { $body['pickup_store_id'] = (int) $c['store_id']; }
			$r = self::http( 'POST', self::rx_base( $c ) . '/parcel', self::rx_headers( $c ), $body );
			if ( is_wp_error( $r ) ) { return $r; }
			if ( empty( $r['tracking_id'] ) ) {
				return new WP_Error( 'kdwp_http', self::error_text( $r ) ? self::error_text( $r ) : 'RedX did not create the parcel.' );
			}
			$cid   = (string) $r['tracking_id'];
			$track = $cid;
			$cstat = 'pickup-pending';
		} else {
			return new WP_Error( 'kdwp_bad', 'Unknown courier.' );
		}

		$o->update_meta_data( '_kdwp_courier', $courier );
		$o->update_meta_data( '_kdwp_consignment', $cid );
		$o->update_meta_data( '_kdwp_tracking', $track );
		$o->update_meta_data( '_kdwp_courier_status', $cstat );
		$o->update_meta_data( '_kdwp_cod', $cod );
		$o->update_meta_data( '_kdwp_shipped_at', time() );
		$o->delete_meta_data( '_kdwp_restocked' );
		$o->save();
		$o->update_status( 'kd-transit', sprintf( __( 'Sent to %1$s. Consignment %2$s, cash to collect %3$s.', 'kartdeck-wp' ), self::name( $courier ), $cid, wc_format_decimal( $cod, 0 ) ), true );
		return KDWP_Rest::order_summary( wc_get_order( $o->get_id() ) );
	}

	public static function name( $id ) {
		$cat = self::catalog();
		return isset( $cat[ $id ] ) ? $cat[ $id ]['name'] : ucfirst( (string) $id );
	}

	public static function tracking_url( $o ) {
		$courier = $o->get_meta( '_kdwp_courier' );
		$track   = $o->get_meta( '_kdwp_tracking' );
		if ( ! $track ) { return ''; }
		if ( 'steadfast' === $courier ) { return 'https://steadfast.com.bd/t/' . rawurlencode( $track ); }
		if ( 'redx' === $courier ) { return 'https://redx.com.bd/track-parcel/?trackingId=' . rawurlencode( $track ); }
		if ( 'pathao' === $courier ) {
			return 'https://merchant.pathao.com/tracking?consignment_id=' . rawurlencode( $track ) . '&phone=' . rawurlencode( KDWP_Flow::phone( $o->get_billing_phone() ) );
		}
		return '';
	}

	/** Courier info for the order screens. */
	public static function info( $o ) {
		$courier = $o->get_meta( '_kdwp_courier' );
		if ( ! $courier ) { return null; }
		return array(
			'id'          => $courier,
			'name'        => $o->get_meta( '_kdwp_courier_name' ) ? (string) $o->get_meta( '_kdwp_courier_name' ) : self::name( $courier ),
			'manual'      => ! empty( self::catalog()[ $courier ]['manual'] ),
			'consignment' => (string) $o->get_meta( '_kdwp_consignment' ),
			'tracking'    => (string) $o->get_meta( '_kdwp_tracking' ),
			'status'      => (string) $o->get_meta( '_kdwp_courier_status' ),
			'cod'         => (float) $o->get_meta( '_kdwp_cod' ),
			'fee'         => '' !== $o->get_meta( '_kdwp_courier_fee' ) ? (float) $o->get_meta( '_kdwp_courier_fee' ) : null,
			'sent'        => (int) $o->get_meta( '_kdwp_shipped_at' ),
			'checked'     => (int) $o->get_meta( '_kdwp_checked_at' ),
			'url'         => self::tracking_url( $o ),
			'logo'        => self::logo( $courier ),
		);
	}

	public static function rest_ship( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$res = self::ship( (int) $req['id'], sanitize_key( $req->get_param( 'courier' ) ), array(
			'cod'    => $req->get_param( 'cod' ),
			'weight' => (float) $req->get_param( 'weight' ),
			'note'   => (string) $req->get_param( 'note' ),
			'city'   => (int) $req->get_param( 'city' ),
			'zone'   => (int) $req->get_param( 'zone' ),
			'area'   => (int) $req->get_param( 'area' ),
		) );
		if ( is_wp_error( $res ) ) {
			return new WP_Error( 'kdwp_bad', $res->get_error_message(), array( 'status' => 400 ) );
		}
		KDWP_Rest::flush_customer_cache();
		return $res;
	}

	/** Sent with a courier that has no API: saves the courier and the tracking number typed by hand. */
	public static function rest_ship_manual( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$o       = wc_get_order( (int) $req['id'] );
		$courier = sanitize_key( (string) $req->get_param( 'courier' ) );
		$cat     = self::catalog();
		if ( ! $o || 'shop_order' !== $o->get_type() ) { return new WP_Error( 'kdwp_bad', 'Order not found.', array( 'status' => 404 ) ); }
		if ( empty( $cat[ $courier ] ) ) { return new WP_Error( 'kdwp_bad', 'Choose a courier.', array( 'status' => 400 ) ); }
		$track = sanitize_text_field( (string) $req->get_param( 'tracking' ) );
		$cod   = '' !== (string) $req->get_param( 'cod' ) ? max( 0, (float) $req->get_param( 'cod' ) ) : self::cod_amount( $o );
		$name  = 'other' === $courier && $req->get_param( 'name' ) ? sanitize_text_field( (string) $req->get_param( 'name' ) ) : self::name( $courier );
		$o->update_meta_data( '_kdwp_courier', $courier );
		$o->update_meta_data( '_kdwp_courier_name', $name );
		$o->delete_meta_data( '_kdwp_consignment' );
		$o->update_meta_data( '_kdwp_tracking', $track );
		$o->update_meta_data( '_kdwp_courier_status', '' );
		$o->update_meta_data( '_kdwp_cod', $cod );
		$o->update_meta_data( '_kdwp_shipped_at', time() );
		$o->delete_meta_data( '_kdwp_restocked' );
		$o->save();
		$o->update_status( 'kd-transit', sprintf( __( 'Sent with %1$s%2$s.', 'kartdeck-wp' ), $name, $track ? ' · ' . $track : '' ), true );
		KDWP_Rest::flush_customer_cache();
		return KDWP_Rest::order_summary( wc_get_order( $o->get_id() ) );
	}

	public static function rest_ship_bulk( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$courier = sanitize_key( $req->get_param( 'courier' ) );
		$ok      = 0;
		$errors  = array();
		foreach ( array_slice( array_map( 'absint', (array) $req->get_param( 'ids' ) ), 0, 50 ) as $id ) {
			$res = self::ship( $id, $courier );
			if ( is_wp_error( $res ) ) { $errors[] = $res->get_error_message(); } else { $ok++; }
		}
		KDWP_Rest::flush_customer_cache();
		return array( 'sent' => $ok, 'errors' => $errors );
	}

	/* ---------- status sync ---------- */

	/**
	 * Courier status text => delivered | returned | null (still moving).
	 */
	public static function outcome( $courier, $status ) {
		$s = strtolower( str_replace( array( ' ', '-' ), '_', (string) $status ) );
		if ( 'steadfast' === $courier ) {
			if ( in_array( $s, array( 'delivered', 'partial_delivered' ), true ) ) { return 'delivered'; }
			if ( 'cancelled' === $s ) { return 'returned'; }
			return null;
		}
		if ( 'redx' === $courier ) {
			if ( in_array( $s, array( 'delivered', 'delivery_payment_collected' ), true ) ) { return 'delivered'; }
			if ( in_array( $s, array( 'returned', 'cancelled' ), true ) ) { return 'returned'; }
			return null;
		}
		if ( 'pathao' === $courier ) {
			if ( false !== strpos( $s, 'return' ) || false !== strpos( $s, 'cancel' ) ) { return 'returned'; }
			if ( false !== strpos( $s, 'deliver' ) && false === strpos( $s, 'fail' ) ) { return 'delivered'; }
			if ( 'payment_invoice' === $s || 'paid' === $s ) { return 'delivered'; }
			return null;
		}
		return null;
	}

	/** Asks the courier for the latest status of one order. Returns the status text or WP_Error. */
	public static function track( $o ) {
		$courier = $o->get_meta( '_kdwp_courier' );
		$cid     = $o->get_meta( '_kdwp_consignment' );
		if ( ! $courier || ! $cid ) { return new WP_Error( 'kdwp_bad', 'This order was not sent with a courier.' ); }
		$c = self::get( $courier );
		if ( empty( $c['connected'] ) ) { return new WP_Error( 'kdwp_bad', self::name( $courier ) . ' is not connected any more.' ); }
		if ( 'steadfast' === $courier ) {
			$r = self::http( 'GET', self::SF_BASE . '/status_by_cid/' . rawurlencode( $cid ), self::sf_headers( $c ) );
			if ( is_wp_error( $r ) ) { return $r; }
			$st = (string) ( $r['delivery_status'] ?? '' );
		} elseif ( 'redx' === $courier ) {
			$r = self::http( 'GET', self::rx_base( $c ) . '/parcel/info/' . rawurlencode( $cid ), self::rx_headers( $c ) );
			if ( is_wp_error( $r ) ) { return $r; }
			$st = (string) ( $r['parcel']['status'] ?? '' );
		} else {
			$r = self::pt_get( '/aladdin/api/v1/orders/' . rawurlencode( $cid ) . '/info' );
			if ( is_wp_error( $r ) ) { return $r; }
			$st = (string) ( $r['data']['order_status_slug'] ?? ( $r['data']['order_status'] ?? '' ) );
		}
		if ( '' === $st ) { return new WP_Error( 'kdwp_http', 'The courier did not send a status.' ); }
		$old = (string) $o->get_meta( '_kdwp_courier_status' );
		$o->update_meta_data( '_kdwp_courier_status', $st );
		$o->update_meta_data( '_kdwp_checked_at', time() );
		$o->save();
		$out = self::outcome( $courier, $st );
		if ( 'kd-transit' === $o->get_status() ) {
			if ( 'delivered' === $out ) {
				$o->update_status( 'completed', sprintf( __( '%s: delivered.', 'kartdeck-wp' ), self::name( $courier ) ) );
			} elseif ( 'returned' === $out ) {
				$o->update_status( 'kd-returned', sprintf( __( '%1$s: parcel returned (%2$s).', 'kartdeck-wp' ), self::name( $courier ), $st ) );
			} elseif ( $old !== $st ) {
				$o->add_order_note( sprintf( __( '%1$s status: %2$s', 'kartdeck-wp' ), self::name( $courier ), $st ) );
			}
		}
		return $st;
	}

	public static function rest_track( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$o = wc_get_order( (int) $req['id'] );
		if ( ! $o ) { return new WP_Error( 'kdwp_bad', 'Order not found.', array( 'status' => 404 ) ); }
		$st = self::track( $o );
		if ( is_wp_error( $st ) ) { return new WP_Error( 'kdwp_bad', $st->get_error_message(), array( 'status' => 400 ) ); }
		KDWP_Rest::flush_customer_cache();
		return KDWP_Rest::order_summary( wc_get_order( $o->get_id() ) );
	}

	/** Checks parcels in transit, oldest check first. Runs hourly. */
	public static function sync( $limit = 40 ) {
		if ( ! kdwp_wc_active() || ! self::connected() ) { return 0; }
		$orders = wc_get_orders( array( 'type' => 'shop_order', 'status' => array( 'kd-transit' ), 'limit' => 300, 'orderby' => 'date', 'order' => 'ASC' ) );
		usort( $orders, function ( $a, $b ) { return (int) $a->get_meta( '_kdwp_checked_at' ) - (int) $b->get_meta( '_kdwp_checked_at' ); } );
		$n = 0;
		foreach ( array_slice( $orders, 0, $limit ) as $o ) {
			if ( ! $o->get_meta( '_kdwp_consignment' ) ) { continue; }
			self::track( $o );
			$n++;
		}
		KDWP_Rest::flush_customer_cache();
		return $n;
	}

	public static function rest_sync() {
		return array( 'checked' => self::sync( 25 ) );
	}
}
