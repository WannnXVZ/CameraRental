<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Document\VerifyDocumentRequest;
use App\Http\Requests\Payment\VerifyPaymentRequest;
use App\Models\Booking;
use App\Models\BookingDocument;
use App\Models\Payment;
use App\Models\User;
use App\Services\BookingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminBookingController extends Controller
{
    /**
     * API-ABK-01: List All Bookings (Admin)
     */
    public function index(Request $request): JsonResponse
    {
        $query = Booking::query()
            ->with(['items.camera', 'payment.latestProof', 'user'])
            ->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('search')) {
            $search = '%'.(string) $request->string('search').'%';
            $like = DB::connection()->getDriverName() === 'pgsql' ? 'ilike' : 'like';
            $query->where(function ($q) use ($search, $like): void {
                $q->where('booking_code', $like, $search)
                    ->orWhere('customer_name', $like, $search)
                    ->orWhere('customer_email', $like, $search);
            });
        }

        $perPage = $request->integer('per_page', 20);
        $paginated = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar transaksi booking berhasil diambil.',
            'data' => $paginated->items(),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    /**
     * API-ABK-02: Booking Detail (Admin)
     */
    public function show(string $id): JsonResponse
    {
        /** @var Booking|null $booking */
        $booking = Booking::query()
            ->with([
                'user',
                'items.camera',
                'items.itemUnits.cameraUnit',
                'payment.paymentMethod',
                'payment.proofs.reviewer',
                'documents.guaranteeDocumentType',
                'documents.verifier',
                'statusHistories.actor',
            ])
            ->find($id);

        if (! $booking) {
            return response()->json(['success' => false, 'message' => 'Pemesanan tidak ditemukan.'], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Detail pemesanan berhasil diambil.',
            'data' => $booking,
        ]);
    }

    /**
     * API-ABK-11: Verify or Reject Guarantee Document
     */
    public function verifyDocument(VerifyDocumentRequest $request, string $documentId, BookingService $bookingService): JsonResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        /** @var BookingDocument|null $document */
        $document = BookingDocument::query()->with('booking.payment')->find($documentId);
        if (! $document) {
            return response()->json(['success' => false, 'message' => 'Dokumen jaminan tidak ditemukan.'], 404);
        }

        $status = (string) $request->string('status');
        $rejectionReason = $request->string('rejection_reason')->value();

        DB::transaction(function () use ($document, $status, $rejectionReason, $admin): void {
            $document->update([
                'status' => $status,
                'rejection_reason' => $status === 'rejected' ? $rejectionReason : null,
                'verified_by' => $admin->id,
                'verified_at' => now(),
            ]);
        });

        // Trigger auto confirmation check if document is approved
        if ($status === 'verified') {
            $bookingService->checkAndTransitionConfirmation($document->booking);
        }

        return response()->json([
            'success' => true,
            'message' => "Dokumen jaminan berhasil di-{$status}.",
            'data' => $document->fresh(['guaranteeDocumentType', 'verifier', 'booking']),
        ]);
    }

    /**
     * API-APY-06: Verify or Reject Payment Transfer
     */
    public function verifyPayment(VerifyPaymentRequest $request, string $paymentId, BookingService $bookingService): JsonResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        /** @var Payment|null $payment */
        $payment = Payment::query()->with('booking.documents')->find($paymentId);
        if (! $payment) {
            return response()->json(['success' => false, 'message' => 'Data tagihan pembayaran tidak ditemukan.'], 404);
        }

        $status = (string) $request->string('status');
        $rejectionReason = $request->string('rejection_reason')->value();

        DB::transaction(function () use ($payment, $status, $rejectionReason, $admin): void {
            $payment->update([
                'status' => $status,
                'rejection_reason' => $status === 'rejected' ? $rejectionReason : null,
                'verified_by' => $admin->id,
                'verified_at' => now(),
            ]);

            // If rejected, set booking back to pending_payment
            if ($status === 'rejected' && $payment->booking->status === 'pending_verification') {
                $payment->booking->update(['status' => 'pending_payment']);
            }
        });

        // Trigger auto confirmation check if payment is approved
        if ($status === 'verified') {
            $bookingService->checkAndTransitionConfirmation($payment->booking);
        }

        return response()->json([
            'success' => true,
            'message' => "Pembayaran berhasil di-{$status}.",
            'data' => $payment->fresh(['paymentMethod', 'verifier', 'booking']),
        ]);
    }
}
