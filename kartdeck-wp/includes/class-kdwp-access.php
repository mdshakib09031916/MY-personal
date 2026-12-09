<?php
defined( 'ABSPATH' ) || exit;

/** Who may open the panel. Administrators always can. */
class KDWP_Access {

	public static function can_open() {
		if ( ! is_user_logged_in() ) {
			return false;
		}
		if ( current_user_can( 'manage_options' ) ) {
			return true;
		}
		$s    = KDWP_Settings::get();
		$user = wp_get_current_user();
		$roles = (array) $user->roles;
		if ( $s['role_shop_manager'] && in_array( 'shop_manager', $roles, true ) ) {
			return true;
		}
		if ( $s['role_editor'] && in_array( 'editor', $roles, true ) ) {
			return true;
		}
		return false;
	}

	/** Editors may only look at orders. */
	public static function can_edit() {
		if ( current_user_can( 'manage_options' ) || current_user_can( 'manage_woocommerce' ) ) {
			return true;
		}
		return false;
	}

	public static function can_change_settings() {
		return current_user_can( 'manage_options' ) || current_user_can( 'manage_woocommerce' );
	}

	/** The capability WordPress uses for the menu item. */
	public static function menu_cap() {
		if ( current_user_can( 'manage_options' ) ) {
			return 'manage_options';
		}
		return self::can_open() ? 'read' : 'manage_options';
	}
}
