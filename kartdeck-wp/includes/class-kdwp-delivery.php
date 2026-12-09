<?php
defined( 'ABSPATH' ) || exit;

/**
 * Delivery charges by area: Inside Dhaka, Dhaka suburbs and Outside Dhaka.
 * When turned on, checkout shows one "Delivery" charge worked out from the
 * customer's city and address, in place of WooCommerce's shipping zones.
 */
class KDWP_Delivery {

	const OPTION = 'kdwp_delivery';

	public static function defaults() {
		return array(
			'on'        => false,
			'inside'    => 60,
			'suburb'    => 100,
			'outside'   => 120,
			'free_over' => 0,
			'label'     => 'Delivery',
			'suburbs'   => 'Savar, Ashulia, Keraniganj, Gazipur, Tongi, Narayanganj, Sonargaon, Dhamrai, Dohar, Nawabganj, Rupganj, Kaliakair',
		);
	}

	public static function get() {
		$d = get_option( self::OPTION, array() );
		return array_merge( self::defaults(), is_array( $d ) ? $d : array() );
	}

	public static function init() {
		add_filter( 'woocommerce_package_rates', array( __CLASS__, 'rates' ), 100, 2 );
		add_filter( 'woocommerce_checkout_fields', array( __CLASS__, 'refresh_on_city' ) );
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
	}

	/** Dhaka city areas, so "Mirpur 10" alone is understood as Inside Dhaka. */
	private static function dhaka_words() {
		return array( 'dhaka', 'ঢাকা', 'mirpur', 'uttara', 'dhanmondi', 'gulshan', 'banani', 'mohammadpur', 'badda', 'rampura', 'motijheel', 'malibagh', 'mogbazar', 'moghbazar', 'tejgaon', 'farmgate', 'khilgaon', 'basundhara', 'bashundhara', 'jatrabari', 'demra', 'shyamoli', 'kallyanpur', 'pallabi', 'cantonment', 'baridhara', 'lalbagh', 'old dhaka', 'wari', 'sutrapur', 'kamrangirchar', 'khilkhet', 'airport', 'shantinagar', 'paltan', 'azimpur', 'hazaribagh', 'adabor', 'agargaon', 'kafrul', 'banasree', 'aftabnagar', 'mohakhali', 'kawran bazar', 'karwan bazar' );
	}

	/** inside | suburb | outside for a package's address. */
	public static function area_of( $dest ) {
		$text = strtolower( implode( ' ', array_filter( array( $dest['city'] ?? '', $dest['address'] ?? '', $dest['address_1'] ?? '', $dest['address_2'] ?? '' ) ) ) );
		$state = strtoupper( (string) ( $dest['state'] ?? '' ) );
		$conf = self::get();
		foreach ( array_filter( array_map( 'trim', explode( ',', strtolower( $conf['suburbs'] ) ) ) ) as $w ) {
			if ( '' !== $w && false !== strpos( $text, $w ) ) { return 'suburb'; }
		}
		foreach ( self::dhaka_words() as $w ) {
			if ( false !== strpos( $text, $w ) ) { return 'inside'; }
		}
		if ( 'BD-13' === $state && '' === trim( $text ) ) { return 'inside'; }
		return 'outside';
	}

	public static function rates( $rates, $package ) {
		$conf = self::get();
		if ( empty( $conf['on'] ) ) { return $rates; }
		$dest = $package['destination'] ?? array();
		if ( ! empty( $dest['country'] ) && 'BD' !== $dest['country'] ) { return $rates; }
		$area = self::area_of( $dest );
		$cost = (float) $conf[ $area ];
		$sub  = 0;
		foreach ( (array) ( $package['contents'] ?? array() ) as $line ) { $sub += (float) ( $line['line_total'] ?? 0 ) + (float) ( $line['line_tax'] ?? 0 ); }
		if ( (float) $conf['free_over'] > 0 && $sub >= (float) $conf['free_over'] ) { $cost = 0; }
		// A coupon with free delivery keeps working.
		foreach ( (array) ( $package['applied_coupons'] ?? array() ) as $code ) {
			$c = new WC_Coupon( $code );
			if ( $c->get_free_shipping() ) { $cost = 0; }
		}
		$names = array( 'inside' => 'Inside Dhaka', 'suburb' => 'Dhaka suburbs', 'outside' => 'Outside Dhaka' );
		$rate  = new WC_Shipping_Rate( 'kdwp_delivery:' . $area, $conf['label'] . ' · ' . $names[ $area ], $cost, array(), 'kdwp_delivery' );
		return array( $rate->get_id() => $rate );
	}

	/** Changing the city or address updates the delivery charge at checkout. */
	public static function refresh_on_city( $fields ) {
		if ( empty( self::get()['on'] ) ) { return $fields; }
		foreach ( array( 'billing', 'shipping' ) as $g ) {
			foreach ( array( 'city', 'address_1', 'state' ) as $k ) {
				if ( isset( $fields[ $g ][ $g . '_' . $k ] ) ) {
					$cls = (array) ( $fields[ $g ][ $g . '_' . $k ]['class'] ?? array() );
					$cls[] = 'update_totals_on_change';
					$fields[ $g ][ $g . '_' . $k ]['class'] = array_values( array_unique( $cls ) );
				}
			}
		}
		return $fields;
	}

	/* ---------- REST ---------- */

	public static function routes() {
		register_rest_route( 'kartdeck/v1', '/delivery', array(
			array( 'methods' => 'GET', 'callback' => array( __CLASS__, 'rest_get' ), 'permission_callback' => array( 'KDWP_Rest', 'perm_open' ) ),
			array( 'methods' => 'POST', 'callback' => array( __CLASS__, 'rest_save' ), 'permission_callback' => array( 'KDWP_Rest', 'perm_settings' ) ),
		) );
	}

	public static function rest_get() {
		return self::get();
	}

	public static function rest_save( WP_REST_Request $req ) {
		$cur = self::get();
		foreach ( (array) $req->get_json_params() as $k => $v ) {
			if ( ! array_key_exists( $k, $cur ) ) { continue; }
			if ( 'on' === $k ) { $cur[ $k ] = (bool) $v; }
			elseif ( in_array( $k, array( 'inside', 'suburb', 'outside', 'free_over' ), true ) ) { $cur[ $k ] = max( 0, (float) $v ); }
			else { $cur[ $k ] = sanitize_text_field( (string) $v ); }
		}
		if ( '' === trim( $cur['label'] ) ) { $cur['label'] = 'Delivery'; }
		update_option( self::OPTION, $cur, false );
		return $cur;
	}
}
