<?php
defined( 'ABSPATH' ) || exit;

class KDWP_Admin {

	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'menu' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'assets' ) );
		add_action( 'admin_init', array( __CLASS__, 'activation_redirect' ) );
		add_filter( 'admin_body_class', array( __CLASS__, 'body_class' ) );
		add_filter( 'login_redirect', array( __CLASS__, 'login_redirect' ), 20, 3 );
		add_filter( 'plugin_action_links_' . plugin_basename( KDWP_FILE ), array( __CLASS__, 'action_links' ) );
	}

	public static function menu() {
		add_menu_page(
			'KartDeck',
			'KartDeck',
			KDWP_Access::menu_cap(),
			KDWP_SLUG,
			array( __CLASS__, 'render' ),
			'data:image/svg+xml;base64,' . base64_encode( '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path fill="#a7aaad" d="M6 3.5a1.75 1.75 0 0 1 3.5 0v13a1.75 1.75 0 0 1-3.5 0zM10.6 9.2l3.9-4.3a1.75 1.75 0 1 1 2.6 2.4L13.4 11.3l3.7 4.1a1.75 1.75 0 1 1-2.6 2.4l-3.9-4.3a1.75 1.75 0 0 1 0-2.4z"/></svg>' ),
			3
		);
	}

	/** Optional: open the panel straight after logging in. */
	public static function login_redirect( $to, $requested, $user ) {
		if ( ! ( $user instanceof WP_User ) || ! KDWP_Settings::get()['open_on_login'] ) {
			return $to;
		}
		$plain = untrailingslashit( admin_url() );
		if ( $requested && untrailingslashit( $requested ) !== $plain && false === strpos( $requested, 'wp-admin/index.php' ) ) {
			return $to;
		}
		wp_set_current_user( $user->ID );
		return KDWP_Access::can_open() ? admin_url( 'admin.php?page=' . KDWP_SLUG ) : $to;
	}

	public static function action_links( $links ) {
		array_unshift( $links, '<a href="' . esc_url( admin_url( 'admin.php?page=' . KDWP_SLUG ) ) . '">' . esc_html__( 'Open panel', 'kartdeck-wp' ) . '</a>' );
		return $links;
	}

	public static function activation_redirect() {
		if ( get_transient( 'kdwp_activation_redirect' ) ) {
			delete_transient( 'kdwp_activation_redirect' );
			if ( ! isset( $_GET['activate-multi'] ) && current_user_can( 'manage_options' ) ) { // phpcs:ignore WordPress.Security.NonceVerification
				wp_safe_redirect( admin_url( 'admin.php?page=' . KDWP_SLUG ) );
				exit;
			}
		}
	}

	private static function is_panel() {
		return is_admin() && isset( $_GET['page'] ) && KDWP_SLUG === $_GET['page']; // phpcs:ignore WordPress.Security.NonceVerification
	}

	public static function body_class( $classes ) {
		if ( self::is_panel() ) {
			$classes .= ' kdwp-fullscreen';
		}
		return $classes;
	}

	public static function assets( $hook ) {
		if ( ! self::is_panel() ) {
			return;
		}
		wp_enqueue_media();
		wp_enqueue_style( 'kdwp-fonts', 'https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap', array(), null );
		wp_enqueue_style( 'kdwp-app', KDWP_URL . 'assets/app.css', array(), KDWP_VERSION );
		wp_enqueue_script( 'kdwp-invoice', KDWP_URL . 'assets/invoice-templates.js', array(), KDWP_VERSION, true );
		wp_enqueue_script( 'kdwp-app', KDWP_URL . 'assets/app.js', array( 'kdwp-invoice' ), KDWP_VERSION, true );

		$user = wp_get_current_user();
		wp_localize_script( 'kdwp-app', 'KDWP', array(
			'rest'       => esc_url_raw( rest_url( 'kartdeck/v1/' ) ),
			'nonce'      => wp_create_nonce( 'wp_rest' ),
			'wcActive'   => kdwp_wc_active(),
			'currency'   => kdwp_wc_active() ? html_entity_decode( get_woocommerce_currency_symbol() ) : '৳',
			'adminUrl'   => admin_url(),
			'siteUrl'    => home_url( '/' ),
			'invoiceUrl' => admin_url( 'admin-post.php?action=kdwp_invoice&_wpnonce=' . wp_create_nonce( 'kdwp_invoice' ) ),
			'logo'       => KDWP_URL . 'assets/kartdeck-icon.png',
			'canEdit'    => KDWP_Access::can_edit(),
			'canSettings'=> KDWP_Access::can_change_settings(),
			'user'       => array( 'name' => $user->display_name ),
			'settings'   => KDWP_Settings::for_app(),
			'version'    => KDWP_VERSION,
			'installWc'  => admin_url( 'plugin-install.php?s=woocommerce&tab=search&type=term' ),
		) );
	}

	public static function render() {
		if ( ! KDWP_Access::can_open() ) {
			wp_die( esc_html__( 'You do not have access to this panel.', 'kartdeck-wp' ) );
		}
		echo '<div id="kd-app" class="kd-root"><div class="kd-boot"><span class="kd-boot-spin"></span></div></div>';
		echo '<noscript><p style="padding:40px">KartDeck needs JavaScript turned on.</p></noscript>';
	}
}
