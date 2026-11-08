<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\BookingItemUnit;
use App\Models\BookingStatusHistory;
use App\Models\CameraUnit;
use App\Models\Fulfillment;
use App\Models\Penalty;
use App\Models\RentalReturn;
use App\Models\ReturnItem;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\HttpException;

class HandoverReturnService
{
    /**
     * Schedule fulfillment (outbound pickup or delivery) for a confirmed booking.
     *
     * @param  array<string, mixed>  $data
     */
    public function scheduleFulfillment(Booking $booking, array $data): Fulfillment
    {
        if ($booking->status !== 'confirmed') {
            throw new HttpException(422, 'Jadwal serah-terima hanya dapat diatur untuk pesanan berstatus confirmed.');
        }

        /** @var Fulfillment $fulfillment */
        $fulfillment = Fulfillment::query()->updateOrCreate(
            [
                'booking_id' => $booking->id,
                'direction' => 'outbound',
            ],
            [
                'method' => $data['method'] ?? $booking->fulfillment_method,
                'status' => 'scheduled',
                'scheduled_at' => $data['scheduled_at'] ?? now()->addDay()->setHour(9)->setMinute(0),
                'address_snapshot' => $booking->delivery_address_snapshot,
                'fee' => $booking->delivery_fee,
                'courier_name' => $data['courier_name'] ?? null,
                'courier_phone' => $data['courier_phone'] ?? null,
                'notes' => $data['notes'] ?? null,
            ]
        );

        return $fulfillment;
    }

    /**
     * Swap physical unit with another available unit of the same camera model before handover.
     */
    public function swapUnit(Booking $booking, string $bookingItemUnitId, string $newCameraUnitId, User $admin, string $reason): BookingItemUnit
    {
        if ($booking->status !== 'confirmed') {
            throw new HttpException(422, 'Penggantian unit hanya dapat dilakukan saat pesanan berstatus confirmed.');
        }

        /** @var BookingItemUnit|null $itemUnit */
        $itemUnit = BookingItemUnit::query()
            ->whereHas('bookingItem', fn ($q) => $q->where('booking_id', $booking->id))
            ->find($bookingItemUnitId);

        if (! $itemUnit) {
            throw new HttpException(404, 'Alokasi unit pesanan tidak ditemukan.');
        }

        $bookingItem = $itemUnit->bookingItem;

        /** @var CameraUnit|null $newUnit */
        $newUnit = CameraUnit::query()->find($newCameraUnitId);
        if (! $newUnit) {
            throw new HttpException(404, 'Unit kamera pengganti tidak ditemukan.');
        }

        if ($newUnit->camera_id !== $bookingItem->camera_id) {
            throw new HttpException(422, 'Unit pengganti harus merupakan model kamera yang sama.');
        }

        if ($newUnit->operational_status !== 'active') {
            throw new HttpException(422, 'Unit pengganti tidak dalam status operasional aktif.');
        }

        $startDate = $itemUnit->start_date->toDateString();
        $endDate = $itemUnit->end_date->toDateString();

        // Check if newUnit is available during this period
        $isAvailable = CameraUnit::query()
            ->where('id', $newUnit->id)
            ->where('operational_status', 'active')
            ->whereDoesntHave('maintenances', function (Builder $query) use ($startDate, $endDate): void {
                $query->whereIn('status', ['scheduled', 'in_progress'])
                    ->where('start_date', '<=', $endDate)
                    ->where('end_date', '>=', $startDate);
            })
            ->whereDoesntHave('bookingItemUnits', function (Builder $query) use ($startDate, $endDate, $itemUnit): void {
                $query->where('id', '!=', $itemUnit->id)
                    ->whereNull('released_at')
                    ->where('start_date', '<=', $endDate)
                    ->where('end_date', '>=', $startDate);
            })
            ->exists();

        if (! $isAvailable) {
            throw new HttpException(409, 'Unit kamera pengganti sedang tidak tersedia pada rentang tanggal sewa ini.');
        }

        DB::transaction(function () use ($itemUnit, $newUnit, $booking, $admin, $reason): void {
            $oldUnitCode = $itemUnit->unit_code_snapshot;

            $itemUnit->update([
                'camera_unit_id' => $newUnit->id,
                'unit_code_snapshot' => $newUnit->unit_code,
            ]);

            BookingStatusHistory::query()->create([
                'booking_id' => $booking->id,
                'from_status' => $booking->status,
                'to_status' => $booking->status,
                'actor_type' => 'admin',
                'actor_id' => $admin->id,
                'reason' => "Penggantian unit fisik: {$oldUnitCode} diganti menjadi {$newUnit->unit_code}. Alasan: {$reason}",
                'created_at' => now(),
            ]);
        });

        return $itemUnit->fresh(['cameraUnit']);
    }

    /**
     * Handover physical items to customer and transition booking status to 'ongoing'.
     *
     * @param  list<array{booking_item_unit_id: string, notes?: string|null}>  $itemsData
     */
    public function completeHandover(Booking $booking, User $admin, array $itemsData, ?string $proofPath = null): Booking
    {
        if ($booking->status !== 'confirmed') {
            throw new HttpException(422, 'Serah-terima unit hanya dapat diproses untuk pesanan berstatus confirmed.');
        }

        return DB::transaction(function () use ($booking, $admin, $itemsData, $proofPath) {
            $handoverTime = now();

            foreach ($itemsData as $itemData) {
                BookingItemUnit::query()
                    ->where('id', $itemData['booking_item_unit_id'])
                    ->update([
                        'handed_over_at' => $handoverTime,
                        'handover_condition_notes' => $itemData['notes'] ?? 'Kondisi awal optik & sensor prima.',
                    ]);
            }

            // Update or create outbound fulfillment
            Fulfillment::query()->updateOrCreate(
                [
                    'booking_id' => $booking->id,
                    'direction' => 'outbound',
                ],
                [
                    'method' => $booking->fulfillment_method,
                    'status' => 'completed',
                    'completed_at' => $handoverTime,
                    'proof_path' => $proofPath,
                ]
            );

            // Transition booking status to 'ongoing'
            $booking->update([
                'status' => 'ongoing',
            ]);

            BookingStatusHistory::query()->create([
                'booking_id' => $booking->id,
                'from_status' => 'confirmed',
                'to_status' => 'ongoing',
                'actor_type' => 'admin',
                'actor_id' => $admin->id,
                'reason' => 'Unit kamera berhasil diserahterimakan kepada pelanggan. Masa sewa dimulai.',
                'created_at' => $handoverTime,
            ]);

            return $booking->fresh(['items.itemUnits', 'fulfillments']);
        });
    }

    /**
     * Start the return reception process and transition return status to 'inspecting'.
     */
    public function receiveReturn(Booking $booking, User $admin, ?string $notes = null): RentalReturn
    {
        if ($booking->status !== 'ongoing') {
            throw new HttpException(422, 'Penerimaan pengembalian hanya berlaku untuk pesanan berstatus ongoing.');
        }

        /** @var RentalReturn $rentalReturn */
        $rentalReturn = RentalReturn::query()->firstOrCreate(
            ['booking_id' => $booking->id],
            [
                'status' => 'inspecting',
                'received_at' => now(),
                'received_by' => $admin->id,
                'notes' => $notes,
            ]
        );

        if ($rentalReturn->status === 'pending') {
            $rentalReturn->update([
                'status' => 'inspecting',
                'received_at' => now(),
                'received_by' => $admin->id,
            ]);
        }

        return $rentalReturn->load('receiver');
    }

    /**
     * Inspect a returned physical unit, calculate late days, update camera unit status, and generate penalty if needed.
     *
     * @param array{
     *     returned_at?: string|null,
     *     condition_result: string,
     *     checklist?: array<string, mixed>|null,
     *     photo_paths?: list<string>|null,
     *     notes?: string|null,
     *     damage_fee?: float|null,
     *     loss_fee?: float|null
     * } $data
     */
    public function inspectReturnItem(RentalReturn $rentalReturn, BookingItemUnit $itemUnit, User $admin, array $data): ReturnItem
    {
        return DB::transaction(function () use ($rentalReturn, $itemUnit, $admin, $data) {
            $returnedAt = isset($data['returned_at']) ? Carbon::parse($data['returned_at']) : now();
            $scheduledEnd = Carbon::parse($itemUnit->end_date)->endOfDay();

            // Calculate late days
            $lateDays = 0;
            if ($returnedAt->greaterThan($scheduledEnd)) {
                $lateDays = (int) ceil($scheduledEnd->diffInHours($returnedAt) / 24);
                if ($lateDays < 1) {
                    $lateDays = 1;
                }
            }

            /** @var ReturnItem $returnItem */
            $returnItem = ReturnItem::query()->updateOrCreate(
                [
                    'return_id' => $rentalReturn->id,
                    'booking_item_unit_id' => $itemUnit->id,
                ],
                [
                    'returned_at' => $returnedAt,
                    'late_days' => $lateDays,
                    'condition_result' => $data['condition_result'],
                    'checklist' => $data['checklist'] ?? null,
                    'photo_paths' => $data['photo_paths'] ?? null,
                    'notes' => $data['notes'] ?? null,
                    'inspected_by' => $admin->id,
                    'inspected_at' => now(),
                ]
            );

            // Record returned_at on unit allocation
            $itemUnit->update(['returned_at' => $returnedAt]);

            // Update physical camera unit operational status
            $cameraUnit = $itemUnit->cameraUnit;
            if ($data['condition_result'] === 'damaged') {
                $cameraUnit->update(['operational_status' => 'damaged']);
            } elseif ($data['condition_result'] === 'lost') {
                $cameraUnit->update(['operational_status' => 'lost']);
            }

            $booking = $rentalReturn->booking;

            // 1. Generate late penalty if late
            if ($lateDays > 0) {
                $bookingItem = $itemUnit->bookingItem;
                $lateAmount = $bookingItem->daily_price_snapshot * $lateDays;

                Penalty::query()->updateOrCreate(
                    [
                        'booking_id' => $booking->id,
                        'return_item_id' => $returnItem->id,
                        'type' => 'late',
                    ],
                    [
                        'description' => "Denda keterlambatan pengembalian unit {$itemUnit->unit_code_snapshot} selama {$lateDays} hari.",
                        'amount' => $lateAmount,
                        'calculation_snapshot' => [
                            'daily_price' => $bookingItem->daily_price_snapshot,
                            'late_days' => $lateDays,
                        ],
                        'status' => 'unpaid',
                        'created_by' => $admin->id,
                    ]
                );
            }

            // 2. Generate damage penalty if damage fee provided
            if (! empty($data['damage_fee']) && (float) $data['damage_fee'] > 0) {
                Penalty::query()->create([
                    'booking_id' => $booking->id,
                    'return_item_id' => $returnItem->id,
                    'type' => 'damage',
                    'description' => "Biaya perbaikan kerusakan unit {$itemUnit->unit_code_snapshot}.",
                    'amount' => (float) $data['damage_fee'],
                    'calculation_snapshot' => ['condition' => 'damaged'],
                    'status' => 'unpaid',
                    'created_by' => $admin->id,
                ]);
            }

            // 3. Generate loss penalty if loss fee provided
            if (! empty($data['loss_fee']) && (float) $data['loss_fee'] > 0) {
                Penalty::query()->create([
                    'booking_id' => $booking->id,
                    'return_item_id' => $returnItem->id,
                    'type' => 'loss',
                    'description' => "Ganti rugi kehilangan unit {$itemUnit->unit_code_snapshot}.",
                    'amount' => (float) $data['loss_fee'],
                    'calculation_snapshot' => ['condition' => 'lost'],
                    'status' => 'unpaid',
                    'created_by' => $admin->id,
                ]);
            }

            return $returnItem;
        });
    }

    /**
     * Complete the return inspection, release all physical units, and transition booking to 'completed'.
     */
    public function completeReturn(Booking $booking, User $admin): Booking
    {
        if ($booking->status !== 'ongoing') {
            throw new HttpException(422, 'Penyelesaian pengembalian hanya berlaku untuk pesanan berstatus ongoing.');
        }

        // Check if all booking item units have been inspected
        $totalUnitsCount = BookingItemUnit::query()
            ->whereHas('bookingItem', fn ($q) => $q->where('booking_id', $booking->id))
            ->count();

        $inspectedUnitsCount = ReturnItem::query()
            ->whereHas('rentalReturn', fn ($q) => $q->where('booking_id', $booking->id))
            ->count();

        if ($inspectedUnitsCount < $totalUnitsCount) {
            throw new HttpException(422, "Masih ada unit yang belum selesai diperiksa ({$inspectedUnitsCount}/{$totalUnitsCount}).");
        }

        return DB::transaction(function () use ($booking, $admin) {
            $completedAt = now();

            // 1. Update RentalReturn
            if ($booking->rentalReturn) {
                $booking->rentalReturn->update([
                    'status' => 'completed',
                    'completed_at' => $completedAt,
                ]);
            }

            // 2. Release all unit allocations
            BookingItemUnit::query()
                ->whereHas('bookingItem', fn ($q) => $q->where('booking_id', $booking->id))
                ->whereNull('released_at')
                ->update(['released_at' => $completedAt]);

            // 3. Complete booking
            $booking->update([
                'status' => 'completed',
                'completed_at' => $completedAt,
            ]);

            BookingStatusHistory::query()->create([
                'booking_id' => $booking->id,
                'from_status' => 'ongoing',
                'to_status' => 'completed',
                'actor_type' => 'admin',
                'actor_id' => $admin->id,
                'reason' => 'Seluruh unit fisik telah selesai diperiksa dan dikembalikan ke inventaris.',
                'created_at' => $completedAt,
            ]);

            return $booking->fresh(['items.itemUnits', 'rentalReturn.items', 'penalties']);
        });
    }

    /**
     * Manage penalty status (mark paid or waive).
     */
    public function managePenalty(Penalty $penalty, string $status, User $admin): Penalty
    {
        if (! in_array($status, ['paid', 'waived', 'cancelled'])) {
            throw new HttpException(422, 'Status denda tidak valid.');
        }

        $penalty->update([
            'status' => $status,
            'paid_at' => $status === 'paid' ? now() : null,
        ]);

        return $penalty->fresh();
    }
}
