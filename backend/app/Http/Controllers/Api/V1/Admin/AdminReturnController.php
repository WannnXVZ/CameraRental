<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Penalty\UpdatePenaltyRequest;
use App\Http\Requests\ReturnInspection\InspectItemRequest;
use App\Http\Requests\ReturnInspection\ReceiveReturnRequest;
use App\Models\Booking;
use App\Models\BookingItemUnit;
use App\Models\Penalty;
use App\Models\RentalReturn;
use App\Models\User;
use App\Services\HandoverReturnService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminReturnController extends Controller
{
    /**
     * API-ARN-01: Start Return Reception and Set Status to Inspecting
     */
    public function receive(ReceiveReturnRequest $request, string $bookingId, HandoverReturnService $service): JsonResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        /** @var Booking|null $booking */
        $booking = Booking::query()->find($bookingId);
        if (! $booking) {
            return response()->json(['success' => false, 'message' => 'Pesanan tidak ditemukan.'], 404);
        }

        $notes = $request->string('notes')->value();
        $return = $service->receiveReturn($booking, $admin, $notes);

        return response()->json([
            'success' => true,
            'message' => 'Penerimaan unit sewa berhasil dicatat. Status pengembalian menjadi inspecting.',
            'data' => $return,
        ]);
    }

    /**
     * API-ARN-04: Inspect Individual Unit, Calculate Late Days, and Apply Penalties
     */
    public function inspectItem(InspectItemRequest $request, string $bookingId, HandoverReturnService $service): JsonResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        /** @var Booking|null $booking */
        $booking = Booking::query()->with('rentalReturn')->find($bookingId);
        if (! $booking) {
            return response()->json(['success' => false, 'message' => 'Pesanan tidak ditemukan.'], 404);
        }

        /** @var RentalReturn|null $rentalReturn */
        $rentalReturn = $booking->rentalReturn;
        if (! $rentalReturn) {
            return response()->json(['success' => false, 'message' => 'Proses pengembalian belum dimulai. Silakan catat penerimaan fisik terlebih dahulu.'], 422);
        }

        $validated = $request->validated();
        /** @var BookingItemUnit|null $itemUnit */
        $itemUnit = BookingItemUnit::query()
            ->whereHas('bookingItem', fn ($q) => $q->where('booking_id', $booking->id))
            ->find($validated['booking_item_unit_id']);

        if (! $itemUnit) {
            return response()->json(['success' => false, 'message' => 'Unit fisik pesanan tidak ditemukan.'], 404);
        }

        $returnItem = $service->inspectReturnItem($rentalReturn, $itemUnit, $admin, $validated);

        return response()->json([
            'success' => true,
            'message' => 'Pemeriksaan kondisi unit fisik berhasil disimpan.',
            'data' => $returnItem->load(['penalties', 'bookingItemUnit.cameraUnit']),
        ]);
    }

    /**
     * API-ARN-06: Complete Return Inspection, Release All Units, and Transition Booking to Completed
     */
    public function complete(Request $request, string $bookingId, HandoverReturnService $service): JsonResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        /** @var Booking|null $booking */
        $booking = Booking::query()->find($bookingId);
        if (! $booking) {
            return response()->json(['success' => false, 'message' => 'Pesanan tidak ditemukan.'], 404);
        }

        $completedBooking = $service->completeReturn($booking, $admin);

        return response()->json([
            'success' => true,
            'message' => 'Pengembalian unit tuntas. Seluruh unit kamera telah dilepaskan dan status pesanan menjadi completed.',
            'data' => $completedBooking,
        ]);
    }

    /**
     * API-ARN-07: List All Penalties for a Booking
     */
    public function listPenalties(Request $request, string $bookingId): JsonResponse
    {
        /** @var Booking|null $booking */
        $booking = Booking::query()->find($bookingId);
        if (! $booking) {
            return response()->json(['success' => false, 'message' => 'Pesanan tidak ditemukan.'], 404);
        }

        $penalties = $booking->penalties()
            ->with(['creator', 'returnItem.bookingItemUnit'])
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar tagihan denda berhasil diambil.',
            'data' => $penalties,
        ]);
    }

    /**
     * API-ARN-08: Update Penalty Status (Mark as Paid or Waived)
     */
    public function updatePenalty(UpdatePenaltyRequest $request, string $penaltyId, HandoverReturnService $service): JsonResponse
    {
        /** @var User $admin */
        $admin = $request->user();

        /** @var Penalty|null $penalty */
        $penalty = Penalty::query()->find($penaltyId);
        if (! $penalty) {
            return response()->json(['success' => false, 'message' => 'Data denda tidak ditemukan.'], 404);
        }

        $status = (string) $request->string('status');
        $updated = $service->managePenalty($penalty, $status, $admin);

        return response()->json([
            'success' => true,
            'message' => "Status denda berhasil diubah menjadi {$status}.",
            'data' => $updated,
        ]);
    }
}
