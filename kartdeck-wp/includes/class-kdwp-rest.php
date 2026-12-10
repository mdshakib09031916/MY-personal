<?php
defined( 'ABSPATH' ) || exit;

/**
 * REST endpoints used by the panel. Everything reads from and writes to
 * WooCommerce through its own functions, so the panel and WooCommerce are
 * always the same data.
 */
class KDWP_Rest {

	const NS = 'kartdeck/v1';

	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
		// Never let a page cache / CDN keep panel data: new orders must show at once.
		add_filter( 'rest_post_dispatch', function ( $res, $server, $req ) {
			if ( $res instanceof WP_REST_Response && 0 === strpos( $req->get_route(), '/kartdeck/v1' ) ) {
				$res->header( 'Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0' );
				$res->header( 'X-LiteSpeed-Cache-Control', 'no-cache' );
				$res->header( 'Pragma', 'no-cache' );
			}
			return $res;
		}, 10, 3 );
		add_action( 'woocommerce_new_order', array( __CLASS__, 'flush_customer_cache' ) );
		add_action( 'woocommerce_order_status_changed', array( __CLASS__, 'flush_customer_cache' ) );
	}

	public static function flush_customer_cache() {
		delete_transient( 'kdwp_customers' );
		delete_transient( 'kdwp_records' );
		delete_transient( 'kdwp_dues' );
	}

	public static function r( $path, $methods, $cb, $perm = 'open' ) {
		register_rest_route( self::NS, $path, array(
			'methods'             => $methods,
			'callback'            => array( __CLASS__, $cb ),
			'permission_callback' => array( __CLASS__, 'perm_' . $perm ),
		) );
	}

	public static function routes() {
		self::r( '/bootstrap', 'GET', 'bootstrap' );
		self::r( '/setup', 'POST', 'setup', 'settings' );
		self::r( '/dashboard', 'GET', 'dashboard' );
		self::r( '/orders', 'GET', 'orders' );
		self::r( '/orders/bulk', 'POST', 'orders_bulk', 'edit' );
		self::r( '/orders/(?P<id>\d+)', 'GET', 'order' );
		self::r( '/orders/(?P<id>\d+)/status', 'POST', 'order_status', 'edit' );
		self::r( '/orders/(?P<id>\d+)/note', 'POST', 'order_note', 'edit' );
		self::r( '/products', 'GET', 'products' );
		self::r( '/products', 'POST', 'product_save', 'edit' );
		self::r( '/products/(?P<id>\d+)', 'GET', 'product' );
		self::r( '/products/(?P<id>\d+)', 'DELETE', 'product_delete', 'edit' );
		self::r( '/products/(?P<id>\d+)/visibility', 'POST', 'product_visibility', 'edit' );
		self::r( '/categories', 'GET', 'categories' );
		self::r( '/product-meta', 'GET', 'product_meta' );
		register_rest_route( 'kartdeck/v1', '/products/find', array( 'methods' => 'GET', 'callback' => array( 'KDWP_Product', 'find' ), 'permission_callback' => array( __CLASS__, 'perm_open' ) ) );
		self::r( '/categories', 'POST', 'category_create', 'edit' );
		self::r( '/customers', 'GET', 'customers' );
		self::r( '/inventory', 'GET', 'inventory' );
		self::r( '/inventory', 'POST', 'inventory_save', 'edit' );
		self::r( '/inventory/move', 'POST', 'inventory_move', 'edit' );
		self::r( '/inventory/log', 'GET', 'inventory_log' );
		self::r( '/money', 'GET', 'money' );
		self::r( '/expenses', 'POST', 'expense_add', 'edit' );
		self::r( '/expenses/(?P<id>[a-z0-9]+)', 'DELETE', 'expense_delete', 'edit' );
		self::r( '/settings', 'GET', 'settings_get' );
		self::r( '/settings', 'POST', 'settings_save', 'settings' );
		self::r( '/settings/reset', 'POST', 'settings_reset', 'settings' );
		self::r( '/notifications', 'GET', 'notifications' );
		self::r( '/pulse', 'GET', 'pulse' );
		self::r( '/notifications/read', 'POST', 'notifications_read' );
		self::r( '/search', 'GET', 'search' );
		self::r( '/logo', 'POST', 'logo_save', 'settings' );
		self::r( '/sound', 'POST', 'sound_save', 'settings' );
		self::r( '/unit-sets', 'POST', 'unit_sets_save', 'settings' );
		self::r( '/orders/seen', 'POST', 'orders_seen' );
		self::r( '/sound', 'DELETE', 'sound_delete', 'settings' );
		self::r( '/upload', 'POST', 'upload', 'edit' );
		self::r( '/products/(?P<id>\d+)/duplicate', 'POST', 'product_duplicate', 'edit' );
	}

	/* ---------- permissions ---------- */

	public static function perm_open() {
		return KDWP_Access::can_open();
	}

	public static function perm_edit() {
		return KDWP_Access::can_open() && KDWP_Access::can_edit();
	}

	public static function perm_settings() {
		return KDWP_Access::can_change_settings();
	}

	public static function need_wc() {
		if ( ! kdwp_wc_active() ) {
			return new WP_Error( 'kdwp_no_wc', 'WooCommerce is not active.', array( 'status' => 409 ) );
		}
		return null;
	}

	/* ---------- shared helpers ---------- */

	public static function tz() {
		return wp_timezone();
	}

	/** [start, end] timestamps for a named period. */
	public static function range( $period, $from = '', $to = '' ) {
		$tz  = self::tz();
		$now = new DateTimeImmutable( 'now', $tz );
		$today = $now->setTime( 0, 0 );
		switch ( $period ) {
			case 'yesterday':
				return array( $today->modify( '-1 day' )->getTimestamp(), $today->getTimestamp() - 1 );
			case '7':
			case 'week':
				return array( $today->modify( '-6 days' )->getTimestamp(), $now->getTimestamp() );
			case '30':
				return array( $today->modify( '-29 days' )->getTimestamp(), $now->getTimestamp() );
			case 'month':
			case 'this_month':
				return array( $today->modify( 'first day of this month' )->getTimestamp(), $now->getTimestamp() );
			case 'last_month':
				$first = $today->modify( 'first day of last month' );
				return array( $first->getTimestamp(), $today->modify( 'first day of this month' )->getTimestamp() - 1 );
			case 'year':
				return array( $today->setDate( (int) $today->format( 'Y' ), 1, 1 )->getTimestamp(), $now->getTimestamp() );
			case 'custom':
				$f = $from ? new DateTimeImmutable( $from, $tz ) : $today;
				$t = $to ? ( new DateTimeImmutable( $to, $tz ) )->setTime( 23, 59, 59 ) : $now;
				return array( $f->getTimestamp(), $t->getTimestamp() );
			case 'all':
				return array( 0, $now->getTimestamp() );
			case 'today':
			default:
				return array( $today->getTimestamp(), $now->getTimestamp() );
		}
	}

	public static function valid_sale_statuses() {
		return array( 'processing', 'completed', 'on-hold', 'kd-transit' );
	}

	public static function pay_short( $method, $title ) {
		$m = strtolower( $method . ' ' . $title );
		if ( 'cod' === $method || false !== strpos( $m, 'cash on' ) ) {
			return 'COD';
		}
		foreach ( array( 'bkash' => 'bKash', 'nagad' => 'Nagad', 'rocket' => 'Rocket', 'sslcommerz' => 'Card', 'stripe' => 'Card', 'card' => 'Card', 'bacs' => 'Bank', 'cheque' => 'Cheque' ) as $k => $v ) {
			if ( false !== strpos( $m, $k ) ) {
				return $v;
			}
		}
		return $title ? $title : '—';
	}

	public static function order_summary( $order ) {
		$items = array();
		$count = 0;
		foreach ( $order->get_items() as $item ) {
			$count  += (int) $item->get_quantity();
			$items[] = $item->get_name() . ' × ' . $item->get_quantity();
		}
		$name = trim( $order->get_billing_first_name() . ' ' . $order->get_billing_last_name() );
		if ( ! $name ) {
			$name = trim( $order->get_shipping_first_name() . ' ' . $order->get_shipping_last_name() );
		}
		$created = $order->get_date_created();
		return array(
			'id'       => $order->get_id(),
			'number'   => $order->get_order_number(),
			'date'     => $created ? $created->getTimestamp() : 0,
			'name'     => $name ? $name : __( 'Guest', 'kartdeck-wp' ),
			'phone'    => $order->get_billing_phone(),
			'city'     => $order->get_billing_city(),
			'items'    => implode( ', ', array_slice( $items, 0, 2 ) ) . ( count( $items ) > 2 ? ' +' . ( count( $items ) - 2 ) : '' ),
			'itemCount'=> $count,
			'pay'      => self::pay_short( $order->get_payment_method(), $order->get_payment_method_title() ),
			'total'    => (float) $order->get_total(),
			'status'   => $order->get_status(),
			'stage'    => KDWP_Flow::stage_of( $order->get_status() ),
			'paid'     => 'cod' === $order->get_payment_method() ? 'completed' === $order->get_status() : $order->is_paid(),
			'courier'  => KDWP_Courier::info( $order ),
			'due'      => (float) $order->get_meta( '_kdwp_due' ),
			'restocked'=> (bool) $order->get_meta( '_kdwp_restocked' ),
			'pos'      => 'kartdeck-pos' === $order->get_created_via(),
		);
	}

	public static function sum_cost( $order ) {
		$cost = 0;
		foreach ( $order->get_items() as $item ) {
			$pid = $item->get_variation_id() ? $item->get_variation_id() : $item->get_product_id();
			$c   = (float) get_post_meta( $pid, '_kdwp_cost', true );
			if ( ! $c && $item->get_variation_id() ) {
				$c = (float) get_post_meta( $item->get_product_id(), '_kdwp_cost', true );
			}
			$cost += $c * (int) $item->get_quantity();
		}
		return $cost;
	}

	public static function orders_between( $start, $end, $statuses = null, $limit = 3000 ) {
		return wc_get_orders( array(
			'type'         => 'shop_order',
			'status'       => $statuses ? $statuses : array_keys( wc_get_order_statuses() ),
			'date_created' => $start . '...' . $end,
			'limit'        => $limit,
			'orderby'      => 'date',
			'order'        => 'DESC',
		) );
	}

	public static function low_threshold() {
		$s = KDWP_Settings::get();
		return max( 0, (int) $s['low_threshold'] );
	}

	/** Stock-managed products/variations at or under the threshold. */
	public static function stock_alerts() {
		global $wpdb;
		$t = self::low_threshold();
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$rows = $wpdb->get_results( $wpdb->prepare(
			"SELECT p.ID, CAST(s.meta_value AS SIGNED) AS qty FROM {$wpdb->posts} p
			 INNER JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = '_manage_stock' AND m.meta_value = 'yes'
			 INNER JOIN {$wpdb->postmeta} s ON s.post_id = p.ID AND s.meta_key = '_stock'
			 WHERE p.post_type IN ('product','product_variation') AND p.post_status IN ('publish','private')
			 AND CAST(s.meta_value AS SIGNED) <= %d", $t ) );
		$low = 0;
		$out = 0;
		foreach ( $rows as $r ) {
			if ( (int) $r->qty <= 0 ) {
				$out++;
			} else {
				$low++;
			}
		}
		return array( 'low' => $low, 'out' => $out );
	}

	/* ---------- bootstrap & setup ---------- */

	public static function bootstrap() {
		$counts = array( 'products' => 0, 'orders' => 0 );
		if ( kdwp_wc_active() ) {
			$counts['products'] = (int) wp_count_posts( 'product' )->publish;
			$counts['orders'] = array_sum( KDWP_Data::status_counts() );
		}
		return array( 'wcActive' => kdwp_wc_active(), 'counts' => $counts, 'settings' => KDWP_Settings::for_app(), 'statuses' => self::status_list(), 'latest' => kdwp_wc_active() ? KDWP_Data::latest_id() : 0 );
	}

	/** WooCommerce's own order statuses, in its order and with its own (translated) names. */
	public static function status_list() {
		if ( ! kdwp_wc_active() ) { return array(); }
		$out = array();
		foreach ( wc_get_order_statuses() as $k => $label ) {
			$k = str_replace( 'wc-', '', $k );
			if ( 'checkout-draft' === $k ) { continue; }
			$out[] = array( 'id' => $k, 'label' => $label );
		}
		return $out;
	}

	public static function setup( WP_REST_Request $req ) {
		$data = (array) $req->get_json_params();
		$data['setup_done'] = true;
		KDWP_Settings::update( $data );
		return KDWP_Settings::for_app();
	}

	/* ---------- dashboard ---------- */

	public static function dashboard( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$period = sanitize_key( $req->get_param( 'period' ) ?: 'today' );
		list( $start, $end ) = self::range( $period );
		$len = max( 1, $end - $start );
		$orders = KDWP_Data::rows( array( 'start' => $start, 'end' => $end, 'limit' => 20000 ) );
		$prev   = KDWP_Data::rows( array( 'start' => $start - $len, 'end' => $start - 1, 'limit' => 20000 ) );

		$sale = self::valid_sale_statuses();
		$rev = 0; $cnt = 0; $prevRev = 0; $prevCnt = 0;
		$byStatus = array( 'completed' => 0, 'processing' => 0, 'kd-transit' => 0, 'pending' => 0, 'on-hold' => 0, 'kd-returned' => 0, 'cancelled' => 0, 'refunded' => 0, 'failed' => 0 );
		$buckets = 'today' === $period ? 24 : ( '7' === $period ? 7 : 30 );
		$series = array_fill( 0, $buckets, 0 );
		$pseries = array_fill( 0, $buckets, 0 );
		$step = 'today' === $period ? HOUR_IN_SECONDS : DAY_IN_SECONDS;
		$saleIds = array();

		foreach ( $orders as $o ) {
			$st = $o['status'];
			$byStatus[ $st ] = ( $byStatus[ $st ] ?? 0 ) + 1;
			$cnt++;
			if ( in_array( $st, $sale, true ) ) {
				$t = $o['total'] - $o['refunded'];
				$rev += $t;
				$i = (int) floor( ( $o['date'] - $start ) / $step );
				if ( $i >= 0 && $i < $buckets ) { $series[ $i ] += $t; }
				if ( count( $saleIds ) < 3000 ) { $saleIds[] = $o['id']; }
			}
		}
		foreach ( $prev as $o ) {
			$prevCnt++;
			if ( in_array( $o['status'], $sale, true ) ) {
				$t = $o['total'] - $o['refunded'];
				$prevRev += $t;
				$i = (int) floor( ( $o['date'] - ( $start - $len ) ) / $step );
				if ( $i >= 0 && $i < $buckets ) { $pseries[ $i ] += $t; }
			}
		}
		$top = array();
		foreach ( KDWP_Data::item_qty( $saleIds ) as $it ) {
			$k = (int) $it['pid'];
			if ( ! isset( $top[ $k ] ) ) { $top[ $k ] = array( 'name' => $it['name'], 'qty' => 0 ); }
			$top[ $k ]['qty'] += (int) $it['qty'];
		}
		usort( $top, function ( $a, $b ) { return $b['qty'] - $a['qty']; } );

		list( $codCount, $codSum ) = KDWP_Data::cod_in_transit();

		$recent = wc_get_orders( array( 'limit' => 6, 'orderby' => 'date', 'order' => 'DESC', 'type' => 'shop_order', 'status' => array_keys( KDWP_Data::status_counts() ) ) );
		$stock = self::stock_alerts();

		return array(
			'revenue'   => $rev, 'prevRevenue' => $prevRev,
			'orders'    => $cnt, 'prevOrders' => $prevCnt,
			'codTotal'  => $codSum, 'codCount' => $codCount,
			'lowStock'  => $stock['low'] + $stock['out'], 'outOfStock' => $stock['out'], 'lowOnly' => $stock['low'],
			'byStatus'  => $byStatus,
			'series'    => $series, 'prevSeries' => $pseries, 'bucket' => 'today' === $period ? 'hour' : 'day', 'start' => $start,
			'labels'    => array_map( function ( $i ) use ( $period, $start ) { return 'today' === $period ? wp_date( 'g A', $start + $i * HOUR_IN_SECONDS ) : wp_date( 'j M', $start + $i * DAY_IN_SECONDS ); }, range( 0, $buckets - 1 ) ),
			'recent'    => array_map( array( __CLASS__, 'order_summary' ), $recent ),
			'top'       => array_slice( array_values( $top ), 0, 5 ),
			'latest'    => KDWP_Data::latest_id(),
			'work'      => array(
				'confirm' => wc_orders_count( 'pending' ),
				'pack'    => wc_orders_count( 'processing' ),
				'hold'    => wc_orders_count( 'on-hold' ),
				'transit' => wc_orders_count( 'kd-transit' ),
				'returned'=> self::returns_to_restock(),
				'incomplete' => KDWP_Leads::count_open(),
			),
			'due'       => KDWP_Pos::due_total(),
			'couriers'  => KDWP_Courier::connected(),
		);
	}

	/* ---------- orders ---------- */

	public static function orders( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$status = sanitize_key( $req->get_param( 'status' ) ?: 'all' );
		$page   = max( 1, (int) $req->get_param( 'page' ) );
		$per    = min( 50, max( 5, (int) ( $req->get_param( 'per_page' ) ?: 20 ) ) );
		$search = sanitize_text_field( (string) $req->get_param( 'search' ) );
		$date   = sanitize_key( $req->get_param( 'date' ) ?: 'all' );
		$pay    = sanitize_key( (string) $req->get_param( 'payment' ) );
		$area   = sanitize_key( (string) $req->get_param( 'area' ) );
		$min    = (float) $req->get_param( 'min' );
		$max    = (float) $req->get_param( 'max' );
		$noteOnly = (bool) $req->get_param( 'has_note' );

		$all = array_map( function ( $s ) { return str_replace( 'wc-', '', $s ); }, array_keys( wc_get_order_statuses() ) );
		$all = array_values( array_diff( $all, array( 'checkout-draft' ) ) );
		$stages = KDWP_Flow::stages();
		if ( in_array( $status, $all, true ) ) {
			$want = array( $status );
		} elseif ( isset( $stages[ $status ] ) ) {
			$want = $stages[ $status ];
		} else {
			$want = $all;
		}
		$args = array(
			'type'    => 'shop_order',
			'status'  => $want,
			'orderby' => 'date',
			'order'   => 'DESC',
		);
		if ( 'all' !== $date ) {
			list( $s, $t ) = self::range( $date, (string) $req->get_param( 'from' ), (string) $req->get_param( 'to' ) );
			$args['date_created'] = $s . '...' . $t;
		}
		if ( $pay ) {
			$args['payment_method'] = $pay;
		}
		$needs_php_filter = $search || $area || $min || $max || $noteOnly;
		if ( $search ) {
			$ids = array_map( 'absint', wc_order_search( $search ) );
			if ( ctype_digit( $search ) ) { $ids[] = (int) $search; }
			$args['post__in'] = $ids ? $ids : array( 0 );
			$args['id']       = $args['post__in'];
			$args['limit']    = 300;
		} elseif ( $needs_php_filter ) {
			$args['limit'] = 500;
		} else {
			$args['limit']    = $per;
			$args['page']     = $page;
			$args['paginate'] = true;
		}
		$res = wc_get_orders( $args );
		if ( isset( $args['paginate'] ) ) {
			$list  = $res->orders;
			$total = (int) $res->total;
		} else {
			$list = array_filter( $res, function ( $o ) use ( $search, $area, $min, $max, $noteOnly ) {
				if ( $search && ctype_digit( $search ) === false ) {
					// already matched by wc_order_search
				}
				if ( 'inside' === $area && false === stripos( $o->get_billing_city() . ' ' . $o->get_billing_state(), 'dhaka' ) ) { return false; }
				if ( 'outside' === $area && false !== stripos( $o->get_billing_city() . ' ' . $o->get_billing_state(), 'dhaka' ) ) { return false; }
				if ( $min && (float) $o->get_total() < $min ) { return false; }
				if ( $max && (float) $o->get_total() > $max ) { return false; }
				if ( $noteOnly && ! $o->get_customer_note() ) { return false; }
				return true;
			} );
			$total = count( $list );
			$list  = array_slice( array_values( $list ), ( $page - 1 ) * $per, $per );
		}
		$counts = KDWP_Data::status_counts();
		$counts['all'] = array_sum( $counts );
		$counts['incomplete'] = KDWP_Leads::count_open();
		$gateways = array();
		if ( function_exists( 'WC' ) && WC()->payment_gateways() ) {
			foreach ( WC()->payment_gateways()->payment_gateways() as $g ) {
				if ( 'yes' === $g->enabled ) {
					$gateways[] = array( 'id' => $g->id, 'title' => wp_strip_all_tags( $g->get_title() ) );
				}
			}
		}
		$rows = array_map( array( __CLASS__, 'order_summary' ), $list );
		foreach ( $rows as &$row ) {
			$row['record'] = $row['phone'] ? KDWP_Flow::record_for( $row['phone'] ) : null;
		}
		unset( $row );
		return array(
			'orders'   => $rows,
			'couriers' => KDWP_Courier::connected(),
			'total'    => $total,
			'page'     => $page,
			'hasMore'  => $page * $per < $total,
			'counts'   => $counts,
			'gateways' => $gateways,
		);
	}

	public static function order( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$order = wc_get_order( (int) $req['id'] );
		if ( ! $order || 'shop_order' !== $order->get_type() ) {
			return new WP_Error( 'kdwp_not_found', 'Order not found.', array( 'status' => 404 ) );
		}
		$items = array();
		foreach ( $order->get_items() as $item ) {
			$product = $item->get_product();
			$meta = array();
			foreach ( $item->get_formatted_meta_data() as $m ) {
				$meta[] = wp_strip_all_tags( $m->display_value );
			}
			$items[] = array(
				'name'  => $item->get_name(),
				'meta'  => implode( ' · ', $meta ),
				'sku'   => $product ? $product->get_sku() : '',
				'qty'   => (int) $item->get_quantity(),
				'total' => (float) $item->get_total(),
				'image' => $product ? wp_get_attachment_image_url( $product->get_image_id(), 'thumbnail' ) : '',
				'productId' => $item->get_product_id(),
			);
		}
		$notes = array();
		foreach ( wc_get_order_notes( array( 'order_id' => $order->get_id() ) ) as $n ) {
			$notes[] = array(
				'text'     => html_entity_decode( wp_strip_all_tags( $n->content ), ENT_QUOTES, 'UTF-8' ),
				'date'     => $n->date_created ? $n->date_created->getTimestamp() : 0,
				'customer' => (bool) $n->customer_note,
				'by'       => $n->added_by,
			);
		}
		$phone = $order->get_billing_phone();
		$prev  = array();
		if ( $phone ) {
			$prev = wc_get_orders( array( 'type' => 'shop_order', 'billing_phone' => $phone, 'limit' => 100, 'exclude' => array( $order->get_id() ) ) );
		} elseif ( $order->get_customer_id() ) {
			$prev = wc_get_orders( array( 'type' => 'shop_order', 'customer_id' => $order->get_customer_id(), 'limit' => 100, 'exclude' => array( $order->get_id() ) ) );
		}
		$spent = 0;
		foreach ( $prev as $p ) {
			if ( in_array( $p->get_status(), array( 'completed', 'processing' ), true ) ) { $spent += (float) $p->get_total(); }
		}
		$addr = array_filter( array( $order->get_billing_address_1(), $order->get_billing_address_2(), $order->get_billing_city(), $order->get_billing_state() ) );
		$created = $order->get_date_created();
		$sum = self::order_summary( $order );
		return array_merge( $sum, array(
			'email'        => $order->get_billing_email(),
			'address'      => implode( ', ', $addr ),
			'items'        => $items,
			'subtotal'     => (float) $order->get_subtotal(),
			'shipping'     => (float) $order->get_shipping_total(),
			'shippingName' => $order->get_shipping_method(),
			'discount'     => (float) $order->get_discount_total(),
			'refunded'     => (float) $order->get_total_refunded(),
			'payTitle'     => $order->get_payment_method_title(),
			'customerNote' => $order->get_customer_note(),
			'notes'        => $notes,
			'prevOrders'   => count( $prev ),
			'prevSpent'    => $spent,
			'created'      => $created ? $created->getTimestamp() : 0,
			'createdVia'   => $order->get_created_via(),
			'editUrl'      => $order->get_edit_order_url(),
			'record'       => $phone ? KDWP_Flow::record_for( $phone ) : null,
			'couriers'     => KDWP_Courier::connected(),
			'codAmount'    => KDWP_Courier::cod_amount( $order ),
			'weight'       => self::order_weight( $order ),
			'paidAmount'   => (float) $order->get_meta( '_kdwp_paid' ),
			'payments'     => array_values( (array) $order->get_meta( '_kdwp_payments' ) ),
			'shipAddress'  => KDWP_Courier::order_address( $order ),
		) );
	}

	public static function order_weight( $order ) {
		$w = 0;
		foreach ( $order->get_items() as $it ) {
			$p = $it->get_product();
			if ( $p && $p->get_weight() ) { $w += (float) $p->get_weight() * (int) $it->get_quantity(); }
		}
		return $w ? round( $w, 2 ) : 0.5;
	}

	/** Returned orders whose items are not back in stock yet. */
	public static function returns_to_restock() {
		$ids = wc_get_orders( array( 'type' => 'shop_order', 'status' => array( 'kd-returned' ), 'limit' => 500, 'return' => 'ids',
			'meta_query' => array( array( 'key' => '_kdwp_restocked', 'compare' => 'NOT EXISTS' ) ) ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
		return count( $ids );
	}

	public static function allowed_status( $s ) {
		$s = sanitize_key( $s );
		$valid = array_map( function ( $x ) { return str_replace( 'wc-', '', $x ); }, array_keys( wc_get_order_statuses() ) );
		return in_array( $s, $valid, true ) ? $s : '';
	}

	public static function order_status( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$order = wc_get_order( (int) $req['id'] );
		$st    = self::allowed_status( $req->get_param( 'status' ) );
		if ( ! $order || ! $st ) {
			return new WP_Error( 'kdwp_bad', 'Order or status not valid.', array( 'status' => 400 ) );
		}
		$order->update_status( $st, __( 'Status changed in the KartDeck panel.', 'kartdeck-wp' ), true );
		return self::order_summary( wc_get_order( $order->get_id() ) );
	}

	public static function orders_bulk( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$ids = array_map( 'absint', (array) $req->get_param( 'ids' ) );
		$st  = self::allowed_status( $req->get_param( 'status' ) );
		if ( ! $st ) {
			return new WP_Error( 'kdwp_bad', 'Status not valid.', array( 'status' => 400 ) );
		}
		$done = 0;
		foreach ( array_slice( $ids, 0, 200 ) as $id ) {
			$o = wc_get_order( $id );
			if ( $o ) {
				$o->update_status( $st, __( 'Status changed in the KartDeck panel (bulk).', 'kartdeck-wp' ), true );
				$done++;
			}
		}
		return array( 'updated' => $done );
	}

	public static function order_note( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$order = wc_get_order( (int) $req['id'] );
		$note  = sanitize_textarea_field( (string) $req->get_param( 'note' ) );
		if ( ! $order || '' === $note ) {
			return new WP_Error( 'kdwp_bad', 'Write a note first.', array( 'status' => 400 ) );
		}
		$order->add_order_note( $note, (bool) $req->get_param( 'customer' ), true );
		return array( 'ok' => true );
	}

	/* ---------- products ---------- */

	public static function product_summary( $p ) {
		$cats = wp_get_post_terms( $p->get_id(), 'product_cat', array( 'fields' => 'names' ) );
		$stock = null;
		$variants = 0;
		$min = null; $max = null;
		if ( $p->is_type( 'variable' ) ) {
			$children = $p->get_children();
			$variants = count( $children );
			$sum = 0; $managed = false;
			foreach ( $children as $cid ) {
				$v = wc_get_product( $cid );
				if ( ! $v ) { continue; }
				$price = (float) $v->get_price();
				if ( '' !== $v->get_price() ) {
					$min = null === $min ? $price : min( $min, $price );
					$max = null === $max ? $price : max( $max, $price );
				}
				if ( $v->managing_stock() ) { $managed = true; $sum += (int) $v->get_stock_quantity(); }
			}
			$stock = $managed ? $sum : null;
		} else {
			$min = $max = '' !== $p->get_price() ? (float) $p->get_price() : null;
			$stock = $p->managing_stock() ? (int) $p->get_stock_quantity() : null;
		}
		return array(
			'id'       => $p->get_id(),
			'name'     => $p->get_name(),
			'sku'      => $p->get_sku(),
			'type'     => $p->get_type(),
			'image'    => wp_get_attachment_image_url( $p->get_image_id(), 'thumbnail' ),
			'cats'     => is_array( $cats ) ? $cats : array(),
			'variants' => $variants,
			'min'      => $min, 'max' => $max,
			'stock'    => $stock,
			'stockStatus' => $p->get_stock_status(),
			'visible'  => 'publish' === $p->get_status() && 'hidden' !== $p->get_catalog_visibility(),
			'status'   => $p->get_status(),
			'link'     => get_permalink( $p->get_id() ),
		);
	}

	public static function product_meta() {
		if ( $e = self::need_wc() ) { return $e; }
		return KDWP_Product::meta();
	}

	public static function products( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$tab    = sanitize_key( $req->get_param( 'tab' ) ?: 'all' );
		$page   = max( 1, (int) $req->get_param( 'page' ) );
		$search = sanitize_text_field( (string) $req->get_param( 'search' ) );
		$cat    = sanitize_title( (string) $req->get_param( 'category' ) );
		$args = array(
			'status'   => array( 'publish', 'private', 'draft', 'pending' ),
			'limit'    => 24,
			'page'     => $page,
			'paginate' => true,
			'orderby'  => 'date',
			'order'    => 'DESC',
		);
		if ( $search ) { $args['s'] = $search; }
		if ( $cat ) { $args['category'] = array( $cat ); }
		if ( 'out' === $tab ) { $args['stock_status'] = 'outofstock'; }
		if ( 'hidden' === $tab ) { $args['visibility'] = 'hidden'; }
		if ( 'low' === $tab ) {
			$args['limit'] = 200; unset( $args['paginate'] );
		}
		$res  = wc_get_products( $args );
		$list = isset( $args['paginate'] ) ? $res->products : $res;
		$out  = array_map( array( __CLASS__, 'product_summary' ), $list );
		if ( 'low' === $tab ) {
			$t = self::low_threshold();
			$out = array_values( array_filter( $out, function ( $p ) use ( $t ) { return null !== $p['stock'] && $p['stock'] > 0 && $p['stock'] <= $t; } ) );
		}
		$stock = self::stock_alerts();
		$pc = wp_count_posts( 'product' );
		$counts = array(
			'all'    => (int) $pc->publish + (int) $pc->private + (int) $pc->draft + (int) $pc->pending,
			'low'    => $stock['low'],
			'out'    => count( wc_get_products( array( 'stock_status' => 'outofstock', 'limit' => -1, 'return' => 'ids' ) ) ),
			'hidden' => count( wc_get_products( array( 'visibility' => 'hidden', 'limit' => -1, 'return' => 'ids' ) ) ),
		);
		return array(
			'products' => $out,
			'total'    => isset( $args['paginate'] ) ? (int) $res->total : count( $out ),
			'hasMore'  => isset( $args['paginate'] ) ? $page < (int) $res->max_num_pages : false,
			'counts'   => $counts,
			'threshold'=> self::low_threshold(),
		);
	}

	public static function product( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$p = wc_get_product( (int) $req['id'] );
		if ( ! $p ) {
			return new WP_Error( 'kdwp_not_found', 'Product not found.', array( 'status' => 404 ) );
		}
		$variants = array();
		$options  = array();
		if ( $p->is_type( 'variable' ) ) {
			$options = KDWP_Commerce::options_of( $p );
			foreach ( $p->get_children() as $cid ) {
				$v = wc_get_product( $cid );
				if ( ! $v ) { continue; }
				$attrs = KDWP_Commerce::variant_attrs( $v, $options );
				$variants[] = array(
					'id'    => $cid,
					'attrs' => $attrs,
					'size'  => implode( ' / ', array_filter( array_map( 'strval', $attrs ) ) ),
					'price' => $v->get_regular_price(),
					'sale'  => $v->get_sale_price(),
					'cost'  => get_post_meta( $cid, '_kdwp_cost', true ),
					'stock' => $v->managing_stock() ? $v->get_stock_quantity() : '',
					'sku'   => $v->get_sku(),
				);
			}
			$options = array_map( function ( $o ) { return array( 'name' => $o['name'], 'values' => $o['values'] ); }, $options );
		}
		$gallery = array();
		foreach ( $p->get_gallery_image_ids() as $gid ) {
			$gallery[] = array( 'id' => $gid, 'url' => wp_get_attachment_image_url( $gid, 'thumbnail' ) );
		}
		return array_merge( KDWP_Product::read( $p ), array(
			'id'       => $p->get_id(),
			'name'     => $p->get_name(),
			'short'    => $p->get_short_description(),
			'desc'     => $p->get_description(),
			'type'     => in_array( $p->get_type(), KDWP_Product::TYPES, true ) ? $p->get_type() : 'simple',
			'price'    => $p->get_regular_price(),
			'sale'     => $p->get_sale_price(),
			'cost'     => get_post_meta( $p->get_id(), '_kdwp_cost', true ),
			'stock'    => $p->managing_stock() ? $p->get_stock_quantity() : '',
			'sku'      => $p->get_sku(),
			'status'   => $p->get_status(),
			'hidden'   => 'hidden' === $p->get_catalog_visibility(),
			'featured' => $p->get_featured(),
			'cats'     => $p->get_category_ids(),
			'weight'   => $p->get_weight(),
			'unit'     => (string) get_post_meta( $p->get_id(), '_kdwp_unit', true ),
			'image'    => array( 'id' => $p->get_image_id(), 'url' => wp_get_attachment_image_url( $p->get_image_id(), 'medium' ) ),
			'gallery'  => $gallery,
			'variants' => $variants,
			'options'  => $options,
			'link'     => get_permalink( $p->get_id() ),
		) );
	}

	public static function price_or_empty( $v ) {
		$v = trim( (string) $v );
		return '' === $v ? '' : wc_format_decimal( $v );
	}

	public static function product_save( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$d    = (array) $req->get_json_params();
		$id   = isset( $d['id'] ) ? absint( $d['id'] ) : 0;
		$type = KDWP_Product::type_of( $d );
		$name = sanitize_text_field( $d['name'] ?? '' );
		if ( '' === $name ) {
			return new WP_Error( 'kdwp_bad', 'Give the product a name.', array( 'status' => 400 ) );
		}
		$existing = $id ? wc_get_product( $id ) : null;
		if ( $existing && $existing->get_type() !== $type ) {
			$class = WC_Product_Factory::get_product_classname( $id, $type );
			$p = new $class( $id );
		} elseif ( $existing ) {
			$p = $existing;
		} else {
			$cls = array( 'simple' => 'WC_Product_Simple', 'variable' => 'WC_Product_Variable', 'external' => 'WC_Product_External', 'grouped' => 'WC_Product_Grouped' );
			$p   = new $cls[ $type ]();
		}
		$p->set_name( $name );
		$p->set_short_description( wp_kses_post( $d['short'] ?? '' ) );
		$p->set_description( wp_kses_post( $d['desc'] ?? '' ) );
		$status = in_array( $d['status'] ?? 'publish', array( 'publish', 'draft', 'private', 'pending' ), true ) ? $d['status'] : 'publish';
		$p->set_status( $status );
		$p->set_catalog_visibility( ! empty( $d['hidden'] ) ? 'hidden' : 'visible' );
		$p->set_featured( ! empty( $d['featured'] ) );
		$p->set_category_ids( array_map( 'absint', (array) ( $d['cats'] ?? array() ) ) );
		$p->set_weight( wc_format_decimal( $d['weight'] ?? '' ) );
		$unit = sanitize_key( (string) ( $d['unit'] ?? '' ) );
		if ( isset( $d['sku'] ) && '' !== trim( $d['sku'] ) ) {
			try { $p->set_sku( sanitize_text_field( $d['sku'] ) ); } catch ( Exception $ex ) {
				return new WP_Error( 'kdwp_sku', 'That SKU is already used by another product.', array( 'status' => 400 ) );
			}
		}
		$p->set_image_id( absint( $d['imageId'] ?? 0 ) );
		$p->set_gallery_image_ids( array_map( 'absint', (array) ( $d['galleryIds'] ?? array() ) ) );
		$ok = KDWP_Product::apply( $p, $d );
		if ( is_wp_error( $ok ) ) {
			return $ok;
		}

		if ( 'simple' === $type ) {
			$p->set_regular_price( self::price_or_empty( $d['price'] ?? '' ) );
			$p->set_sale_price( self::price_or_empty( $d['sale'] ?? '' ) );
			$stock = trim( (string) ( $d['stock'] ?? '' ) );
			if ( '' !== $stock ) {
				$p->set_manage_stock( true );
				$p->set_stock_quantity( (int) $stock );
			} else {
				$p->set_manage_stock( false );
				$ss = (string) ( $d['stockStatus'] ?? 'instock' );
				$p->set_stock_status( in_array( $ss, array( 'instock', 'outofstock', 'onbackorder' ), true ) ? $ss : 'instock' );
			}
			$pid = $p->save();
			update_post_meta( $pid, '_kdwp_cost', self::price_or_empty( $d['cost'] ?? '' ) );
		} elseif ( 'external' === $type ) {
			$p->set_regular_price( self::price_or_empty( $d['price'] ?? '' ) );
			$p->set_sale_price( self::price_or_empty( $d['sale'] ?? '' ) );
			$pid = $p->save();
		} elseif ( 'grouped' === $type ) {
			$pid = $p->save();
		} else {
			$pid = KDWP_Commerce::save_variations( $p, $d );
			if ( is_wp_error( $pid ) ) {
				return $pid;
			}
		}
		if ( $pid && ! is_wp_error( $pid ) ) {
			KDWP_Product::terms( $pid, $d );
			if ( array_key_exists( $unit, KDWP_Settings::sell_units() ) && '' !== $unit && 'simple' === ( wc_get_product( $pid ) ? wc_get_product( $pid )->get_type() : '' ) ) {
				update_post_meta( $pid, '_kdwp_unit', $unit );
			} else {
				delete_post_meta( $pid, '_kdwp_unit' );
			}
		}
		wc_delete_product_transients( $pid );
		$req2 = new WP_REST_Request( 'GET' );
		$req2->set_url_params( array( 'id' => $pid ) );
		return self::product( $req2 );
	}

	public static function product_visibility( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$p = wc_get_product( (int) $req['id'] );
		if ( ! $p ) {
			return new WP_Error( 'kdwp_not_found', 'Product not found.', array( 'status' => 404 ) );
		}
		$visible = (bool) $req->get_param( 'visible' );
		$p->set_catalog_visibility( $visible ? 'visible' : 'hidden' );
		if ( $visible && 'publish' !== $p->get_status() ) {
			$p->set_status( 'publish' );
		}
		$p->save();
		return self::product_summary( $p );
	}

	public static function product_delete( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$p = wc_get_product( (int) $req['id'] );
		if ( ! $p ) {
			return new WP_Error( 'kdwp_not_found', 'Product not found.', array( 'status' => 404 ) );
		}
		$p->delete( false ); // Moves to the WordPress trash, so it can be restored.
		return array( 'trashed' => true );
	}

	public static function categories() {
		if ( $e = self::need_wc() ) { return $e; }
		$terms = get_terms( array( 'taxonomy' => 'product_cat', 'hide_empty' => false ) );
		if ( is_wp_error( $terms ) ) { return array(); }
		return array_map( function ( $t ) { return array( 'id' => $t->term_id, 'name' => $t->name, 'slug' => $t->slug, 'count' => $t->count ); }, $terms );
	}

	public static function category_create( WP_REST_Request $req ) {
		$name = sanitize_text_field( (string) $req->get_param( 'name' ) );
		if ( '' === $name ) {
			return new WP_Error( 'kdwp_bad', 'Give the category a name.', array( 'status' => 400 ) );
		}
		$t = wp_insert_term( $name, 'product_cat' );
		if ( is_wp_error( $t ) ) { return $t; }
		return array( 'id' => $t['term_id'], 'name' => $name );
	}

	/* ---------- customers ---------- */

	public static function customer_index() {
		$cached = get_transient( 'kdwp_customers' );
		if ( is_array( $cached ) ) { return $cached; }
		$c = array();
		foreach ( KDWP_Data::rows( array( 'limit' => 20000 ) ) as $o ) {
			$phone = preg_replace( '/\D+/', '', $o['phone'] );
			$key = $o['customer'] ? 'u' . $o['customer'] : ( $phone ? 'p' . $phone : 'e' . strtolower( $o['email'] ) );
			if ( 'e' === $key ) { continue; }
			$t = $o['date'];
			if ( ! isset( $c[ $key ] ) ) {
				$c[ $key ] = array(
					'key' => $key,
					'name' => $o['name'] ?: __( 'Guest', 'kartdeck-wp' ),
					'phone' => $o['phone'], 'email' => $o['email'],
					'city' => $o['city'], 'orders' => 0, 'spent' => 0, 'last' => $t, 'first' => $t, 'returned' => false,
				);
			}
			$c[ $key ]['orders']++;
			$st = $o['status'];
			if ( in_array( $st, array( 'completed', 'processing', 'on-hold', 'kd-transit' ), true ) ) {
				$c[ $key ]['spent'] += $o['total'] - $o['refunded'];
			}
			if ( in_array( $st, array( 'refunded', 'kd-returned' ), true ) ) { $c[ $key ]['returned'] = true; }
			$c[ $key ]['first'] = min( $c[ $key ]['first'], $t );
			$c[ $key ]['last']  = max( $c[ $key ]['last'], $t );
		}
		$list = array_values( $c );
		usort( $list, function ( $a, $b ) { return $b['last'] - $a['last']; } );
		set_transient( 'kdwp_customers', $list, 10 * MINUTE_IN_SECONDS );
		return $list;
	}

	public static function customers( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$list = self::customer_index();
		$spends = array_column( $list, 'spent' );
		rsort( $spends );
		$topCut = $spends ? $spends[ max( 0, (int) floor( count( $spends ) * 0.1 ) - 1 ) ] : 0;
		$monthStart = self::range( 'month' )[0];
		foreach ( $list as &$x ) {
			if ( $x['returned'] ) { $x['tag'] = 'risk'; }
			elseif ( $x['spent'] > 0 && $x['spent'] >= $topCut && $x['orders'] >= 2 ) { $x['tag'] = 'vip'; }
			elseif ( $x['orders'] >= 2 ) { $x['tag'] = 'repeat'; }
			else { $x['tag'] = 'new'; }
		}
		unset( $x );
		$dues = KDWP_Pos::due_index();
		foreach ( $list as &$x ) {
			$ph = KDWP_Flow::phone( $x['phone'] );
			$x['due'] = isset( $dues[ $ph ] ) ? round( $dues[ $ph ]['due'], 2 ) : 0;
			$x['blocked'] = $ph ? KDWP_Flow::is_blocked( $ph ) : false;
			$x['record'] = $ph ? KDWP_Flow::record_for( $ph ) : null;
		}
		unset( $x );
		$tab = sanitize_key( $req->get_param( 'tab' ) ?: 'all' );
		$search = strtolower( sanitize_text_field( (string) $req->get_param( 'search' ) ) );
		$counts = array( 'all' => count( $list ), 'vip' => 0, 'repeat' => 0, 'new' => 0, 'due' => 0, 'blocked' => 0 );
		foreach ( $list as $x ) {
			if ( isset( $counts[ $x['tag'] ] ) ) { $counts[ $x['tag'] ]++; }
			if ( $x['due'] > 0 ) { $counts['due']++; }
			if ( $x['blocked'] ) { $counts['blocked']++; }
		}
		$f = array_values( array_filter( $list, function ( $x ) use ( $tab, $search ) {
			if ( 'due' === $tab ) { if ( $x['due'] <= 0 ) { return false; } }
			elseif ( 'blocked' === $tab ) { if ( ! $x['blocked'] ) { return false; } }
			elseif ( 'all' !== $tab && $x['tag'] !== $tab ) { return false; }
			if ( $search && false === strpos( strtolower( $x['name'] . ' ' . $x['phone'] . ' ' . $x['email'] ), $search ) ) { return false; }
			return true;
		} ) );
		$page = max( 1, (int) $req->get_param( 'page' ) );
		$orders = array_sum( array_column( $list, 'orders' ) );
		$repeat = count( array_filter( $list, function ( $x ) { return $x['orders'] >= 2; } ) );
		return array(
			'customers' => array_slice( $f, ( $page - 1 ) * 30, 30 ),
			'hasMore'   => $page * 30 < count( $f ),
			'counts'    => $counts,
			'stats'     => array(
				'total'  => count( $list ),
				'new'    => count( array_filter( $list, function ( $x ) use ( $monthStart ) { return $x['first'] >= $monthStart; } ) ),
				'repeat' => $list ? round( $repeat / count( $list ) * 100 ) : 0,
				'aov'    => $orders ? array_sum( $spends ) / max( 1, $orders ) : 0,
				'due'    => KDWP_Pos::due_total(),
			),
		);
	}

	/* ---------- inventory ---------- */

	/**
	 * Every sellable item (simple products and each variation), tracked or not.
	 * Items that do not track stock come back with tracked=false so the shop can
	 * start tracking them from here by adding stock.
	 */
	public static function inventory() {
		if ( $e = self::need_wc() ) { return $e; }
		$t = self::low_threshold();
		$rows = array();
		$products = wc_get_products( array( 'limit' => 1000, 'status' => array( 'publish', 'private', 'draft', 'pending' ), 'orderby' => 'title', 'order' => 'ASC', 'type' => array( 'simple', 'variable' ) ) );
		$value = 0; $units = 0; $low = 0; $out = 0; $untracked = 0;
		foreach ( $products as $p ) {
			$targets = $p->is_type( 'variable' ) ? array_filter( array_map( 'wc_get_product', $p->get_children() ) ) : array( $p );
			$img = wp_get_attachment_image_url( $p->get_image_id(), 'thumbnail' );
			foreach ( $targets as $v ) {
				$tracked = $v->managing_stock();
				$qty     = $tracked ? (int) $v->get_stock_quantity() : null;
				$cost    = (float) get_post_meta( $v->get_id(), '_kdwp_cost', true );
				if ( ! $cost && $v->is_type( 'variation' ) ) { $cost = (float) get_post_meta( $p->get_id(), '_kdwp_cost', true ); }
				$la      = $v->get_low_stock_amount();
				$alert   = '' !== $la && null !== $la ? (int) $la : $t;
				if ( $tracked ) {
					$units += max( 0, $qty );
					$value += max( 0, $qty ) * $cost;
					if ( $qty <= 0 ) { $out++; } elseif ( $qty <= $alert ) { $low++; }
				} else {
					$untracked++;
				}
				$attrs = $v->is_type( 'variation' ) ? implode( ' / ', array_filter( array_map( 'strval', $v->get_attributes() ) ) ) : '';
				$vi    = $v->is_type( 'variation' ) ? wp_get_attachment_image_url( $v->get_image_id(), 'thumbnail' ) : '';
				$rows[] = array(
					'id' => $v->get_id(), 'pid' => $p->get_id(), 'name' => $p->get_name(), 'size' => $attrs,
					'sku' => $v->get_sku(), 'tracked' => $tracked, 'stock' => $qty, 'alert' => $alert,
					'status' => $v->get_stock_status(), 'cost' => $cost, 'price' => (float) $v->get_price(),
					'image' => $vi ?: $img,
				);
			}
		}
		return array( 'rows' => $rows, 'value' => $value, 'units' => $units, 'low' => $low, 'out' => $out, 'untracked' => $untracked );
	}

	/** Quick edits from the list: set exact counts. Turns tracking on when needed. */
	public static function inventory_save( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$lines = array();
		foreach ( (array) $req->get_param( 'items' ) as $it ) {
			$lines[] = array( 'id' => absint( $it['id'] ?? 0 ), 'qty' => (int) ( $it['stock'] ?? 0 ) );
		}
		$res = self::apply_stock( 'set', $lines, '', '' );
		return array( 'updated' => count( $res ) );
	}

	/**
	 * Stock in / stock out / count.
	 * type: in (received from a supplier), out (damaged, lost, used), set (counted).
	 * items: [{id, qty, cost?}]  cost = buying price per unit for stock in.
	 */
	public static function inventory_move( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$type = sanitize_key( $req->get_param( 'type' ) );
		if ( ! in_array( $type, array( 'in', 'out', 'set' ), true ) ) {
			return new WP_Error( 'kdwp_bad', __( 'Choose stock in, stock out or count.', 'kartdeck-wp' ), array( 'status' => 400 ) );
		}
		$lines = array();
		foreach ( (array) $req->get_param( 'items' ) as $it ) {
			$id  = absint( $it['id'] ?? 0 );
			$qty = (int) ( $it['qty'] ?? 0 );
			if ( ! $id || ( 'set' !== $type && $qty <= 0 ) || $qty < 0 ) { continue; }
			$lines[] = array( 'id' => $id, 'qty' => $qty, 'cost' => isset( $it['cost'] ) && '' !== $it['cost'] ? max( 0, (float) $it['cost'] ) : null );
		}
		if ( ! $lines ) {
			return new WP_Error( 'kdwp_bad', __( 'Add at least one product with a quantity.', 'kartdeck-wp' ), array( 'status' => 400 ) );
		}
		$note     = sanitize_text_field( (string) $req->get_param( 'note' ) );
		$supplier = sanitize_text_field( (string) $req->get_param( 'supplier' ) );
		$res      = self::apply_stock( $type, $lines, $note, $supplier );
		return array( 'updated' => count( $res ), 'items' => $res );
	}

	public static function inventory_log( WP_REST_Request $req ) {
		$log = (array) get_option( 'kdwp_stock_log', array() );
		$id  = absint( $req->get_param( 'id' ) );
		if ( $id ) {
			$log = array_values( array_filter( $log, function ( $x ) use ( $id ) {
				foreach ( (array) ( $x['items'] ?? array() ) as $it ) { if ( (int) $it['id'] === $id ) { return true; } }
				return false;
			} ) );
		}
		return array( 'log' => array_slice( $log, 0, 200 ) );
	}

	private static function apply_stock( $type, $lines, $note, $supplier ) {
		$done = array();
		foreach ( $lines as $l ) {
			$p = wc_get_product( $l['id'] );
			if ( ! $p || $p->is_type( 'variable' ) || $p->is_type( 'grouped' ) || $p->is_type( 'external' ) ) { continue; }
			$was_tracked = $p->managing_stock();
			$before      = $was_tracked ? (int) $p->get_stock_quantity() : 0;
			if ( ! $was_tracked ) {
				$p->set_manage_stock( true );
				$p->set_stock_quantity( 0 );
				$p->save();
			}
			if ( 'in' === $type ) {
				$after = $before + $l['qty'];
			} elseif ( 'out' === $type ) {
				$after = max( 0, $before - $l['qty'] );
			} else {
				$after = max( 0, $l['qty'] );
			}
			wc_update_product_stock( $p, $after, 'set' );
			$cost = null;
			if ( 'in' === $type && null !== ( $l['cost'] ?? null ) ) {
				// Average buying price, so profit stays right when prices change.
				$old  = (float) get_post_meta( $p->get_id(), '_kdwp_cost', true );
				$base = max( 0, $before );
				$cost = ( $old > 0 && $base > 0 ) ? round( ( $old * $base + $l['cost'] * $l['qty'] ) / ( $base + $l['qty'] ), 2 ) : $l['cost'];
				update_post_meta( $p->get_id(), '_kdwp_cost', $cost );
			}
			$parent  = $p->get_parent_id() ? wc_get_product( $p->get_parent_id() ) : null;
			$attrs   = $p->is_type( 'variation' ) ? implode( ' / ', array_filter( array_map( 'strval', $p->get_attributes() ) ) ) : '';
			$done[]  = array(
				'id' => $p->get_id(), 'name' => ( $parent ? $parent->get_name() : $p->get_name() ) . ( $attrs ? ' — ' . $attrs : '' ),
				'qty' => $l['qty'], 'before' => $before, 'after' => $after, 'tracked' => $was_tracked,
				'cost' => 'in' === $type ? ( $l['cost'] ?? null ) : null,
			);
		}
		if ( $done ) {
			$log = (array) get_option( 'kdwp_stock_log', array() );
			$u   = wp_get_current_user();
			array_unshift( $log, array(
				'id' => wp_generate_password( 8, false ), 'time' => time(), 'type' => $type,
				'user' => $u && $u->exists() ? $u->display_name : '', 'note' => $note, 'supplier' => $supplier,
				'items' => $done,
			) );
			update_option( 'kdwp_stock_log', array_slice( $log, 0, 500 ), false );
		}
		return $done;
	}

	/* ---------- money ---------- */

	public static function money( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$period = sanitize_key( $req->get_param( 'period' ) ?: 'month' );
		list( $start, $end ) = self::range( $period );
		$orders = self::orders_between( $start, $end, array( 'processing', 'completed', 'on-hold', 'kd-transit' ) );
		$sales = 0; $collected = 0; $cost = 0; $by = array();
		foreach ( $orders as $o ) {
			$t = (float) $o->get_total() - (float) $o->get_total_refunded();
			$sales += $t;
			if ( 'kartdeck-pos' === $o->get_created_via() && 'cod' !== $o->get_payment_method() ) {
				$collected += min( $t, (float) $o->get_meta( '_kdwp_paid' ) );
			} elseif ( 'completed' === $o->get_status() || ( 'cod' !== $o->get_payment_method() && $o->is_paid() ) ) {
				$collected += $t;
			}
			$cost += self::sum_cost( $o );
			$k = self::pay_short( $o->get_payment_method(), $o->get_payment_method_title() );
			$by[ $k ] = ( $by[ $k ] ?? 0 ) + $t;
		}
		arsort( $by );
		$methods = array();
		foreach ( $by as $k => $v ) {
			$methods[] = array( 'label' => 'COD' === $k ? 'Cash on delivery' : $k, 'amount' => $v, 'pct' => $sales ? round( $v / $sales * 100 ) : 0 );
		}
		$exp = array_values( array_filter( (array) get_option( 'kdwp_expenses', array() ), function ( $x ) use ( $start, $end ) {
			return isset( $x['date'] ) && $x['date'] >= $start && $x['date'] <= $end;
		} ) );
		usort( $exp, function ( $a, $b ) { return $b['date'] - $a['date']; } );
		$expTotal = array_sum( array_column( $exp, 'amount' ) );
		$cod = wc_get_orders( array( 'type' => 'shop_order', 'status' => array( 'kd-transit' ), 'limit' => 50, 'orderby' => 'date', 'order' => 'DESC' ) );
		list( $codCount, $codSum ) = KDWP_Data::cod_in_transit();
		return array(
			'sales' => $sales, 'orders' => count( $orders ), 'collected' => $collected,
			'cod' => $codSum, 'codCount' => $codCount, 'cost' => $cost,
			'expenses' => $exp, 'expenseTotal' => $expTotal,
			'profit' => $sales - $cost - $expTotal,
			'methods' => $methods,
			'codOrders' => array_map( array( __CLASS__, 'order_summary' ), $cod ),
			'due'       => KDWP_Pos::due_total(),
		);
	}

	public static function expense_add( WP_REST_Request $req ) {
		$label  = sanitize_text_field( (string) $req->get_param( 'label' ) );
		$amount = (float) $req->get_param( 'amount' );
		if ( '' === $label || $amount <= 0 ) {
			return new WP_Error( 'kdwp_bad', 'Write what it was for and the amount.', array( 'status' => 400 ) );
		}
		$date = time();
		$day  = sanitize_text_field( (string) $req->get_param( 'date' ) );
		if ( $day && preg_match( '/^\d{4}-\d{2}-\d{2}$/', $day ) && $day !== wp_date( 'Y-m-d' ) ) {
			$date = ( new DateTimeImmutable( $day . ' 00:00:00', self::tz() ) )->getTimestamp();
		}
		$all  = (array) get_option( 'kdwp_expenses', array() );
		$all[] = array( 'id' => strtolower( wp_generate_password( 10, false ) ), 'label' => $label, 'amount' => $amount, 'date' => $date );
		update_option( 'kdwp_expenses', $all, false );
		return array( 'ok' => true );
	}

	public static function expense_delete( WP_REST_Request $req ) {
		$id  = sanitize_key( $req['id'] );
		$all = array_values( array_filter( (array) get_option( 'kdwp_expenses', array() ), function ( $x ) use ( $id ) { return ( $x['id'] ?? '' ) !== $id; } ) );
		update_option( 'kdwp_expenses', $all, false );
		return array( 'ok' => true );
	}

	/* ---------- settings ---------- */

	public static function settings_get() {
		return KDWP_Settings::for_app();
	}

	public static function settings_save( WP_REST_Request $req ) {
		$s = KDWP_Settings::update( (array) $req->get_json_params() );
		// Keep WooCommerce's own stock settings in step with the panel.
		if ( kdwp_wc_active() ) {
			update_option( 'woocommerce_manage_stock', $s['track_stock'] ? 'yes' : 'no' );
			update_option( 'woocommerce_notify_low_stock_amount', (int) $s['low_threshold'] );
			update_option( 'woocommerce_hide_out_of_stock_items', $s['hide_out'] ? 'yes' : 'no' );
		}
		return KDWP_Settings::for_app();
	}

	/* ---------- global search ---------- */

	public static function search( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$q = sanitize_text_field( (string) $req->get_param( 'q' ) );
		if ( strlen( $q ) < 2 ) { return array( 'orders' => array(), 'products' => array(), 'customers' => array() ); }
		$ids = array_slice( array_map( 'absint', wc_order_search( $q ) ), 0, 6 );
		if ( ctype_digit( $q ) ) { array_unshift( $ids, (int) $q ); }
		$orders = array();
		foreach ( array_unique( $ids ) as $id ) {
			$o = wc_get_order( $id );
			if ( $o && 'shop_order' === $o->get_type() ) { $orders[] = self::order_summary( $o ); }
		}
		$products = array_map( array( __CLASS__, 'product_summary' ), wc_get_products( array( 's' => $q, 'limit' => 6 ) ) );
		$ql = strtolower( $q );
		$cust = array_slice( array_values( array_filter( self::customer_index(), function ( $x ) use ( $ql ) {
			return false !== strpos( strtolower( $x['name'] . ' ' . $x['phone'] ), $ql );
		} ) ), 0, 6 );
		return array( 'orders' => array_slice( $orders, 0, 6 ), 'products' => $products, 'customers' => $cust );
	}

	public static function settings_reset() {
		KDWP_Settings::reset();
		return KDWP_Settings::for_app();
	}

	/* ---------- pulse: cheap check for new orders, called every few seconds ---------- */

	/**
	 * Polled every few seconds by the panel. Returns the newest orders (drafts
	 * left out) so the panel can spot ones it has not seen. Matching by id set
	 * instead of "id > last" also catches block-checkout orders, whose id is
	 * taken when the draft is created, before an earlier-started order finishes.
	 */
	public static function pulse( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$recent = array();
		foreach ( KDWP_Data::rows( array( 'limit' => 15, 'order' => 'DESC' ) ) as $o ) {
			$recent[] = array( 'id' => (int) $o['id'], 'name' => $o['name'], 'total' => $o['total'], 'status' => $o['status'], 'date' => $o['date'] );
		}
		// Order numbers (custom numbering plugins) only for orders the panel has not seen yet.
		$known = array_map( 'absint', explode( ',', (string) $req->get_param( 'known' ) ) );
		foreach ( $recent as &$r ) {
			if ( ! in_array( $r['id'], $known, true ) ) {
				$order = wc_get_order( $r['id'] );
				$r['number'] = $order ? $order->get_order_number() : (string) $r['id'];
			}
		}
		unset( $r );
		KDWP_Courier::nudge();
		$c = KDWP_Data::status_counts();
		return array(
			'latest'     => $recent ? $recent[0]['id'] : 0,
			'recent'     => $recent,
			'unseen'     => self::unseen(),
			'processing' => (int) ( $c['processing'] ?? 0 ),
			'pending'    => (int) ( $c['pending'] ?? 0 ),
			'onhold'     => (int) ( $c['on-hold'] ?? 0 ),
			'mods'       => KDWP_Modules::badges(),
		);
	}

	/* ---------- notifications ---------- */

	public static function notifications() {
		if ( $e = self::need_wc() ) { return $e; }
		$uid     = get_current_user_id();
		$cleared = get_user_meta( $uid, 'kdwp_notif_cleared', true );
		if ( '' === $cleared ) { // First time: only the last day counts as new.
			$cleared = time() - DAY_IN_SECONDS;
			update_user_meta( $uid, 'kdwp_notif_cleared', $cleared );
		}
		$cleared = (int) $cleared;
		$read    = (array) get_user_meta( $uid, 'kdwp_notif_read', true );
		$items   = array();
		foreach ( KDWP_Data::rows( array( 'limit' => 15, 'start' => time() - 30 * DAY_IN_SECONDS ) ) as $o ) {
			$wo = wc_get_order( $o['id'] );
			$items[] = array(
				'id'     => 'o' . $o['id'],
				'type'   => 'order',
				'number' => $wo ? $wo->get_order_number() : (string) $o['id'],
				'name'   => $o['name'],
				'amount' => $o['total'],
				'status' => $o['status'],
				'time'   => $o['date'],
				'link'   => '#/orders/' . $o['id'],
			);
		}
		$low = max( 0, (int) KDWP_Settings::get()['low_threshold'] );
		$q = new WP_Query( array(
			'post_type'      => array( 'product', 'product_variation' ),
			'post_status'    => array( 'publish', 'private' ),
			'posts_per_page' => 10,
			'orderby'        => 'modified',
			'order'          => 'DESC',
			'fields'         => 'ids',
			'no_found_rows'  => true,
			'meta_query'     => array(
				array( 'key' => '_manage_stock', 'value' => 'yes' ),
				array( 'key' => '_stock', 'value' => $low, 'compare' => '<=', 'type' => 'NUMERIC' ),
			),
		) );
		foreach ( $q->posts as $pid ) {
			$p = wc_get_product( $pid );
			if ( ! $p ) { continue; }
			$stock = (int) $p->get_stock_quantity();
			$m     = $p->get_date_modified();
			$items[] = array(
				'id'    => 's' . $pid . '-' . $stock,
				'type'  => 'stock',
				'name'  => wp_strip_all_tags( $p->get_name() ),
				'stock' => $stock,
				'time'  => $m ? $m->getTimestamp() : 0,
				'link'  => '#/products/' . ( $p->get_parent_id() ? $p->get_parent_id() : $pid ),
			);
		}
		usort( $items, function ( $a, $b ) { return $b['time'] - $a['time']; } );
		$items  = array_slice( $items, 0, 25 );
		$unread = 0;
		foreach ( $items as &$it ) {
			$it['unread'] = $it['time'] > $cleared && ! in_array( $it['id'], $read, true );
			if ( $it['unread'] ) { $unread++; }
		}
		unset( $it );
		return array( 'items' => $items, 'unread' => $unread );
	}

	public static function notifications_read( WP_REST_Request $req ) {
		$uid = get_current_user_id();
		if ( $req->get_param( 'all' ) ) {
			update_user_meta( $uid, 'kdwp_notif_cleared', time() );
			update_user_meta( $uid, 'kdwp_notif_read', array() );
		} else {
			$read = (array) get_user_meta( $uid, 'kdwp_notif_read', true );
			foreach ( (array) $req->get_param( 'ids' ) as $id ) { $read[] = sanitize_key( $id ); }
			update_user_meta( $uid, 'kdwp_notif_read', array_slice( array_values( array_unique( $read ) ), -200 ) );
		}
		return self::notifications();
	}

	/** Uploads one image from the computer to the Media Library. */
	public static function upload( WP_REST_Request $req ) {
		if ( ! current_user_can( 'upload_files' ) ) {
			return new WP_Error( 'kdwp_denied', 'You are not allowed to upload files.', array( 'status' => 403 ) );
		}
		$files = $req->get_file_params();
		if ( empty( $files['file'] ) ) {
			return new WP_Error( 'kdwp_bad', 'Choose a photo to upload.', array( 'status' => 400 ) );
		}
		$type = wp_check_filetype( $files['file']['name'] );
		if ( 0 !== strpos( (string) $type['type'], 'image/' ) ) {
			return new WP_Error( 'kdwp_bad', 'Only photos can be uploaded here (JPG, PNG, WebP or GIF).', array( 'status' => 400 ) );
		}
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';
		$_FILES['kdwp_file'] = $files['file'];
		$id = media_handle_upload( 'kdwp_file', 0 );
		if ( is_wp_error( $id ) ) {
			return new WP_Error( 'kdwp_bad', $id->get_error_message(), array( 'status' => 400 ) );
		}
		return array(
			'id'    => $id,
			'url'   => (string) wp_get_attachment_image_url( $id, 'medium' ),
			'thumb' => (string) wp_get_attachment_image_url( $id, 'thumbnail' ),
		);
	}

	/** Makes a draft copy of a product (WooCommerce's own duplicate). */
	public static function product_duplicate( WP_REST_Request $req ) {
		if ( $e = self::need_wc() ) { return $e; }
		$p = wc_get_product( absint( $req['id'] ) );
		if ( ! $p ) {
			return new WP_Error( 'kdwp_not_found', 'Product not found.', array( 'status' => 404 ) );
		}
		if ( ! class_exists( 'WC_Admin_Duplicate_Product' ) ) {
			include_once WC_ABSPATH . 'includes/admin/class-wc-admin-duplicate-product.php';
		}
		$dup = ( new WC_Admin_Duplicate_Product() )->product_duplicate( $p );
		return array( 'id' => $dup->get_id(), 'name' => $dup->get_name() );
	}

	/* ---------- logo ---------- */

	/** Saves a cropped logo (PNG data URL from the panel) to the Media Library. */
	public static function logo_save( WP_REST_Request $req ) {
		$data = (string) $req->get_param( 'image' );
		if ( ! preg_match( '#^data:image/(png|jpeg|webp);base64,#', $data, $m ) ) {
			return new WP_Error( 'kdwp_bad', 'Please choose a PNG, JPG or WebP image.', array( 'status' => 400 ) );
		}
		$bin = base64_decode( substr( $data, strpos( $data, ',' ) + 1 ), true );
		if ( ! $bin || strlen( $bin ) > 5 * MB_IN_BYTES ) {
			return new WP_Error( 'kdwp_bad', 'The image is too large. Try a smaller one.', array( 'status' => 400 ) );
		}
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';
		$tmp = wp_tempnam( 'kdwp-logo' );
		file_put_contents( $tmp, $bin ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		$ext  = 'jpeg' === $m[1] ? 'jpg' : $m[1];
		$file = array( 'name' => 'store-logo-' . time() . '.' . $ext, 'tmp_name' => $tmp );
		$id   = media_handle_sideload( $file, 0, 'Store logo' );
		if ( is_wp_error( $id ) ) {
			@unlink( $tmp ); // phpcs:ignore WordPress.PHP.NoSilencedErrors
			return new WP_Error( 'kdwp_bad', $id->get_error_message(), array( 'status' => 400 ) );
		}
		KDWP_Settings::update( array( 'invoice' === $req->get_param( 'target' ) ? 'invoice_logo_id' : 'logo_id' => $id ) );
		return KDWP_Settings::for_app();
	}

	/** The shop's own new-order sound (short audio file, saved to the Media Library). */
	public static function sound_save( WP_REST_Request $req ) {
		if ( ! current_user_can( 'upload_files' ) ) {
			return new WP_Error( 'kdwp_denied', __( 'You are not allowed to upload files.', 'kartdeck-wp' ), array( 'status' => 403 ) );
		}
		$files = $req->get_file_params();
		if ( empty( $files['file'] ) ) {
			return new WP_Error( 'kdwp_bad', __( 'Choose a sound file.', 'kartdeck-wp' ), array( 'status' => 400 ) );
		}
		$f    = $files['file'];
		$type = wp_check_filetype( $f['name'] );
		if ( ! in_array( strtolower( (string) $type['ext'] ), array( 'mp3', 'wav', 'ogg', 'm4a' ), true ) ) {
			return new WP_Error( 'kdwp_bad', __( 'Use an MP3, WAV, OGG or M4A file.', 'kartdeck-wp' ), array( 'status' => 400 ) );
		}
		if ( (int) $f['size'] > MB_IN_BYTES ) {
			return new WP_Error( 'kdwp_bad', __( 'This file is over 1 MB. Choose a shorter sound.', 'kartdeck-wp' ), array( 'status' => 400 ) );
		}
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';
		$_FILES['kdwp_sound'] = $f;
		$id = media_handle_upload( 'kdwp_sound', 0 );
		if ( is_wp_error( $id ) ) {
			return new WP_Error( 'kdwp_bad', $id->get_error_message(), array( 'status' => 400 ) );
		}
		KDWP_Settings::update( array( 'order_sound_id' => $id, 'order_sound_name' => 'custom', 'order_sound' => true ) );
		return KDWP_Settings::for_app();
	}

	public static function sound_delete() {
		$s = KDWP_Settings::get();
		KDWP_Settings::update( array( 'order_sound_id' => 0, 'order_sound_name' => 'custom' === $s['order_sound_name'] ? 'ping' : $s['order_sound_name'] ) );
		return KDWP_Settings::for_app();
	}

	public static function unit_sets_save( WP_REST_Request $req ) {
		return array( 'sets' => KDWP_Settings::save_unit_sets( (array) $req->get_param( 'sets' ) ) );
	}

	/** New orders this person has not looked at yet (badge on Orders). */
	public static function unseen() {
		$uid  = get_current_user_id();
		$seen = get_user_meta( $uid, 'kdwp_orders_seen', true );
		if ( '' === $seen ) {
			update_user_meta( $uid, 'kdwp_orders_seen', KDWP_Data::latest_id() );
			return 0;
		}
		return KDWP_Data::count_new_after( (int) $seen );
	}

	public static function orders_seen() {
		update_user_meta( get_current_user_id(), 'kdwp_orders_seen', KDWP_Data::latest_id() );
		return array( 'unseen' => 0 );
	}
}
