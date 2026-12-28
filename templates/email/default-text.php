<?php
/**
 * Template email plain-text di ringraziamento per la donazione.
 *
 * Variabili disponibili:
 *   $site_name, $unlock_code, $unlock_url, $attachment_title, $expires_date
 *
 * @package PaidAttachments
 */

defined( 'ABSPATH' ) || exit;
?>
Grazie per la tua donazione!

Il tuo contributo aiuta a tenere online "<?php echo esc_html( $attachment_title ); ?>".
Se vuoi tornare al file, anche da un altro dispositivo, apri questo link:
<?php echo esc_url_raw( $unlock_url ); // esc_url scriverebbe &#038; nel testo semplice. ?>


Il link è valido fino al <?php echo esc_html( $expires_date ); ?>.

---
Questa email è stata inviata da <?php echo esc_html( $site_name ); ?>.
