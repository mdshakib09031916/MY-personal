<?php
defined( 'ABSPATH' ) || exit;

/**
 * Order editing, refunds, coupons, product options, bulk product actions and reports.
 * Everything goes through WooCommerce's own functions.
 */
class KDWP_Commerce {

	const NS = 'kartdeck/v1';

	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
		add_filter( 'woocommerce_get_price_html', array( __CLASS__, 'unit_suffix' ), 20, 2 );
	}

	/** Shows "৳450 / kg" on the website for products sold by a unit. */
	public static function unit_suffix( $html, $product ) {
		if ( '' === $html || ! $product || ! $product->is_type( 'simple' ) ) { return $html; }
		$u = (string) get_post_meta( $product->get_id(), '_kdwp_unit', true );
		if ( '' === $u || empty( KDWP_Settings::get()['show_unit'] ) ) { return $html; }
		$units = KDWP_Settings::sell_units();
		if ( empty( $units[ $u ] ) ) { return $html; }
		return $html . ' <span class="kdwp-unit" style="font-size:.85em;opacity:.75">/ ' . esc_html( $units[ $u ] ) . '</span>';
	}

	private static function r( $path, $methods, $cb, $perm = 'open' ) {
		register_rest_route( self::NS, $path, array(
			'methods'             => $methods,
			'callback'            => array( __CLASS__, $cb ),
			'permission_callback' => array( 'KDWP_Rest', 'perm_' . $perm ),
		) );
	}

	public static function routes() {
		self::r( '/orders/(?P<id>\d+)/edit', 'GET', 'order_edit_data' );
		self::r( '/orders/(?P<id>\d+)/edit', 'POST', 'order_edit_save', 'edit' );
		self::r( '/orders/(?P<id>\d+)/refund', 'POST', 'order_refund', 'edit' );
		self::r( '/pick', 'GET', 'pick_products' );
		self::r( '/coupons', 'GET', 'coupons' );
		self::r( '/coupons', 'POST', 'coupon_save', 'edit' );
		self::r( '/coupons/(?P<id>\d+)', 'DELETE', 'coupon_delete', 'edit' );
		self::r( '/coupons/enable', 'POST', 'coupons_enable', 'settings' );
		self::r( '/products/bulk', 'POST', 'products_bulk', 'edit' );
		self::r( '/reports', 'GET', 'reports' );
	}

	private static function err( $msg, $code = 400 ) {
		return new WP_Error( 'kdwp_bad', $msg, array( 'status' => $code ) );
	}

	private static function editable( $order ) {
		return in_array( $order->get_status(), array( 'pending', 'on-hold', 'processing' ), true );
	}

	/* =============== ORDER EDIT =============== */

	public static function order_edit_data( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$o = wc_get_order( (int) $req['id'] );
		if ( ! $o || 'shop_order' !== $o->get_type() ) { return self::err( 'Order not found.', 404 ); }
		$items = array();
		foreach ( $o->get_items() as $id => $it ) {
			$qty  = max( 1, (int) $it->get_quantity() );
			$prod = $it->get_product();
			$meta = array();
			foreach ( $it->get_formatted_meta_data() as $m ) { $meta[] = wp_strip_all_tags( $m->display_value ); }
			$items[] = array(
				'itemId' => $id,
				'name'   => $it->get_name(),
				'meta'   => implode( ' · ', $meta ),
				'qty'    => (int) $it->get_quantity(),
				'price'  => round( (float) $it->get_subtotal() / $qty, 2 ),
				'image'  => $prod ? (string) wp_get_attachment_image_url( $prod->get_image_id(), 'thumbnail' ) : '',
			);
		}
		$discount = 0;
		foreach ( $o->get_fees() as $fee ) {
			if ( $fee->get_meta( '_kdwp_discount' ) ) { $discount += -1 * (float) $fee->get_total(); }
		}
		$refunded = (float) $o->get_total_refunded();
		return array(
			'id'        => $o->get_id(),
			'number'    => $o->get_order_number(),
			'status'    => $o->get_status(),
			'editable'  => self::editable( $o ),
			'name'      => trim( $o->get_billing_first_name() . ' ' . $o->get_billing_last_name() ),
			'phone'     => $o->get_billing_phone(),
			'email'     => $o->get_billing_email(),
			'address'   => trim( $o->get_billing_address_1() . ( $o->get_billing_address_2() ? ', ' . $o->get_billing_address_2() : '' ) ),
			'city'      => $o->get_billing_city(),
			'note'      => $o->get_customer_note(),
			'items'     => $items,
			'shipping'  => (float) $o->get_shipping_total(),
			'discount'  => $discount,
			'coupons'   => array_values( $o->get_coupon_codes() ),
			'couponOff' => (float) $o->get_discount_total(),
			'total'     => (float) $o->get_total(),
			'refunded'  => $refunded,
			'canRefund' => max( 0, (float) $o->get_total() - $refunded ),
		);
	}

	private static function load_admin_functions() {
		if ( ! function_exists( 'wc_maybe_adjust_line_item_product_stock' ) && defined( 'WC_ABSPATH' ) ) {
			include_once WC_ABSPATH . 'includes/admin/wc-admin-functions.php';
		}
	}

	public static function order_edit_save( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$o = wc_get_order( (int) $req['id'] );
		if ( ! $o || 'shop_order' !== $o->get_type() ) { return self::err( 'Order not found.', 404 ); }
		if ( ! self::editable( $o ) ) {
			return self::err( 'Only pending, processing or on-hold orders can be edited.' );
		}
		self::load_admin_functions();
		$d       = (array) $req->get_json_params();
		$changes = array();
		$adjust  = function_exists( 'wc_maybe_adjust_line_item_product_stock' );

		// Customer details.
		$old_addr = $o->get_billing_address_1();
		$name  = sanitize_text_field( $d['name'] ?? '' );
		$parts = preg_split( '/\s+/', trim( $name ), 2 );
		if ( '' !== $name ) {
			$o->set_billing_first_name( $parts[0] );
			$o->set_billing_last_name( $parts[1] ?? '' );
		}
		$o->set_billing_phone( sanitize_text_field( $d['phone'] ?? $o->get_billing_phone() ) );
		$o->set_billing_email( sanitize_email( $d['email'] ?? $o->get_billing_email() ) );
		$o->set_billing_address_1( sanitize_text_field( $d['address'] ?? $o->get_billing_address_1() ) );
		$o->set_billing_address_2( '' );
		$o->set_billing_city( sanitize_text_field( $d['city'] ?? $o->get_billing_city() ) );
		if ( isset( $d['note'] ) ) { $o->set_customer_note( sanitize_textarea_field( $d['note'] ) ); }
		// Keep the delivery address in step when it was the same as the billing one (or empty).
		if ( '' === $o->get_shipping_address_1() || $o->get_shipping_address_1() === $old_addr ) {
			$o->set_shipping_first_name( $o->get_billing_first_name() );
			$o->set_shipping_last_name( $o->get_billing_last_name() );
			$o->set_shipping_address_1( $o->get_billing_address_1() );
			$o->set_shipping_address_2( '' );
			$o->set_shipping_city( $o->get_billing_city() );
			if ( method_exists( $o, 'set_shipping_phone' ) ) { $o->set_shipping_phone( $o->get_billing_phone() ); }
		}

		// Item quantities and removals.
		$items = $o->get_items();
		foreach ( (array) ( $d['items'] ?? array() ) as $row ) {
			$iid = absint( $row['itemId'] ?? 0 );
			if ( ! isset( $items[ $iid ] ) ) { continue; }
			$it  = $items[ $iid ];
			$qty = (int) ( $row['qty'] ?? 0 );
			$old = max( 1, (int) $it->get_quantity() );
			$unit = isset( $row['price'] ) && '' !== $row['price'] ? (float) wc_format_decimal( $row['price'] ) : (float) $it->get_subtotal() / $old;
			if ( $qty <= 0 ) {
				if ( $adjust ) { wc_maybe_adjust_line_item_product_stock( $it, 0 ); }
				$changes[] = sprintf( 'removed %s', $it->get_name() );
				$o->remove_item( $iid );
				continue;
			}
			if ( $qty !== (int) $it->get_quantity() || abs( $unit * $qty - (float) $it->get_subtotal() ) > 0.001 ) {
				$changes[] = sprintf( '%s × %d', $it->get_name(), $qty );
				$it->set_quantity( $qty );
				$it->set_subtotal( $unit * $qty );
				$it->set_total( $unit * $qty );
				$it->save();
				if ( $adjust ) { wc_maybe_adjust_line_item_product_stock( $it ); }
			}
		}
		// New items.
		foreach ( (array) ( $d['add'] ?? array() ) as $row ) {
			$p   = wc_get_product( absint( $row['productId'] ?? 0 ) );
			$qty = max( 1, (int) ( $row['qty'] ?? 1 ) );
			if ( ! $p || $p->is_type( 'variable' ) ) { continue; }
			$iid = $o->add_product( $p, $qty );
			$changes[] = sprintf( 'added %s × %d', $p->get_name(), $qty );
			if ( $adjust && $iid ) {
				$o->save();
				$new = $o->get_item( $iid );
				if ( $new ) { wc_maybe_adjust_line_item_product_stock( $new ); }
			}
		}

		// Delivery charge.
		if ( isset( $d['shipping'] ) && '' !== $d['shipping'] ) {
			$ship = max( 0, (float) wc_format_decimal( $d['shipping'] ) );
			$lines = $o->get_items( 'shipping' );
			if ( $lines ) {
				$first = reset( $lines );
				if ( abs( (float) $first->get_total() - $ship ) > 0.001 ) { $changes[] = 'delivery ' . $ship; }
				$first->set_total( $ship );
				$first->save();
			} elseif ( $ship > 0 ) {
				$line = new WC_Order_Item_Shipping();
				$line->set_method_title( __( 'Delivery', 'kartdeck-wp' ) );
				$line->set_method_id( 'kdwp_delivery' );
				$line->set_total( $ship );
				$o->add_item( $line );
				$changes[] = 'delivery ' . $ship;
			}
		}

		// Extra discount (as a negative fee, so it shows on WooCommerce's order page too).
		if ( isset( $d['discount'] ) ) {
			$disc = max( 0, (float) wc_format_decimal( $d['discount'] ) );
			$fee  = null;
			foreach ( $o->get_fees() as $fid => $f ) {
				if ( $f->get_meta( '_kdwp_discount' ) ) { $fee = $f; break; }
			}
			if ( $disc > 0 ) {
				if ( ! $fee ) {
					$fee = new WC_Order_Item_Fee();
					$fee->set_name( __( 'Discount', 'kartdeck-wp' ) );
					$fee->add_meta_data( '_kdwp_discount', 1, true );
					$fee->set_tax_status( 'none' );
					$o->add_item( $fee );
				}
				$fee->set_amount( -$disc );
				$fee->set_total( -$disc );
				$changes[] = 'discount ' . $disc;
			} elseif ( $fee ) {
				$o->remove_item( $fee->get_id() );
				$changes[] = 'discount removed';
			}
		}

		$o->save();
		if ( $o->get_coupon_codes() ) {
			$o->recalculate_coupons();
		} else {
			$o->calculate_totals( wc_tax_enabled() );
		}
		$o->add_order_note( __( 'Order edited in the KartDeck panel.', 'kartdeck-wp' ) . ( $changes ? ' ' . implode( ', ', array_slice( $changes, 0, 8 ) ) . '.' : '' ), false, true );
		$o->save();
		KDWP_Rest::flush_customer_cache();
		return self::order_edit_data( $req );
	}

	/* =============== REFUND =============== */

	public static function order_refund( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$o = wc_get_order( (int) $req['id'] );
		if ( ! $o || 'shop_order' !== $o->get_type() ) { return self::err( 'Order not found.', 404 ); }
		$left   = (float) $o->get_total() - (float) $o->get_total_refunded();
		$amount = round( (float) wc_format_decimal( $req->get_param( 'amount' ) ), wc_get_price_decimals() );
		if ( $amount <= 0 || $amount > $left + 0.001 ) {
			return self::err( sprintf( 'Refund amount must be between 1 and %s.', wc_format_decimal( $left, wc_get_price_decimals() ) ) );
		}
		$restock = (bool) $req->get_param( 'restock' );
		$lines   = array();
		if ( $restock ) {
			foreach ( $o->get_items() as $iid => $it ) {
				$qty = (int) $it->get_quantity() + (int) $o->get_qty_refunded_for_item( $iid );
				if ( $qty > 0 ) { $lines[ $iid ] = array( 'qty' => $qty, 'refund_total' => 0 ); }
			}
		}
		$refund = wc_create_refund( array(
			'amount'         => $amount,
			'reason'         => sanitize_text_field( (string) $req->get_param( 'reason' ) ),
			'order_id'       => $o->get_id(),
			'line_items'     => $lines,
			'refund_payment' => false,
			'restock_items'  => $restock,
		) );
		if ( is_wp_error( $refund ) ) { return self::err( $refund->get_error_message() ); }
		KDWP_Rest::flush_customer_cache();
		return array( 'ok' => true, 'refunded' => (float) wc_get_order( $o->get_id() )->get_total_refunded() );
	}

	/** Products and variations that can be added to an order. */
	public static function pick_products( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$q    = sanitize_text_field( (string) $req->get_param( 'q' ) );
		$args = array( 'status' => array( 'publish', 'private' ), 'limit' => 12, 'orderby' => 'title', 'order' => 'ASC' );
		if ( $q ) { $args['s'] = $q; }
		$out = array();
		foreach ( wc_get_products( $args ) as $p ) {
			if ( $p->is_type( 'variable' ) ) {
				foreach ( $p->get_children() as $cid ) {
					$v = wc_get_product( $cid );
					if ( ! $v || ! $v->is_purchasable() ) { continue; }
					$out[] = self::pick_row( $v, $p );
				}
			} elseif ( $p->is_purchasable() ) {
				$out[] = self::pick_row( $p, null );
			}
			if ( count( $out ) >= 20 ) { break; }
		}
		return $out;
	}

	private static function pick_row( $p, $parent ) {
		$img = $p->get_image_id() ? $p->get_image_id() : ( $parent ? $parent->get_image_id() : 0 );
		return array(
			'id'    => $p->get_id(),
			'name'  => wp_strip_all_tags( $p->get_name() ),
			'price' => (float) $p->get_price(),
			'stock' => $p->managing_stock() ? (int) $p->get_stock_quantity() : null,
			'out'   => ! $p->is_in_stock(),
			'image' => $img ? (string) wp_get_attachment_image_url( $img, 'thumbnail' ) : '',
		);
	}

	/* =============== COUPONS =============== */

	private static function coupon_row( $c ) {
		$exp = $c->get_date_expires();
		return array(
			'id'           => $c->get_id(),
			'code'         => $c->get_code(),
			'type'         => 'percent' === $c->get_discount_type() ? 'percent' : 'fixed',
			'amount'       => (float) $c->get_amount(),
			'freeShipping' => $c->get_free_shipping(),
			'minimum'      => '' === $c->get_minimum_amount() ? '' : (float) $c->get_minimum_amount(),
			'expires'      => $exp ? $exp->date( 'Y-m-d' ) : '',
			'expired'      => $exp ? $exp->getTimestamp() < time() : false,
			'usageLimit'   => $c->get_usage_limit() ? (int) $c->get_usage_limit() : '',
			'perUser'      => 1 === (int) $c->get_usage_limit_per_user(),
			'used'         => (int) $c->get_usage_count(),
			'active'       => 'publish' === get_post_status( $c->get_id() ),
			'description'  => $c->get_description(),
		);
	}

	public static function coupons() {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$ids = get_posts( array( 'post_type' => 'shop_coupon', 'post_status' => array( 'publish', 'draft', 'pending', 'private', 'future' ), 'numberposts' => 300, 'fields' => 'ids', 'orderby' => 'date', 'order' => 'DESC' ) );
		$out = array();
		foreach ( $ids as $id ) {
			$c = new WC_Coupon( $id );
			if ( $c->get_id() ) { $out[] = self::coupon_row( $c ); }
		}
		return array( 'coupons' => $out, 'enabled' => wc_coupons_enabled() );
	}

	public static function coupon_save( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$d    = (array) $req->get_json_params();
		$id   = absint( $d['id'] ?? 0 );
		$code = wc_format_coupon_code( sanitize_text_field( $d['code'] ?? '' ) );
		if ( '' === $code ) { return self::err( 'Write a coupon code.' ); }
		$other = wc_get_coupon_id_by_code( $code, $id );
		if ( $other ) { return self::err( 'This code is already used by another coupon.' ); }
		$type   = 'percent' === ( $d['type'] ?? '' ) ? 'percent' : 'fixed_cart';
		$amount = max( 0, (float) wc_format_decimal( $d['amount'] ?? 0 ) );
		$free   = ! empty( $d['freeShipping'] );
		if ( 'percent' === $type && $amount > 100 ) { return self::err( 'A percentage discount can’t be more than 100%.' ); }
		if ( $amount <= 0 && ! $free ) { return self::err( 'Add a discount amount or turn on free delivery.' ); }
		$c = new WC_Coupon( $id );
		$c->set_code( $code );
		$c->set_discount_type( $type );
		$c->set_amount( $amount );
		$c->set_free_shipping( $free );
		$c->set_minimum_amount( '' === ( $d['minimum'] ?? '' ) ? '' : wc_format_decimal( $d['minimum'] ) );
		$c->set_date_expires( ! empty( $d['expires'] ) ? sanitize_text_field( $d['expires'] ) . ' 23:59:59' : null );
		$c->set_usage_limit( absint( $d['usageLimit'] ?? 0 ) );
		$c->set_usage_limit_per_user( ! empty( $d['perUser'] ) ? 1 : 0 );
		$c->set_individual_use( true );
		$c->set_description( sanitize_text_field( $d['description'] ?? '' ) );
		$cid = $c->save();
		wp_update_post( array( 'ID' => $cid, 'post_status' => array_key_exists( 'active', $d ) && ! $d['active'] ? 'draft' : 'publish' ) );
		return self::coupon_row( new WC_Coupon( $cid ) );
	}

	public static function coupon_delete( WP_REST_Request $req ) {
		$id = absint( $req['id'] );
		if ( 'shop_coupon' !== get_post_type( $id ) ) { return self::err( 'Coupon not found.', 404 ); }
		wp_trash_post( $id );
		return array( 'ok' => true );
	}

	public static function coupons_enable() {
		update_option( 'woocommerce_enable_coupons', 'yes' );
		return array( 'enabled' => true );
	}

	/* =============== PRODUCT BULK =============== */

	public static function products_bulk( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$ids    = array_slice( array_map( 'absint', (array) $req->get_param( 'ids' ) ), 0, 300 );
		$action = sanitize_key( $req->get_param( 'action' ) );
		$done   = 0;
		foreach ( $ids as $id ) {
			$p = wc_get_product( $id );
			if ( ! $p ) { continue; }
			if ( 'show' === $action || 'hide' === $action ) {
				$p->set_catalog_visibility( 'show' === $action ? 'visible' : 'hidden' );
				if ( 'show' === $action && 'publish' !== $p->get_status() ) { $p->set_status( 'publish' ); }
				$p->save();
			} elseif ( 'delete' === $action ) {
				$p->delete( false );
			} elseif ( 'price' === $action ) {
				$mode  = sanitize_key( $req->get_param( 'mode' ) ); // up | down
				$by    = sanitize_key( $req->get_param( 'by' ) );   // percent | amount
				$value = abs( (float) $req->get_param( 'value' ) );
				$targets = $p->is_type( 'variable' ) ? array_filter( array_map( 'wc_get_product', $p->get_children() ) ) : array( $p );
				foreach ( $targets as $t ) {
					$reg = (float) $t->get_regular_price();
					if ( $reg <= 0 ) { continue; }
					$delta = 'percent' === $by ? $reg * $value / 100 : $value;
					$new   = max( 0, 'down' === $mode ? $reg - $delta : $reg + $delta );
					$t->set_regular_price( wc_format_decimal( round( $new, wc_get_price_decimals() ) ) );
					if ( '' !== $t->get_sale_price() && (float) $t->get_sale_price() >= $new ) { $t->set_sale_price( '' ); }
					$t->save();
				}
				if ( $p->is_type( 'variable' ) ) { WC_Product_Variable::sync( $p->get_id() ); }
				wc_delete_product_transients( $p->get_id() );
			} else {
				return self::err( 'Unknown action.' );
			}
			$done++;
		}
		return array( 'updated' => $done );
	}

	/* =============== PRODUCT OPTIONS (used by KDWP_Rest::product / product_save) =============== */

	/** Variation options of a product: [ [ 'name' => 'Size', 'values' => [...] ], ... ]. */
	public static function options_of( $p ) {
		$out = array();
		foreach ( $p->get_attributes() as $key => $a ) {
			if ( ! $a->get_variation() ) { continue; }
			if ( $a->is_taxonomy() ) {
				$names = array();
				foreach ( $a->get_terms() ? $a->get_terms() : array() as $t ) { $names[] = $t->name; }
				$out[] = array( 'name' => wc_attribute_label( $a->get_name() ), 'key' => $key, 'tax' => $a->get_name(), 'values' => $names );
			} else {
				$out[] = array( 'name' => $a->get_name(), 'key' => $key, 'tax' => '', 'values' => array_values( $a->get_options() ) );
			}
		}
		return $out;
	}

	/** A variation's chosen value for each option, by option name. */
	public static function variant_attrs( $v, $options ) {
		$raw = $v->get_attributes();
		$out = array();
		foreach ( $options as $op ) {
			$val = $raw[ $op['key'] ] ?? ( $raw[ sanitize_title( $op['name'] ) ] ?? '' );
			if ( $op['tax'] && '' !== $val ) {
				$term = get_term_by( 'slug', $val, $op['tax'] );
				$val  = $term ? $term->name : $val;
			} elseif ( '' !== $val ) {
				foreach ( $op['values'] as $choice ) {
					if ( sanitize_title( $choice ) === sanitize_title( $val ) ) { $val = $choice; break; }
				}
			}
			$out[ $op['name'] ] = $val;
		}
		return $out;
	}

	/**
	 * Saves variation options and their combinations. $d['options'] and $d['variants'] come from the panel.
	 * Existing global attributes (like pa_color) stay global; new ones are saved on the product.
	 */
	public static function save_variations( $p, $d ) {
		$options = array();
		foreach ( array_slice( (array) ( $d['options'] ?? array() ), 0, 3 ) as $op ) {
			$name   = sanitize_text_field( $op['name'] ?? '' );
			$values = array_values( array_unique( array_filter( array_map( 'sanitize_text_field', (array) ( $op['values'] ?? array() ) ), 'strlen' ) ) );
			if ( '' !== $name && $values ) { $options[] = array( 'name' => $name, 'values' => $values ); }
		}
		// Older panel format: a single "Size" list.
		if ( ! $options && ! empty( $d['variants'] ) ) {
			$sizes = array();
			foreach ( (array) $d['variants'] as $v ) { if ( ! empty( $v['size'] ) ) { $sizes[] = sanitize_text_field( $v['size'] ); } }
			if ( $sizes ) {
				$options = array( array( 'name' => 'Size', 'values' => array_values( array_unique( $sizes ) ) ) );
				foreach ( $d['variants'] as $i => $v ) { $d['variants'][ $i ]['attrs'] = array( 'Size' => $v['size'] ?? '' ); }
			}
		}
		if ( ! $options ) {
			return new WP_Error( 'kdwp_bad', 'Add at least one option with values (for example Size: 250 g, 500 g).', array( 'status' => 400 ) );
		}

		$existing = array();
		foreach ( self::options_of( $p ) as $op ) { $existing[ strtolower( $op['name'] ) ] = $op; }
		$attrs = array();
		$map   = array(); // option name => [ 'key' => attribute key, 'tax' => taxonomy, 'slugs' => [ value => slug ] ]
		$pos   = 0;
		foreach ( $options as $op ) {
			$a   = new WC_Product_Attribute();
			$old = $existing[ strtolower( $op['name'] ) ] ?? null;
			if ( $old && $old['tax'] && taxonomy_exists( $old['tax'] ) ) {
				$ids = array(); $slugs = array();
				foreach ( $op['values'] as $val ) {
					$term = get_term_by( 'name', $val, $old['tax'] );
					if ( ! $term ) {
						$ins  = wp_insert_term( $val, $old['tax'] );
						$term = is_wp_error( $ins ) ? null : get_term( $ins['term_id'], $old['tax'] );
					}
					if ( $term ) { $ids[] = $term->term_id; $slugs[ $val ] = $term->slug; }
				}
				$a->set_id( wc_attribute_taxonomy_id_by_name( $old['tax'] ) );
				$a->set_name( $old['tax'] );
				$a->set_options( $ids );
				$map[ $op['name'] ] = array( 'key' => $old['tax'], 'slugs' => $slugs );
			} else {
				$a->set_name( $op['name'] );
				$a->set_options( $op['values'] );
				$map[ $op['name'] ] = array( 'key' => sanitize_title( $op['name'] ), 'slugs' => null );
			}
			$a->set_position( $pos++ );
			$a->set_visible( true );
			$a->set_variation( true );
			$attrs[] = $a;
		}
		// Keep the product's other (non-variation) attributes, such as specifications.
		foreach ( $p->get_attributes() as $a ) {
			if ( ! $a->get_variation() ) { $a->set_position( $pos++ ); $attrs[] = $a; }
		}
		$p->set_attributes( $attrs );
		$pid = $p->save();

		$keep = array();
		foreach ( (array) ( $d['variants'] ?? array() ) as $v ) {
			$vals = array();
			foreach ( $options as $op ) {
				$chosen = sanitize_text_field( $v['attrs'][ $op['name'] ] ?? '' );
				if ( ! in_array( $chosen, $op['values'], true ) ) { continue 2; }
				$m = $map[ $op['name'] ];
				$vals[ $m['key'] ] = null === $m['slugs'] ? $chosen : ( $m['slugs'][ $chosen ] ?? sanitize_title( $chosen ) );
			}
			$vid = absint( $v['id'] ?? 0 );
			if ( $vid && wp_get_post_parent_id( $vid ) !== $pid ) { $vid = 0; }
			$var = $vid ? new WC_Product_Variation( $vid ) : new WC_Product_Variation();
			$var->set_parent_id( $pid );
			$var->set_attributes( $vals );
			// Weight-type values (500 g, 1 kg, 1 L) also fill the parcel weight for couriers.
			if ( '' === (string) $var->get_weight() ) {
				foreach ( $vals as $lbl ) {
					$w = KDWP_Settings::weight_from_label( $lbl );
					if ( null !== $w ) { $var->set_weight( wc_format_decimal( $w ) ); break; }
				}
			}
			$var->set_regular_price( KDWP_Rest::price_or_empty( $v['price'] ?? '' ) );
			$var->set_sale_price( KDWP_Rest::price_or_empty( $v['sale'] ?? '' ) );
			$stock = trim( (string) ( $v['stock'] ?? '' ) );
			if ( '' !== $stock ) {
				$var->set_manage_stock( true );
				$var->set_stock_quantity( (int) $stock );
			} else {
				$var->set_manage_stock( false );
				$var->set_stock_status( 'instock' );
			}
			$sku = sanitize_text_field( $v['sku'] ?? '' );
			try { $var->set_sku( $sku ); } catch ( Exception $ex ) {
				return new WP_Error( 'kdwp_sku', sprintf( 'The SKU "%s" is already used by another product.', $sku ), array( 'status' => 400 ) );
			}
			$var->set_status( 'publish' );
			$saved  = $var->save();
			$keep[] = $saved;
			update_post_meta( $saved, '_kdwp_cost', KDWP_Rest::price_or_empty( $v['cost'] ?? '' ) );
		}
		if ( ! $keep ) {
			return new WP_Error( 'kdwp_bad', 'Add a price for at least one combination.', array( 'status' => 400 ) );
		}
		foreach ( wc_get_product( $pid )->get_children() as $cid ) {
			if ( ! in_array( $cid, $keep, true ) ) { wp_delete_post( $cid, true ); }
		}
		WC_Product_Variable::sync( $pid );
		return $pid;
	}

	/* =============== REPORTS =============== */

	public static function reports( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$tz   = wp_timezone();
		$from = sanitize_text_field( (string) $req->get_param( 'from' ) );
		$to   = sanitize_text_field( (string) $req->get_param( 'to' ) );
		$re   = '/^\d{4}-\d{2}-\d{2}$/';
		$now  = new DateTimeImmutable( 'now', $tz );
		$f    = preg_match( $re, $from ) ? new DateTimeImmutable( $from . ' 00:00:00', $tz ) : $now->modify( '-29 days' )->setTime( 0, 0 );
		$t    = preg_match( $re, $to ) ? new DateTimeImmutable( $to . ' 23:59:59', $tz ) : $now;
		if ( $t < $f ) { list( $f, $t ) = array( $t->setTime( 0, 0 ), $f->setTime( 23, 59, 59 ) ); }
		$start = $f->getTimestamp(); $end = $t->getTimestamp();
		$days  = (int) floor( ( $end - $start ) / DAY_IN_SECONDS ) + 1;
		$byMonth = $days > 62;

		// Buckets.
		$labels = array(); $index = array();
		$cur = $f;
		while ( $cur <= $t ) {
			$k = $byMonth ? $cur->format( 'Y-m' ) : $cur->format( 'Y-m-d' );
			if ( ! isset( $index[ $k ] ) ) {
				$index[ $k ] = count( $labels );
				$labels[]    = $byMonth ? wp_date( 'M Y', $cur->getTimestamp() ) : wp_date( 'j M', $cur->getTimestamp() );
			}
			$cur = $byMonth ? $cur->modify( 'first day of next month' ) : $cur->modify( '+1 day' );
		}
		$series = array_fill( 0, count( $labels ), 0 );
		$oseries = array_fill( 0, count( $labels ), 0 );

		$all = KDWP_Rest::orders_between( $start, $end, null, 5000 );
		$valid = KDWP_Rest::valid_sale_statuses();
		$sales = 0; $orders = 0; $items = 0; $refunds = 0; $discounts = 0; $shipping = 0; $cost = 0;
		$products = array(); $cats = array(); $pay = array(); $areas = array(); $status = array();
		$catName = array();
		foreach ( $all as $o ) {
			$st = $o->get_status();
			$status[ $st ] = ( $status[ $st ] ?? 0 ) + 1;
			$refunds += (float) $o->get_total_refunded();
			if ( ! in_array( $st, $valid, true ) ) { continue; }
			$net = (float) $o->get_total() - (float) $o->get_total_refunded();
			$sales += $net; $orders++;
			$discounts += (float) $o->get_discount_total();
			foreach ( $o->get_fees() as $fee ) { if ( (float) $fee->get_total() < 0 ) { $discounts += -1 * (float) $fee->get_total(); } }
			$shipping += (float) $o->get_shipping_total();
			$cost += KDWP_Rest::sum_cost( $o );
			$c = $o->get_date_created();
			if ( $c ) {
				$k = $byMonth ? wp_date( 'Y-m', $c->getTimestamp() ) : wp_date( 'Y-m-d', $c->getTimestamp() );
				if ( isset( $index[ $k ] ) ) { $series[ $index[ $k ] ] += $net; $oseries[ $index[ $k ] ]++; }
			}
			$pk = KDWP_Rest::pay_short( $o->get_payment_method(), $o->get_payment_method_title() );
			$pk = 'COD' === $pk ? 'Cash on delivery' : $pk;
			$pay[ $pk ] = ( $pay[ $pk ] ?? 0 ) + $net;
			$city = trim( $o->get_billing_city() ? $o->get_billing_city() : $o->get_shipping_city() );
			$city = '' === $city ? '—' : ucwords( strtolower( $city ) );
			$areas[ $city ] = array( 'orders' => ( $areas[ $city ]['orders'] ?? 0 ) + 1, 'amount' => ( $areas[ $city ]['amount'] ?? 0 ) + $net );
			foreach ( $o->get_items() as $it ) {
				$q = (int) $it->get_quantity(); $rev = (float) $it->get_total();
				$items += $q;
				$pid = $it->get_product_id();
				$nm  = $pid ? get_the_title( $pid ) : $it->get_name();
				if ( ! isset( $products[ $pid ] ) ) { $products[ $pid ] = array( 'id' => $pid, 'name' => $nm, 'qty' => 0, 'revenue' => 0 ); }
				$products[ $pid ]['qty'] += $q; $products[ $pid ]['revenue'] += $rev;
				$terms = $pid ? wp_get_post_terms( $pid, 'product_cat', array( 'fields' => 'ids' ) ) : array();
				foreach ( is_array( $terms ) && $terms ? array_slice( $terms, 0, 1 ) : array( 0 ) as $tid ) {
					if ( ! isset( $catName[ $tid ] ) ) { $term = $tid ? get_term( $tid ) : null; $catName[ $tid ] = $term && ! is_wp_error( $term ) ? $term->name : 'Other'; }
					$cn = $catName[ $tid ];
					$cats[ $cn ] = ( $cats[ $cn ] ?? 0 ) + $rev;
				}
			}
		}
		usort( $products, function ( $a, $b ) { return $b['revenue'] <=> $a['revenue']; } );
		arsort( $cats ); arsort( $pay );
		uasort( $areas, function ( $a, $b ) { return $b['amount'] <=> $a['amount']; } );
		$exp = 0;
		foreach ( (array) get_option( 'kdwp_expenses', array() ) as $x ) {
			if ( isset( $x['date'] ) && $x['date'] >= $start && $x['date'] <= $end ) { $exp += (float) $x['amount']; }
		}
		$list = function ( $arr ) { $o = array(); foreach ( $arr as $k => $v ) { $o[] = array( 'label' => (string) $k, 'amount' => is_array( $v ) ? $v['amount'] : $v, 'orders' => is_array( $v ) ? $v['orders'] : null ); } return $o; };
		return array(
			'from'      => $f->format( 'Y-m-d' ), 'to' => $t->format( 'Y-m-d' ), 'byMonth' => $byMonth,
			'sales'     => $sales, 'orders' => $orders, 'aov' => $orders ? $sales / $orders : 0, 'items' => $items,
			'refunds'   => $refunds, 'discounts' => $discounts, 'shipping' => $shipping,
			'cost'      => $cost, 'expenses' => $exp, 'profit' => $sales - $shipping - $cost - $exp,
			'labels'    => $labels, 'series' => $series, 'orderSeries' => $oseries,
			'products'  => array_slice( $products, 0, 15 ),
			'categories'=> array_slice( $list( $cats ), 0, 8 ),
			'payments'  => $list( $pay ),
			'areas'     => array_slice( $list( $areas ), 0, 10 ),
			'statuses'  => $status,
			'allOrders' => count( $all ),
			'hasCost'   => $cost > 0,
		);
	}
}
