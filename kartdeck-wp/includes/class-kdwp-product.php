<?php
/**
 * The rest of WooCommerce's product options for the product editor:
 * sale schedule, inventory rules, dimensions and shipping class, linked products,
 * downloads, affiliate and grouped products, tags, brands, reviews, purchase note…
 * Read with read(), written with apply() before the product is saved.
 */
defined( 'ABSPATH' ) || exit;

class KDWP_Product {

	const TYPES = array( 'simple', 'variable', 'external', 'grouped' );

	public static function type_of( $d ) {
		$t = (string) ( $d['type'] ?? 'simple' );
		return in_array( $t, self::TYPES, true ) ? $t : 'simple';
	}

	private static function date( $ts ) {
		return $ts ? $ts->date( 'Y-m-d' ) : '';
	}

	private static function names( $ids ) {
		$out = array();
		foreach ( array_filter( array_map( 'absint', (array) $ids ) ) as $id ) {
			$p = wc_get_product( $id );
			if ( $p ) {
				$out[] = array( 'id' => $id, 'name' => $p->get_name(), 'image' => (string) wp_get_attachment_image_url( $p->get_image_id(), 'thumbnail' ) );
			}
		}
		return $out;
	}

	private static function brand_tax() {
		foreach ( array( 'product_brand', 'pwb-brand', 'yith_product_brand' ) as $tx ) {
			if ( taxonomy_exists( $tx ) ) { return $tx; }
		}
		return '';
	}

	/** Lists the editor needs: shipping and tax classes, units, brands, tags. */
	public static function meta() {
		$ship = array();
		foreach ( (array) get_terms( array( 'taxonomy' => 'product_shipping_class', 'hide_empty' => false ) ) as $t ) {
			if ( is_object( $t ) ) { $ship[] = array( 'id' => $t->term_id, 'name' => $t->name ); }
		}
		$tax = array( array( 'id' => '', 'name' => 'Standard' ) );
		foreach ( WC_Tax::get_tax_classes() as $c ) { $tax[] = array( 'id' => sanitize_title( $c ), 'name' => $c ); }
		$brands = array();
		$btx = self::brand_tax();
		if ( $btx ) {
			foreach ( (array) get_terms( array( 'taxonomy' => $btx, 'hide_empty' => false ) ) as $t ) {
				if ( is_object( $t ) ) { $brands[] = array( 'id' => $t->term_id, 'name' => $t->name ); }
			}
		}
		$tags = array();
		foreach ( (array) get_terms( array( 'taxonomy' => 'product_tag', 'hide_empty' => false, 'number' => 200, 'orderby' => 'count', 'order' => 'DESC' ) ) as $t ) {
			if ( is_object( $t ) ) { $tags[] = $t->name; }
		}
		return array(
			'shipClasses' => $ship,
			'taxOn'       => wc_tax_enabled(),
			'taxClasses'  => $tax,
			'weightUnit'  => get_option( 'woocommerce_weight_unit', 'kg' ),
			'dimUnit'     => get_option( 'woocommerce_dimension_unit', 'cm' ),
			'brands'      => $brands,
			'hasBrands'   => '' !== $btx,
			'tags'        => $tags,
			'gtin'        => method_exists( 'WC_Product', 'get_global_unique_id' ),
		);
	}

	public static function read( $p ) {
		$id  = $p->get_id();
		$btx = self::brand_tax();
		$out = array(
			'saleFrom'     => self::date( $p->get_date_on_sale_from( 'edit' ) ),
			'saleTo'       => self::date( $p->get_date_on_sale_to( 'edit' ) ),
			'gtin'         => method_exists( $p, 'get_global_unique_id' ) ? $p->get_global_unique_id( 'edit' ) : '',
			'stockStatus'  => $p->get_stock_status( 'edit' ),
			'backorders'   => $p->get_backorders( 'edit' ),
			'lowStock'     => null === $p->get_low_stock_amount( 'edit' ) ? '' : (string) $p->get_low_stock_amount( 'edit' ),
			'soldOne'      => $p->get_sold_individually( 'edit' ),
			'length'       => $p->get_length( 'edit' ),
			'width'        => $p->get_width( 'edit' ),
			'height'       => $p->get_height( 'edit' ),
			'shipClass'    => $p->get_shipping_class_id( 'edit' ),
			'upsells'      => self::names( $p->get_upsell_ids( 'edit' ) ),
			'crossSells'   => self::names( $p->get_cross_sell_ids( 'edit' ) ),
			'children'     => $p->is_type( 'grouped' ) ? self::names( $p->get_children( 'edit' ) ) : array(),
			'note'         => $p->get_purchase_note( 'edit' ),
			'menuOrder'    => $p->get_menu_order( 'edit' ),
			'reviews'      => $p->get_reviews_allowed( 'edit' ),
			'slug'         => $p->get_slug( 'edit' ),
			'taxStatus'    => $p->get_tax_status( 'edit' ),
			'taxClass'     => $p->get_tax_class( 'edit' ),
			'virtual'      => $p->get_virtual( 'edit' ),
			'downloadable' => $p->get_downloadable( 'edit' ),
			'downloads'    => array(),
			'dlLimit'      => -1 === (int) $p->get_download_limit( 'edit' ) ? '' : (string) $p->get_download_limit( 'edit' ),
			'dlExpiry'     => -1 === (int) $p->get_download_expiry( 'edit' ) ? '' : (string) $p->get_download_expiry( 'edit' ),
			'url'          => $p->is_type( 'external' ) ? $p->get_product_url( 'edit' ) : '',
			'button'       => $p->is_type( 'external' ) ? $p->get_button_text( 'edit' ) : '',
			'catvis'       => $p->get_catalog_visibility( 'edit' ),
			'tags'         => wp_get_post_terms( $id, 'product_tag', array( 'fields' => 'names' ) ),
			'brands'       => $btx ? array_map( 'intval', wp_get_post_terms( $id, $btx, array( 'fields' => 'ids' ) ) ) : array(),
			'publishAt'    => $p->get_date_created( 'edit' ) ? $p->get_date_created( 'edit' )->date( 'Y-m-d\TH:i' ) : '',
		);
		foreach ( $p->get_downloads( 'edit' ) as $k => $dl ) {
			$out['downloads'][] = array( 'id' => $k, 'name' => $dl->get_name(), 'file' => $dl->get_file() );
		}
		return $out;
	}

	private static function ids( $list ) {
		$out = array();
		foreach ( (array) $list as $x ) {
			$out[] = absint( is_array( $x ) ? ( $x['id'] ?? 0 ) : $x );
		}
		return array_values( array_filter( array_unique( $out ) ) );
	}

	/** Sets everything except name, price, stock, photos and variations (done by the caller). */
	public static function apply( $p, $d ) {
		$has = function ( $k ) use ( $d ) { return array_key_exists( $k, $d ); };
		$num = function ( $v ) { $v = trim( (string) $v ); return '' === $v ? '' : wc_format_decimal( $v ); };
		$type = $p->get_type();

		if ( $has( 'catvis' ) && in_array( $d['catvis'], array( 'visible', 'catalog', 'search', 'hidden' ), true ) ) {
			$p->set_catalog_visibility( $d['catvis'] );
		}
		if ( in_array( $type, array( 'simple', 'external' ), true ) && $has( 'saleFrom' ) ) {
			$p->set_date_on_sale_from( $d['saleFrom'] ? sanitize_text_field( $d['saleFrom'] ) . ' 00:00:00' : '' );
			$p->set_date_on_sale_to( ! empty( $d['saleTo'] ) ? sanitize_text_field( $d['saleTo'] ) . ' 23:59:59' : '' );
		}
		if ( $has( 'gtin' ) && method_exists( $p, 'set_global_unique_id' ) ) {
			try { $p->set_global_unique_id( preg_replace( '/[^0-9\-]/', '', (string) $d['gtin'] ) ); } catch ( Exception $e ) {
				return new WP_Error( 'kdwp_gtin', __( 'That barcode (GTIN) is already used by another product.', 'kartdeck-wp' ), array( 'status' => 400 ) );
			}
		}
		if ( $has( 'backorders' ) && in_array( $d['backorders'], array( 'no', 'notify', 'yes' ), true ) ) { $p->set_backorders( $d['backorders'] ); }
		if ( $has( 'lowStock' ) ) { $p->set_low_stock_amount( '' === trim( (string) $d['lowStock'] ) ? '' : absint( $d['lowStock'] ) ); }
		if ( $has( 'soldOne' ) ) { $p->set_sold_individually( ! empty( $d['soldOne'] ) ); }
		foreach ( array( 'length', 'width', 'height' ) as $k ) {
			if ( $has( $k ) ) { $p->{'set_' . $k}( $num( $d[ $k ] ) ); }
		}
		if ( $has( 'shipClass' ) ) { $p->set_shipping_class_id( absint( $d['shipClass'] ) ); }
		if ( $has( 'upsells' ) ) { $p->set_upsell_ids( array_diff( self::ids( $d['upsells'] ), array( $p->get_id() ) ) ); }
		if ( $has( 'crossSells' ) ) { $p->set_cross_sell_ids( array_diff( self::ids( $d['crossSells'] ), array( $p->get_id() ) ) ); }
		if ( 'grouped' === $type && $has( 'children' ) ) { $p->set_children( array_diff( self::ids( $d['children'] ), array( $p->get_id() ) ) ); }
		if ( $has( 'note' ) ) { $p->set_purchase_note( wp_kses_post( (string) $d['note'] ) ); }
		if ( $has( 'menuOrder' ) ) { $p->set_menu_order( (int) $d['menuOrder'] ); }
		if ( $has( 'reviews' ) ) { $p->set_reviews_allowed( ! empty( $d['reviews'] ) ); }
		if ( $has( 'slug' ) && '' !== trim( (string) $d['slug'] ) ) { $p->set_slug( sanitize_title( $d['slug'] ) ); }
		if ( $has( 'taxStatus' ) && in_array( $d['taxStatus'], array( 'taxable', 'shipping', 'none' ), true ) ) { $p->set_tax_status( $d['taxStatus'] ); }
		if ( $has( 'taxClass' ) ) { $p->set_tax_class( sanitize_title( (string) $d['taxClass'] ) ); }
		if ( 'simple' === $type ) {
			if ( $has( 'virtual' ) ) { $p->set_virtual( ! empty( $d['virtual'] ) ); }
			if ( $has( 'downloadable' ) ) { $p->set_downloadable( ! empty( $d['downloadable'] ) ); }
			if ( ! empty( $d['downloadable'] ) && $has( 'downloads' ) ) {
				$files = array();
				foreach ( (array) $d['downloads'] as $f ) {
					$file = esc_url_raw( trim( (string) ( $f['file'] ?? '' ) ) );
					if ( ! $file ) { continue; }
					$files[] = array( 'download_id' => sanitize_text_field( $f['id'] ?? '' ) ?: wp_generate_uuid4(), 'name' => sanitize_text_field( $f['name'] ?? '' ) ?: wc_get_filename_from_url( $file ), 'file' => $file );
				}
				try { $p->set_downloads( $files ); } catch ( Exception $e ) {
					return new WP_Error( 'kdwp_dl', $e->getMessage(), array( 'status' => 400 ) );
				}
				$p->set_download_limit( '' === trim( (string) ( $d['dlLimit'] ?? '' ) ) ? -1 : absint( $d['dlLimit'] ) );
				$p->set_download_expiry( '' === trim( (string) ( $d['dlExpiry'] ?? '' ) ) ? -1 : absint( $d['dlExpiry'] ) );
			}
		}
		if ( 'external' === $type ) {
			if ( $has( 'url' ) ) { $p->set_product_url( esc_url_raw( (string) $d['url'] ) ); }
			if ( $has( 'button' ) ) { $p->set_button_text( sanitize_text_field( (string) $d['button'] ) ); }
		}
		if ( ! empty( $d['publishAt'] ) && preg_match( '/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/', $d['publishAt'] ) ) {
			$local = str_replace( 'T', ' ', $d['publishAt'] ) . ':00';
			$cur   = $p->get_date_created( 'edit' );
			if ( ! $cur || $cur->date( 'Y-m-d H:i' ) !== substr( $local, 0, 16 ) ) {
				$p->set_date_created( get_gmt_from_date( $local, 'U' ) );
				if ( 'publish' === $p->get_status( 'edit' ) && strtotime( get_gmt_from_date( $local ) . ' UTC' ) > time() ) {
					$p->set_status( 'future' );
				}
			}
		}
		return true;
	}

	/** Terms are saved after the product exists. */
	public static function terms( $pid, $d ) {
		if ( array_key_exists( 'tags', $d ) ) {
			$tags = array_values( array_filter( array_map( 'sanitize_text_field', (array) $d['tags'] ), 'strlen' ) );
			wp_set_object_terms( $pid, array_slice( $tags, 0, 30 ), 'product_tag' );
		}
		$btx = self::brand_tax();
		if ( $btx && array_key_exists( 'brands', $d ) ) {
			wp_set_object_terms( $pid, array_map( 'absint', (array) $d['brands'] ), $btx );
		}
	}

	/** Quick search for the linked-products picker: parent products only. */
	public static function find( WP_REST_Request $req ) {
		if ( $e = KDWP_Rest::need_wc() ) { return $e; }
		$q    = sanitize_text_field( (string) $req->get_param( 'q' ) );
		$args = array( 'status' => array( 'publish', 'private', 'draft' ), 'limit' => 10, 'orderby' => 'title', 'order' => 'ASC', 'return' => 'ids' );
		if ( '' !== $q ) { $args['s'] = $q; }
		return array( 'items' => self::names( wc_get_products( $args ) ) );
	}
}
