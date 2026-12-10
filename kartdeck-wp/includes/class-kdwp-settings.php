<?php
defined( 'ABSPATH' ) || exit;

/**
 * Stores the panel's own settings. Store data (orders, products, customers)
 * is never copied: it is always read from and written to WooCommerce.
 */
class KDWP_Settings {

	const OPTION = 'kdwp_settings';

	public static function defaults() {
		return array(
			'setup_done'     => false,
			'store_name'     => get_bloginfo( 'name' ),
			'logo_id'        => 0,
			'invoice_logo_id'=> 0,
			'accent'         => '#EE5A2B',
			'font'           => 'Plus Jakarta Sans',
			'lang'           => 'en',
			'theme'          => 'light',
			'date_format'    => 'j M Y',
			'splash'         => true,
			// Orders.
			'auto_confirm'   => false,
			'order_alert'    => true,
			'order_sound'    => true,
			'order_sound_name' => 'ping',
			'default_courier'  => '',
			'order_sound_vol'  => 80,
			'order_sound_id'   => 0,
			'open_on_login'  => false,
			'ask_cancel'     => true,
			'invoice_logo'   => true,
			'invoice_prefix' => 'INV-',
			// Products.
			'track_stock'    => true,
			'low_warn'       => true,
			'low_threshold'  => 5,
			'show_cost'      => true,
			'show_unit'      => true,
			'modules'        => array( 'reviews' => false, 'messages' => false, 'payments' => false ),
			'hide_out'       => false,
			// Team access.
			'role_shop_manager' => true,
			'role_editor'       => false,
			// Invoices.
			'invoice_tpl'    => 'mono',
			'invoice_dark'   => '#0C2A1E',
			'invoice_accent' => '#B8F25C',
			'invoice_paper'  => 'A4',
			'invoice_show'   => array(
				'logo' => true, 'pay' => true, 'terms' => true, 'sign' => true,
				'contacts' => true, 'thanks' => true, 'notes' => true,
			),
			'invoice_terms'  => 'Please check your parcel in front of the delivery person. Unused products can be returned within 3 days.',
			'invoice_sign_name' => '',
			'invoice_sign_role' => 'Store manager',
			'store_phone'    => '',
			'store_email'    => get_bloginfo( 'admin_email' ),
			'store_address'  => '',
			'store_tagline'  => get_bloginfo( 'description' ),
		);
	}

	public static function get() {
		$saved = get_option( self::OPTION, array() );
		if ( ! is_array( $saved ) ) {
			$saved = array();
		}
		$s = array_merge( self::defaults(), $saved );
		$s['invoice_show'] = array_merge( self::defaults()['invoice_show'], (array) $s['invoice_show'] );
		unset( $s['courier'], $s['sms_on_status'] );
		return $s;
	}

	/** Only known keys are saved, each cleaned by its type. */
	public static function update( $input ) {
		$current = self::get();
		$defaults = self::defaults();
		foreach ( $input as $key => $value ) {
			if ( ! array_key_exists( $key, $defaults ) ) {
				continue;
			}
			$d = $defaults[ $key ];
			if ( is_bool( $d ) ) {
				$current[ $key ] = (bool) $value;
			} elseif ( is_int( $d ) ) {
				$current[ $key ] = absint( $value );
			} elseif ( is_array( $d ) ) {
				$clean = array();
				foreach ( $d as $k => $v ) {
					$clean[ $k ] = isset( $value[ $k ] ) ? (bool) $value[ $k ] : (bool) $current[ $key ][ $k ];
				}
				$current[ $key ] = $clean;
			} elseif ( in_array( $key, array( 'accent', 'invoice_dark', 'invoice_accent' ), true ) ) {
				$c = sanitize_hex_color( $value );
				if ( $c ) {
					$current[ $key ] = $c;
				}
			} elseif ( 'store_email' === $key ) {
				$current[ $key ] = sanitize_email( $value );
			} elseif ( 'invoice_terms' === $key ) {
				$current[ $key ] = sanitize_textarea_field( $value );
			} else {
				$current[ $key ] = sanitize_text_field( $value );
			}
		}
		if ( ! in_array( $current['order_sound_name'], array( 'ping', 'bell', 'bright', 'pop', 'soft', 'custom' ), true ) ) {
			$current['order_sound_name'] = 'ping';
		}
		$current['order_sound_vol'] = min( 100, (int) $current['order_sound_vol'] );
		if ( ! in_array( $current['lang'], array( 'en', 'bn' ), true ) ) {
			$current['lang'] = 'en';
		}
		if ( ! in_array( $current['theme'], array( 'light', 'dark', 'system' ), true ) ) {
			$current['theme'] = 'light';
		}
		$tpls = array( 'mono', 'corporate', 'banner', 'wave', 'studio', 'editorial', 'classic', 'split' );
		if ( ! in_array( $current['invoice_tpl'], $tpls, true ) ) {
			$current['invoice_tpl'] = 'mono';
		}
		if ( ! in_array( $current['invoice_paper'], array( 'A4', 'A5', 'Letter' ), true ) ) {
			$current['invoice_paper'] = 'A4';
		}
		update_option( self::OPTION, $current );
		return $current;
	}

	/** Puts the panel's look and behaviour back to defaults, keeping the store name, logo and setup. */
	public static function reset() {
		$cur  = self::get();
		$keep = array( 'setup_done', 'store_name', 'logo_id', 'invoice_logo_id', 'store_phone', 'store_email', 'store_address', 'store_tagline' );
		$new  = self::defaults();
		foreach ( $keep as $k ) { $new[ $k ] = $cur[ $k ]; }
		update_option( self::OPTION, $new );
		return $new;
	}

	/** Settings plus derived values the app needs (logo URL etc). */
	public static function for_app() {
		$s = self::get();
		$s['logo_url'] = $s['logo_id'] ? (string) wp_get_attachment_image_url( (int) $s['logo_id'], 'medium' ) : '';
		$s['order_sound_url']   = $s['order_sound_id'] ? (string) wp_get_attachment_url( (int) $s['order_sound_id'] ) : '';
		$s['order_sound_title'] = $s['order_sound_id'] ? get_the_title( (int) $s['order_sound_id'] ) : '';
		$s['invoice_logo_url'] = $s['invoice_logo_id'] ? (string) wp_get_attachment_image_url( (int) $s['invoice_logo_id'], 'medium' ) : '';
		return $s;
	}

	/* ---------- Units: what the shop sells by (weight, litre, sizes…) ---------- */

	const UNITS_OPTION = 'kdwp_unit_sets';

	/** Units a one-price product can be sold by. */
	public static function sell_units() {
		return array(
			''      => '',
			'pc'    => __( 'piece', 'kartdeck-wp' ),
			'kg'    => 'kg',
			'g'     => 'g',
			'l'     => 'L',
			'ml'    => 'ml',
			'dozen' => __( 'dozen', 'kartdeck-wp' ),
			'pair'  => __( 'pair', 'kartdeck-wp' ),
			'pack'  => __( 'pack', 'kartdeck-wp' ),
			'box'   => __( 'box', 'kartdeck-wp' ),
			'set'   => __( 'set', 'kartdeck-wp' ),
			'm'     => __( 'metre', 'kartdeck-wp' ),
			'yard'  => __( 'yard', 'kartdeck-wp' ),
		);
	}

	public static function default_unit_sets() {
		return array(
			array( 'id' => 'weight', 'name' => 'Weight (g / kg)', 'option' => 'Weight', 'on' => true, 'values' => array( '100 g', '250 g', '500 g', '1 kg', '2 kg', '5 kg' ) ),
			array( 'id' => 'liquid', 'name' => 'Liquid (ml / L)', 'option' => 'Volume', 'on' => false, 'values' => array( '250 ml', '500 ml', '1 L', '2 L', '5 L' ) ),
			array( 'id' => 'size', 'name' => 'Clothing size', 'option' => 'Size', 'on' => false, 'values' => array( 'S', 'M', 'L', 'XL', 'XXL', '3XL' ) ),
			array( 'id' => 'kids', 'name' => 'Kids size (age)', 'option' => 'Age', 'on' => false, 'values' => array( '0-6 months', '6-12 months', '1-2 years', '3-4 years', '5-6 years', '7-8 years' ) ),
			array( 'id' => 'shoe', 'name' => 'Shoe size', 'option' => 'Shoe size', 'on' => false, 'values' => array( '38', '39', '40', '41', '42', '43', '44' ) ),
			array( 'id' => 'pack', 'name' => 'Pieces / pack', 'option' => 'Pack', 'on' => false, 'values' => array( '1 pc', '2 pcs', '6 pcs', '12 pcs' ) ),
			array( 'id' => 'colour', 'name' => 'Colour', 'option' => 'Colour', 'on' => false, 'values' => array( 'Black', 'White', 'Red', 'Blue', 'Green' ) ),
		);
	}

	public static function unit_sets() {
		$saved = get_option( self::UNITS_OPTION, null );
		return is_array( $saved ) ? $saved : self::default_unit_sets();
	}

	public static function save_unit_sets( $sets ) {
		$out = array(); $ids = array();
		foreach ( array_slice( (array) $sets, 0, 30 ) as $x ) {
			$name = sanitize_text_field( (string) ( $x['name'] ?? '' ) );
			$opt  = sanitize_text_field( (string) ( $x['option'] ?? '' ) );
			if ( '' === $name && '' === $opt ) { continue; }
			$id = sanitize_key( (string) ( $x['id'] ?? '' ) );
			if ( '' === $id || isset( $ids[ $id ] ) ) { $id = 'u' . substr( md5( $name . microtime() ), 0, 6 ); }
			$ids[ $id ] = 1;
			$vals = array();
			foreach ( array_slice( (array) ( $x['values'] ?? array() ), 0, 60 ) as $v ) {
				$v = sanitize_text_field( (string) $v );
				if ( '' !== $v && ! in_array( $v, $vals, true ) ) { $vals[] = $v; }
			}
			$out[] = array( 'id' => $id, 'name' => $name ?: $opt, 'option' => $opt ?: $name, 'on' => ! empty( $x['on'] ), 'values' => $vals );
		}
		update_option( self::UNITS_OPTION, $out, false );
		return $out;
	}

	/** "500 g" → 0.5, "1.5 kg" → 1.5, "1 L" → 1 (as kg), else null. Used to fill the parcel weight. */
	public static function weight_from_label( $label ) {
		$l = strtolower( str_replace( array( 'গ্রাম', 'কেজি', 'লিটার', 'মিলি' ), array( 'g', 'kg', 'l', 'ml' ), (string) $label ) );
		$l = strtr( $l, array( '০' => '0', '১' => '1', '২' => '2', '৩' => '3', '৪' => '4', '৫' => '5', '৬' => '6', '৭' => '7', '৮' => '8', '৯' => '9' ) );
		if ( ! preg_match( '/(\d+(?:\.\d+)?)\s*(kg|gm|g|ltr|l|ml)\b/', $l, $m ) ) { return null; }
		$n = (float) $m[1];
		switch ( $m[2] ) {
			case 'kg': case 'l': case 'ltr': return $n;
			default: return $n / 1000; // g, gm, ml
		}
	}
}
