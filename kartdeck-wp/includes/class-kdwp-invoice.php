<?php
defined( 'ABSPATH' ) || exit;

/**
 * Printable invoice page. "Download PDF" opens the same page and the browser's
 * print dialog, where "Save as PDF" makes the file.
 */
class KDWP_Invoice {

	public static function init() {
		add_action( 'admin_post_kdwp_invoice', array( __CLASS__, 'render' ) );
	}

	private static function money( $n ) {
		$sym = kdwp_wc_active() ? html_entity_decode( get_woocommerce_currency_symbol() ) : '৳';
		return $sym . number_format_i18n( (float) $n, ( floor( $n ) == $n ) ? 0 : 2 );
	}

	/** Data the invoice templates need, for one order or a sample. */
	public static function data( $order_id = 0 ) {
		$s = KDWP_Settings::for_app();
		$store = array(
			'name'    => $s['store_name'] ? $s['store_name'] : get_bloginfo( 'name' ),
			'tagline' => $s['store_tagline'],
			'phone'   => $s['store_phone'],
			'email'   => $s['store_email'],
			'address' => $s['store_address'],
			'logoUrl' => $s['invoice_logo_url'],
		);
		$items = array();
		$o = null;
		$order = $order_id && kdwp_wc_active() ? wc_get_order( $order_id ) : null;
		if ( $order ) {
			$n = 0;
			foreach ( $order->get_items() as $item ) {
				$n++;
				$qty  = max( 1, (int) $item->get_quantity() );
				$meta = array();
				foreach ( $item->get_formatted_meta_data() as $m ) { $meta[] = wp_strip_all_tags( $m->display_value ); }
				$items[] = array(
					'n' => $n, 'name' => $item->get_name(), 'v' => implode( ' · ', $meta ),
					'p' => self::money( (float) $item->get_subtotal() / $qty ), 'q' => $qty, 't' => self::money( $item->get_total() ),
				);
			}
			$addr = array_filter( array( $order->get_billing_address_1(), $order->get_billing_address_2(), $order->get_billing_city() ) );
			$date = $order->get_date_created();
			$o = array(
				'num'      => $s['invoice_prefix'] . $order->get_order_number(),
				'name'     => trim( $order->get_billing_first_name() . ' ' . $order->get_billing_last_name() ),
				'phone'    => $order->get_billing_phone(),
				'addr'     => implode( ', ', $addr ),
				'date'     => $date ? wp_date( 'j M Y', $date->getTimestamp() ) : '',
				'method'   => $order->get_payment_method_title(),
				'payState' => ( 'cod' === $order->get_payment_method() ? 'completed' === $order->get_status() : $order->is_paid() ) ? __( 'Paid', 'kartdeck-wp' ) : __( 'Due on delivery', 'kartdeck-wp' ),
				'sub'      => self::money( $order->get_subtotal() ),
				'del'      => self::money( $order->get_shipping_total() ),
				'disc'     => (float) $order->get_discount_total() > 0 ? self::money( $order->get_discount_total() ) : '',
				'total'    => self::money( $order->get_total() ),
				'note'     => $order->get_customer_note(),
			);
		} else {
			$items = array(
				array( 'n' => 1, 'name' => 'Sundarban Honey', 'v' => '500 g jar', 'p' => self::money( 850 ), 'q' => 2, 't' => self::money( 1700 ) ),
				array( 'n' => 2, 'name' => 'Roasted Cashew Nuts', 'v' => '250 g pack', 'p' => self::money( 650 ), 'q' => 1, 't' => self::money( 650 ) ),
				array( 'n' => 3, 'name' => 'Medjool Dates', 'v' => '1 kg box', 'p' => self::money( 1450 ), 'q' => 1, 't' => self::money( 1450 ) ),
			);
			$o = array(
				'num' => $s['invoice_prefix'] . '1001', 'name' => 'Sabbir Ahmed', 'phone' => '+880 1712-345678',
				'addr' => 'Flat 4B, Road 2, Mirpur 10, Dhaka', 'date' => wp_date( 'j M Y' ), 'method' => 'Cash on delivery',
				'payState' => 'Due on delivery', 'sub' => self::money( 3800 ), 'del' => self::money( 60 ), 'disc' => '',
				'total' => self::money( 3860 ), 'note' => 'Please call before delivery.',
			);
		}
		return array(
			'tpl' => $s['invoice_tpl'], 'paper' => $s['invoice_paper'], 'dark' => $s['invoice_dark'], 'accent' => $s['invoice_accent'],
			'show' => $s['invoice_show'], 'store' => $store, 'o' => $o, 'items' => $items,
			'terms' => $s['invoice_terms'], 'signName' => $s['invoice_sign_name'], 'signRole' => $s['invoice_sign_role'],
		);
	}

	public static function render() {
		if ( ! KDWP_Access::can_open() || ! isset( $_GET['_wpnonce'] ) || ! wp_verify_nonce( sanitize_key( $_GET['_wpnonce'] ), 'kdwp_invoice' ) ) {
			wp_die( esc_html__( 'This invoice link has expired. Open it again from the panel.', 'kartdeck-wp' ) );
		}
		$ids = isset( $_GET['orders'] ) ? array_filter( array_map( 'absint', explode( ',', sanitize_text_field( wp_unslash( $_GET['orders'] ) ) ) ) ) : array();
		if ( isset( $_GET['order'] ) ) { $ids[] = absint( $_GET['order'] ); }
		$pages = array();
		foreach ( array_slice( array_unique( $ids ), 0, 100 ) as $id ) {
			$pages[] = self::data( $id );
		}
		if ( ! $pages ) { $pages[] = self::data( 0 ); }
		$mode  = ! empty( $_GET['download'] ) ? 'download' : ( ! empty( $_GET['print'] ) ? 'print' : 'view' );
		$title = count( $pages ) === 1 ? 'Invoice ' . $pages[0]['o']['num'] : 'Invoices';
		$paper = $pages[0]['paper'];
		$size  = 'A5' === $paper ? 'A5' : ( 'Letter' === $paper ? 'letter' : 'A4' );
		$zoom  = 'A5' === $paper ? '0.9390' : ( 'Letter' === $paper ? '1.3700' : '1.3320' );
		$file  = sanitize_file_name( ( count( $pages ) === 1 ? $pages[0]['o']['num'] : 'invoices-' . wp_date( 'Y-m-d' ) ) . '.pdf' );
		?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?php echo esc_html( $title ); ?></title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Hind+Siliguri:wght@400;600&display=swap">
<style>
*{-webkit-print-color-adjust:exact !important;print-color-adjust:exact !important;color-adjust:exact !important}
body{margin:0;background:#E9E7E2;font-family:'Plus Jakarta Sans','Hind Siliguri',sans-serif}
.kdi-bar{position:sticky;top:0;z-index:5;display:flex;gap:8px;justify-content:center;padding:12px;background:rgba(233,231,226,.92);backdrop-filter:blur(10px)}
.kdi-bar button{height:38px;padding:0 16px;border-radius:999px;border:1px solid #d6d3cc;background:#fff;font:600 14px 'Plus Jakarta Sans',sans-serif;cursor:pointer;color:#161618}
.kdi-bar button.p{background:#161618;color:#fff;border:0}
.kdi-bar button:disabled{opacity:.6;cursor:wait}
.kdi-page{margin:20px auto;box-shadow:0 20px 50px -24px rgba(0,0,0,.35);width:595px;background:#fff}
.kdi-wait{position:fixed;inset:0;z-index:9;display:none;align-items:center;justify-content:center;background:rgba(233,231,226,.85);font:600 15px 'Plus Jakarta Sans',sans-serif;color:#161618}
@page{size:<?php echo esc_html( $size ); ?> portrait;margin:0}
@media print{html,body{background:#fff;margin:0}.kdi-bar,.kdi-wait{display:none !important}.kdi-page{margin:0;box-shadow:none;zoom:<?php echo esc_html( $zoom ); ?>;break-after:page;page-break-after:always}.kdi-page:last-child{break-after:auto;page-break-after:auto}}
</style>
</head>
<body>
<div class="kdi-bar"><button class="p" id="kdi-dl"><?php esc_html_e( 'Download PDF', 'kartdeck-wp' ); ?></button><button onclick="window.print()"><?php esc_html_e( 'Print', 'kartdeck-wp' ); ?></button></div>
<div class="kdi-wait" id="kdi-wait"><?php esc_html_e( 'Preparing your PDF…', 'kartdeck-wp' ); ?></div>
<div id="kdi"></div>
<script src="<?php echo esc_url( KDWP_URL . 'assets/invoice-templates.js?ver=' . KDWP_VERSION ); ?>"></script>
<script src="<?php echo esc_url( KDWP_URL . 'assets/vendor/html2canvas.min.js?ver=1.4.1' ); ?>"></script>
<script src="<?php echo esc_url( KDWP_URL . 'assets/vendor/jspdf.umd.min.js?ver=2.5.2' ); ?>"></script>
<script>
(function(){
var pages = <?php echo wp_json_encode( $pages ); ?>, mode = <?php echo wp_json_encode( $mode ); ?>, fileName = <?php echo wp_json_encode( $file ); ?>;
var paper = <?php echo wp_json_encode( $paper ); ?>, sizes = { A4: [595.28, 841.89], A5: [419.53, 595.28], Letter: [612, 792] }, pt = sizes[paper] || sizes.A4;
var root = document.getElementById('kdi');
pages.forEach(function(d){ var el = document.createElement('div'); el.className = 'kdi-page'; el.innerHTML = window.KDInvoice.render(d); root.appendChild(el); });
function tell(msg){ try { if (window.parent && window.parent !== window) window.parent.postMessage({ kdwp: msg }, location.origin); } catch (e) {} }
function ready(){ var imgs = Array.prototype.slice.call(document.images).map(function(i){ return i.complete ? 0 : new Promise(function(r){ i.onload = i.onerror = r; }); }); return Promise.all([document.fonts ? document.fonts.ready : 0].concat(imgs)).then(function(){ return new Promise(function(r){ setTimeout(r, 150); }); }); }
function makePdf(){
  var btn = document.getElementById('kdi-dl'), wait = document.getElementById('kdi-wait');
  btn.disabled = true; wait.style.display = 'flex';
  var pdf = new window.jspdf.jsPDF({ unit: 'pt', format: pt, orientation: 'portrait', compress: true }), first = true;
  var els = Array.prototype.slice.call(document.querySelectorAll('.kdi-page > div'));
  return els.reduce(function(chain, el){
    return chain.then(function(){
      return window.html2canvas(el, { scale: 3, backgroundColor: '#ffffff', useCORS: true, logging: false }).then(function(cv){
        var sliceH = Math.round(cv.width * pt[1] / pt[0]);
        for (var y = 0; y < cv.height - 4; y += sliceH) {
          var part = document.createElement('canvas'); part.width = cv.width; part.height = Math.min(sliceH, cv.height - y);
          var g = part.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, part.width, part.height); g.drawImage(cv, 0, -y);
          if (!first) pdf.addPage(pt, 'portrait'); first = false;
          pdf.addImage(part.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, pt[0], pt[0] * part.height / part.width);
        }
      });
    });
  }, Promise.resolve()).then(function(){
    pdf.save(fileName); tell('pdf-done');
  }).catch(function(e){ tell('pdf-failed'); alert('The PDF could not be made. Use Print and choose Save as PDF.'); }).then(function(){ btn.disabled = false; wait.style.display = 'none'; });
}
document.getElementById('kdi-dl').addEventListener('click', function(){ ready().then(makePdf); });
if (mode === 'print') ready().then(function(){ window.print(); });
if (mode === 'download') ready().then(makePdf);
})();
</script>
</body>
</html><?php
		exit;
	}
}
