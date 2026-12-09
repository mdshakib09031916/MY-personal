<?php
defined( 'ABSPATH' ) || exit;

/**
 * New sale (POS) and dues.
 *
 * A POS sale is a normal WooCommerce order (created via "kartdeck-pos"), so stock,
 * reports and the website stay in step. If the customer pays less than the total,
 * the rest is saved on the order as a due (_kdwp_due) and shows on the customer.
 * "Receive payment" settles a customer's dues, oldest order first.
 */
class KDWP_Pos {

	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
	}

	public static function routes() {
		$r = function ( $path, $methods, $cb, $perm = 'open' ) {
			register_rest_route( 'kartdeck/v1', $path, array(
				'methods'             => $methods,
				'callback'            => array( __CLASS__, $cb ),
				'permission_callback' => array( 'KDWP_Rest', 'perm_' . $perm ),
			) );
		};
		$r( '/pos/products', 'GET', 'products' );
		$r( '/pos/customer', 'GET', 'customer' );
		$r( '/pos/sale', 'POST', 'sale', 'edit' );
		$r( '/dues', 'GET', 'dues' );
		$r( '/dues/receive', 'POST', 'receive', 'edit' );
	}

	public static function methods() {
		return array(
			'cash'  => 'Cash',
			'bkash' => 'bKash',
			'nagad' => 'Nagad',
			'card'  => 'Card',
			'bank'  => 'Bank transfer',
			'cod'   => 'Cash on delivery',
		);
	}

	/* ---------- products ---------- */

	private static function row( $p, $parent ) {
		$img = $p->get_image_id() ? $p->get_image_id() : ( $parent ? $parent->get_image_id() : 0 );
		$name = $parent ? $parent->get_name() : $p->get_name();
		$opt  = $parent ? wc_get_formatted_variation( $p, true, false, false ) : '';
		return array(
			'id'    => $p->get_id(),
			'name'  => wp_strip_all_tags( $name ),
			'opt'   => wp_strip_all_tags( (string) $opt ),
			'sku'   => $p->get_sku(),
			'price' => (float) $p->get_price(),
			'stock' => $p->managing_stock() ? (int) $p->get_stock_quantity() : null,
			'out'   => ! $p->is_in_stock(),
			'image' => $img ? (string) wp_get_attachment_image_url( $img, 'thumbnail' ) : '',
		);
	}

	/** Search by name, or exact SKU / barcode (a scanner types the SKU and Enter). */
	public static function products( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$q   = sanitize_text_field( (string) $req->get_param( 'q' ) );
		$out = array();
		if ( '' !== $q ) {
			$by_sku = wc_get_product_id_by_sku( $q );
			if ( $by_sku ) {
				$p = wc_get_product( $by_sku );
				if ( $p && ! $p->is_type( 'variable' ) ) {
					$parent = $p->get_parent_id() ? wc_get_product( $p->get_parent_id() ) : null;
					return array( 'items' => array( self::row( $p, $parent ) ), 'exact' => true );
				}
			}
		}
		$args = array( 'status' => array( 'publish', 'private' ), 'limit' => 40, 'orderby' => '' === $q ? 'popularity' : 'title', 'order' => '' === $q ? 'DESC' : 'ASC' );
		if ( '' !== $q ) { $args['s'] = $q; }
		foreach ( wc_get_products( $args ) as $p ) {
			if ( $p->is_type( 'variable' ) ) {
				foreach ( $p->get_children() as $cid ) {
					$v = wc_get_product( $cid );
					if ( $v && $v->is_purchasable() ) { $out[] = self::row( $v, $p ); }
				}
			} elseif ( $p->is_purchasable() ) {
				$out[] = self::row( $p, null );
			}
			if ( count( $out ) >= 60 ) { break; }
		}
		return array( 'items' => $out, 'exact' => false );
	}

	/** Finds a returning customer by phone: name, address, record and dues. */
	public static function customer( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$ph = KDWP_Flow::phone( (string) $req->get_param( 'phone' ) );
		if ( strlen( $ph ) < 6 ) { return array( 'found' => false ); }
		$orders = wc_get_orders( array( 'type' => 'shop_order', 'limit' => 1, 'orderby' => 'date', 'order' => 'DESC', 'billing_phone' => $ph ) );
		if ( ! $orders ) {
			$orders = wc_get_orders( array( 'type' => 'shop_order', 'limit' => 1, 'orderby' => 'date', 'order' => 'DESC', 'billing_phone' => '+88' . $ph ) );
		}
		$rec = KDWP_Flow::record_for( $ph );
		if ( ! $orders ) {
			return array( 'found' => false, 'record' => $rec, 'due' => 0 );
		}
		$o = $orders[0];
		return array(
			'found'   => true,
			'name'    => trim( $o->get_billing_first_name() . ' ' . $o->get_billing_last_name() ),
			'address' => $o->get_billing_address_1(),
			'city'    => $o->get_billing_city(),
			'record'  => $rec,
			'due'     => self::due_of( $ph ),
		);
	}

	/* ---------- sale ---------- */

	public static function sale( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$d     = (array) $req->get_json_params();
		$lines = array_slice( (array) ( $d['items'] ?? array() ), 0, 100 );
		if ( ! $lines ) {
			return new WP_Error( 'kdwp_bad', 'Add at least one product.', array( 'status' => 400 ) );
		}
		$phone = KDWP_Flow::phone( (string) ( $d['phone'] ?? '' ) );
		if ( $phone && KDWP_Flow::is_blocked( $phone ) && empty( $d['allowBlocked'] ) ) {
			return new WP_Error( 'kdwp_blocked', 'This phone number is on your blocklist.', array( 'status' => 400 ) );
		}
		$methods = self::methods();
		$method  = isset( $methods[ $d['method'] ?? '' ] ) ? $d['method'] : 'cash';
		$deliver = ! empty( $d['delivery'] );

		$o = wc_create_order( array( 'created_via' => 'kartdeck-pos', 'customer_id' => 0 ) );
		if ( is_wp_error( $o ) ) {
			return new WP_Error( 'kdwp_bad', $o->get_error_message(), array( 'status' => 400 ) );
		}
		foreach ( $lines as $l ) {
			$p   = wc_get_product( absint( $l['id'] ?? 0 ) );
			$qty = max( 1, (int) ( $l['qty'] ?? 1 ) );
			if ( ! $p || $p->is_type( 'variable' ) ) { continue; }
			$args = array();
			if ( isset( $l['price'] ) && '' !== $l['price'] ) {
				$unit = max( 0, (float) wc_format_decimal( $l['price'] ) );
				$args = array( 'subtotal' => $unit * $qty, 'total' => $unit * $qty );
			}
			$o->add_product( $p, $qty, $args );
		}
		if ( ! $o->get_items() ) {
			$o->delete( true );
			return new WP_Error( 'kdwp_bad', 'These products can’t be sold.', array( 'status' => 400 ) );
		}

		$name  = sanitize_text_field( (string) ( $d['name'] ?? '' ) );
		$parts = preg_split( '/\s+/', trim( $name ), 2 );
		$addr  = array(
			'first_name' => $name ? $parts[0] : __( 'Walk-in customer', 'kartdeck-wp' ),
			'last_name'  => $parts[1] ?? '',
			'phone'      => $phone,
			'address_1'  => sanitize_text_field( (string) ( $d['address'] ?? '' ) ),
			'city'       => sanitize_text_field( (string) ( $d['city'] ?? '' ) ),
			'country'    => 'BD',
		);
		$o->set_address( $addr, 'billing' );
		if ( $deliver ) { $o->set_address( $addr, 'shipping' ); }

		$ship = max( 0, (float) wc_format_decimal( $d['shipping'] ?? 0 ) );
		if ( $ship > 0 ) {
			$line = new WC_Order_Item_Shipping();
			$line->set_method_title( __( 'Delivery', 'kartdeck-wp' ) );
			$line->set_method_id( 'kdwp_delivery' );
			$line->set_total( $ship );
			$o->add_item( $line );
		}
		$disc = max( 0, (float) wc_format_decimal( $d['discount'] ?? 0 ) );
		if ( $disc > 0 ) {
			$fee = new WC_Order_Item_Fee();
			$fee->set_name( __( 'Discount', 'kartdeck-wp' ) );
			$fee->add_meta_data( '_kdwp_discount', 1, true );
			$fee->set_tax_status( 'none' );
			$fee->set_amount( -$disc );
			$fee->set_total( -$disc );
			$o->add_item( $fee );
		}
		$o->set_payment_method( 'cod' === $method ? 'cod' : 'kdwp_' . $method );
		$o->set_payment_method_title( $methods[ $method ] );
		if ( ! empty( $d['note'] ) ) { $o->set_customer_note( sanitize_textarea_field( $d['note'] ) ); }
		$o->calculate_totals( false );
		$total = (float) $o->get_total();
		if ( $total < 0 ) {
			$o->delete( true );
			return new WP_Error( 'kdwp_bad', 'The discount is more than the total.', array( 'status' => 400 ) );
		}

		// Payment now and what is left (due). Cash on delivery: everything is collected by the courier.
		$paid = 'cod' === $method ? 0 : ( isset( $d['paid'] ) && '' !== $d['paid'] ? max( 0, (float) wc_format_decimal( $d['paid'] ) ) : $total );
		$paid = min( $paid, $total );
		$due  = 'cod' === $method ? 0 : round( $total - $paid, wc_get_price_decimals() );
		$o->update_meta_data( '_kdwp_paid', $paid );
		$o->update_meta_data( '_kdwp_due', $due );
		$o->update_meta_data( '_kdwp_cashier', get_current_user_id() );
		if ( $paid > 0 ) {
			$o->update_meta_data( '_kdwp_payments', array( array( 'amount' => $paid, 'method' => $method, 'date' => time(), 'by' => get_current_user_id() ) ) );
		}
		$o->save();

		// Counter sales are finished now; sales for delivery wait as Confirmed for the courier.
		$status = $deliver ? 'processing' : 'completed';
		$note   = $due > 0 ? sprintf( __( 'Sold in KartDeck POS. Paid %1$s, due %2$s.', 'kartdeck-wp' ), wc_format_decimal( $paid, 2 ), wc_format_decimal( $due, 2 ) ) : __( 'Sold in KartDeck POS.', 'kartdeck-wp' );
		if ( $due <= 0 && 'cod' !== $method ) {
			$o->set_date_paid( time() );
		}
		$o->update_status( $status, $note, true );
		KDWP_Rest::flush_customer_cache();
		KDWP_Flow::flush_records();

		$o = wc_get_order( $o->get_id() );
		return self::receipt( $o );
	}

	/** Everything the 80 mm receipt needs. */
	public static function receipt( $o ) {
		$items = array();
		foreach ( $o->get_items() as $it ) {
			$q = max( 1, (int) $it->get_quantity() );
			$items[] = array( 'name' => $it->get_name(), 'qty' => $q, 'price' => round( (float) $it->get_subtotal() / $q, 2 ), 'total' => (float) $it->get_subtotal() );
		}
		$disc = 0;
		foreach ( $o->get_fees() as $fee ) { if ( (float) $fee->get_total() < 0 ) { $disc += -1 * (float) $fee->get_total(); } }
		$c = $o->get_date_created();
		$s = KDWP_Settings::get();
		return array(
			'id'       => $o->get_id(),
			'number'   => $o->get_order_number(),
			'date'     => $c ? $c->getTimestamp() : time(),
			'name'     => trim( $o->get_billing_first_name() . ' ' . $o->get_billing_last_name() ),
			'phone'    => $o->get_billing_phone(),
			'items'    => $items,
			'subtotal' => (float) $o->get_subtotal(),
			'shipping' => (float) $o->get_shipping_total(),
			'discount' => $disc,
			'total'    => (float) $o->get_total(),
			'paid'     => (float) $o->get_meta( '_kdwp_paid' ),
			'due'      => (float) $o->get_meta( '_kdwp_due' ),
			'method'   => $o->get_payment_method_title(),
			'status'   => $o->get_status(),
			'store'    => array( 'name' => $s['store_name'], 'phone' => $s['store_phone'], 'address' => $s['store_address'] ),
			'cashier'  => wp_get_current_user()->display_name,
		);
	}

	/* ---------- dues ---------- */

	/** Open dues per phone: [ phone => [ 'due' => total, 'orders' => [ids] ] ]. */
	public static function due_index() {
		$cached = get_transient( 'kdwp_dues' );
		if ( is_array( $cached ) ) { return $cached; }
		$orders = wc_get_orders( array(
			'type'       => 'shop_order',
			'limit'      => 2000,
			'orderby'    => 'date',
			'order'      => 'ASC',
			'status'     => array( 'completed', 'processing', 'on-hold', 'kd-transit' ),
			'meta_query' => array( array( 'key' => '_kdwp_due', 'value' => 0, 'compare' => '>', 'type' => 'DECIMAL(12,2)' ) ), // phpcs:ignore WordPress.DB.SlowDBQuery
		) );
		$out = array();
		foreach ( $orders as $o ) {
			$due = (float) $o->get_meta( '_kdwp_due' );
			if ( $due <= 0 ) { continue; }
			$ph = KDWP_Flow::phone( $o->get_billing_phone() );
			$k  = $ph ? $ph : 'o' . $o->get_id();
			if ( ! isset( $out[ $k ] ) ) {
				$out[ $k ] = array( 'phone' => $ph, 'name' => trim( $o->get_billing_first_name() . ' ' . $o->get_billing_last_name() ), 'due' => 0, 'orders' => array(), 'since' => $o->get_date_created() ? $o->get_date_created()->getTimestamp() : 0 );
			}
			$out[ $k ]['due']     += $due;
			$out[ $k ]['orders'][] = $o->get_id();
		}
		set_transient( 'kdwp_dues', $out, 10 * MINUTE_IN_SECONDS );
		return $out;
	}

	public static function flush_dues() {
		delete_transient( 'kdwp_dues' );
	}

	public static function due_of( $phone ) {
		$ph  = KDWP_Flow::phone( $phone );
		$all = self::due_index();
		return isset( $all[ $ph ] ) ? round( $all[ $ph ]['due'], 2 ) : 0;
	}

	public static function due_total() {
		return round( array_sum( array_column( self::due_index(), 'due' ) ), 2 );
	}

	public static function dues() {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$list = array_values( self::due_index() );
		usort( $list, function ( $a, $b ) { return $b['due'] <=> $a['due']; } );
		return array( 'items' => $list, 'total' => self::due_total() );
	}

	/** Records a payment from a customer and clears their dues, oldest order first. */
	public static function receive( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$ph     = KDWP_Flow::phone( (string) $req->get_param( 'phone' ) );
		$amount = round( (float) wc_format_decimal( $req->get_param( 'amount' ) ), 2 );
		$method = sanitize_key( (string) $req->get_param( 'method' ) );
		$method = isset( self::methods()[ $method ] ) ? $method : 'cash';
		$all    = self::due_index();
		if ( ! isset( $all[ $ph ] ) ) {
			return new WP_Error( 'kdwp_bad', 'This customer has no due.', array( 'status' => 400 ) );
		}
		if ( $amount <= 0 || $amount > $all[ $ph ]['due'] + 0.001 ) {
			return new WP_Error( 'kdwp_bad', sprintf( 'Amount must be between 1 and %s.', wc_format_decimal( $all[ $ph ]['due'], 2 ) ), array( 'status' => 400 ) );
		}
		$left = $amount;
		foreach ( $all[ $ph ]['orders'] as $oid ) {
			if ( $left <= 0 ) { break; }
			$o = wc_get_order( $oid );
			if ( ! $o ) { continue; }
			$due  = (float) $o->get_meta( '_kdwp_due' );
			$take = min( $due, $left );
			if ( $take <= 0 ) { continue; }
			$pays   = (array) $o->get_meta( '_kdwp_payments' );
			$pays[] = array( 'amount' => $take, 'method' => $method, 'date' => time(), 'by' => get_current_user_id() );
			$o->update_meta_data( '_kdwp_payments', $pays );
			$o->update_meta_data( '_kdwp_paid', (float) $o->get_meta( '_kdwp_paid' ) + $take );
			$o->update_meta_data( '_kdwp_due', round( $due - $take, 2 ) );
			if ( round( $due - $take, 2 ) <= 0 && ! $o->get_date_paid() ) { $o->set_date_paid( time() ); }
			$o->add_order_note( sprintf( __( 'Due payment received: %1$s (%2$s). Still due: %3$s.', 'kartdeck-wp' ), wc_format_decimal( $take, 2 ), self::methods()[ $method ], wc_format_decimal( max( 0, $due - $take ), 2 ) ), false, true );
			$o->save();
			$left -= $take;
		}
		self::flush_dues();
		return self::dues();
	}
}
