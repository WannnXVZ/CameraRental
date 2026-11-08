<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\BookingDocument;
use App\Models\BookingItemUnit;
use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\Payment;
use App\Models\Penalty;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class AnalyticsService
{
    /**
     * Get KPI Summary Metrics for Admin Dashboard.
     *
     * @return array<string, mixed>
     */
    public function getSummaryMetrics(): array
    {
        $today = Carbon::today()->toDateString();
        $thisMonth = Carbon::today()->startOfMonth();

        // Revenue metrics
        $paidStatuses = ['confirmed', 'ongoing', 'completed'];

        $revenueAllTime = (float) Booking::query()
            ->whereIn('status', $paidStatuses)
            ->sum('total_amount');

        $revenueThisMonth = (float) Booking::query()
            ->whereIn('status', $paidStatuses)
            ->where('created_at', '>=', $thisMonth)
            ->sum('total_amount');

        $revenueToday = (float) Booking::query()
            ->whereIn('status', $paidStatuses)
            ->whereDate('created_at', $today)
            ->sum('total_amount');

        // Ongoing rentals
        $activeRentalsCount = Booking::query()
            ->where('status', 'ongoing')
            ->count();

        // Pending action queues
        $pendingPaymentCount = Booking::query()
            ->where('status', 'pending_payment')
            ->count();

        $pendingPaymentVerificationCount = Payment::query()
            ->where('status', 'submitted')
            ->count();

        $pendingDocumentVerificationCount = BookingDocument::query()
            ->where('status', 'pending')
            ->count();

        // Returns metrics
        $returnsDueTodayCount = Booking::query()
            ->where('status', 'ongoing')
            ->whereDate('end_date', $today)
            ->count();

        $overdueReturnsCount = Booking::query()
            ->where('status', 'ongoing')
            ->whereDate('end_date', '<', $today)
            ->count();

        // Units utilization
        $totalUnits = CameraUnit::query()->count();
        $rentedUnits = BookingItemUnit::query()
            ->whereDate('start_date', '<=', $today)
            ->whereDate('end_date', '>=', $today)
            ->whereNull('released_at')
            ->count();

        $maintenanceUnits = CameraUnit::query()
            ->where('operational_status', 'maintenance')
            ->count();

        $utilizationRate = $totalUnits > 0 ? round(($rentedUnits / $totalUnits) * 100, 1) : 0.0;

        return [
            'revenue' => [
                'all_time' => $revenueAllTime,
                'this_month' => $revenueThisMonth,
                'today' => $revenueToday,
            ],
            'active_rentals' => $activeRentalsCount,
            'pending_actions' => [
                'pending_payment' => $pendingPaymentCount,
                'pending_payment_verification' => $pendingPaymentVerificationCount,
                'pending_document_verification' => $pendingDocumentVerificationCount,
            ],
            'returns' => [
                'due_today' => $returnsDueTodayCount,
                'overdue' => $overdueReturnsCount,
            ],
            'inventory' => [
                'total_units' => $totalUnits,
                'rented_units' => $rentedUnits,
                'maintenance_units' => $maintenanceUnits,
                'utilization_rate' => $utilizationRate,
            ],
        ];
    }

    /**
     * Get Revenue Chart Timeseries Aggregation.
     *
     * @return list<array{date: string, rental: float, delivery: float, penalties: float, total: float}>
     */
    public function getRevenueChart(string $period = '30d'): array
    {
        $days = match ($period) {
            '7d' => 7,
            '14d' => 14,
            default => 30,
        };

        $result = [];
        $paidStatuses = ['confirmed', 'ongoing', 'completed'];

        for ($i = $days - 1; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i)->toDateString();

            $rentalSubtotal = (float) Booking::query()
                ->whereIn('status', $paidStatuses)
                ->whereDate('created_at', $date)
                ->sum('rental_subtotal');

            $deliveryFee = (float) Booking::query()
                ->whereIn('status', $paidStatuses)
                ->whereDate('created_at', $date)
                ->sum('delivery_fee');

            $penalties = (float) Penalty::query()
                ->where('status', 'paid')
                ->whereDate('paid_at', $date)
                ->sum('amount');

            $total = $rentalSubtotal + $deliveryFee + $penalties;

            $result[] = [
                'date' => $date,
                'rental' => $rentalSubtotal,
                'delivery' => $deliveryFee,
                'penalties' => $penalties,
                'total' => $total,
            ];
        }

        return $result;
    }

    /**
     * Get Popular Cameras & Unit Status Distribution.
     *
     * @return array<string, mixed>
     */
    public function getTopCamerasAndInventory(int $limit = 5): array
    {
        /** @var Collection<int, Camera> $topCameras */
        $topCameras = Camera::query()
            ->withCount(['bookingItems'])
            ->with(['category:id,name', 'primaryImage'])
            ->orderByDesc('booking_items_count')
            ->limit($limit)
            ->get();

        $statusCounts = CameraUnit::query()
            ->select('operational_status', DB::raw('count(*) as count'))
            ->groupBy('operational_status')
            ->pluck('count', 'operational_status')
            ->all();

        return [
            'top_cameras' => $topCameras,
            'unit_status_breakdown' => [
                'active' => (int) ($statusCounts['active'] ?? 0),
                'maintenance' => (int) ($statusCounts['maintenance'] ?? 0),
                'damaged' => (int) ($statusCounts['damaged'] ?? 0),
                'lost' => (int) ($statusCounts['lost'] ?? 0),
            ],
        ];
    }
}
