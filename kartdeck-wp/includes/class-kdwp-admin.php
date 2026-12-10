<?php
defined( 'ABSPATH' ) || exit;

class KDWP_Admin {

	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'menu' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'assets' ) );
		add_action( 'admin_init', array( __CLASS__, 'activation_redirect' ) );
		add_filter( 'admin_body_class', array( __CLASS__, 'body_class' ) );
		add_action( 'admin_head', array( __CLASS__, 'menu_icon_css' ) );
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
			KDWP_URL . 'assets/kartdeck-icon.png',
			3
		);
	}

	/**
	 * The menu shows the real, full-colour KartDeck icon. WordPress dims menu
	 * images by default; this keeps it bright and the same size as other icons.
	 */
	public static function menu_icon_css() {
		echo '<style id="kdwp-menu-icon">#adminmenu #toplevel_page_' . esc_attr( KDWP_SLUG ) . ' .wp-menu-image img{opacity:1;width:20px;height:20px;padding:7px 0 0;border-radius:5px;box-sizing:content-box}#adminmenu #toplevel_page_' . esc_attr( KDWP_SLUG ) . ' .wp-menu-image{display:flex;justify-content:center}.folded #adminmenu #toplevel_page_' . esc_attr( KDWP_SLUG ) . ' .wp-menu-image img{padding-top:7px}</style>';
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
			self::watcher();
			return;
		}
		wp_enqueue_media();
		wp_enqueue_style( 'kdwp-fonts', 'https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap', array(), null );
		wp_enqueue_style( 'kdwp-app', KDWP_URL . 'assets/app.css', array(), self::ver( 'app.css' ) );
		wp_enqueue_script( 'kdwp-invoice', KDWP_URL . 'assets/invoice-templates.js', array(), KDWP_VERSION, true );
		wp_enqueue_script( 'kdwp-app', KDWP_URL . 'assets/app.js', array( 'kdwp-invoice' ), self::ver( 'app.js' ), true );
		wp_enqueue_script( 'kdwp-app-ext', KDWP_URL . 'assets/app-ext.js', array( 'kdwp-app' ), self::ver( 'app-ext.js' ), true );
		wp_enqueue_script( 'kdwp-app-modules', KDWP_URL . 'assets/app-modules.js', array( 'kdwp-app-ext' ), self::ver( 'app-modules.js' ), true );
		wp_enqueue_script( 'kdwp-app-bn', KDWP_URL . 'assets/app-bn.js', array( 'kdwp-app-modules' ), self::ver( 'app-bn.js' ), true );
		wp_enqueue_style( 'kdwp-app-ext', KDWP_URL . 'assets/app-ext.css', array( 'kdwp-app' ), self::ver( 'app-ext.css' ) );

		$user = wp_get_current_user();
		wp_localize_script( 'kdwp-app', 'KDWP', array(
			'rest'       => esc_url_raw( rest_url( 'kartdeck/v1/' ) ),
			'ajax'       => admin_url( 'admin-ajax.php' ),
			'sounds'     => KDWP_URL . 'assets/sounds/',
			'nonce'      => wp_create_nonce( 'wp_rest' ),
			'wcActive'   => kdwp_wc_active(),
			'currency'   => kdwp_wc_active() ? html_entity_decode( get_woocommerce_currency_symbol() ) : '৳',
			'adminUrl'   => admin_url(),
			'siteUrl'    => home_url( '/' ),
			'invoiceUrl' => admin_url( 'admin-post.php?action=kdwp_invoice&_wpnonce=' . wp_create_nonce( 'kdwp_invoice' ) ),
			'logo'       => KDWP_URL . 'assets/kartdeck-icon.png',
			'appIcon'    => KDWP_URL . 'assets/app-icon-192.png',
			'appWorker'  => admin_url( 'admin-ajax.php?action=kdwp_sw' ),
			'appStart'   => KDWP_App::start_url(),
			'appScope'   => wp_parse_url( site_url( '/' ), PHP_URL_PATH ) ?: '/',
			'canEdit'    => KDWP_Access::can_edit(),
			'canSettings'=> KDWP_Access::can_change_settings(),
			'user'       => array( 'name' => $user->display_name ),
			'settings'   => KDWP_Settings::for_app(),
			'version'    => KDWP_VERSION,
			'installWc'  => admin_url( 'plugin-install.php?s=woocommerce&tab=search&type=term' ),
			'couriers'   => ( kdwp_wc_active() && current_user_can( 'manage_woocommerce' ) ? KDWP_Courier::maybe_import() : null ) ?: KDWP_Courier::for_app(),
			'ipcall'     => KDWP_Call::for_app(),
			'unitSets'   => KDWP_Settings::unit_sets(),
			'sellUnits'  => KDWP_Settings::sell_units(),
			'payMethods' => KDWP_Pos::methods(),
			'statuses'   => KDWP_Rest::status_list(),
			'connected'  => kdwp_wc_active() ? KDWP_Courier::connected() : array(),
			'latest'     => kdwp_wc_active() ? KDWP_Data::latest_id() : 0,
			'unseen'     => kdwp_wc_active() ? KDWP_Rest::unseen() : 0,
		) );
	}

	public static function render() {
		if ( ! KDWP_Access::can_open() ) {
			wp_die( esc_html__( 'You do not have access to this panel.', 'kartdeck-wp' ) );
		}
		echo '<div id="kd-app" class="kd-root"><div class="kd-boot"><span class="kd-boot-spin"></span></div></div>';
		echo '<noscript><p style="padding:40px">KartDeck needs JavaScript turned on.</p></noscript>';
	}

	/**
	 * New-order alerts on every other admin page, so a new order is never missed
	 * while working elsewhere in WordPress or in another tab.
	 */
	private static function watcher() {
		if ( ! kdwp_wc_active() || ! KDWP_Access::can_open() ) {
			return;
		}
		$s = KDWP_Settings::for_app();
		if ( empty( $s['order_alert'] ) ) {
			return;
		}
		$name  = $s['order_sound_name'] ?: 'ping';
		$sound = '';
		if ( ! empty( $s['order_sound'] ) ) {
			if ( 'custom' === $name && $s['order_sound_url'] ) {
				$sound = $s['order_sound_url'];
			} else {
				$sound = KDWP_URL . 'assets/sounds/' . ( in_array( $name, array( 'ping', 'bell', 'bright', 'pop' ), true ) ? $name : 'ping' ) . '.mp3';
			}
		}
		$bn = 'bn' === ( $s['lang'] ?? 'en' );
		wp_enqueue_script( 'kdwp-watch', KDWP_URL . 'assets/order-watch.js', array(), self::ver( 'order-watch.js' ), true );
		wp_localize_script( 'kdwp-watch', 'KDWP_WATCH', array(
			'rest'  => esc_url_raw( rest_url( 'kartdeck/v1/' ) ),
			'nonce' => wp_create_nonce( 'wp_rest' ),
			'slug'  => KDWP_SLUG,
			'panel' => admin_url( 'admin.php?page=' . KDWP_SLUG ),
			'logo'  => KDWP_URL . 'assets/kartdeck-icon.png',
			'cur'   => html_entity_decode( get_woocommerce_currency_symbol() ),
			'sound' => $sound,
			'vol'   => (int) $s['order_sound_vol'],
			't'     => $bn
				? array( 'one' => 'নতুন অর্ডার', 'many' => 'টি নতুন অর্ডার', 'open' => 'দেখতে ক্লিক করুন' )
				: array( 'one' => 'New order', 'many' => 'new orders', 'open' => 'Click to open' ),
		) );
	}

	/** Version + file time, so browsers and caches always load the newest panel files. */
	private static function ver( $file ) {
		$t = @filemtime( KDWP_DIR . 'assets/' . $file ); // phpcs:ignore WordPress.PHP.NoSilencedErrors
		return KDWP_VERSION . ( $t ? '.' . $t : '' );
	}
}
