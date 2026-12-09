<?php
defined( 'ABSPATH' ) || exit;

/**
 * Fast, read-only order queries.
 *
 * Loading full WC_Order objects for reports and lists is slow (each order is
 * several queries). These helpers read the few columns the panel needs in one
 * query, from whichever order storage the store uses: HPOS tables or the
 * classic posts/postmeta tables. Writes always go through WooCommerce.
 */
class KDWP_Data {

	/** Statuses that are not real orders yet. */
	const SKIP = array( 'checkout-draft', 'auto-draft', 'trash' );

	public static function hpos() {
		static $on = null;
		if ( null === $on ) {
			$on = class_exists( '\Automattic\WooCommerce\Utilities\OrderUtil' )
				&& \Automattic\WooCommerce\Utilities\OrderUtil::custom_orders_table_usage_is_enabled();
		}
		return $on;
	}

	/** wc-prefixed list for SQL IN (). Empty input = every status except drafts. */
	private static function status_sql( $statuses ) {
		global $wpdb;
		if ( ! $statuses ) {
			$statuses = array_keys( wc_get_order_statuses() );
		}
		$list = array();
		foreach ( (array) $statuses as $s ) {
			$s = str_replace( 'wc-', '', (string) $s );
			if ( in_array( $s, self::SKIP, true ) ) { continue; }
			$list[] = $wpdb->prepare( '%s', 'wc-' . $s );
		}
		return $list ? implode( ',', $list ) : "''";
	}

	/**
	 * Light order rows: id, status, total, refunded, date (unix), customer,
	 * payment method, created via, billing name / phone / email / city.
	 *
	 * @param array $args start, end (unix), statuses, limit, order ('DESC'|'ASC').
	 */
	public static function rows( $args = array() ) {
		global $wpdb;
		$a = wp_parse_args( $args, array( 'start' => 0, 'end' => 0, 'statuses' => array(), 'limit' => 5000, 'order' => 'DESC', 'since_id' => 0 ) );
		$st    = self::status_sql( $a['statuses'] );
		$order = 'ASC' === strtoupper( $a['order'] ) ? 'ASC' : 'DESC';
		$limit = max( 1, min( 20000, (int) $a['limit'] ) );
		$where = '';
		if ( self::hpos() ) {
			$o = $wpdb->prefix . 'wc_orders';
			$ad = $wpdb->prefix . 'wc_order_addresses';
			$op = $wpdb->prefix . 'wc_order_operational_data';
			if ( $a['start'] ) { $where .= $wpdb->prepare( ' AND o.date_created_gmt >= %s', gmdate( 'Y-m-d H:i:s', (int) $a['start'] ) ); }
			if ( $a['end'] ) { $where .= $wpdb->prepare( ' AND o.date_created_gmt <= %s', gmdate( 'Y-m-d H:i:s', (int) $a['end'] ) ); }
			if ( $a['since_id'] ) { $where .= $wpdb->prepare( ' AND o.id > %d', (int) $a['since_id'] ); }
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
			$rows = $wpdb->get_results( "SELECT o.id, o.status, o.total_amount AS total, o.customer_id, o.payment_method, o.date_created_gmt AS d,
				b.first_name, b.last_name, b.phone, COALESCE(NULLIF(b.email,''), o.billing_email) AS email, b.city, op.created_via,
				(SELECT COALESCE(SUM(ABS(r.total_amount)),0) FROM {$o} r WHERE r.parent_order_id = o.id AND r.type = 'shop_order_refund') AS refunded
				FROM {$o} o
				LEFT JOIN {$ad} b ON b.order_id = o.id AND b.address_type = 'billing'
				LEFT JOIN {$op} op ON op.order_id = o.id
				WHERE o.type = 'shop_order' AND o.status IN ({$st}){$where}
				ORDER BY o.id {$order} LIMIT {$limit}", ARRAY_A );
		} else {
			if ( $a['start'] ) { $where .= $wpdb->prepare( ' AND p.post_date_gmt >= %s', gmdate( 'Y-m-d H:i:s', (int) $a['start'] ) ); }
			if ( $a['end'] ) { $where .= $wpdb->prepare( ' AND p.post_date_gmt <= %s', gmdate( 'Y-m-d H:i:s', (int) $a['end'] ) ); }
			if ( $a['since_id'] ) { $where .= $wpdb->prepare( ' AND p.ID > %d', (int) $a['since_id'] ); }
			$keys = "'_order_total','_customer_user','_payment_method','_created_via','_billing_first_name','_billing_last_name','_billing_phone','_billing_email','_billing_city'";
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
			$rows = $wpdb->get_results( "SELECT p.ID AS id, p.post_status AS status, p.post_date_gmt AS d,
				MAX(CASE WHEN m.meta_key='_order_total' THEN m.meta_value END) AS total,
				MAX(CASE WHEN m.meta_key='_customer_user' THEN m.meta_value END) AS customer_id,
				MAX(CASE WHEN m.meta_key='_payment_method' THEN m.meta_value END) AS payment_method,
				MAX(CASE WHEN m.meta_key='_created_via' THEN m.meta_value END) AS created_via,
				MAX(CASE WHEN m.meta_key='_billing_first_name' THEN m.meta_value END) AS first_name,
				MAX(CASE WHEN m.meta_key='_billing_last_name' THEN m.meta_value END) AS last_name,
				MAX(CASE WHEN m.meta_key='_billing_phone' THEN m.meta_value END) AS phone,
				MAX(CASE WHEN m.meta_key='_billing_email' THEN m.meta_value END) AS email,
				MAX(CASE WHEN m.meta_key='_billing_city' THEN m.meta_value END) AS city,
				(SELECT COALESCE(SUM(ABS(rm.meta_value)),0) FROM {$wpdb->posts} r INNER JOIN {$wpdb->postmeta} rm ON rm.post_id = r.ID AND rm.meta_key = '_refund_amount' WHERE r.post_parent = p.ID AND r.post_type = 'shop_order_refund') AS refunded
				FROM {$wpdb->posts} p
				LEFT JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key IN ({$keys})
				WHERE p.post_type = 'shop_order' AND p.post_status IN ({$st}){$where}
				GROUP BY p.ID ORDER BY p.ID {$order} LIMIT {$limit}", ARRAY_A );
		}
		$out = array();
		foreach ( (array) $rows as $r ) {
			$out[] = array(
				'id'       => (int) $r['id'],
				'status'   => str_replace( 'wc-', '', (string) $r['status'] ),
				'total'    => (float) $r['total'],
				'refunded' => (float) $r['refunded'],
				'date'     => $r['d'] && '0000-00-00 00:00:00' !== $r['d'] ? strtotime( $r['d'] . ' UTC' ) : 0,
				'customer' => (int) $r['customer_id'],
				'method'   => (string) $r['payment_method'],
				'via'      => (string) $r['created_via'],
				'name'     => trim( $r['first_name'] . ' ' . $r['last_name'] ),
				'phone'    => (string) $r['phone'],
				'email'    => (string) $r['email'],
				'city'     => (string) $r['city'],
			);
		}
		return $out;
	}

	/** Newest real order id (0 when there is none). One indexed query. */
	public static function latest_id() {
		global $wpdb;
		$st = self::status_sql( array() );
		if ( self::hpos() ) {
			$t = $wpdb->prefix . 'wc_orders';
			return (int) $wpdb->get_var( "SELECT MAX(id) FROM {$t} WHERE type = 'shop_order' AND status IN ({$st})" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		}
		return (int) $wpdb->get_var( "SELECT MAX(ID) FROM {$wpdb->posts} WHERE post_type = 'shop_order' AND post_status IN ({$st})" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	}

	/** Orders that came in after $id, leaving out counter (POS) sales made in the panel. */
	public static function count_new_after( $id ) {
		$n = 0;
		foreach ( self::rows( array( 'since_id' => (int) $id, 'limit' => 200, 'order' => 'ASC' ) ) as $r ) {
			if ( 'kartdeck-pos' !== $r['via'] ) { $n++; }
		}
		return $n;
	}

	/** Order count per status (no wc- prefix), drafts left out. */
	public static function status_counts() {
		global $wpdb;
		if ( self::hpos() ) {
			$t = $wpdb->prefix . 'wc_orders';
			$rows = $wpdb->get_results( "SELECT status, COUNT(*) AS n FROM {$t} WHERE type = 'shop_order' GROUP BY status", ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		} else {
			$rows = $wpdb->get_results( "SELECT post_status AS status, COUNT(*) AS n FROM {$wpdb->posts} WHERE post_type = 'shop_order' GROUP BY post_status", ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		}
		$valid = array();
		foreach ( array_keys( wc_get_order_statuses() ) as $k ) {
			$valid[ str_replace( 'wc-', '', $k ) ] = 0;
		}
		foreach ( (array) $rows as $r ) {
			$s = str_replace( 'wc-', '', $r['status'] );
			if ( isset( $valid[ $s ] ) && ! in_array( $s, self::SKIP, true ) ) {
				$valid[ $s ] = (int) $r['n'];
			}
		}
		unset( $valid['checkout-draft'] );
		return $valid;
	}

	/** Order meta for many orders in one query: [ order_id => [ key => value ] ]. */
	public static function meta( $ids, $keys ) {
		global $wpdb;
		$ids = array_filter( array_map( 'absint', (array) $ids ) );
		if ( ! $ids || ! $keys ) { return array(); }
		$in = implode( ',', $ids );
		$k  = implode( ',', array_map( function ( $x ) use ( $wpdb ) { return $wpdb->prepare( '%s', $x ); }, (array) $keys ) );
		if ( self::hpos() ) {
			$t = $wpdb->prefix . 'wc_orders_meta';
			$rows = $wpdb->get_results( "SELECT order_id AS id, meta_key AS k, meta_value AS v FROM {$t} WHERE order_id IN ({$in}) AND meta_key IN ({$k})", ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		} else {
			$rows = $wpdb->get_results( "SELECT post_id AS id, meta_key AS k, meta_value AS v FROM {$wpdb->postmeta} WHERE post_id IN ({$in}) AND meta_key IN ({$k})", ARRAY_A ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		}
		$out = array();
		foreach ( (array) $rows as $r ) { $out[ (int) $r['id'] ][ $r['k'] ] = $r['v']; }
		return $out;
	}

	/** Ids of real orders whose numeric meta $key is above zero (e.g. _kdwp_due). */
	public static function ids_with_positive_meta( $key, $statuses = array() ) {
		global $wpdb;
		$st = self::status_sql( $statuses );
		if ( self::hpos() ) {
			$o = $wpdb->prefix . 'wc_orders'; $m = $wpdb->prefix . 'wc_orders_meta';
			$sql = $wpdb->prepare( "SELECT o.id FROM {$o} o INNER JOIN {$m} m ON m.order_id = o.id AND m.meta_key = %s WHERE o.type = 'shop_order' AND o.status IN ({$st}) AND CAST(m.meta_value AS DECIMAL(14,2)) > 0 ORDER BY o.id ASC LIMIT 5000", $key ); // phpcs:ignore WordPress.DB.PreparedSQL
		} else {
			$sql = $wpdb->prepare( "SELECT p.ID FROM {$wpdb->posts} p INNER JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = %s WHERE p.post_type = 'shop_order' AND p.post_status IN ({$st}) AND CAST(m.meta_value AS DECIMAL(14,2)) > 0 ORDER BY p.ID ASC LIMIT 5000", $key ); // phpcs:ignore WordPress.DB.PreparedSQL
		}
		return array_map( 'intval', (array) $wpdb->get_col( $sql ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
	}

	/** Cash still to come from parcels in transit: [ count, amount ]. Same rules as KDWP_Courier::cod_amount(). */
	public static function cod_in_transit() {
		$rows = self::rows( array( 'statuses' => array( 'kd-transit' ), 'limit' => 5000 ) );
		$meta = self::meta( wp_list_pluck( $rows, 'id' ), array( '_kdwp_cod', '_kdwp_due' ) );
		$sum  = 0;
		foreach ( $rows as $r ) {
			$m = $meta[ $r['id'] ] ?? array();
			if ( isset( $m['_kdwp_cod'] ) && '' !== $m['_kdwp_cod'] ) { $sum += (float) $m['_kdwp_cod']; continue; }
			$left = max( 0, $r['total'] - $r['refunded'] );
			if ( 'cod' !== $r['method'] && 'kartdeck-pos' === $r['via'] && isset( $m['_kdwp_due'] ) && '' !== $m['_kdwp_due'] ) { $left = max( 0, (float) $m['_kdwp_due'] ); }
			$sum += $left;
		}
		return array( count( $rows ), $sum );
	}

	/** Order count per billing phone and status: [ [phone, status, n], … ]. */
	public static function phone_status_counts() {
		global $wpdb;
		$st = self::status_sql( array() );
		if ( self::hpos() ) {
			$o  = $wpdb->prefix . 'wc_orders';
			$ad = $wpdb->prefix . 'wc_order_addresses';
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
			$rows = $wpdb->get_results( "SELECT b.phone, o.status, COUNT(*) AS n FROM {$o} o INNER JOIN {$ad} b ON b.order_id = o.id AND b.address_type = 'billing'
				WHERE o.type = 'shop_order' AND o.status IN ({$st}) AND b.phone <> '' GROUP BY b.phone, o.status", ARRAY_A );
		} else {
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
			$rows = $wpdb->get_results( "SELECT m.meta_value AS phone, p.post_status AS status, COUNT(*) AS n FROM {$wpdb->posts} p
				INNER JOIN {$wpdb->postmeta} m ON m.post_id = p.ID AND m.meta_key = '_billing_phone'
				WHERE p.post_type = 'shop_order' AND p.post_status IN ({$st}) AND m.meta_value <> '' GROUP BY m.meta_value, p.post_status", ARRAY_A );
		}
		return (array) $rows;
	}

	/** Product id + quantity for the given order ids (for "top products"). */
	public static function item_qty( $ids ) {
		global $wpdb;
		$ids = array_filter( array_map( 'absint', (array) $ids ) );
		if ( ! $ids ) { return array(); }
		$in = implode( ',', $ids );
		$t  = $wpdb->prefix . 'woocommerce_order_items';
		$m  = $wpdb->prefix . 'woocommerce_order_itemmeta';
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		return (array) $wpdb->get_results( "SELECT i.order_item_name AS name,
			MAX(CASE WHEN im.meta_key='_product_id' THEN im.meta_value END) AS pid,
			MAX(CASE WHEN im.meta_key='_variation_id' THEN im.meta_value END) AS vid,
			MAX(CASE WHEN im.meta_key='_qty' THEN im.meta_value END) AS qty, i.order_id
			FROM {$t} i INNER JOIN {$m} im ON im.order_item_id = i.order_item_id AND im.meta_key IN ('_product_id','_variation_id','_qty')
			WHERE i.order_id IN ({$in}) AND i.order_item_type = 'line_item'
			GROUP BY i.order_item_id", ARRAY_A );
	}
}
