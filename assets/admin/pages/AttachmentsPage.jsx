/**
 * Pagina lista attachment protetti con editor per-attachment.
 */

import { useState, useEffect, useCallback } from '@wordpress/element';
import { Spinner, Notice, SearchControl, SelectControl, Flex, FlexItem } from '@wordpress/components';
import apiFetch from '@wordpress/api-fetch';
import AttachmentRow from '../components/AttachmentRow';
import AttachmentEditor from '../components/AttachmentEditor';

// Colonne numeriche ordinabili: `key` è il valore di `orderby` dell'endpoint.
const STAT_COLUMNS = [
	{ key: 'views', label: 'Views' },
	{ key: 'donations', label: 'Donazioni' },
	{ key: 'free_views', label: 'Free views' },
];

const DEFAULT_SORT = { orderby: 'date', order: 'desc' };

export default function AttachmentsPage() {
	const [ items, setItems ]             = useState( [] );
	const [ isLoading, setIsLoading ]     = useState( true );
	const [ notice, setNotice ]           = useState( null );
	const [ search, setSearch ]           = useState( '' );
	const [ onlyProtected, setOnlyProtected ] = useState( false );
	const [ sort, setSort ]               = useState( DEFAULT_SORT );
	const [ page, setPage ]               = useState( 1 );
	const [ totalPages, setTotalPages ]   = useState( 1 );
	const [ editing, setEditing ]         = useState( null );
	const [ month, setMonth ]             = useState( '' );
	const [ mime, setMime ]               = useState( '' );
	const [ filterOptions, setFilterOptions ] = useState( { months: [], types: [] } );

	// Opzioni dei filtri mese e tipo: caricate una volta sola.
	useEffect( () => {
		apiFetch( { path: '/wppa/v1/admin/attachments/filters' } )
			.then( setFilterOptions )
			.catch( () => {} );
	}, [] );

	const load = useCallback( () => {
		setIsLoading( true );
		apiFetch( {
			path: `/wppa/v1/admin/attachments?per_page=20&page=${ page }&search=${ encodeURIComponent( search ) }&filter=${ onlyProtected ? 'protected' : 'all' }&month=${ month }&mime=${ encodeURIComponent( mime ) }&orderby=${ sort.orderby }&order=${ sort.order }`,
			parse: false,
		} )
			.then( async ( response ) => {
				const data = await response.json();
				setTotalPages( parseInt( response.headers.get( 'X-WP-TotalPages' ) || '1', 10 ) );
				setItems( data );
			} )
			.catch( () =>
				setNotice( { type: 'error', message: 'Errore nel caricamento degli attachment.' } )
			)
			.finally( () => setIsLoading( false ) );
	}, [ page, search, onlyProtected, month, mime, sort ] );

	useEffect( () => {
		const timer = setTimeout( load, search ? 400 : 0 );
		return () => clearTimeout( timer );
	}, [ load, search ] );

	// Primo clic decrescente, secondo crescente, terzo di nuovo per data di caricamento.
	function toggleSort( key ) {
		if ( sort.orderby !== key ) {
			setSort( { orderby: key, order: 'desc' } );
		} else {
			setSort( 'desc' === sort.order ? { orderby: key, order: 'asc' } : DEFAULT_SORT );
		}
		setPage( 1 );
	}

	function handleSaved( updatedConfig ) {
		setItems( ( prev ) =>
			prev.map( ( item ) =>
				item.id === updatedConfig.attachment_id
					? { ...item, protected: updatedConfig.enabled, config: updatedConfig }
					: item
			)
		);
		setEditing( null );
		setNotice( { type: 'success', message: 'Configurazione salvata.' } );
	}

	return (
		<div className="wppa-attachments-page">
			{ notice && (
				<Notice
					status={ notice.type }
					isDismissible
					onRemove={ () => setNotice( null ) }
				>
					{ notice.message }
				</Notice>
			) }

			<div className="wppa-attachments-page__toolbar">
				<div className="wppa-attachments-page__search">
					<SearchControl
						__nextHasNoMarginBottom
						value={ search }
						onChange={ ( v ) => { setSearch( v ); setPage( 1 ); } }
						placeholder="Cerca per nome file…"
					/>
				</div>
				<button
					type="button"
					className="wppa-attachments-page__badge"
					aria-pressed={ onlyProtected }
					onClick={ () => { setOnlyProtected( ! onlyProtected ); setPage( 1 ); } }
				>
					<span className="dashicons dashicons-lock" aria-hidden="true" />
					{ 'Solo protetti' }
				</button>
				<div className="wppa-attachments-page__selects">
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						aria-label="Filtra per data"
						value={ month }
						options={ [ { label: 'Tutte le date', value: '' }, ...filterOptions.months ] }
						onChange={ ( v ) => { setMonth( v ); setPage( 1 ); } }
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						aria-label="Filtra per tipo di file"
						value={ mime }
						options={ [ { label: 'Tutti i tipi', value: '' }, ...filterOptions.types ] }
						onChange={ ( v ) => { setMime( v ); setPage( 1 ); } }
					/>
				</div>
			</div>

			{ /* Con righe già a video la tabella resta: il clic su una colonna non perde il focus. */ }
			{ isLoading && items.length === 0 ? (
				<Spinner />
			) : items.length === 0 ? (
				<p>{ 'Nessun attachment trovato.' }</p>
			) : (
				<table
					className={ 'wp-list-table widefat fixed striped' + ( isLoading ? ' is-loading' : '' ) }
					aria-busy={ isLoading }
				>
					<thead>
						<tr>
							<th>{ 'Anteprima' }</th>
							<th>{ 'Nome file' }</th>
							{ STAT_COLUMNS.map( ( { key, label } ) => {
								const isSorted = sort.orderby === key;
								const isAsc = isSorted && 'asc' === sort.order;
								let ariaSort = 'none';
								if ( isSorted ) {
									ariaSort = isAsc ? 'ascending' : 'descending';
								}
								return (
									<th key={ key } style={ { textAlign: 'center' } } aria-sort={ ariaSort }>
										<button
											type="button"
											className={ 'wppa-sort-button' + ( isSorted ? ' is-sorted' : '' ) }
											onClick={ () => toggleSort( key ) }
										>
											{ label }
											<span
												className={ `dashicons dashicons-arrow-${ isAsc ? 'up' : 'down' }` }
												aria-hidden="true"
											/>
										</button>
									</th>
								);
							} ) }
						</tr>
					</thead>
					<tbody>
						{ items.map( ( item ) => (
							<AttachmentRow
								key={ item.id }
								item={ item }
								onEdit={ () => setEditing( item ) }
							/>
						) ) }
					</tbody>
				</table>
			) }

			{ totalPages > 1 && (
				<Flex className="wppa-attachments-page__pagination" justify="center">
					<FlexItem>
						<button
							className="button"
							disabled={ page <= 1 }
							onClick={ () => setPage( ( p ) => p - 1 ) }
						>
							{ '‹ Precedente' }
						</button>
					</FlexItem>
					<FlexItem>
						{ `Pagina ${ page } di ${ totalPages }` }
					</FlexItem>
					<FlexItem>
						<button
							className="button"
							disabled={ page >= totalPages }
							onClick={ () => setPage( ( p ) => p + 1 ) }
						>
							{ 'Successiva ›' }
						</button>
					</FlexItem>
				</Flex>
			) }

			{ editing && (
				<AttachmentEditor
					item={ editing }
					onClose={ () => setEditing( null ) }
					onSaved={ handleSaved }
				/>
			) }
		</div>
	);
}
