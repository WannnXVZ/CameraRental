<?php

namespace App\Http\Controllers\Api\V1\Booking;

use App\Http\Controllers\Controller;
use App\Http\Requests\Payment\UploadPaymentProofRequest;
use App\Models\Booking;
use App\Models\BookingStatusHistory;
use App\Models\Payment;
use App\Models\PaymentMethod;
use App\Models\PaymentProof;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    /**
     * API-PAY-01: List Active Payment Methods
     */
    public function methods(): JsonResponse
    {
        $methods = PaymentMethod::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar metode pembayaran berhasil diambil.',
            'data' => $methods,
        ]);
    }

    /**
     * API-PAY-02: Upload Payment Transfer Proof
     */
    public function uploadProof(UploadPaymentProofRequest $request, string $bookingId): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var Booking|null $booking */
        $booking = $user->bookings()->with('payment')->find($bookingId);
        if (! $booking) {
            return response()->json(['success' => false, 'message' => 'Pemesanan tidak ditemukan.'], 404);
        }

        /** @var Payment|null $payment */
        $payment = $booking->payment;
        if (! $payment) {
            return response()->json(['success' => false, 'message' => 'Data tagihan pembayaran tidak ditemukan.'], 404);
        }

        if ($payment->status === 'verified') {
            return response()->json(['success' => false, 'message' => 'Pembayaran pesanan ini sudah diverifikasi sebelumnya.'], 422);
        }

        $file = $request->file('file');
        if (! $file || ! $file->isValid()) {
            return response()->json(['success' => false, 'message' => 'Berkas bukti transfer tidak valid.'], 422);
        }

        $fileHash = hash_file('sha256', $file->getRealPath());
        $storedPath = $file->store("payment-proofs/{$payment->id}", 'local');

        $proof = DB::transaction(function () use ($booking, $payment, $file, $fileHash, $storedPath, $request, $user) {
            /** @var PaymentProof $paymentProof */
            $paymentProof = PaymentProof::query()->create([
                'payment_id' => $payment->id,
                'storage_path' => $storedPath,
                'original_filename' => $file->getClientOriginalName(),
                'mime_type' => (string) $file->getMimeType(),
                'size_bytes' => $file->getSize(),
                'file_hash' => (string) $fileHash,
                'transfer_amount' => $request->float('transfer_amount'),
                'transfer_date' => $request->string('transfer_date'),
                'sender_name' => $request->string('sender_name'),
                'sender_bank' => $request->string('sender_bank'),
                'note' => $request->string('note'),
                'review_status' => 'pending',
            ]);

            // Transition payment status to submitted
            $payment->update([
                'status' => 'submitted',
                'submitted_at' => now(),
            ]);

            // Transition booking status to pending_verification if currently pending_payment
            if ($booking->status === 'pending_payment') {
                $fromStatus = $booking->status;
                $booking->update(['status' => 'pending_verification']);

                BookingStatusHistory::query()->create([
                    'booking_id' => $booking->id,
                    'from_status' => $fromStatus,
                    'to_status' => 'pending_verification',
                    'actor_type' => 'customer',
                    'actor_id' => $user->id,
                    'reason' => 'Bukti pembayaran berhasil diunggah oleh pelanggan.',
                    'created_at' => now(),
                ]);
            }

            return $paymentProof;
        });

        return response()->json([
            'success' => true,
            'message' => 'Bukti transfer berhasil diunggah. Menunggu verifikasi admin.',
            'data' => $proof,
        ], 201);
    }
}
