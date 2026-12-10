<?php
/**
 * KartDeck as a desktop app (installable web app).
 *
 * The browser offers "Install KartDeck" only on the panel page. The installed app
 * opens straight into the panel in its own window, stays signed in (long-lived
 * login for app sign-ins), shows system notifications and a count on the app icon.
 * Nothing heavy is installed: it is the same panel, served by this site.
 */
defined( 'ABSPATH' ) || exit;

class KDWP_App {

	const COOKIE = 'kdwp_app';
	const DAYS   = 180;

	public static function init() {
		add_action( 'wp_ajax_kdwp_manifest', array( __CLASS__, 'manifest' ) );
		add_action( 'wp_ajax_nopriv_kdwp_manifest', array( __CLASS__, 'manifest' ) );
		add_action( 'wp_ajax_kdwp_sw', array( __CLASS__, 'worker' ) );
		add_action( 'wp_ajax_nopriv_kdwp_sw', array( __CLASS__, 'worker' ) );
		add_action( 'admin_head', array( __CLASS__, 'head' ), 1 );
		add_action( 'init', array( __CLASS__, 'mark_app' ), 1 );
		add_action( 'admin_init', array( __CLASS__, 'keep_signed_in' ) );
		add_filter( 'auth_cookie_expiration', array( __CLASS__, 'expiration' ), 20, 3 );
		add_action( 'login_init', array( __CLASS__, 'login_remember' ) );
		add_action( 'login_head', array( __CLASS__, 'login_style' ), 99 );
		add_filter( 'login_headerurl', array( __CLASS__, 'login_url' ) );
	}

	private static function is_app() {
		return ! empty( $_COOKIE[ self::COOKIE ] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
	}

	private static function is_panel() {
		return is_admin() && isset( $_GET['page'] ) && KDWP_SLUG === $_GET['page']; // phpcs:ignore WordPress.Security.NonceVerification
	}

	private static function scope() {
		$p = wp_parse_url( site_url( '/' ), PHP_URL_PATH );
		return $p ? trailingslashit( $p ) : '/';
	}

	public static function start_url() {
		return admin_url( 'admin.php?page=' . KDWP_SLUG . '&kdapp=1' );
	}

	/** The app opens the panel with ?kdapp=1: remember that this browser profile uses the app. */
	public static function mark_app() {
		if ( empty( $_GET['kdapp'] ) || headers_sent() ) { // phpcs:ignore WordPress.Security.NonceVerification
			return;
		}
		setcookie( self::COOKIE, '1', array(
			'expires'  => time() + YEAR_IN_SECONDS,
			'path'     => self::scope(),
			'secure'   => is_ssl(),
			'httponly' => true,
			'samesite' => 'Lax',
		) );
		$_COOKIE[ self::COOKIE ] = '1';
	}

	/** App sign-ins last 180 days instead of WordPress's 2 or 14. */
	public static function expiration( $length, $user_id = 0, $remember = false ) {
		return self::is_app() ? max( (int) $length, self::DAYS * DAY_IN_SECONDS ) : $length;
	}

	/** Signing in from the app always ticks "Remember me". */
	public static function login_remember() {
		if ( self::is_app() && 'POST' === ( $_SERVER['REQUEST_METHOD'] ?? '' ) && ! empty( $_POST['log'] ) ) { // phpcs:ignore
			$_POST['rememberme'] = 'forever';
		}
	}

	/** Renew the sign-in when it has under 60 days left, so an app in daily use never asks again. */
	public static function keep_signed_in() {
		if ( ! self::is_app() || ! self::is_panel() || ! is_user_logged_in() || wp_doing_ajax() ) {
			return;
		}
		$c = wp_parse_auth_cookie( '', 'logged_in' );
		if ( $c && ( (int) $c['expiration'] - time() ) < 60 * DAY_IN_SECONDS ) {
			wp_set_auth_cookie( get_current_user_id(), true, is_ssl() );
		}
	}

	public static function login_style() {
		if ( ! self::is_app() ) {
			return;
		}
		$icon = esc_url( KDWP_URL . 'assets/app-icon-192.png' );
		echo '<style>body.login{background:#F8F7F5;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}'
			. '.login h1 a{background-image:url(' . $icon . ')!important;background-size:64px!important;width:64px;height:64px;border-radius:16px;margin-bottom:18px}'
			. 'body.login form{border:1px solid #ECEAE6;border-radius:16px;box-shadow:0 1px 2px rgba(0,0,0,.04)}'
			. 'body.login .button-primary{background:#161618;border-color:#161618;border-radius:9px;box-shadow:none}'
			. '.login .button-primary:hover,.login .button-primary:focus{background:#2a2a2e;border-color:#2a2a2e;box-shadow:none}'
			. '.login input[type=text],.login input[type=password]{border-radius:9px}.login input:focus{border-color:#8a8a90;box-shadow:0 0 0 3px rgba(22,22,24,.08);outline:0}'
			. '.login .wp-hide-pw .dashicons{color:#6b6b72}.login .forgetmenot,#backtoblog,.language-switcher,.privacy-policy-page-link{display:none!important}</style>';
	}

	public static function login_url( $url ) {
		return self::is_app() ? self::start_url() : $url;
	}

	public static function head() {
		if ( ! self::is_panel() ) {
			return;
		}
		$m = esc_url( admin_url( 'admin-ajax.php?action=kdwp_manifest' ) );
		echo '<link rel="manifest" href="' . $m . '">' . "\n";
		echo '<meta name="theme-color" content="#F8F7F5">' . "\n";
		echo '<link rel="apple-touch-icon" href="' . esc_url( KDWP_URL . 'assets/app-icon-192.png' ) . '">' . "\n";
		echo '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">' . "\n";
	}

	public static function manifest() {
		$store = trim( (string) ( KDWP_Settings::get()['store_name'] ?? '' ) );
		if ( '' === $store ) {
			$store = get_bloginfo( 'name' );
		}
		$icons = array();
		foreach ( array( 192, 512 ) as $s ) {
			$icons[] = array( 'src' => KDWP_URL . 'assets/app-icon-' . $s . '.png', 'sizes' => $s . 'x' . $s, 'type' => 'image/png', 'purpose' => 'any' );
		}
		$icons[] = array( 'src' => KDWP_URL . 'assets/app-icon-maskable.png', 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'maskable' );
		$data = array(
			'id'               => self::start_url(),
			'name'             => $store ? 'KartDeck · ' . wp_strip_all_tags( $store ) : 'KartDeck',
			'short_name'       => 'KartDeck',
			'description'      => 'Orders, customers and products for ' . wp_strip_all_tags( $store ),
			'start_url'        => self::start_url(),
			'scope'            => self::scope(),
			'display'          => 'standalone',
			'background_color' => '#F8F7F5',
			'theme_color'      => '#F8F7F5',
			'icons'            => $icons,
			'shortcuts'        => array(
				array( 'name' => 'Orders', 'url' => self::start_url() . '#/orders' ),
				array( 'name' => 'New product', 'url' => self::start_url() . '#/products/new' ),
				array( 'name' => 'Inventory', 'url' => self::start_url() . '#/inventory' ),
			),
		);
		nocache_headers();
		header( 'Content-Type: application/manifest+json; charset=utf-8' );
		echo wp_json_encode( $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
		exit;
	}

	/**
	 * Service worker: shows a clean "offline" screen instead of the browser error page,
	 * shows notifications and brings the app forward when one is clicked.
	 * Served from /wp-admin/ so it may look after the panel.
	 */
	public static function worker() {
		nocache_headers();
		header( 'Content-Type: application/javascript; charset=utf-8' );
		$icon = wp_json_encode( KDWP_URL . 'assets/app-icon-192.png' );
		$home = wp_json_encode( self::start_url() );
		$slug = wp_json_encode( 'page=' . KDWP_SLUG );
		echo <<<JS
/* KartDeck app worker */
var ICON = {$icon}, HOME = {$home}, SLUG = {$slug};
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
var OFFLINE = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>KartDeck</title>' +
  '<body style="margin:0;height:100vh;display:grid;place-items:center;background:#F8F7F5;font:15px/1.5 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;color:#161618">' +
  '<div style="text-align:center;max-width:320px;padding:24px"><img src="' + ICON + '" width="56" height="56" style="border-radius:14px" alt="">' +
  '<h1 style="font-size:19px;margin:16px 0 6px">No internet connection</h1><p style="color:#6b6b72;margin:0 0 18px">KartDeck will reload when you are back online.</p>' +
  '<button onclick="location.reload()" style="font:inherit;font-weight:600;padding:9px 18px;border-radius:9px;border:0;background:#161618;color:#fff;cursor:pointer">Try again</button></div>' +
  '<script>addEventListener("online",function(){location.reload()})<\/script>';
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () { return new Response(OFFLINE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }); }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || HOME;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf(SLUG) > -1) { c.postMessage({ kdGo: url.split('#')[1] || '' }); return c.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
JS;
		exit;
	}
}
