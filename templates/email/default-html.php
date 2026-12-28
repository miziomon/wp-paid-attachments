<?php
/**
 * Template email HTML di ringraziamento per la donazione.
 *
 * Variabili disponibili:
 *   $site_name, $unlock_code, $unlock_url, $attachment_title, $expires_date
 *
 * @package PaidAttachments
 */

defined( 'ABSPATH' ) || exit;
?>
<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title><?php echo esc_html( $site_name ); ?></title>
</head>
<body style="background:#f4f4f4;margin:0;padding:20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif">
<table width="100%" cellpadding="0" cellspacing="0">
<tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:8px;overflow:hidden;max-width:100%">

	<!-- Header -->
	<tr>
		<td style="background:#2271b1;padding:24px 32px">
			<h1 style="margin:0;color:#fff;font-size:1.2rem;font-weight:700">
				<?php echo esc_html( $site_name ); ?>
			</h1>
		</td>
	</tr>

	<!-- Body -->
	<tr>
		<td style="padding:32px">
			<h2 style="margin:0 0 12px;font-size:1.1rem;color:#1d2327">
				Grazie per la tua donazione
			</h2>
			<p style="color:#646970;margin:0 0 24px">
				Il tuo contributo aiuta a tenere online <em><?php echo esc_html( $attachment_title ); ?></em>.
				Se vuoi tornare al file, anche da un altro dispositivo, usa il pulsante qui sotto.
			</p>

			<!-- CTA -->
			<p style="text-align:center;margin:0 0 16px">
				<a href="<?php echo esc_url( $unlock_url ); ?>"
					style="background:#2271b1;color:#fff;text-decoration:none;padding:12px 28px;border-radius:6px;font-weight:700;display:inline-block">
					Apri il file →
				</a>
			</p>

			<p style="color:#a7aaad;font-size:.85rem;text-align:center;margin:0">
				Il link è valido fino al <strong><?php echo esc_html( $expires_date ); ?></strong>.
			</p>
		</td>
	</tr>

	<!-- Footer -->
	<tr>
		<td style="background:#f4f4f4;padding:16px 32px;text-align:center">
			<p style="color:#a7aaad;font-size:.8rem;margin:0">
				Questa email è stata inviata da <strong><?php echo esc_html( $site_name ); ?></strong>.
			</p>
		</td>
	</tr>

</table>
</td></tr>
</table>
</body>
</html>
