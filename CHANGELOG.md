# Changelog

Tutte le modifiche significative a questo progetto saranno documentate in questo file.

Il formato segue [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
e questo progetto aderisce al [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **Nota sulla cronologia delle versioni.**
> I tag git pubblicati sono `v0.2.0` e `v0.3.0`. La release `v0.2.0` è la prima release pubblica del plugin e raccoglie tutte le iterazioni di sviluppo precedenti, documentate qui sotto come sub-entry `[0.2.0-dev.N]` (storiche, non corrispondono a tag git separati).

## [0.11.0] - 2026-12-29

### Aggiunto

- Testi dei pulsanti del paywall modificabili da «Paywall ed email».

### Modificato

- Per i PDF il pulsante gratuito dice «Continua e scarica» invece di «Continua senza donare».

## [0.10.0] - 2026-12-29

### Aggiunto

- Lista attachment: ordinamento per Views, Donazioni e Free views, sull'intero elenco.

### Modificato

- Filtri in un riquadro separato dalla tabella.
- «Solo protetti» è un badge accanto alla ricerca al posto della select; rimossa la voce «Solo non protetti».


## [0.9.1] - 2026-12-28

### Modificato

- Email al donatore: ringraziamento con il pulsante «Apri il file», senza il codice di sblocco in vista. Oggetto predefinito «Grazie per la tua donazione a {{site_name}}».

### Corretto

- Nel testo semplice il link conteneva `&#038;` al posto di `&`.

## [0.9.0] — 2026-12-28

### Added

- Per i file non immagine il paywall mostra l'immagine in evidenza del contenuto padre, se c'è.

### Changed

- Dopo "Continua senza donare", il codice o la donazione si vede la pagina allegato del tema, come senza plugin (cookie di accesso di 24 ore).
- "Dona" e "Continua senza donare" sono due pulsanti affiancati.
- Con un solo importo suggerito la pillola non si vede: l'importo arriva già compilato su PayPal.
- Con la visione gratuita attiva il link "Ho già un codice di sblocco" è nascosto (il link nell'email continua a funzionare).

### Fixed

- Il pulsante "Scarica" rispondeva 403 "Token non valido o scaduto": al link di download mancava `?t=dl`.
- La verifica PDT non partiva mai: il paywall usciva prima del suo hook.
- Le pagine protette non vanno più in cache: il nonce REST scaduto bloccava visione gratuita e donazione.
- L'URL di ritorno da PayPal Donate dava 404 con i permalink senza query string.
- L'impostazione globale della visione gratuita non veniva letta per gli allegati nuovi.

## [0.8.0] — 2026-11-10

### Changed

- La scheda **Attachment** elenca tutti i tipi di file della libreria media, non più solo le immagini. Per i file non immagine l'anteprima è l'icona del tipo di file e sotto il nome compare il tipo MIME.
- Paywall per i file non immagine: al posto dell'anteprima sfocata mostra il nome del file e, dopo lo sblocco, solo il pulsante "Scarica <nome file>" (nessuna `<img>`). Il widget riceve i nuovi attributi `mime-type` e `file-name`.

### Added

- Filtri **per mese** e **per tipo di file** nella scheda Attachment (parametri `month` in formato `AAAAMM` e `mime` di `GET /admin/attachments`). Le opzioni arrivano dal nuovo `GET /admin/attachments/filters`: i mesi in cui ci sono caricamenti e i tipi MIME presenti, più il tipo principale (es. `image/*`) quando ha più sottotipi.

## [0.7.0] — 2026-11-10

### Changed

- Interfaccia admin riorganizzata in **un'unica pagina a schede** (come wp-book-a-call): Attachment, Statistiche, Pagamenti (PayPal + default attachment), Paywall ed email (testi + visualizzazione gratuita), Avanzate, Aggiornamenti. Le impostazioni sono caricate una volta e condivise tra le schede: le modifiche non salvate restano passando da una scheda all'altra. Sezioni in card con titolo; scheda iniziale selezionabile con `?tab=`.
- Il menu "Paid Attachments" non ha più sottomenu: le vecchie pagine `wp-paid-attachments-attachments` e `wp-paid-attachments-stats` sono confluite nelle schede.

### Added

- Scheda **Aggiornamenti**: versione installata, ultima release su GitHub, data dell'ultimo controllo, pulsante "Verifica aggiornamenti" e installazione della nuova versione dalla pagina. Nuovo `REST\UpdateController` (`GET /admin/update`, `POST /admin/update/check`, `POST /admin/update/install`, quest'ultimo con capability `update_plugins`); `Support\Updater` espone `status()` e `check()`.
- Link "Impostazioni" nella riga del plugin, nell'elenco dei plugin.
- Upload dei file Markdown (`.md`, `.markdown`) nella libreria media, con MIME `text/plain` (nuova classe `Support\UploadMimes`). Vale per tutto il sito, per chi ha la capability `upload_files`; la protezione a pagamento resta limitata alle immagini.

### Removed

- Classi `Admin\SettingsPage`, `Admin\AttachmentsListPage`, `Admin\StatsPage` (il caricamento degli asset è passato in `Admin\AdminMenu`).

## [0.6.0] — 2026-11-07

### Added

- Opzione globale **Reindirizza le pagine attachment non protette al post genitore** (Impostazioni → Avanzate, setting `redirect_unprotected`, attiva di default per mantenere il comportamento di 0.5.0). Se disattivata viene mostrata la pagina attachment standard.
- Override per singolo attachment nell'editor della pagina "Attachment protetti" (visibile quando la protezione è disattivata): *Default globale*, *Reindirizza al post genitore* o *Mostra la pagina attachment standard*. Salvato nel post meta `_wppa_redirect_mode`, esposto come `redirect_mode` dall'endpoint `/admin/attachments/{id}/config`. Gli attachment protetti mostrano sempre il paywall.

### Changed

- Importo predefinito unico da 1 € (prima 1, 3, 5) nei default di impostazioni e nuove configurazioni attachment. Quando c'è un solo importo il widget lo preseleziona e il pulsante di donazione è subito attivo.

### Fixed

- Conto Personale PayPal: il form Donate non-hosted (`paypal.com/donate?business=...`) rispondeva "Al momento l'organizzazione non può accettare donazioni". Ora il plugin usa il pagamento standard `cgi-bin/webscr?cmd=_xclick` con gli stessi parametri (`business`, `custom`, `return`, `notify_url`), quindi PDT e IPN continuano a confermare il pagamento e inviare il codice.

## [0.5.0] — 2026-05-25

### Added

- Redirect 301 sulle attachment page **non protette** verso il post genitore (o home se manca): elimina thin content dall'indice e trasferisce equity SEO al contenuto ospitante. Implementato in `AttachmentPageRenderer::prevent_attachment_redirect()`. Gli attachment protetti continuano a mostrare il paywall via render template dedicato.
- `AttachmentConfigRepository::get_protected_ids()`: ritorna gli ID di tutti gli attachment con `enabled = 1`, usato dal controller REST admin per filtrare in query.

### Fixed

- Pagina admin "Attachment protetti": il filtro **Solo protetti** / **Solo non protetti** ora funziona correttamente. Prima il filtro veniva applicato in PHP dopo una `WP_Query` già paginata, quindi se la pagina corrente non conteneva attachment protetti la lista risultava vuota anche se in DB ce n'erano altri. Ora il filtro entra direttamente nella query tramite `post__in` / `post__not_in`, con conteggi totali e paginazione coerenti.

## [0.4.1] — 2026-05-08

### Fixed

- Compatibilità con temi che renderizzano l'immagine HD fuori da `the_content` (es. Blocksy, Astra, Kadence, alcuni block-theme): per le attachment **protette** il plugin ora prende controllo completo del template via `template_redirect`, mostrando solo `get_header()` + Web Component paywall + `get_footer()`. Il filtro `the_content` resta come strategia per attachment non protetti. Garantisce che l'URL del file HD non venga mai incluso nel HTML di pagine protette, indipendentemente dal tema.

### Added

- `.wp-env.json`: include Blocksy come tema preinstallato per testare la compatibilità con temi non-classici negli ambienti `npm run wp-env start` freschi.

## [0.4.0] — 2026-05-08

### Added

- Supporto **PDT (Payment Data Transfer)** per Conti Personali, complementare all'IPN: nuova classe `PaidAttachments\Payment\PdtVerifier` esegue il round-trip di verifica con `cmd=_notify-synch` su `paypal.com/cgi-bin/webscr` (chiamata outbound, funziona anche da localhost dietro NAT)
- Nuova classe `PaidAttachments\Frontend\PdtHandler` agganciata a `template_redirect`: intercetta `?wppa_payment=success&tx=...` al ritorno utente da PayPal, verifica la transazione, completa il pagamento (codice + email) e redirige con `?wppa_unlock=<codice>` per auto-validazione immediata
- Nuovo setting `paypal_pdt_token` (PDT Identity Token) nella tab "Integrazione PayPal" → sezione Conto Personale, con istruzioni step-by-step per attivare PDT su `paypal.com/businessmanage/preferences/website`
- PDT e IPN coesistono: il primo che arriva crea il pagamento, il secondo trova il record già `completed` e ignora silenziosamente (idempotenza su `provider_transaction_id`). PDT migliora UX (codice subito visibile al ritorno), IPN resta come fallback asincrono se l'utente chiude il browser

### Changed

- `EmailSender::send_unlock_email()`: il return type passa da `bool` a `?string` — ora restituisce il codice in chiaro generato (necessario per la redirect PDT con auto-validazione) o `null` in caso di errore. I caller esistenti (`IpnController`, `WebhookController`) continuano a funzionare grazie alla compatibilità truthy/falsy
- UI Impostazioni: il testo introduttivo della sezione IPN chiarisce ora che è il fallback asincrono (richiede URL pubblico) e che PDT è la soluzione consigliata per dev locale

## [0.3.2] — 2026-05-08

### Fixed

- Pulsante "Dona" sul Web Component frontend: il widget costruiva l'URL Donate lato JavaScript usando sempre `hosted_button_id`, ignorando quindi il setting `paypal_merchant_id` per i Conti Personali (causa dell'errore "C'è un problema con la pagina di questa organizzazione" su PayPal). Ora il widget chiama il nuovo endpoint REST per ottenere l'URL costruito server-side.
- UI Impostazioni → Tab "Default attachment": il dropdown "Modalità di pagamento predefinita" ora mostra solo "PayPal Donate" quando `paypal_account_type = personal` (Smart Buttons richiedono Conto Business).
- `AdminController::sanitize_settings()`: forza `default_payment_mode = paypal_donate` quando l'account type è Personale (difesa lato server contro setting incoerenti già salvati).

### Added

- Nuovo endpoint REST `POST /wppa/v1/donate-url`: costruisce server-side l'URL del form PayPal Donate (con `business`+`notify_url` per Personal, `hosted_button_id` per Business) usando `PayPalDonateProvider::create_payment()` come unica fonte di verità.

## [0.3.1] — 2026-05-08

### Added

- Nuovo setting `paypal_merchant_id` per Conti Personali: campo "Merchant ID PayPal" mostrato solo quando `paypal_account_type = personal`, sostituisce il Donate Button ID (non disponibile per pulsanti non-hosted)
- `PayPalDonateProvider`: ora costruisce l'URL Donate "non-hosted" per Conti Personali usando i parametri `business`, `item_name`, `amount`, `currency_code`, `no_recurring=1` e `notify_url` (per IPN); per Conti Business resta il flusso `hosted_button_id` invariato

### Changed

- UI Impostazioni → Tab "Integrazione PayPal": il campo "Donate Button ID (Hosted Button)" è ora nascosto quando si seleziona "Conto Personale"; viene mostrato il campo "Merchant ID PayPal" con istruzioni per estrarlo dal markup HTML del pulsante generato da `paypal.com/donate/buttons`

## [0.3.0] — 2026-05-08

### Added

- Supporto **Conti Personali PayPal** tramite IPN (Instant Payment Notification): nuova classe `PaidAttachments\Payment\IpnVerifier` esegue il round-trip di verifica su `ipnpb.paypal.com` con `cmd=_notify-validate`
- Nuovo endpoint REST `POST /wppa/v1/ipn/paypal` (`IpnController`) per ricevere e processare le notifiche IPN — riusa la stessa logica di idempotenza, scrittura `Payment` e invio email del flusso webhook v2
- Nuovo setting `paypal_account_type` (`business` | `personal`) nella tab "Integrazione PayPal": commuta la UI e il flusso di conferma pagamento
- UI Impostazioni: sezione "Configurazione IPN" con istruzioni step-by-step per impostare l'URL IPN nel pannello PayPal, mostrata solo per account Personale
- `PayPalDonateProvider`: aggiunge automaticamente il parametro `notify_url` nel form Donate quando l'account è Personale, in modo che PayPal invii l'IPN al nostro endpoint

### Changed

- UI Impostazioni → Tab "Integrazione PayPal": le sezioni "Credenziali API" e "Webhook ID" sono ora nascoste quando si seleziona "Conto Personale" (non sono utilizzabili senza Conto Business)

## [0.2.0] — 2026-05-07

*Prima release pubblica del plugin. Bundle di tutte le iterazioni di sviluppo elencate sotto.*

### [0.2.0-dev.5] — Auto-update e release pipeline

#### Added

- Sistema di aggiornamento automatico da GitHub Releases: `src/Support/Updater.php` usa `yahnis-elsts/plugin-update-checker` v5 — WordPress mostra la notifica di aggiornamento nel pannello plugin quando viene pubblicata una nuova release con ZIP allegato
- Script di release automatizzato `scripts/release.js` (+ comandi npm `release:patch`, `release:minor`, `release:major`): esegue in sequenza bump versione, build, `composer --no-dev`, generazione ZIP, commit + tag + push git, creazione GitHub Release con ZIP come asset

### [0.2.0-dev.4] — Paywall fix e PayPal Smart Buttons inline

#### Fixed

- Titolo e testo del paywall non visualizzati nel widget: `render_widget()` ora legge `default_paywall_title` e `default_paywall_text` dalle impostazioni globali e li passa come attributi `paywall-title` e `paywall-text` separati
- Pulsante "Dona per sbloccare" non funzionante: implementato `_startDonation()` nel Web Component con branch per `paypal_donate` (redirect a PayPal Donate) e `paypal_smart` (lazy-load SDK + Smart Buttons inline)
- Fallback automatico da `paypal_donate` a `paypal_smart` quando il Donate Button ID non è configurato ma il Client ID è presente, per evitare errori silenziosi

#### Added

- Integrazione PayPal Smart Buttons nel widget frontend: selezione importo → click "Dona" → carica SDK PayPal lazy, renderizza Smart Buttons inline, chiama `/checkout` (crea ordine) e `/checkout/capture` (conferma); l'email con il codice parte dal webhook
- Pulsante "Dona per sbloccare" in modalità `paypal_donate` reindirizza direttamente a `paypal.com/donate/?hosted_button_id=...` con importo e valuta precompilati
- Messaggi di errore/successo inline nel widget per feedback all'utente dopo la donazione

### [0.2.0-dev.3] — Stats columns e build pipeline

#### Added

- Lista attachment admin: 3 nuove colonne "Views", "Donazioni", "Free views" visibili solo per gli attachment protetti (query batch per-ID, nessuna query aggiuntiva per i non protetti)
- Comando `npm run build:zip`: compila JS e genera `zip/wp-paid-attachments-{version}.zip` pronto per l'upload su un sito WordPress
- Dipendenza `archiver` (devDependency) per la creazione del pacchetto ZIP
- Script `scripts/build-zip.js` che include `src/`, `build/`, `vendor/`, `languages/`, `templates/` + file PHP root

#### Changed

- Cartella `zip/` aggiunta a `.gitignore` (artifact di build, non versionato)

### [0.2.0-dev.2] — Master code, free-view download, UX admin

#### Added

- Pagina di attachment non protetti: immagine HD con pulsante "Scarica immagine" (link diretto)
- Codice di sblocco master superadmin: campo in Impostazioni > Avanzate, funziona su qualsiasi attachment, formato libero (case-insensitive, trattini ignorati)
- Free view (Stato D): aggiunto pulsante "Scarica immagine HD" con token di download separato
- Admin pannello attachment: link "Visualizza →" (target _blank) per aprire la pagina di attachment direttamente dalla lista
- Pannello impostazioni: passato da accordion a TabPanel con 5 tab (PayPal, Default, Free View, Testi & Email, Avanzate)
- Pannello impostazioni PayPal: istruzioni guidate per Client ID/Secret, Donate Button e configurazione Webhook
- Istruzioni step-by-step per la creazione e configurazione del Webhook PayPal nell'area admin

#### Fixed

- Redirect automatico di WordPress (WP 6.4+) dalle attachment page disabilitato per TUTTI gli attachment, non solo i protetti
- Blocco `core/post-featured-image` nascosto per tutte le attachment immagine (evita duplicati e bypass del paywall nei block-theme)
- Pulsante "Ho già un codice di sblocco" e navigazione tra stati del widget non funzionante (`_goTo()` ora usa `display: block` invece di reset inline)
- Endpoint `/free-view` ora restituisce anche `download_token` (TYPE_DOWNLOAD, TTL 1h) oltre al token di visualizzazione

#### Security

- Codice master superadmin verificato prima del rate-limiting, senza impatto sui contatori tentativi utente

### [0.2.0-dev.1] — Scaffolding iniziale

#### Added

- Struttura iniziale del plugin (Slice 1: scaffold infrastrutturale)
- Schema database (tabelle: attachment_config, payments, unlock_codes, free_views)
- Pannello admin con sottomenu Impostazioni / Attachment protetti / Statistiche
- Configurazione globale e override per attachment (config-cascade)
- Integrazione PayPal Donate classico
- Integrazione PayPal Smart Buttons
- Generazione e validazione codici di sblocco con scadenza
- Email post-donazione con codice e link auto-validante
- Web Components frontend (`<wppa-donation-widget>`, `<wppa-unlock-form>`)
- Visualizzazione gratuita opzionale (sessionStorage, per-sessione)
- Endpoint REST API namespace `wppa/v1`
- Webhook PayPal con verifica firma e idempotenza
- Statistiche aggregate (donazioni, free views, conversion rate)
- Payment Provider Interface estensibile
- i18n con text domain `wp-paid-attachments`
- Build pipeline con `@wordpress/scripts`
- Configurazione PHPCS + WPCS
- Ambiente di sviluppo locale wp-env

#### Security

- Rate limiting su tentativi codice, free views, checkout
- Token HMAC firmato per visualizzazione e download file (TTL configurabile)
- Hashing bcrypt dei codici di sblocco
- Sanitization e escaping su tutti gli I/O
- Capability check su tutti gli endpoint admin
- `noindex` su attachment protetti e response endpoint file

[0.5.0]: https://github.com/miziomon/wp-paid-attachments/compare/v0.4.1...v0.5.0
[0.4.1]: https://github.com/miziomon/wp-paid-attachments/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/miziomon/wp-paid-attachments/compare/v0.3.2...v0.4.0
[0.3.2]: https://github.com/miziomon/wp-paid-attachments/compare/v0.3.1...v0.3.2
[0.3.1]: https://github.com/miziomon/wp-paid-attachments/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/miziomon/wp-paid-attachments/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/miziomon/wp-paid-attachments/releases/tag/v0.2.0
