<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Services\AnalyticsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDashboardController extends Controller
{
    /**
     * API-ADS-01: Admin Dashboard KPI Summary Metrics
     */
    public function summary(AnalyticsService $service): JsonResponse
    {
        $metrics = $service->getSummaryMetrics();

        return response()->json([
            'success' => true,
            'message' => 'Ringkasan metrik dashboard admin berhasil dimuat.',
            'data' => $metrics,
        ]);
    }

    /**
     * API-ADS-02: Revenue Chart Timeseries Aggregation
     */
    public function revenueChart(Request $request, AnalyticsService $service): JsonResponse
    {
        $period = $request->string('period', '30d')->value();
        $chart = $service->getRevenueChart($period);

        return response()->json([
            'success' => true,
            'message' => 'Data grafik pendapatan berhasil dimuat.',
            'data' => $chart,
        ]);
    }

    /**
     * API-ADS-03: Popular Cameras & Unit Status Distribution
     */
    public function topCameras(Request $request, AnalyticsService $service): JsonResponse
    {
        $limit = $request->integer('limit', 5);
        $data = $service->getTopCamerasAndInventory($limit);

        return response()->json([
            'success' => true,
            'message' => 'Data kamera terpopuler dan utilisasi unit berhasil dimuat.',
            'data' => $data,
        ]);
    }
}
