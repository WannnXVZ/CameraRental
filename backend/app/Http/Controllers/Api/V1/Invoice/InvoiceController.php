<?php

namespace App\Http\Controllers\Api\V1\Invoice;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\User;
use App\Services\InvoiceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class InvoiceController extends Controller
{
    /**
     * API-INV-01: List Customer Invoices
     */
    public function index(Request $request): JsonResponse
    {
        /** @var User $customer */
        $customer = $request->user();

        $invoices = Invoice::query()
            ->whereHas('booking', fn ($q) => $q->where('user_id', $customer->id))
            ->with('booking')
            ->orderByDesc('issued_at')
            ->paginate($request->integer('per_page', 15));

        return response()->json([
            'success' => true,
            'message' => 'Daftar invoice berhasil diambil.',
            'data' => $invoices->items(),
            'meta' => [
                'current_page' => $invoices->currentPage(),
                'last_page' => $invoices->lastPage(),
                'per_page' => $invoices->perPage(),
                'total' => $invoices->total(),
            ],
        ]);
    }

    /**
     * API-INV-02: Get Customer Invoice Detail
     */
    public function show(Request $request, string $id): JsonResponse
    {
        /** @var User $customer */
        $customer = $request->user();

        /** @var Invoice|null $invoice */
        $invoice = Invoice::query()
            ->whereHas('booking', fn ($q) => $q->where('user_id', $customer->id))
            ->with(['booking.items', 'booking.payment'])
            ->find($id);

        if (! $invoice) {
            return response()->json(['success' => false, 'message' => 'Invoice tidak ditemukan.'], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Detail invoice berhasil diambil.',
            'data' => $invoice,
        ]);
    }

    /**
     * API-INV-03: Download Invoice PDF
     */
    public function download(Request $request, string $id, InvoiceService $service): BinaryFileResponse|JsonResponse
    {
        /** @var User $customer */
        $customer = $request->user();

        /** @var Invoice|null $invoice */
        $invoice = Invoice::query()
            ->whereHas('booking', fn ($q) => $q->where('user_id', $customer->id))
            ->with(['booking.items'])
            ->find($id);

        if (! $invoice) {
            return response()->json(['success' => false, 'message' => 'Invoice tidak ditemukan.'], 404);
        }

        if (! $invoice->pdf_path || ! Storage::disk('local')->exists($invoice->pdf_path)) {
            $service->generatePdf($invoice);
            $invoice->refresh();
        }

        $filePath = Storage::disk('local')->path((string) $invoice->pdf_path);
        $fileName = str_replace(['/', '\\'], '_', $invoice->invoice_number).'.pdf';

        return response()->download($filePath, $fileName, [
            'Content-Type' => 'application/pdf',
        ]);
    }
}
