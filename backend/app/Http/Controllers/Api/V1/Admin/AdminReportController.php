<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminReportController extends Controller
{
    /**
     * API-RPT-01: Transaction Report Paginated
     */
    public function transactions(Request $request, ReportService $service): JsonResponse
    {
        $filters = $request->only(['start_date', 'end_date', 'status', 'fulfillment_method']);
        $perPage = $request->integer('per_page', 15);

        $report = $service->getTransactionReport($filters, $perPage);

        return response()->json([
            'success' => true,
            'message' => 'Laporan transaksi berhasil dimuat.',
            'data' => $report->items(),
            'meta' => [
                'current_page' => $report->currentPage(),
                'last_page' => $report->lastPage(),
                'per_page' => $report->perPage(),
                'total' => $report->total(),
            ],
        ]);
    }

    /**
     * API-RPT-02: Export Transactions CSV
     */
    public function exportTransactions(Request $request, ReportService $service): Response
    {
        $filters = $request->only(['start_date', 'end_date', 'status', 'fulfillment_method']);
        $csv = $service->exportTransactionCsv($filters);

        $fileName = 'laporan-transaksi-'.now()->format('YmdHis').'.csv';

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$fileName}\"",
        ]);
    }

    /**
     * API-RPT-03: Revenue Report
     */
    public function revenue(Request $request, ReportService $service): JsonResponse
    {
        $filters = $request->only(['start_date', 'end_date']);
        $report = $service->getRevenueReport($filters);

        return response()->json([
            'success' => true,
            'message' => 'Laporan pendapatan berhasil dimuat.',
            'data' => $report,
        ]);
    }

    /**
     * API-RPT-04: Export Revenue CSV
     */
    public function exportRevenue(Request $request, ReportService $service): Response
    {
        $filters = $request->only(['start_date', 'end_date']);
        $csv = $service->exportRevenueCsv($filters);

        $fileName = 'laporan-pendapatan-'.now()->format('YmdHis').'.csv';

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$fileName}\"",
        ]);
    }

    /**
     * API-RPT-05: Unit Utilization Report
     */
    public function utilization(Request $request, ReportService $service): JsonResponse
    {
        $filters = $request->only(['start_date', 'end_date']);
        $report = $service->getUnitUtilizationReport($filters);

        return response()->json([
            'success' => true,
            'message' => 'Laporan utilisasi unit berhasil dimuat.',
            'data' => $report,
        ]);
    }

    /**
     * API-RPT-06: Export Unit Utilization CSV
     */
    public function exportUtilization(Request $request, ReportService $service): Response
    {
        $filters = $request->only(['start_date', 'end_date']);
        $csv = $service->exportUnitUtilizationCsv($filters);

        $fileName = 'laporan-utilisasi-unit-'.now()->format('YmdHis').'.csv';

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$fileName}\"",
        ]);
    }

    /**
     * API-RPT-07: Penalty Report
     */
    public function penalties(Request $request, ReportService $service): JsonResponse
    {
        $filters = $request->only(['type', 'status', 'start_date', 'end_date']);
        $report = $service->getPenaltyReport($filters);

        return response()->json([
            'success' => true,
            'message' => 'Laporan denda berhasil dimuat.',
            'data' => $report,
        ]);
    }

    /**
     * API-RPT-08: Export Penalty CSV
     */
    public function exportPenalties(Request $request, ReportService $service): Response
    {
        $filters = $request->only(['type', 'status', 'start_date', 'end_date']);
        $csv = $service->exportPenaltyCsv($filters);

        $fileName = 'laporan-denda-'.now()->format('YmdHis').'.csv';

        return response($csv, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$fileName}\"",
        ]);
    }
}
