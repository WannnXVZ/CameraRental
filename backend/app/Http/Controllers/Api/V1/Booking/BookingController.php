<?php

namespace App\Http\Controllers\Api\V1\Booking;

use App\Http\Controllers\Controller;
use App\Http\Requests\Booking\CancelBookingRequest;
use App\Http\Requests\Booking\CreateBookingRequest;
use App\Http\Requests\Booking\PreviewBookingRequest;
use App\Models\Booking;
use App\Models\User;
use App\Services\BookingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    /**
     * API-BKG-01: Preview Price Calculation Before Booking
     */
    public function preview(PreviewBookingRequest $request, BookingService $bookingService): JsonResponse
    {
        $validated = $request->validated();
        $pricing = $bookingService->calculatePricing(
            $validated['items'],
            $validated['fulfillment_method']
        );

        return response()->json([
            'success' => true,
            'message' => 'Kalkulasi harga sewa berhasil dihitung.',
            'data' => $pricing,
        ]);
    }

    /**
     * API-BKG-02: Checkout and Create Booking (Transactional Anti Double-Booking)
     */
    public function store(CreateBookingRequest $request, BookingService $bookingService): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $idempotencyKey = $request->header('Idempotency-Key') ?? $request->string('idempotency_key')->value();

        $booking = $bookingService->createBooking(
            $user,
            $request->validated(),
            $idempotencyKey
        );

        $status = $booking->wasRecentlyCreated ? 201 : 200;

        return response()->json([
            'success' => true,
            'message' => $booking->wasRecentlyCreated
                ? 'Pemesanan sewa berhasil dibuat. Silakan lakukan pembayaran sebelum batas waktu.'
                : 'Pemesanan sewa sebelumnya berhasil diambil (idempotent).',
            'data' => $booking,
        ], $status);
    }

    /**
     * API-BKG-03: Customer Booking List
     */
    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $query = $user->bookings()
            ->with(['items.camera.primaryImage', 'payment'])
            ->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        $bookings = $query->paginate($request->integer('per_page', 10));

        return response()->json([
            'success' => true,
            'message' => 'Riwayat pemesanan berhasil diambil.',
            'data' => $bookings->items(),
            'meta' => [
                'current_page' => $bookings->currentPage(),
                'last_page' => $bookings->lastPage(),
                'per_page' => $bookings->perPage(),
                'total' => $bookings->total(),
            ],
        ]);
    }

    /**
     * API-BKG-04: Customer Booking Detail
     */
    public function show(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var Booking|null $booking */
        $booking = $user->bookings()
            ->with([
                'items.camera.primaryImage',
                'items.itemUnits',
                'payment.paymentMethod',
                'payment.proofs',
                'documents.guaranteeDocumentType',
                'statusHistories',
                'fulfillments',
                'rentalReturn.items',
                'penalties',
            ])
            ->find($id);

        if (! $booking) {
            return response()->json([
                'success' => false,
                'message' => 'Data pemesanan tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Detail pemesanan berhasil diambil.',
            'data' => $booking,
        ]);
    }

    /**
     * API-BKG-05: Customer Cancel Booking
     */
    public function cancel(CancelBookingRequest $request, string $id, BookingService $bookingService): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var Booking|null $booking */
        $booking = $user->bookings()->with(['items', 'payment'])->find($id);
        if (! $booking) {
            return response()->json([
                'success' => false,
                'message' => 'Data pemesanan tidak ditemukan.',
            ], 404);
        }

        $reason = (string) $request->string('reason');
        $cancelled = $bookingService->cancelBooking($booking, $user, $reason, 'customer');

        return response()->json([
            'success' => true,
            'message' => 'Pemesanan berhasil dibatalkan dan unit kamera telah dilepaskan.',
            'data' => $cancelled,
        ]);
    }
}
