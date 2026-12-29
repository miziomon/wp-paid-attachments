/**
 * Web Component <wppa-donation-widget> — Paywall per attachment protetti.
 *
 * Stati:
 *   A — paywall (default): copertina o anteprima, donazione e via gratuita
 *   B — inserimento codice (solo senza visione gratuita, o dal link nell'email)
 *
 * Concesso l'accesso la pagina si ricarica e il server mostra la pagina allegato del tema.
 */

const TEMPLATE = `
<style>
  :host {
    display: block;
    font-family: inherit;
    --wppa-primary: #2271b1;
    --wppa-primary-hover: #135e96;
    --wppa-radius: 8px;
    --wppa-shadow: 0 2px 12px rgba(0,0,0,.15);
  }

  .widget {
    max-width: 640px;
    margin: 0 auto;
    border-radius: var(--wppa-radius);
    box-shadow: var(--wppa-shadow);
    overflow: hidden;
    background: #fff;
  }

  /* ── Stato A: paywall ── */
  .state-a { display: block; }
  .state-b { display: none; }

  .preview {
    position: relative;
    width: 100%;
    aspect-ratio: 16/9;
    overflow: hidden;
    background: #f0f0f0;
  }
  .preview__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: blur(8px) brightness(.85);
    transform: scale(1.05);
    display: block;
  }
  .preview__overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0,0,0,.35);
  }
  .preview__lock {
    color: #fff;
    font-size: 2.5rem;
    line-height: 1;
  }
  /* File non immagine: nome del file sotto il lucchetto, al posto dell'anteprima. */
  .preview__overlay { flex-direction: column; gap: .75rem; }
  .preview__name {
    color: #fff;
    font-size: 1rem;
    font-weight: 600;
    padding: 0 1rem;
    word-break: break-all;
  }

  .body {
    padding: 1.5rem;
    text-align: center;
  }
  .body__title {
    margin: 0 0 .5rem;
    font-size: 1.25rem;
    font-weight: 700;
    color: #1d2327;
  }
  .body__text {
    margin: 0 0 1.25rem;
    color: #646970;
    font-size: .95rem;
    line-height: 1.5;
  }

  /* Pillole importi */
  .amounts {
    display: flex;
    flex-wrap: wrap;
    gap: .5rem;
    justify-content: center;
    margin-bottom: 1rem;
  }
  .amounts__pill {
    padding: .35rem .85rem;
    border: 2px solid var(--wppa-primary);
    border-radius: 100px;
    background: transparent;
    color: var(--wppa-primary);
    font-size: .9rem;
    font-weight: 600;
    cursor: pointer;
    transition: background .15s, color .15s;
  }
  .amounts__pill:hover,
  .amounts__pill--selected {
    background: var(--wppa-primary);
    color: #fff;
  }

  /* Contenitore PayPal Smart Buttons */
  .paypal-buttons-container { margin-bottom: .75rem; }
  .donation-msg {
    color: #1e8228;
    font-size: .9rem;
    margin: .5rem 0;
  }
  .donation-error {
    color: #d63638;
    font-size: .9rem;
    margin: .5rem 0;
  }

  /* CTA pulsante donazione */
  .btn-donate {
    display: inline-flex;
    align-items: center;
    gap: .5rem;
    padding: .65rem 1.5rem;
    background: var(--wppa-primary);
    color: #fff;
    border: none;
    border-radius: var(--wppa-radius);
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: background .15s;
    text-decoration: none;
  }
  .btn-donate:hover { background: var(--wppa-primary-hover); }
  .btn-donate:disabled {
    opacity: .5;
    cursor: not-allowed;
  }

  /* Donazione e via gratuita affiancate: stessa forma, piena la prima e a contorno la seconda. */
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: .75rem;
    justify-content: center;
  }
  .btn-free {
    padding: .65rem 1.5rem;
    background: #fff;
    color: var(--wppa-primary);
    border: 2px solid var(--wppa-primary);
    border-radius: var(--wppa-radius);
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: background .15s;
  }
  .btn-free:hover { background: #f0f6fc; }

  /* File non immagine con copertina del contenuto padre: intera, senza sfocatura. */
  .preview--cover { aspect-ratio: auto; }
  .preview--cover .preview__img { height: auto; filter: none; transform: none; }
  .preview--cover .preview__overlay { display: none; }

  .divider {
    margin: 1rem 0;
    color: #a7aaad;
    font-size: .85rem;
  }

  .state-a .link-unlock { display: block; margin: 1rem auto 0; }
  .link-unlock {
    background: none;
    border: none;
    color: var(--wppa-primary);
    cursor: pointer;
    font-size: .9rem;
    text-decoration: underline;
    padding: 0;
  }
  .link-unlock:hover { color: var(--wppa-primary-hover); }

  /* ── Stato B: inserimento codice ── */
  .state-b .body { text-align: left; }
  .form-row { margin-bottom: 1rem; }
  .form-row label {
    display: block;
    font-weight: 600;
    margin-bottom: .3rem;
    font-size: .9rem;
  }
  .form-row input[type="text"] {
    width: 100%;
    padding: .5rem .75rem;
    border: 1px solid #c3c4c7;
    border-radius: 4px;
    font-size: 1rem;
    box-sizing: border-box;
    letter-spacing: .05em;
  }
  .form-row input[type="text"]:focus {
    outline: 2px solid var(--wppa-primary);
    border-color: transparent;
  }
  .form-error {
    color: #d63638;
    font-size: .85rem;
    margin-top: .25rem;
  }

</style>

<!-- Stato A -->
<div class="widget state-a" part="widget">
  <div class="preview">
    <img class="preview__img" src="" alt="" />
    <div class="preview__overlay">
      <span class="preview__lock" aria-hidden="true">🔒</span>
      <span class="preview__name" hidden></span>
    </div>
  </div>
  <div class="body">
    <h2 class="body__title"></h2>
    <p class="body__text"></p>
    <div class="amounts"></div>
    <div class="paypal-buttons-container"></div>
    <p class="donation-msg" style="display:none"></p>
    <p class="donation-error" style="display:none"></p>
    <div class="actions">
      <button class="btn-donate" type="button" disabled>Dona per sbloccare</button>
      <button class="btn-free" type="button" style="display:none">Continua senza donare</button>
    </div>
    <button class="link-unlock" type="button">Ho già un codice di sblocco</button>
  </div>
</div>

<!-- Stato B: inserimento codice -->
<div class="widget state-b" part="widget">
  <div class="body">
    <h2 class="body__title">Inserisci il codice di sblocco</h2>
    <div class="form-row">
      <label for="wppa-code-input">Codice (formato XXXX-XXXX-XXXX)</label>
      <input type="text" id="wppa-code-input" autocomplete="off" spellcheck="false" maxlength="50" placeholder="XXXX-XXXX-XXXX" />
      <div class="form-error" style="display:none"></div>
    </div>
    <button class="btn-donate" type="button">Valida codice</button>
    <div class="divider">oppure</div>
    <button class="link-unlock" type="button">← Torna al paywall</button>
  </div>
</div>

`;

class WppaDonationWidget extends HTMLElement {
	static get observedAttributes() {
		return [
			'attachment-id',
			'thumbnail',
			'paywall-title',
			'paywall-text',
			'amounts',
			'currency',
			'allow-free-view',
			'payment-mode',
			'paypal-client-id',
			'paypal-donate-button-id',
			'api-root',
			'nonce',
			'mime-type',
			'file-name',
			'cover',
			'donate-label',
			'free-label',
		];
	}

	constructor() {
		super();
		this.attachShadow( { mode: 'open' } );
		this.shadowRoot.innerHTML = TEMPLATE;
		this._state = 'A';
		this._selectedAmount = null;
	}

	connectedCallback() {
		this._render();
		this._bindEvents();
		this._checkAutoUnlock();
	}

	attributeChangedCallback() {
		if ( this.shadowRoot.querySelector( '.state-a' ) ) {
			this._render();
		}
	}

	/* ── Getters attributi ─────────────────────────────── */

	get attachmentId()       { return parseInt( this.getAttribute( 'attachment-id' ) || '0', 10 ); }
	get thumbnail()          { return this.getAttribute( 'thumbnail' ) || ''; }
	get paywallTitle()       { return this.getAttribute( 'paywall-title' ) || ''; }
	get paywallText()        { return this.getAttribute( 'paywall-text' ) || ''; }
	get amounts()            {
		try { return JSON.parse( this.getAttribute( 'amounts' ) || '[]' ); }
		catch { return []; }
	}
	get currency()           { return this.getAttribute( 'currency' ) || 'EUR'; }
	get allowFreeView()      { return this.getAttribute( 'allow-free-view' ) !== 'false'; }
	get paymentMode()        { return this.getAttribute( 'payment-mode' ) || 'paypal_smart'; }
	get paypalClientId()     { return this.getAttribute( 'paypal-client-id' ) || ''; }
	get paypalDonateButtonId() { return this.getAttribute( 'paypal-donate-button-id' ) || ''; }
	get apiRoot()            { return this.getAttribute( 'api-root' ) || ''; }
	get nonce()              { return this.getAttribute( 'nonce' ) || ''; }
	get fileName()           { return this.getAttribute( 'file-name' ) || ''; }
	get cover()              { return this.getAttribute( 'cover' ) || ''; }
	// I fallback servono al markup vecchio in cache, senza i due attributi.
	get donateLabel()        { return this.getAttribute( 'donate-label' ) || ( this.allowFreeView ? 'Dona' : 'Dona per sbloccare' ); }
	get freeLabel()          { return this.getAttribute( 'free-label' ) || 'Continua senza donare'; }
	// Senza attributo (markup vecchio in cache) si assume un'immagine, come prima.
	get isImage()            {
		const mime = this.getAttribute( 'mime-type' ) || '';
		return '' === mime || mime.startsWith( 'image/' );
	}

	/* ── Render Stato A ────────────────────────────────── */

	_render() {
		const sr = this.shadowRoot;

		// Preview thumbnail (sfocata); per i file non immagine il nome del file.
		const img = sr.querySelector( '.preview__img' );
		const name = sr.querySelector( '.preview__name' );
		if ( this.isImage ) {
			img.src = this.thumbnail;
			img.alt = this.title;
		} else if ( this.cover ) {
			img.src = this.cover;
			img.alt = this.paywallTitle;
			sr.querySelector( '.preview' ).classList.add( 'preview--cover' );
		} else {
			// style e non l'attributo hidden: il CSS imposta display:block.
			img.style.display = 'none';
			name.textContent = this.fileName;
			name.hidden = false;
		}

		// Titolo e testo.
		sr.querySelector( '.body__title' ).textContent = this.paywallTitle;
		sr.querySelector( '.state-a .body__text' ).textContent = this.paywallText;

		// Pillole importi.
		const amountsContainer = sr.querySelector( '.amounts' );
		amountsContainer.innerHTML = '';
		this.amounts.forEach( ( amount ) => {
			const pill = document.createElement( 'button' );
			pill.className = 'amounts__pill';
			pill.type = 'button';
			pill.textContent = `${ this.currency === 'EUR' ? '€' : '$' }${ amount }`;
			pill.dataset.amount = amount;
			pill.addEventListener( 'click', () => this._selectAmount( amount, pill ) );
			amountsContainer.appendChild( pill );
		} );

		// Un solo importo: non lo mostriamo, arriva già compilato su PayPal.
		amountsContainer.style.display = this.amounts.length === 1 ? 'none' : '';

		// CTA donate — abilitato solo dopo selezione importo.
		const btnDonate = sr.querySelector( '.state-a .btn-donate' );
		btnDonate.disabled = true;

		// Con un solo importo non c'è scelta da fare: lo preselezioniamo.
		if ( this.amounts.length === 1 ) {
			this._selectAmount( this.amounts[ 0 ], amountsContainer.firstChild );
		}

		// Con la via gratuita il codice di sblocco non serve: non c'è nulla di chiuso da riaprire.
		// Lo stato B resta, perché il link nell'email di donazione passa da lì.
		sr.querySelector( '.btn-free' ).style.display = this.allowFreeView ? '' : 'none';
		sr.querySelector( '.state-a .link-unlock' ).style.display = this.allowFreeView ? 'none' : '';
		btnDonate.textContent = this.donateLabel;
		sr.querySelector( '.btn-free' ).textContent = this.freeLabel;
	}

	/* ── Selezione importo ─────────────────────────────── */

	_selectAmount( amount, pill ) {
		const sr = this.shadowRoot;
		sr.querySelectorAll( '.amounts__pill' ).forEach( ( p ) => p.classList.remove( 'amounts__pill--selected' ) );
		pill.classList.add( 'amounts__pill--selected' );
		this._selectedAmount = amount;
		sr.querySelector( '.state-a .btn-donate' ).disabled = false;
	}

	/* ── Binding eventi ────────────────────────────────── */

	_bindEvents() {
		const sr = this.shadowRoot;

		// Stato A → B (inserimento codice).
		sr.querySelector( '.state-a .link-unlock' ).addEventListener( 'click', () => this._goTo( 'B' ) );

		// Stato A → Free view (Stato D) — Slice 7.
		sr.querySelector( '.btn-free' ).addEventListener( 'click', () => this._requestFreeView() );

		// Stato A → Donazione — Slice 8/9.
		sr.querySelector( '.state-a .btn-donate' ).addEventListener( 'click', () => this._startDonation() );

		// Stato B: valida codice.
		sr.querySelector( '.state-b .btn-donate' ).addEventListener( 'click', () => this._validateCode() );

		// Stato B → A (torna indietro).
		sr.querySelector( '.state-b .link-unlock' ).addEventListener( 'click', () => this._goTo( 'A' ) );

		// Formato automatico codice XXXX-XXXX-XXXX (solo per codici ≤12 alfanumerici).
		const codeInput = sr.querySelector( '#wppa-code-input' );
		codeInput.addEventListener( 'input', () => {
			let v = codeInput.value.replace( /[^A-Z0-9a-z]/gi, '' ).toUpperCase();
			// Auto-formatta solo se rientra nel pattern XXXX-XXXX-XXXX.
			if ( v.length <= 12 ) {
				if ( v.length > 4 ) v = v.slice( 0, 4 ) + '-' + v.slice( 4 );
				if ( v.length > 9 ) v = v.slice( 0, 9 ) + '-' + v.slice( 9 );
				codeInput.value = v.slice( 0, 14 );
			}
		} );
	}

	/* ── Navigazione stati ─────────────────────────────── */

	_goTo( state ) {
		const sr = this.shadowRoot;
		[ 'A', 'B' ].forEach( ( s ) => {
			sr.querySelector( `.state-${ s.toLowerCase() }` ).style.display = s === state ? 'block' : 'none';
		} );
		this._state = state;

		// Ripristina stati interni.
		if ( state === 'B' ) {
			sr.querySelector( '#wppa-code-input' ).value = '';
			this._hideError();
		}
	}

	/* ── Validazione codice (Stato B → C) ─────────────── */

	async _validateCode() {
		const sr    = this.shadowRoot;
		const input = sr.querySelector( '#wppa-code-input' );
		const code  = input.value.trim();

		if ( code.length < 4 ) {
			this._showError( 'Inserisci un codice valido.' );
			return;
		}

		sr.querySelector( '.state-b .btn-donate' ).disabled = true;
		this._hideError();

		try {
			const res = await fetch( `${ this.apiRoot }/unlock`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-WP-Nonce':   this.nonce,
				},
				body: JSON.stringify( {
					attachment_id: this.attachmentId,
					code,
				} ),
			} );

			const data = await res.json();

			if ( ! res.ok ) {
				this._showError( data.message || 'Codice non valido.' );
				return;
			}

			this._showOriginalPage( 'code' );
		} catch {
			this._showError( 'Errore di rete. Riprova.' );
		} finally {
			sr.querySelector( '.state-b .btn-donate' ).disabled = false;
		}
	}

	/* ── Accesso concesso ──────────────────────────────── */

	// Il server ha già messo il cookie di accesso: ricaricando mostra la pagina allegato del tema.
	// I parametri wppa_* vanno tolti, altrimenti il link dell'email si riattiverebbe a ogni giro.
	_showOriginalPage( source ) {
		this._dispatchUnlocked( source );
		const url = new URL( window.location.href );
		[ ...url.searchParams.keys() ]
			.filter( ( key ) => key.startsWith( 'wppa_' ) )
			.forEach( ( key ) => url.searchParams.delete( key ) );
		window.location.replace( url.toString() );
	}

	/* ── Visione gratuita ───────────────────────────── */

	async _requestFreeView() {
		try {
			const res = await fetch( `${ this.apiRoot }/free-view`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-WP-Nonce':   this.nonce,
				},
				body: JSON.stringify( { attachment_id: this.attachmentId } ),
			} );

			const data = await res.json();
			if ( ! res.ok ) {
				// Mostra errore sopra il pulsante free-view (non blocca l'UI).
				alert( data.message || 'Visualizzazione gratuita non disponibile.' );
				return;
			}

			this._showOriginalPage( 'free_view' );
		} catch {
			alert( 'Errore di rete. Riprova.' );
		}
	}

	/* ── Donazione ──────────────────────────────────────── */

	_startDonation() {
		if ( this.paymentMode === 'paypal_donate' ) {
			this._redirectPayPalDonate();
		} else {
			this._renderSmartButtons();
		}
	}

	async _redirectPayPalDonate() {
		const amount = parseFloat( this._selectedAmount || 1 );
		try {
			const response = await fetch( `${ this.apiRoot }/donate-url`, {
				method:  'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-WP-Nonce':   this.nonce,
				},
				body: JSON.stringify( {
					attachment_id: this.attachmentId,
					amount,
					return_url:    window.location.href,
				} ),
			} );
			const data = await response.json();
			if ( ! response.ok || ! data.url ) {
				this._showDonationError( data.message || 'Impossibile avviare la donazione. Contatta l\'amministratore.' );
				return;
			}
			window.location.href = data.url;
		} catch ( err ) {
			this._showDonationError( 'Errore di rete. Riprova.' );
		}
	}

	async _renderSmartButtons() {
		const clientId = this.paypalClientId;
		if ( ! clientId ) {
			this._showDonationError( 'PayPal Client ID non configurato. Contatta l\'amministratore.' );
			return;
		}

		const sr         = this.shadowRoot;
		const btnDonate  = sr.querySelector( '.state-a .btn-donate' );
		const container  = sr.querySelector( '.paypal-buttons-container' );

		btnDonate.disabled = true;
		container.innerHTML = '';

		await this._loadPayPalSdk( clientId );

		if ( ! window.paypal ) {
			this._showDonationError( 'Impossibile caricare PayPal SDK. Riprova.' );
			btnDonate.disabled = false;
			return;
		}

		const amount   = parseFloat( this._selectedAmount || 1 );
		const currency = this.currency;
		const self     = this;

		window.paypal.Buttons( {
			fundingSource: window.paypal.FUNDING.PAYPAL,
			style: { layout: 'vertical', color: 'gold', shape: 'rect', label: 'donate' },

			createOrder: async () => {
				const res = await fetch( `${ self.apiRoot }/checkout`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': self.nonce },
					body: JSON.stringify( {
						attachment_id: self.attachmentId,
						amount,
						currency,
						provider: 'paypal_smart',
					} ),
				} );
				const data = await res.json();
				if ( ! res.ok || ! data.order_id ) {
					throw new Error( data.message || 'Errore creazione ordine.' );
				}
				return data.order_id;
			},

			onApprove: async ( data ) => {
				const res = await fetch( `${ self.apiRoot }/checkout/capture`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': self.nonce },
					body: JSON.stringify( {
						order_id:      data.orderID,
						attachment_id: self.attachmentId,
					} ),
				} );
				const result = await res.json();
				if ( ! res.ok ) {
					self._showDonationError( result.message || 'Pagamento non confermato.' );
					return;
				}
				container.innerHTML = '';
				self._showDonationMessage( 'Grazie! Controlla la tua email: riceverai a breve il codice di sblocco.' );
			},

			onError: ( err ) => {
				self._showDonationError( 'Errore PayPal: ' + ( err.message || err ) );
				btnDonate.disabled = false;
			},

			onCancel: () => {
				btnDonate.disabled = false;
			},
		} ).render( container );
	}

	_loadPayPalSdk( clientId ) {
		if ( window.paypal ) return Promise.resolve();

		return new Promise( ( resolve, reject ) => {
			const script   = document.createElement( 'script' );
			script.src     = `https://www.paypal.com/sdk/js?client-id=${ encodeURIComponent( clientId ) }&currency=${ encodeURIComponent( this.currency ) }&intent=capture&components=buttons&disable-funding=mybank,credit,card,venmo,sepa,bancontact,eps,giropay,ideal,mercadopago,p24,sofort`;
			script.onload  = resolve;
			script.onerror = () => reject( new Error( 'PayPal SDK load failed' ) );
			document.head.appendChild( script );
		} );
	}

	_showDonationMessage( msg ) {
		const el = this.shadowRoot.querySelector( '.donation-msg' );
		el.textContent    = msg;
		el.style.display  = '';
		const errEl = this.shadowRoot.querySelector( '.donation-error' );
		errEl.style.display = 'none';
	}

	_showDonationError( msg ) {
		const el = this.shadowRoot.querySelector( '.donation-error' );
		el.textContent    = msg;
		el.style.display  = '';
		const msgEl = this.shadowRoot.querySelector( '.donation-msg' );
		msgEl.style.display = 'none';
	}

	/* ── Auto-unlock dal link nell'email ───────────────── */

	_checkAutoUnlock() {
		const params = new URLSearchParams( window.location.search );
		const code   = params.get( 'wppa_unlock' );
		if ( code && parseInt( params.get( 'attachment_id' ) || '0', 10 ) === this.attachmentId ) {
			this._goTo( 'B' );
			this.shadowRoot.querySelector( '#wppa-code-input' ).value = code;
			this._validateCode();
		}
	}

	/* ── Helpers ────────────────────────────────────────── */

	_showError( msg ) {
		const el = this.shadowRoot.querySelector( '.form-error' );
		el.textContent = msg;
		el.style.display = '';
	}

	_hideError() {
		const el = this.shadowRoot.querySelector( '.form-error' );
		el.style.display = 'none';
	}

	_dispatchUnlocked( method ) {
		this._dispatchCustom( 'wppa:unlocked', { attachmentId: this.attachmentId, method } );
	}

	_dispatchCustom( type, detail ) {
		this.dispatchEvent( new CustomEvent( type, { bubbles: true, composed: true, detail } ) );
	}
}

if ( ! customElements.get( 'wppa-donation-widget' ) ) {
	customElements.define( 'wppa-donation-widget', WppaDonationWidget );
}
