<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Invoice\VoidInvoiceRequest;
use App\Models\Booking;
use App\Models\Invoice;
use App\Models\User;
use App\Services\InvoiceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class AdminInvoiceController extends Controller
{
    /**
     * API-APY-11: List All Invoices
     */
    public function index(Request $request): JsonResponse
    {
        $query = Invoice::query()->with(['booking']);

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }

        if ($request->filled('search')) {
            $search = '%'.$request->string('search').'%';
            $query->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', $search)
                    ->orWhereHas('booking', fn ($b) => $b->where('customer_name', 'like', $search)->orWhere('booking_code', 'like', $search));
            });
        }

        $invoices = $query->orderByDesc('issued_at')->paginate($request->integer('per_page', 15));

        return response()->json([
            'success' => true,
            'message' => 'Daftar invoice admin berhasil diambil.',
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
     * API-APY-12: Get Admin Invoice Detail
     */
    public function show(string $id): JsonResponse
    {
        /** @var Invoice|null $invoice */
        $invoice = Invoice::query()->with(['booking.items', 'booking.penalties', 'booking.payment'])->find($id);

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
     * API-APY-13: Generate Invoice for Booking
     */
    public function generate(string $bookingId, InvoiceService $service): JsonResponse
    {
        /** @var Booking|null $booking */
        $booking = Booking::query()->find($bookingId);

        if (! $booking) {
            return response()->json(['success' => false, 'message' => 'Pesanan tidak ditemukan.'], 404);
        }

        $invoice = $service->generateInvoice($booking);

        return response()->json([
            'success' => true,
            'message' => 'Invoice berhasil diterbitkan.',
            'data' => $invoice->load('booking.items'),
        ], 201);
    }

    /**
     * API-APY-14: Void Invoice
     */
    public function void(VoidInvoiceRequest $request, string $id, InvoiceService $service): JsonResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        /** @var Invoice|null $invoice */
        $invoice = Invoice::query()->find($id);

        if (! $invoice) {
            return response()->json(['success' => false, 'message' => 'Invoice tidak ditemukan.'], 404);
        }

        $reason = (string) $request->string('reason');
        $voided = $service->voidInvoice($invoice, $reason, $admin);

        return response()->json([
            'success' => true,
            'message' => 'Invoice berhasil dibatalkan (void).',
            'data' => $voided,
        ]);
    }

    /**
     * Download Invoice PDF as Admin
     */
    public function download(string $id, InvoiceService $service): BinaryFileResponse|JsonResponse
    {
        /** @var Invoice|null $invoice */
        $invoice = Invoice::query()->with(['booking.items'])->find($id);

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
