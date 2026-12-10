<?php
/**
 * Optional features, switched on in Settings → Features. Each one adds a screen to the menu.
 *   reviews  — product reviews: approve, reply, spam, delete; store review options
 *   messages — notes customers write at checkout, newest first, with unread count
 *   payments — WooCommerce payment methods: turn on/off, rename
 */
defined( 'ABSPATH' ) || exit;

class KDWP_Modules {

	const LIST = array( 'reviews', 'messages', 'payments' );

	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
	}

	public static function on( $id ) {
		$m = (array) ( KDWP_Settings::get()['modules'] ?? array() );
		return ! empty( $m[ $id ] );
	}

	public static function routes() {
		$r = function ( $path, $method, $cb, $perm ) {
			register_rest_route( 'kartdeck/v1', $path, array( 'methods' => $method, 'callback' => array( __CLASS__, $cb ), 'permission_callback' => array( 'KDWP_Rest', 'perm_' . $perm ) ) );
		};
		$r( '/reviews', 'GET', 'reviews', 'open' );
		$r( '/reviews/(?P<id>\d+)', 'POST', 'review_action', 'edit' );
		$r( '/reviews-options', 'POST', 'review_options', 'settings' );
		$r( '/messages', 'GET', 'messages', 'open' );
		$r( '/messages/seen', 'POST', 'messages_seen', 'open' );
		$r( '/payments', 'GET', 'payments', 'open' );
		$r( '/payments/(?P<id>[a-z0-9_\-]+)', 'POST', 'payment_save', 'settings' );
	}

	/** Small counts for the menu badges, sent with every /pulse. */
	public static function badges() {
		$out = array();
		if ( self::on( 'reviews' ) ) {
			$out['reviews'] = (int) get_comments( array( 'type' => 'review', 'status' => 'hold', 'count' => true, 'post_type' => 'product' ) );
		}
		if ( self::on( 'messages' ) ) {
			$out['messages'] = self::unread_messages();
		}
		return $out;
	}

	/* ---------- Reviews ---------- */

	private static function review_row( $c ) {
		$replies = array();
		foreach ( get_comments( array( 'parent' => $c->comment_ID, 'status' => 'all', 'order' => 'ASC' ) ) as $r ) {
			$replies[] = array( 'id' => (int) $r->comment_ID, 'author' => $r->comment_author, 'text' => $r->comment_content, 'date' => strtotime( $r->comment_date_gmt . ' UTC' ) );
		}
		$st = wp_get_comment_status( $c );
		return array(
			'id'       => (int) $c->comment_ID,
			'product'  => array( 'id' => (int) $c->comment_post_ID, 'name' => get_the_title( $c->comment_post_ID ), 'image' => (string) get_the_post_thumbnail_url( $c->comment_post_ID, 'thumbnail' ), 'link' => get_permalink( $c->comment_post_ID ) ),
			'author'   => $c->comment_author,
			'email'    => $c->comment_author_email,
			'rating'   => (int) get_comment_meta( $c->comment_ID, 'rating', true ),
			'verified' => (bool) get_comment_meta( $c->comment_ID, 'verified', true ),
			'text'     => $c->comment_content,
			'date'     => strtotime( $c->comment_date_gmt . ' UTC' ),
			'status'   => 'approved' === $st ? 'approve' : ( 'unapproved' === $st ? 'hold' : $st ),
			'replies'  => $replies,
		);
	}

	public static function reviews( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$tab  = sanitize_key( $req->get_param( 'tab' ) ?: 'all' );
		$page = max( 1, (int) $req->get_param( 'page' ) );
		$base = array( 'type' => 'review', 'post_type' => 'product', 'parent' => 0 );
		$args = $base + array( 'number' => 20, 'offset' => ( $page - 1 ) * 20, 'orderby' => 'comment_date_gmt', 'order' => 'DESC',
			'status' => in_array( $tab, array( 'hold', 'approve', 'spam' ), true ) ? $tab : 'all' );
		$s = sanitize_text_field( (string) $req->get_param( 'search' ) );
		if ( '' !== $s ) { $args['search'] = $s; }
		$items = array_map( array( __CLASS__, 'review_row' ), get_comments( $args ) );
		$counts = array();
		foreach ( array( 'all', 'hold', 'approve', 'spam' ) as $k ) {
			$counts[ $k ] = (int) get_comments( $base + array( 'status' => $k, 'count' => true ) );
		}
		global $wpdb;
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery
		$avg = $wpdb->get_var( "SELECT AVG(m.meta_value) FROM {$wpdb->commentmeta} m JOIN {$wpdb->comments} c ON c.comment_ID = m.comment_id WHERE m.meta_key = 'rating' AND m.meta_value > 0 AND c.comment_approved = '1' AND c.comment_type = 'review'" );
		return array(
			'items'   => $items,
			'counts'  => $counts,
			'hasMore' => count( $items ) === 20,
			'avg'     => $avg ? round( (float) $avg, 1 ) : 0,
			'opts'    => array(
				'enabled'  => 'yes' === get_option( 'woocommerce_enable_reviews', 'yes' ),
				'verified' => 'yes' === get_option( 'woocommerce_review_rating_verification_required', 'no' ),
				'ratings'  => 'yes' === get_option( 'woocommerce_enable_review_rating', 'yes' ),
				'required' => 'yes' === get_option( 'woocommerce_review_rating_required', 'yes' ),
			),
		);
	}

	public static function review_action( WP_REST_Request $req ) {
		$c = get_comment( (int) $req['id'] );
		if ( ! $c || 'review' !== $c->comment_type ) {
			return new WP_Error( 'kdwp_not_found', __( 'Review not found.', 'kartdeck-wp' ), array( 'status' => 404 ) );
		}
		$a = sanitize_key( (string) $req->get_param( 'action' ) );
		switch ( $a ) {
			case 'approve':
			case 'hold':
				wp_set_comment_status( $c->comment_ID, $a );
				break;
			case 'spam':
				wp_spam_comment( $c->comment_ID );
				break;
			case 'trash':
				wp_trash_comment( $c->comment_ID );
				return array( 'trashed' => true );
			case 'reply':
				$text = wp_kses_post( trim( (string) $req->get_param( 'text' ) ) );
				if ( '' === $text ) {
					return new WP_Error( 'kdwp_bad', __( 'Write a reply first.', 'kartdeck-wp' ), array( 'status' => 400 ) );
				}
				$u = wp_get_current_user();
				wp_insert_comment( array(
					'comment_post_ID'      => $c->comment_post_ID,
					'comment_parent'       => $c->comment_ID,
					'comment_content'      => $text,
					'comment_type'         => 'comment',
					'comment_approved'     => 1,
					'user_id'              => $u->ID,
					'comment_author'       => $u->display_name,
					'comment_author_email' => $u->user_email,
				) );
				if ( '1' !== $c->comment_approved ) { wp_set_comment_status( $c->comment_ID, 'approve' ); }
				break;
			default:
				return new WP_Error( 'kdwp_bad', 'Unknown action.', array( 'status' => 400 ) );
		}
		return self::review_row( get_comment( $c->comment_ID ) );
	}

	public static function review_options( WP_REST_Request $req ) {
		$map = array( 'enabled' => 'woocommerce_enable_reviews', 'verified' => 'woocommerce_review_rating_verification_required', 'ratings' => 'woocommerce_enable_review_rating', 'required' => 'woocommerce_review_rating_required' );
		foreach ( $map as $k => $opt ) {
			if ( null !== $req->get_param( $k ) ) { update_option( $opt, $req->get_param( $k ) ? 'yes' : 'no' ); }
		}
		return array( 'ok' => true );
	}

	/* ---------- Messages (customer notes at checkout) ---------- */

	private static function note_ids( $limit, $after = 0 ) {
		global $wpdb;
		$limit = (int) $limit;
		// phpcs:disable WordPress.DB.DirectDatabaseQuery,WordPress.DB.PreparedSQL
		if ( KDWP_Data::hpos() ) {
			$t = $wpdb->prefix . 'wc_orders';
			return array_map( 'intval', $wpdb->get_col( $wpdb->prepare( "SELECT id FROM {$t} WHERE type = 'shop_order' AND status NOT IN ('trash','auto-draft','checkout-draft') AND customer_note <> '' AND id > %d ORDER BY id DESC LIMIT {$limit}", $after ) ) );
		}
		return array_map( 'intval', $wpdb->get_col( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_type = 'shop_order' AND post_status NOT IN ('trash','auto-draft') AND post_excerpt <> '' AND ID > %d ORDER BY ID DESC LIMIT {$limit}", $after ) ) );
		// phpcs:enable
	}

	private static function seen_id() {
		$uid = get_current_user_id();
		$v   = get_user_meta( $uid, 'kdwp_msg_seen', true );
		if ( '' === $v ) {
			$ids = self::note_ids( 1 );
			$v   = $ids ? $ids[0] : 0;
			update_user_meta( $uid, 'kdwp_msg_seen', $v );
		}
		return (int) $v;
	}

	public static function unread_messages() {
		return count( self::note_ids( 100, self::seen_id() ) );
	}

	public static function messages() {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$seen  = self::seen_id();
		$items = array();
		foreach ( self::note_ids( 60 ) as $id ) {
			$o = wc_get_order( $id );
			if ( ! $o ) { continue; }
			$items[] = array(
				'id'     => $id,
				'number' => $o->get_order_number(),
				'name'   => trim( $o->get_billing_first_name() . ' ' . $o->get_billing_last_name() ),
				'phone'  => $o->get_billing_phone(),
				'note'   => $o->get_customer_note(),
				'date'   => $o->get_date_created() ? $o->get_date_created()->getTimestamp() : 0,
				'status' => $o->get_status(),
				'total'  => (float) $o->get_total(),
				'new'    => $id > $seen,
			);
		}
		return array( 'items' => $items, 'unread' => count( array_filter( $items, function ( $x ) { return $x['new']; } ) ) );
	}

	public static function messages_seen() {
		$ids = self::note_ids( 1 );
		update_user_meta( get_current_user_id(), 'kdwp_msg_seen', $ids ? $ids[0] : 0 );
		return array( 'unread' => 0 );
	}

	/* ---------- Payments ---------- */

	public static function payments() {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$out = array();
		foreach ( WC()->payment_gateways()->payment_gateways() as $id => $g ) {
			$out[] = array(
				'id'      => $id,
				'title'   => wp_strip_all_tags( $g->get_title() ),
				'name'    => wp_strip_all_tags( $g->get_method_title() ),
				'desc'    => wp_strip_all_tags( $g->get_method_description() ),
				'enabled' => 'yes' === $g->enabled,
				'url'     => admin_url( 'admin.php?page=wc-settings&tab=checkout&section=' . strtolower( $id ) ),
			);
		}
		return array( 'items' => $out, 'all' => admin_url( 'admin.php?page=wc-settings&tab=checkout' ) );
	}

	public static function payment_save( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$all = WC()->payment_gateways()->payment_gateways();
		$id  = (string) $req['id'];
		if ( ! isset( $all[ $id ] ) ) {
			return new WP_Error( 'kdwp_not_found', __( 'Payment method not found.', 'kartdeck-wp' ), array( 'status' => 404 ) );
		}
		$g = $all[ $id ];
		if ( null !== $req->get_param( 'enabled' ) ) {
			$g->update_option( 'enabled', $req->get_param( 'enabled' ) ? 'yes' : 'no' );
			$g->enabled = $req->get_param( 'enabled' ) ? 'yes' : 'no';
		}
		if ( null !== $req->get_param( 'title' ) && '' !== trim( (string) $req->get_param( 'title' ) ) ) {
			$g->update_option( 'title', sanitize_text_field( $req->get_param( 'title' ) ) );
		}
		return self::payments();
	}
}
