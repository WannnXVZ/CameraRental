<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Fulfillment\ScheduleFulfillmentRequest;
use App\Http\Requests\Handover\HandoverRequest;
use App\Http\Requests\Handover\SwapUnitRequest;
use App\Models\Booking;
use App\Models\User;
use App\Services\HandoverReturnService;
use Illuminate\Http\JsonResponse;

class AdminHandoverController extends Controller
{
    /**
     * API-BKG-07 / API-ABK-06: Schedule Outbound Fulfillment (Pickup or Delivery)
     */
    public function schedule(ScheduleFulfillmentRequest $request, string $bookingId, HandoverReturnService $service): JsonResponse
    {
        /** @var Booking|null $booking */
        $booking = Booking::query()->find($bookingId);
        if (! $booking) {
            return response()->json(['success' => false, 'message' => 'Pesanan tidak ditemukan.'], 404);
        }

        $fulfillment = $service->scheduleFulfillment($booking, $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Jadwal serah-terima unit berhasil disimpan.',
            'data' => $fulfillment,
        ]);
    }

    /**
     * API-ABK-04: Swap Physical Unit Before Handover
     */
    public function swap(SwapUnitRequest $request, string $bookingId, HandoverReturnService $service): JsonResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        /** @var Booking|null $booking */
        $booking = Booking::query()->find($bookingId);
        if (! $booking) {
            return response()->json(['success' => false, 'message' => 'Pesanan tidak ditemukan.'], 404);
        }

        $validated = $request->validated();
        $swapped = $service->swapUnit(
            $booking,
            (string) $validated['booking_item_unit_id'],
            (string) $validated['new_camera_unit_id'],
            $admin,
            (string) $validated['reason']
        );

        return response()->json([
            'success' => true,
            'message' => 'Unit fisik berhasil ditukar dengan unit pengganti yang tersedia.',
            'data' => $swapped,
        ]);
    }

    /**
     * API-ABK-05: Complete Handover and Transition Booking to Ongoing
     */
    public function complete(HandoverRequest $request, string $bookingId, HandoverReturnService $service): JsonResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        /** @var Booking|null $booking */
        $booking = Booking::query()->find($bookingId);
        if (! $booking) {
            return response()->json(['success' => false, 'message' => 'Pesanan tidak ditemukan.'], 404);
        }

        $validated = $request->validated();
        $booking = $service->completeHandover(
            $booking,
            $admin,
            $validated['items'],
            $validated['proof_path'] ?? null
        );

        return response()->json([
            'success' => true,
            'message' => 'Serah-terima unit berhasil dikonfirmasi. Status pesanan berubah menjadi ongoing.',
            'data' => $booking,
        ]);
    }
}
