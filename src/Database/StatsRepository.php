<?php
/**
 * Repository per le statistiche aggregate.
 *
 * @package PaidAttachments
 */

declare(strict_types=1);

namespace PaidAttachments\Database;

/**
 * Fornisce query aggregate su wppa_payments e wppa_free_views con cache transient 5 min.
 */
final class StatsRepository {

	/**
	 * TTL del transient cache per le statistiche aggregate (secondi).
	 */
	const CACHE_TTL = 300;

	/**
	 * Istanza wpdb.
	 *
	 * @var \wpdb
	 */
	private \wpdb $db;

	/**
	 * Costruttore.
	 *
	 * @param \wpdb $db Istanza globale $wpdb.
	 */
	public function __construct( \wpdb $db ) {
		$this->db = $db;
	}

	/**
	 * Restituisce il set completo di statistiche per l'intervallo richiesto.
	 *
	 * @param int $days Giorni di intervallo (7, 30 o 90).
	 * @return array{overview: array<string, mixed>, series: list<array<string, mixed>>, top_attachments: list<array<string, mixed>>}
	 */
	public function get_stats( int $days = 30 ): array {
		$cache_key = 'wppa_stats_' . $days;
		$cached    = get_transient( $cache_key );

		if ( false !== $cached && is_array( $cached ) ) {
			return $cached;
		}

		$stats = array(
			'overview'        => $this->get_overview( $days ),
			'series'          => $this->get_daily_series( $days ),
			'top_attachments' => $this->get_top_attachments( $days ),
		);

		set_transient( $cache_key, $stats, self::CACHE_TTL );

		return $stats;
	}

	/**
	 * Restituisce statistiche per un elenco di attachment ID.
	 *
	 * Usata dalla lista admin per mostrare views/donazioni/free-views per riga.
	 * Non usa cache perché i dati servono già filtrati per ID specifici.
	 *
	 * @param int[] $ids Lista di attachment ID da interrogare.
	 * @return array<int, array{donations: int, free_views: int, total_views: int}>
	 */
	public function get_per_attachment_stats( array $ids ): array {
		if ( empty( $ids ) ) {
			return array();
		}

		$ids_safe  = array_map( 'intval', $ids );
		$in_clause = implode( ',', $ids_safe );
		$pt        = $this->db->prefix . 'wppa_payments';
		$fv        = $this->db->prefix . 'wppa_free_views';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.NotPrepared, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$donation_rows = $this->db->get_results(
			"SELECT attachment_id, COUNT(*) AS donations FROM `{$pt}` WHERE status = 'completed' AND attachment_id IN ({$in_clause}) GROUP BY attachment_id",
			ARRAY_A
		);

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.NotPrepared, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$freeview_rows = $this->db->get_results(
			"SELECT attachment_id, COUNT(*) AS free_views FROM `{$fv}` WHERE attachment_id IN ({$in_clause}) GROUP BY attachment_id",
			ARRAY_A
		);

		$stats = array();
		foreach ( $ids_safe as $id ) {
			$stats[ $id ] = array(
				'donations'   => 0,
				'free_views'  => 0,
				'total_views' => 0,
			);
		}

		if ( is_array( $donation_rows ) ) {
			foreach ( $donation_rows as $row ) {
				$id = (int) $row['attachment_id'];
				if ( isset( $stats[ $id ] ) ) {
					$stats[ $id ]['donations'] = (int) $row['donations'];
				}
			}
		}

		if ( is_array( $freeview_rows ) ) {
			foreach ( $freeview_rows as $row ) {
				$id = (int) $row['attachment_id'];
				if ( isset( $stats[ $id ] ) ) {
					$stats[ $id ]['free_views'] = (int) $row['free_views'];
				}
			}
		}

		foreach ( $stats as $id => $s ) {
			$stats[ $id ]['total_views'] = $s['donations'] + $s['free_views'];
		}

		return $stats;
	}

	/**
	 * Ordina una WP_Query di attachment per views, donazioni o free views.
	 *
	 * Usa gli stessi conteggi di get_per_attachment_stats(). Gli attachment non protetti,
	 * che in tabella non hanno numeri, restano in fondo in entrambe le direzioni.
	 *
	 * @param array<string, string> $clauses Clausole SQL dal filtro `posts_clauses`.
	 * @param string                $metric  'views', 'donations' o 'free_views'.
	 * @param string                $order   'asc' o 'desc'.
	 * @return array<string, string>
	 */
	public function add_stats_order( array $clauses, string $metric, string $order ): array {
		$cfg   = $this->db->prefix . 'wppa_attachment_config';
		$pt    = $this->db->prefix . 'wppa_payments';
		$fv    = $this->db->prefix . 'wppa_free_views';
		$posts = $this->db->posts;

		$donations  = 'COALESCE( wppa_d.total, 0 )';
		$free_views = 'COALESCE( wppa_f.total, 0 )';
		$value      = match ( $metric ) {
			'donations'  => $donations,
			'free_views' => $free_views,
			default      => "( {$donations} + {$free_views} )",
		};
		$direction = 'asc' === $order ? 'ASC' : 'DESC';

		$clauses['join'] .= " LEFT JOIN `{$cfg}` wppa_c ON wppa_c.attachment_id = {$posts}.ID AND wppa_c.enabled = 1
			LEFT JOIN ( SELECT attachment_id, COUNT(*) AS total FROM `{$pt}` WHERE status = 'completed' GROUP BY attachment_id ) wppa_d ON wppa_d.attachment_id = {$posts}.ID
			LEFT JOIN ( SELECT attachment_id, COUNT(*) AS total FROM `{$fv}` GROUP BY attachment_id ) wppa_f ON wppa_f.attachment_id = {$posts}.ID";

		// L'ID in coda rende stabile la paginazione a parità di valori; per i non protetti decide la data.
		$clauses['orderby'] = "( wppa_c.id IS NULL ) ASC, IF( wppa_c.id IS NULL, 0, {$value} ) {$direction}, {$posts}.post_date DESC, {$posts}.ID DESC";

		return $clauses;
	}

	/**
	 * Invalida la cache per tutti gli intervalli standard.
	 *
	 * @return void
	 */
	public function flush_cache(): void {
		foreach ( array( 7, 30, 90 ) as $days ) {
			delete_transient( 'wppa_stats_' . $days );
		}
	}

	/**
	 * Restituisce i KPI riepilogative per l'intervallo.
	 *
	 * @param int $days Giorni di intervallo.
	 * @return array<string, mixed>
	 */
	private function get_overview( int $days ): array {
		$pt = $this->db->prefix . 'wppa_payments';
		$fv = $this->db->prefix . 'wppa_free_views';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$row = $this->db->get_row(
			$this->db->prepare(
				"SELECT
				    COUNT(*) AS total_donations,
				    COALESCE( SUM(amount), 0 ) AS total_revenue,
				    COALESCE( AVG(amount), 0 ) AS avg_amount,
				    COUNT( DISTINCT donor_email ) AS unique_donors
				FROM `{$pt}`
				WHERE status = 'completed'
				  AND created_at >= DATE_SUB( NOW(), INTERVAL %d DAY )",
				$days
			),
			ARRAY_A
		);

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$free_views = (int) $this->db->get_var(
			$this->db->prepare(
				"SELECT COUNT(*) FROM `{$fv}` WHERE created_at >= DATE_SUB( NOW(), INTERVAL %d DAY )",
				$days
			)
		);

		$data            = is_array( $row ) ? $row : array();
		$total_donations = (int) ( $data['total_donations'] ?? 0 );
		$total_events    = $total_donations + $free_views;

		return array(
			'total_donations' => $total_donations,
			'total_revenue'   => round( (float) ( $data['total_revenue'] ?? 0 ), 2 ),
			'avg_amount'      => round( (float) ( $data['avg_amount'] ?? 0 ), 2 ),
			'unique_donors'   => (int) ( $data['unique_donors'] ?? 0 ),
			'free_views'      => $free_views,
			'conversion_rate' => $total_events > 0 ? round( $total_donations / $total_events * 100, 1 ) : 0.0,
		);
	}

	/**
	 * Restituisce la serie giornaliera di donazioni e revenue.
	 *
	 * @param int $days Giorni di intervallo.
	 * @return list<array{date: string, donations: int, revenue: float}>
	 */
	private function get_daily_series( int $days ): array {
		$pt = $this->db->prefix . 'wppa_payments';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$rows = $this->db->get_results(
			$this->db->prepare(
				"SELECT
				    DATE(created_at) AS date,
				    COUNT(*) AS donations,
				    COALESCE( SUM(amount), 0 ) AS revenue
				FROM `{$pt}`
				WHERE status = 'completed'
				  AND created_at >= DATE_SUB( NOW(), INTERVAL %d DAY )
				GROUP BY DATE(created_at)
				ORDER BY date ASC",
				$days
			),
			ARRAY_A
		);

		if ( ! is_array( $rows ) ) {
			return array();
		}

		return array_map(
			static fn ( array $r ) => array(
				'date'      => (string) $r['date'],
				'donations' => (int) $r['donations'],
				'revenue'   => round( (float) $r['revenue'], 2 ),
			),
			$rows
		);
	}

	/**
	 * Restituisce i top attachment per revenue nell'intervallo.
	 *
	 * @param int $days  Giorni di intervallo.
	 * @param int $limit Numero massimo di risultati.
	 * @return list<array{attachment_id: int, title: string, donations: int, revenue: float}>
	 */
	private function get_top_attachments( int $days, int $limit = 10 ): array {
		$pt = $this->db->prefix . 'wppa_payments';

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$rows = $this->db->get_results(
			$this->db->prepare(
				"SELECT
				    attachment_id,
				    COUNT(*) AS donations,
				    COALESCE( SUM(amount), 0 ) AS revenue
				FROM `{$pt}`
				WHERE status = 'completed'
				  AND created_at >= DATE_SUB( NOW(), INTERVAL %d DAY )
				GROUP BY attachment_id
				ORDER BY revenue DESC
				LIMIT %d",
				$days,
				$limit
			),
			ARRAY_A
		);

		if ( ! is_array( $rows ) ) {
			return array();
		}

		return array_map(
			function ( array $r ): array {
				$id    = (int) $r['attachment_id'];
				$title = get_the_title( $id );
				return array(
					'attachment_id' => $id,
					'title'         => $title ? (string) $title : "Attachment #{$id}",
					'donations'     => (int) $r['donations'],
					'revenue'       => round( (float) $r['revenue'], 2 ),
				);
			},
			$rows
		);
	}
}
