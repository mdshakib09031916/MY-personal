<?php
defined( 'ABSPATH' ) || exit;

/**
 * IP calling. Three ways to place a call from the panel:
 *  - phone:    normal tel: link (mobile, or the computer's default phone app)
 *  - softphone: sip:/callto: link, opened by the IP phone app on the computer
 *              (MicroSIP, Zoiper, or the app your IP telephony provider gives you)
 *  - api:      click-to-call. KartDeck asks your provider's PBX to ring your
 *              extension first and then the customer. Works with any provider
 *              that gives a click-to-call URL (most Asterisk / FreePBX / Issabel
 *              based hosted PBX services do).
 * The token never leaves the server.
 */
class KDWP_Call {

	const OPTION = 'kdwp_ipcall';

	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
	}

	public static function defaults() {
		return array(
			'mode'     => 'phone',      // phone | softphone | api
			'scheme'   => 'sip',        // softphone link: sip | callto | tel
			'format'   => 'local',      // local 01XXXXXXXXX | intl 8801XXXXXXXXX | plus +8801XXXXXXXXX
			'prefix'   => '',           // digits put before the number (e.g. 9 for an outside line)
			'provider' => '',
			'url'      => '',
			'method'   => 'GET',
			'body'     => '',
			'header'   => 'Authorization',
			'token'    => '',
			'ext'      => '',           // default extension; each person can set their own
		);
	}

	public static function get() {
		return array_merge( self::defaults(), (array) get_option( self::OPTION, array() ) );
	}

	/** What the browser may see: no token. */
	public static function for_app() {
		$c = self::get();
		$u = get_current_user_id();
		return array(
			'mode'     => $c['mode'],
			'scheme'   => $c['scheme'],
			'format'   => $c['format'],
			'prefix'   => $c['prefix'],
			'provider' => $c['provider'],
			'url'      => $c['url'],
			'method'   => $c['method'],
			'body'     => $c['body'],
			'header'   => $c['header'],
			'hasToken' => '' !== $c['token'],
			'tokenHint'=> '' !== $c['token'] ? '•••• ' . substr( $c['token'], -4 ) : '',
			'ext'      => $c['ext'],
			'myExt'    => (string) get_user_meta( $u, 'kdwp_ext', true ),
		);
	}

	public static function routes() {
		$edit = array( 'KDWP_Rest', 'perm_edit' );
		$set  = array( 'KDWP_Rest', 'perm_settings' );
		register_rest_route( 'kartdeck/v1', '/ipcall', array(
			array( 'methods' => 'GET', 'callback' => array( __CLASS__, 'rest_get' ), 'permission_callback' => $edit ),
			array( 'methods' => 'POST', 'callback' => array( __CLASS__, 'rest_save' ), 'permission_callback' => $set ),
		) );
		register_rest_route( 'kartdeck/v1', '/ipcall/me', array(
			'methods' => 'POST', 'callback' => array( __CLASS__, 'rest_me' ), 'permission_callback' => $edit,
		) );
		register_rest_route( 'kartdeck/v1', '/call', array(
			'methods' => 'POST', 'callback' => array( __CLASS__, 'rest_call' ), 'permission_callback' => $edit,
		) );
	}

	public static function rest_get() { return self::for_app(); }

	public static function rest_save( WP_REST_Request $req ) {
		$c = self::get();
		$in = (array) $req->get_json_params();
		if ( isset( $in['mode'] ) && in_array( $in['mode'], array( 'phone', 'softphone', 'api' ), true ) ) { $c['mode'] = $in['mode']; }
		if ( isset( $in['scheme'] ) && in_array( $in['scheme'], array( 'sip', 'callto', 'tel' ), true ) ) { $c['scheme'] = $in['scheme']; }
		if ( isset( $in['format'] ) && in_array( $in['format'], array( 'local', 'intl', 'plus' ), true ) ) { $c['format'] = $in['format']; }
		if ( isset( $in['method'] ) && in_array( $in['method'], array( 'GET', 'POST' ), true ) ) { $c['method'] = $in['method']; }
		if ( isset( $in['prefix'] ) ) { $c['prefix'] = preg_replace( '/[^0-9*#+]/', '', (string) $in['prefix'] ); }
		if ( isset( $in['ext'] ) ) { $c['ext'] = preg_replace( '/[^0-9A-Za-z_*#-]/', '', (string) $in['ext'] ); }
		if ( isset( $in['provider'] ) ) { $c['provider'] = sanitize_text_field( (string) $in['provider'] ); }
		if ( isset( $in['header'] ) ) { $c['header'] = preg_replace( '/[^A-Za-z0-9-]/', '', (string) $in['header'] ); }
		if ( isset( $in['body'] ) ) { $c['body'] = sanitize_textarea_field( (string) $in['body'] ); }
		if ( isset( $in['url'] ) ) {
			$u = trim( (string) $in['url'] );
			if ( '' !== $u && ! preg_match( '#^https?://#i', $u ) ) {
				return new WP_Error( 'kdwp_bad', __( 'The click-to-call address must start with https:// or http://', 'kartdeck-wp' ), array( 'status' => 400 ) );
			}
			// Keep the {phone} {ext} {token} placeholders: esc_url_raw() would drop the braces.
			$tmp      = esc_url_raw( str_replace( array( '{', '}' ), array( 'KDLBRACE', 'KDRBRACE' ), $u ), array( 'http', 'https' ) );
			$c['url'] = str_replace( array( 'KDLBRACE', 'KDRBRACE' ), array( '{', '}' ), $tmp );
		}
		if ( isset( $in['token'] ) && '' !== (string) $in['token'] ) { $c['token'] = trim( (string) $in['token'] ); }
		if ( ! empty( $in['clearToken'] ) ) { $c['token'] = ''; }
		if ( 'api' === $c['mode'] && '' === $c['url'] ) {
			return new WP_Error( 'kdwp_bad', __( 'Add the click-to-call address from your provider first.', 'kartdeck-wp' ), array( 'status' => 400 ) );
		}
		update_option( self::OPTION, $c, false );
		return self::for_app();
	}

	/** Each team member's own extension (the desk phone or app that should ring). */
	public static function rest_me( WP_REST_Request $req ) {
		update_user_meta( get_current_user_id(), 'kdwp_ext', preg_replace( '/[^0-9A-Za-z_*#-]/', '', (string) $req->get_param( 'ext' ) ) );
		return self::for_app();
	}

	public static function number( $phone, $format, $prefix = '' ) {
		$d = preg_replace( '/\D/', '', (string) $phone );
		if ( 0 === strpos( $d, '880' ) ) { $local = '0' . substr( $d, 3 ); }
		elseif ( 0 === strpos( $d, '88' ) && 13 === strlen( $d ) ) { $local = substr( $d, 2 ); }
		else { $local = $d; }
		if ( 'intl' === $format ) { $n = 0 === strpos( $local, '0' ) ? '88' . $local : $local; }
		elseif ( 'plus' === $format ) { $n = '+' . ( 0 === strpos( $local, '0' ) ? '88' . $local : $local ); }
		else { $n = $local; }
		return $prefix . $n;
	}

	public static function rest_call( WP_REST_Request $req ) {
		$c = self::get();
		if ( 'api' !== $c['mode'] || '' === $c['url'] ) {
			return new WP_Error( 'kdwp_bad', __( 'IP calling is not set up. Open Settings → Integrations.', 'kartdeck-wp' ), array( 'status' => 400 ) );
		}
		$phone = (string) $req->get_param( 'phone' );
		if ( strlen( preg_replace( '/\D/', '', $phone ) ) < 6 ) {
			return new WP_Error( 'kdwp_bad', __( 'This phone number looks wrong.', 'kartdeck-wp' ), array( 'status' => 400 ) );
		}
		$ext = (string) get_user_meta( get_current_user_id(), 'kdwp_ext', true );
		if ( '' === $ext ) { $ext = $c['ext']; }
		$num = self::number( $phone, $c['format'], $c['prefix'] );
		$map = array(
			'{phone}' => $num,
			'{phone_local}' => self::number( $phone, 'local' ),
			'{phone_intl}' => self::number( $phone, 'intl' ),
			'{ext}' => $ext,
			'{token}' => $c['token'],
		);
		$enc = array();
		foreach ( $map as $k => $v ) { $enc[ $k ] = rawurlencode( $v ); }
		$url  = strtr( $c['url'], $enc );
		$args = array( 'method' => $c['method'], 'timeout' => 15, 'headers' => array( 'Accept' => 'application/json, text/plain, */*' ) );
		if ( '' !== $c['token'] && '' !== $c['header'] && false === strpos( $c['url'] . $c['body'], '{token}' ) ) {
			$args['headers'][ $c['header'] ] = 'Authorization' === $c['header'] && ! preg_match( '/^(Bearer|Basic|Token)\s/i', $c['token'] ) ? 'Bearer ' . $c['token'] : $c['token'];
		}
		if ( 'POST' === $c['method'] && '' !== $c['body'] ) {
			$body = strtr( $c['body'], $map );
			$args['body'] = $body;
			$args['headers']['Content-Type'] = ( '{' === substr( ltrim( $body ), 0, 1 ) ) ? 'application/json' : 'application/x-www-form-urlencoded';
		}
		$res = wp_remote_request( $url, $args );
		if ( is_wp_error( $res ) ) {
			return new WP_Error( 'kdwp_bad', sprintf( __( 'Could not reach your calling provider: %s', 'kartdeck-wp' ), $res->get_error_message() ), array( 'status' => 502 ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $res );
		if ( $code < 200 || $code >= 300 ) {
			$msg = wp_strip_all_tags( substr( (string) wp_remote_retrieve_body( $res ), 0, 160 ) );
			return new WP_Error( 'kdwp_bad', sprintf( __( 'Your calling provider said no (%1$d). %2$s', 'kartdeck-wp' ), $code, $msg ), array( 'status' => 502 ) );
		}
		return array( 'ok' => true, 'number' => $num, 'ext' => $ext );
	}
}
