<?php
defined( 'ABSPATH' ) || exit;

/**
 * Order stages, returns, blocklist and the customer delivery record (fraud check).
 *
 * Stages map onto WooCommerce statuses so the website, emails and reports keep working:
 *   Pending    = pending + on-hold
 *   Confirmed  = processing
 *   In transit = kd-transit   (added by KartDeck)
 *   Delivered  = completed
 *   Returned   = kd-returned  (added by KartDeck)
 *   Cancelled  = cancelled + failed + refunded
 */
class KDWP_Flow {

	const BLOCK_OPTION = 'kdwp_blocklist';

	public static function init() {
		add_action( 'init', array( __CLASS__, 'register_statuses' ) );
		add_filter( 'wc_order_statuses', array( __CLASS__, 'add_statuses' ) );
		add_filter( 'woocommerce_reports_order_statuses', array( __CLASS__, 'report_statuses' ) );
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
		// Blocklist at checkout (classic and block checkout).
		add_action( 'woocommerce_after_checkout_validation', array( __CLASS__, 'checkout_block' ), 10, 2 );
		add_action( 'woocommerce_store_api_checkout_update_order_from_request', array( __CLASS__, 'store_api_block' ), 10, 2 );
	}

	/* ---------- statuses ---------- */

	public static function register_statuses() {
		register_post_status( 'wc-kd-transit', array(
			'label'                     => _x( 'In transit', 'Order status', 'kartdeck-wp' ),
			'public'                    => false,
			'exclude_from_search'       => false,
			'show_in_admin_all_list'    => true,
			'show_in_admin_status_list' => true,
			/* translators: %s: number of orders */
			'label_count'               => _n_noop( 'In transit <span class="count">(%s)</span>', 'In transit <span class="count">(%s)</span>', 'kartdeck-wp' ),
		) );
		register_post_status( 'wc-kd-returned', array(
			'label'                     => _x( 'Returned', 'Order status', 'kartdeck-wp' ),
			'public'                    => false,
			'exclude_from_search'       => false,
			'show_in_admin_all_list'    => true,
			'show_in_admin_status_list' => true,
			/* translators: %s: number of orders */
			'label_count'               => _n_noop( 'Returned <span class="count">(%s)</span>', 'Returned <span class="count">(%s)</span>', 'kartdeck-wp' ),
		) );
	}

	public static function add_statuses( $statuses ) {
		$out = array();
		foreach ( $statuses as $k => $v ) {
			$out[ $k ] = $v;
			if ( 'wc-processing' === $k ) {
				$out['wc-kd-transit'] = _x( 'In transit', 'Order status', 'kartdeck-wp' );
			}
		}
		if ( ! isset( $out['wc-kd-transit'] ) ) {
			$out['wc-kd-transit'] = _x( 'In transit', 'Order status', 'kartdeck-wp' );
		}
		$out['wc-kd-returned'] = _x( 'Returned', 'Order status', 'kartdeck-wp' );
		return $out;
	}

	public static function report_statuses( $statuses ) {
		if ( is_array( $statuses ) && in_array( 'processing', $statuses, true ) ) {
			$statuses[] = 'kd-transit';
		}
		return $statuses;
	}

	/** Stage key => WooCommerce statuses. */
	public static function stages() {
		return array(
			'pending'   => array( 'pending', 'on-hold' ),
			'confirmed' => array( 'processing' ),
			'transit'   => array( 'kd-transit' ),
			'delivered' => array( 'completed' ),
			'returned'  => array( 'kd-returned' ),
			'cancelled' => array( 'cancelled', 'failed', 'refunded' ),
		);
	}

	public static function stage_of( $status ) {
		foreach ( self::stages() as $k => $list ) {
			if ( in_array( $status, $list, true ) ) {
				return $k;
			}
		}
		return 'pending';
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
		$r( '/orders/(?P<id>\d+)/restock', 'POST', 'restock', 'edit' );
		$r( '/blocklist', 'GET', 'block_list' );
		$r( '/blocklist', 'POST', 'block_add', 'edit' );
		$r( '/blocklist/remove', 'POST', 'block_remove', 'edit' );
		$r( '/record', 'GET', 'record' );
	}

	/** Puts the items of a returned order back in stock (once). */
	public static function restock( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$o = wc_get_order( (int) $req['id'] );
		if ( ! $o || 'shop_order' !== $o->get_type() ) {
			return new WP_Error( 'kdwp_bad', 'Order not found.', array( 'status' => 404 ) );
		}
		if ( $o->get_meta( '_kdwp_restocked' ) ) {
			return new WP_Error( 'kdwp_bad', 'This order is already back in stock.', array( 'status' => 400 ) );
		}
		$lines = array();
		foreach ( $o->get_items() as $item ) {
			$product = $item->get_product();
			if ( ! $product || ! $product->managing_stock() ) { continue; }
			$reduced = $item->get_meta( '_reduced_stock', true );
			$qty     = '' !== $reduced ? (int) $reduced : (int) $item->get_quantity();
			if ( $qty <= 0 ) { continue; }
			$new = wc_update_product_stock( $product, $qty, 'increase' );
			$item->delete_meta_data( '_reduced_stock' );
			$item->save();
			$lines[] = $product->get_formatted_name() . ' +' . $qty . ( is_numeric( $new ) ? ' (' . $new . ')' : '' );
		}
		$o->update_meta_data( '_kdwp_restocked', time() );
		$o->add_order_note( __( 'Returned items put back in stock from KartDeck.', 'kartdeck-wp' ) . ( $lines ? ' ' . implode( ', ', $lines ) : '' ), false, true );
		$o->save();
		return KDWP_Rest::order_summary( wc_get_order( $o->get_id() ) );
	}

	/* ---------- phone helpers ---------- */

	/** Bangladeshi numbers to one shape: 01XXXXXXXXX. Other numbers: digits only. */
	public static function phone( $p ) {
		$p = str_replace( array( '০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯' ), array( '0', '1', '2', '3', '4', '5', '6', '7', '8', '9' ), (string) $p );
		$d = preg_replace( '/\D+/', '', $p );
		if ( 0 === strpos( $d, '880' ) && strlen( $d ) === 13 ) {
			$d = substr( $d, 2 );
		} elseif ( 0 === strpos( $d, '88' ) && strlen( $d ) === 13 ) {
			$d = substr( $d, 2 );
		} elseif ( 10 === strlen( $d ) && '1' === $d[0] ) {
			$d = '0' . $d;
		}
		return $d;
	}

	/* ---------- delivery record (fraud check) ---------- */

	/**
	 * Delivered / returned / cancelled counts per phone, from this store's own orders.
	 * Cached for 10 minutes and cleared when an order changes.
	 */
	public static function records() {
		$cached = get_transient( 'kdwp_records' );
		if ( is_array( $cached ) ) { return $cached; }
		$out    = array();
		$orders = wc_get_orders( array(
			'type'   => 'shop_order',
			'limit'  => 5000,
			'status' => array( 'completed', 'kd-returned', 'cancelled', 'refunded', 'kd-transit', 'processing', 'pending', 'on-hold', 'failed' ),
			'return' => 'objects',
		) );
		foreach ( $orders as $o ) {
			$ph = self::phone( $o->get_billing_phone() );
			if ( strlen( $ph ) < 6 ) { continue; }
			if ( ! isset( $out[ $ph ] ) ) { $out[ $ph ] = array( 'd' => 0, 'r' => 0, 'c' => 0, 't' => 0 ); }
			$st = $o->get_status();
			$out[ $ph ]['t']++;
			if ( 'completed' === $st ) { $out[ $ph ]['d']++; }
			elseif ( in_array( $st, array( 'kd-returned', 'refunded' ), true ) ) { $out[ $ph ]['r']++; }
			elseif ( in_array( $st, array( 'cancelled', 'failed' ), true ) ) { $out[ $ph ]['c']++; }
		}
		set_transient( 'kdwp_records', $out, 10 * MINUTE_IN_SECONDS );
		return $out;
	}

	public static function flush_records() {
		delete_transient( 'kdwp_records' );
	}

	/**
	 * One customer's record: counts and a simple level.
	 * new: no finished parcels yet · good: 80%+ delivered · watch: 50–79% · risk: under 50% or blocked.
	 */
	public static function record_for( $phone, $exclude_order = 0 ) {
		$ph  = self::phone( $phone );
		$all = self::records();
		$r   = isset( $all[ $ph ] ) ? $all[ $ph ] : array( 'd' => 0, 'r' => 0, 'c' => 0, 't' => 0 );
		$done = $r['d'] + $r['r'];
		$rate = $done ? (int) round( $r['d'] / $done * 100 ) : null;
		$blocked = self::is_blocked( $ph );
		if ( $blocked ) { $level = 'risk'; }
		elseif ( null === $rate ) { $level = $r['c'] >= 2 ? 'watch' : 'new'; }
		elseif ( $rate >= 80 ) { $level = 'good'; }
		elseif ( $rate >= 50 ) { $level = 'watch'; }
		else { $level = 'risk'; }
		return array(
			'delivered' => $r['d'], 'returned' => $r['r'], 'cancelled' => $r['c'], 'orders' => $r['t'],
			'rate' => $rate, 'level' => $level, 'blocked' => $blocked,
		);
	}

	public static function record( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		return self::record_for( (string) $req->get_param( 'phone' ) );
	}

	/* ---------- blocklist ---------- */

	public static function blocklist() {
		$l = get_option( self::BLOCK_OPTION, array() );
		return is_array( $l ) ? $l : array();
	}

	public static function is_blocked( $phone ) {
		$ph = self::phone( $phone );
		if ( strlen( $ph ) < 6 ) { return false; }
		foreach ( self::blocklist() as $b ) {
			if ( isset( $b['phone'] ) && $b['phone'] === $ph ) { return true; }
		}
		return false;
	}

	public static function block_list() {
		$l = self::blocklist();
		usort( $l, function ( $a, $b ) { return ( $b['date'] ?? 0 ) - ( $a['date'] ?? 0 ); } );
		return array( 'items' => array_values( $l ) );
	}

	public static function block_add( WP_REST_Request $req ) {
		$ph = self::phone( (string) $req->get_param( 'phone' ) );
		if ( strlen( $ph ) < 6 ) {
			return new WP_Error( 'kdwp_bad', 'Write a phone number.', array( 'status' => 400 ) );
		}
		$l = array_values( array_filter( self::blocklist(), function ( $b ) use ( $ph ) { return ( $b['phone'] ?? '' ) !== $ph; } ) );
		$l[] = array(
			'phone'  => $ph,
			'name'   => sanitize_text_field( (string) $req->get_param( 'name' ) ),
			'reason' => sanitize_text_field( (string) $req->get_param( 'reason' ) ),
			'date'   => time(),
		);
		update_option( self::BLOCK_OPTION, $l, false );
		self::flush_records();
		return self::block_list();
	}

	public static function block_remove( WP_REST_Request $req ) {
		$ph = self::phone( (string) $req->get_param( 'phone' ) );
		$l  = array_values( array_filter( self::blocklist(), function ( $b ) use ( $ph ) { return ( $b['phone'] ?? '' ) !== $ph; } ) );
		update_option( self::BLOCK_OPTION, $l, false );
		self::flush_records();
		return self::block_list();
	}

	public static function block_message() {
		return __( 'Sorry, we can’t take an order from this phone number. Please contact the store.', 'kartdeck-wp' );
	}

	public static function checkout_block( $data, $errors ) {
		$phone = $data['billing_phone'] ?? ( $data['shipping_phone'] ?? '' );
		if ( $phone && self::is_blocked( $phone ) ) {
			$errors->add( 'kdwp_blocked', self::block_message() );
		}
	}

	public static function store_api_block( $order, $request ) {
		$phone = $order->get_billing_phone() ? $order->get_billing_phone() : ( method_exists( $order, 'get_shipping_phone' ) ? $order->get_shipping_phone() : '' );
		if ( $phone && self::is_blocked( $phone ) ) {
			if ( class_exists( '\Automattic\WooCommerce\StoreApi\Exceptions\RouteException' ) ) {
				throw new \Automattic\WooCommerce\StoreApi\Exceptions\RouteException( 'kdwp_blocked', self::block_message(), 400 ); // phpcs:ignore WordPress.Security.EscapeOutput
			}
		}
	}
}
