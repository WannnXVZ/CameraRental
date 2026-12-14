<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Camera;
use App\Models\Penalty;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class ReportService
{
    /**
     * Get paginated transaction report.
     *
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, Booking>
     */
    public function getTransactionReport(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        $query = $this->buildTransactionQuery($filters);

        /** @var LengthAwarePaginator<int, Booking> $paginator */
        $paginator = $query->orderByDesc('created_at')->paginate($perPage);

        return $paginator;
    }

    /**
     * Export transaction report as CSV string.
     *
     * @param  array<string, mixed>  $filters
     */
    public function exportTransactionCsv(array $filters): string
    {
        $bookings = $this->buildTransactionQuery($filters)->orderByDesc('created_at')->get();

        $output = fopen('php://temp', 'r+');
        if (! $output) {
            return '';
        }

        // BOM for Excel UTF-8 compatibility
        fwrite($output, "\xEF\xBB\xBF");

        // Headers
        fputcsv($output, [
            'Kode Booking',
            'Nama Pelanggan',
            'Email',
            'Telepon',
            'Status',
            'Metode',
            'Mulai Sewa',
            'Selesai Sewa',
            'Subtotal Sewa',
            'Biaya Kirim',
            'Total Transaksi',
            'Tanggal Dibuat',
        ]);

        foreach ($bookings as $booking) {
            $this->writeCsvRow($output, [
                $booking->booking_code,
                $booking->customer_name,
                $booking->customer_email,
                $booking->customer_phone,
                strtoupper($booking->status),
                strtoupper($booking->fulfillment_method),
                $booking->start_date->format('Y-m-d'),
                $booking->end_date->format('Y-m-d'),
                $booking->rental_subtotal,
                $booking->delivery_fee,
                $booking->total_amount,
                $booking->created_at?->format('Y-m-d H:i:s') ?? '',
            ]);
        }

        rewind($output);
        $csv = stream_get_contents($output);
        fclose($output);

        return $csv ?: '';
    }

    /**
     * Get Revenue Summary Breakdown within Date Range.
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    public function getRevenueReport(array $filters): array
    {
        $paidStatuses = ['confirmed', 'ongoing', 'completed'];

        $bookingQuery = Booking::query()->whereIn('status', $paidStatuses);
        $penaltyQuery = Penalty::query()->where('status', 'paid');

        if (! empty($filters['start_date'])) {
            $bookingQuery->whereDate('created_at', '>=', $filters['start_date']);
            $penaltyQuery->whereDate('paid_at', '>=', $filters['start_date']);
        }

        if (! empty($filters['end_date'])) {
            $bookingQuery->whereDate('created_at', '<=', $filters['end_date']);
            $penaltyQuery->whereDate('paid_at', '<=', $filters['end_date']);
        }

        $rentalSubtotal = (float) $bookingQuery->sum('rental_subtotal');
        $deliveryFeeTotal = (float) $bookingQuery->sum('delivery_fee');
        $penaltiesTotal = (float) $penaltyQuery->sum('amount');
        $totalRevenue = $rentalSubtotal + $deliveryFeeTotal + $penaltiesTotal;
        $totalTransactions = $bookingQuery->count();

        return [
            'rental_subtotal' => $rentalSubtotal,
            'delivery_fee_total' => $deliveryFeeTotal,
            'penalties_collected' => $penaltiesTotal,
            'gross_revenue' => $totalRevenue,
            'total_transactions' => $totalTransactions,
            'filter_period' => [
                'start_date' => $filters['start_date'] ?? null,
                'end_date' => $filters['end_date'] ?? null,
            ],
        ];
    }

    /**
     * Export Revenue Report as CSV string.
     *
     * @param  array<string, mixed>  $filters
     */
    public function exportRevenueCsv(array $filters): string
    {
        $report = $this->getRevenueReport($filters);

        $output = fopen('php://temp', 'r+');
        if (! $output) {
            return '';
        }

        fwrite($output, "\xEF\xBB\xBF");
        fputcsv($output, ['Laporan Pendapatan Camera Rental']);
        fputcsv($output, ['Periode', ($filters['start_date'] ?? 'Semua').' s/d '.($filters['end_date'] ?? 'Sekarang')]);
        fputcsv($output, []);
        fputcsv($output, ['Komponen', 'Nominal (IDR)']);
        fputcsv($output, ['Subtotal Sewa', $report['rental_subtotal']]);
        fputcsv($output, ['Biaya Pengantaran', $report['delivery_fee_total']]);
        fputcsv($output, ['Denda Terkumpul', $report['penalties_collected']]);
        fputcsv($output, ['Total Pendapatan Bersih', $report['gross_revenue']]);
        fputcsv($output, ['Jumlah Transaksi', $report['total_transactions']]);

        rewind($output);
        $csv = stream_get_contents($output);
        fclose($output);

        return $csv ?: '';
    }

    /**
     * Get Unit Utilization Report.
     *
     * @param  array<string, mixed>  $filters
     * @return list<array{camera_id: string, name: string, brand: string, total_units: int, rented_days_sum: int}>
     */
    public function getUnitUtilizationReport(array $filters): array
    {
        /** @var Collection<int, Camera> $cameras */
        $cameras = Camera::query()
            ->with(['units'])
            ->withSum('bookingItems as total_rental_days', 'total_days')
            ->get();

        $result = [];
        foreach ($cameras as $camera) {
            $result[] = [
                'camera_id' => $camera->id,
                'name' => $camera->name,
                'brand' => $camera->brand,
                'total_units' => $camera->units->count(),
                'rented_days_sum' => (int) ($camera->total_rental_days ?? 0),
            ];
        }

        return $result;
    }

    /**
     * Export Unit Utilization as CSV string.
     *
     * @param  array<string, mixed>  $filters
     */
    public function exportUnitUtilizationCsv(array $filters): string
    {
        $data = $this->getUnitUtilizationReport($filters);

        $output = fopen('php://temp', 'r+');
        if (! $output) {
            return '';
        }

        fwrite($output, "\xEF\xBB\xBF");
        fputcsv($output, ['Nama Kamera', 'Brand', 'Jumlah Unit', 'Total Hari Tersewa']);

        foreach ($data as $row) {
            $this->writeCsvRow($output, [
                $row['name'],
                $row['brand'],
                $row['total_units'],
                $row['rented_days_sum'],
            ]);
        }

        rewind($output);
        $csv = stream_get_contents($output);
        fclose($output);

        return $csv ?: '';
    }

    /**
     * Get Penalty Report.
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    public function getPenaltyReport(array $filters): array
    {
        $query = Penalty::query()->with(['booking', 'creator']);

        if (! empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['start_date'])) {
            $query->whereDate('created_at', '>=', $filters['start_date']);
        }

        if (! empty($filters['end_date'])) {
            $query->whereDate('created_at', '<=', $filters['end_date']);
        }

        $penalties = (clone $query)->orderByDesc('created_at')->limit(50)->get();

        $totalAmount = (float) (clone $query)->sum('amount');
        $paidAmount = (float) (clone $query)->where('status', 'paid')->sum('amount');
        $unpaidAmount = (float) (clone $query)->where('status', 'unpaid')->sum('amount');
        $waivedAmount = (float) (clone $query)->where('status', 'waived')->sum('amount');

        return [
            'summary' => [
                'total_amount' => $totalAmount,
                'paid_amount' => $paidAmount,
                'unpaid_amount' => $unpaidAmount,
                'waived_amount' => $waivedAmount,
                'count' => $query->count(),
            ],
            'items' => $penalties,
        ];
    }

    /**
     * Export Penalty Report as CSV.
     *
     * @param  array<string, mixed>  $filters
     */
    public function exportPenaltyCsv(array $filters): string
    {
        $report = $this->getPenaltyReport($filters);

        $output = fopen('php://temp', 'r+');
        if (! $output) {
            return '';
        }

        fwrite($output, "\xEF\xBB\xBF");
        fputcsv($output, ['ID Denda', 'Kode Booking', 'Tipe', 'Keterangan', 'Nominal (IDR)', 'Status', 'Tanggal']);

        foreach ($report['items'] as $penalty) {
            $this->writeCsvRow($output, [
                $penalty->id,
                $penalty->booking->booking_code ?? '',
                strtoupper($penalty->type),
                $penalty->description,
                $penalty->amount,
                strtoupper($penalty->status),
                $penalty->created_at?->format('Y-m-d H:i') ?? '',
            ]);
        }

        rewind($output);
        $csv = stream_get_contents($output);
        fclose($output);

        return $csv ?: '';
    }

    /**
     * Build base query for transactions report.
     *
     * @param  array<string, mixed>  $filters
     * @return Builder<Booking>
     */
    private function buildTransactionQuery(array $filters): Builder
    {
        $query = Booking::query()->with(['items', 'payment']);

        if (! empty($filters['start_date'])) {
            $query->whereDate('created_at', '>=', $filters['start_date']);
        }

        if (! empty($filters['end_date'])) {
            $query->whereDate('created_at', '<=', $filters['end_date']);
        }

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['fulfillment_method'])) {
            $query->where('fulfillment_method', $filters['fulfillment_method']);
        }

        return $query;
    }

    /**
     * Write a CSV row after neutralizing spreadsheet formula-injection prefixes.
     *
     * @param  resource  $handle
     * @param  list<mixed>  $row
     */
    private function writeCsvRow($handle, array $row): void
    {
        $safeRow = array_map(static function (mixed $cell): string|int|float {
            if (is_int($cell) || is_float($cell)) {
                return $cell;
            }
            $str = (string) $cell;
            if ($str !== '' && in_array($str[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
                return "'".$str;
            }

            return $str;
        }, $row);

        fputcsv($handle, $safeRow);
    }
}
