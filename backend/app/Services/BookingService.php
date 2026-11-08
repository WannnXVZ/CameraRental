<?php

namespace App\Services;

use App\Models\Address;
use App\Models\Booking;
use App\Models\BookingDocument;
use App\Models\BookingItem;
use App\Models\BookingItemUnit;
use App\Models\BookingStatusHistory;
use App\Models\Camera;
use App\Models\CameraUnit;
use App\Models\GuaranteeDocumentType;
use App\Models\Payment;
use App\Models\PaymentMethod;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\HttpException;

class BookingService
{
    /**
     * Calculate duration and breakdown of rental pricing.
     *
     * @param  list<array{camera_id: string, start_date: string, end_date: string, quantity: int}>  $items
     * @return array{
     *     rental_subtotal: float,
     *     delivery_fee: float,
     *     deposit_amount: float,
     *     total_amount: float,
     *     items: list<array<string, mixed>>
     * }
     */
    public function calculatePricing(array $items, string $fulfillmentMethod, ?Address $address = null): array
    {
        $rentalSubtotal = 0.0;
        $depositAmount = 0.0;
        $calculatedItems = [];

        foreach ($items as $itemData) {
            /** @var Camera|null $camera */
            $camera = Camera::query()->find($itemData['camera_id']);
            if (! $camera) {
                throw new HttpException(404, "Kamera dengan ID {$itemData['camera_id']} tidak ditemukan.");
            }

            $startDate = Carbon::parse($itemData['start_date'])->startOfDay();
            $endDate = Carbon::parse($itemData['end_date'])->startOfDay();

            // Duration is inclusive: (endDate - startDate) + 1
            $totalDays = (int) ($startDate->diffInDays($endDate) + 1);
            $quantity = (int) $itemData['quantity'];
            $itemSubtotal = (float) ($camera->daily_price * $totalDays * $quantity);

            $rentalSubtotal += $itemSubtotal;

            // Security deposit calculation: 10% of replacement value or flat 25% of rental subtotal
            $itemDeposit = $camera->replacement_value ? ($camera->replacement_value * 0.10 * $quantity) : ($itemSubtotal * 0.25);
            $depositAmount += $itemDeposit;

            $calculatedItems[] = [
                'camera_id' => $camera->id,
                'camera_name' => $camera->name,
                'daily_price' => $camera->daily_price,
                'quantity' => $quantity,
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
                'total_days' => $totalDays,
                'subtotal' => $itemSubtotal,
            ];
        }

        // Delivery fee: flat Rp 50,000 if delivery, 0 if pickup
        $deliveryFee = $fulfillmentMethod === 'delivery' ? 50000.0 : 0.0;
        $totalAmount = $rentalSubtotal + $deliveryFee + $depositAmount;

        return [
            'rental_subtotal' => $rentalSubtotal,
            'delivery_fee' => $deliveryFee,
            'deposit_amount' => $depositAmount,
            'total_amount' => $totalAmount,
            'items' => $calculatedItems,
        ];
    }

    /**
     * Create a booking with atomic locking and PostgreSQL exclusion safety.
     *
     * @param array{
     *     fulfillment_method: string,
     *     address_id?: string|null,
     *     notes?: string|null,
     *     payment_method_id: string,
     *     items: list<array{camera_id: string, start_date: string, end_date: string, quantity: int}>
     * } $data
     */
    public function createBooking(User $customer, array $data, ?string $idempotencyKey = null): Booking
    {
        // 1. Idempotency Check
        if ($idempotencyKey) {
            /** @var Booking|null $existing */
            $existing = Booking::query()
                ->where('user_id', $customer->id)
                ->where('idempotency_key', $idempotencyKey)
                ->with(['items.itemUnits', 'payment'])
                ->first();

            if ($existing) {
                return $existing;
            }
        }

        // 2. Resolve Payment Method
        /** @var PaymentMethod|null $paymentMethod */
        $paymentMethod = PaymentMethod::query()
            ->where('id', $data['payment_method_id'])
            ->where('is_active', true)
            ->first();

        if (! $paymentMethod) {
            throw new HttpException(422, 'Metode pembayaran tidak valid atau sedang nonaktif.');
        }

        // 3. Resolve Address if Delivery
        $addressSnapshot = null;
        if ($data['fulfillment_method'] === 'delivery') {
            if (empty($data['address_id'])) {
                throw new HttpException(422, 'Alamat pengiriman wajib dipilih untuk metode antar (delivery).');
            }

            /** @var Address|null $address */
            $address = $customer->addresses()->find($data['address_id']);
            if (! $address) {
                throw new HttpException(404, 'Alamat pengiriman yang dipilih tidak ditemukan.');
            }

            $addressSnapshot = [
                'recipient_name' => $address->recipient_name,
                'phone' => $address->phone,
                'street_address' => $address->street_address,
                'district' => $address->district,
                'city' => $address->city,
                'province' => $address->province,
                'postal_code' => $address->postal_code,
                'notes' => $address->notes,
            ];
        }

        // 4. Calculate Pricing
        $pricing = $this->calculatePricing($data['items'], $data['fulfillment_method']);

        // Determine earliest start_date and latest end_date
        $minStartDate = collect($pricing['items'])->min('start_date');
        $maxEndDate = collect($pricing['items'])->max('end_date');

        // 5. Atomic Checkout Transaction with SELECT ... FOR UPDATE
        return DB::transaction(function () use ($customer, $data, $pricing, $paymentMethod, $addressSnapshot, $minStartDate, $maxEndDate, $idempotencyKey) {
            $bookingCode = 'BK-'.date('Ymd').'-'.strtoupper(Str::random(5));

            /** @var Booking $booking */
            $booking = Booking::query()->create([
                'booking_code' => $bookingCode,
                'user_id' => $customer->id,
                'status' => 'pending_payment',
                'fulfillment_method' => $data['fulfillment_method'],
                'customer_name' => $customer->name,
                'customer_email' => $customer->email,
                'customer_phone' => (string) ($customer->phone ?? '-'),
                'delivery_address_snapshot' => $addressSnapshot,
                'rental_subtotal' => $pricing['rental_subtotal'],
                'delivery_fee' => $pricing['delivery_fee'],
                'deposit_amount' => $pricing['deposit_amount'],
                'total_amount' => $pricing['total_amount'],
                'start_date' => $minStartDate,
                'end_date' => $maxEndDate,
                'expires_at' => now()->addHours(24),
                'notes' => $data['notes'] ?? null,
                'idempotency_key' => $idempotencyKey,
            ]);

            // Allocate units with concurrency lock
            foreach ($pricing['items'] as $itemData) {
                $cameraId = (string) $itemData['camera_id'];
                $startDate = (string) $itemData['start_date'];
                $endDate = (string) $itemData['end_date'];
                $quantity = (int) $itemData['quantity'];

                // Query candidate active units with lock
                $candidateUnits = CameraUnit::query()
                    ->where('camera_id', $cameraId)
                    ->where('operational_status', 'active')
                    ->whereDoesntHave('maintenances', function (Builder $query) use ($startDate, $endDate): void {
                        $query->whereIn('status', ['scheduled', 'in_progress'])
                            ->where('start_date', '<=', $endDate)
                            ->where('end_date', '>=', $startDate);
                    })
                    ->whereDoesntHave('bookingItemUnits', function (Builder $query) use ($startDate, $endDate): void {
                        $query->whereNull('released_at')
                            ->where('start_date', '<=', $endDate)
                            ->where('end_date', '>=', $startDate);
                    })
                    ->orderBy('id')
                    ->lockForUpdate()
                    ->limit($quantity)
                    ->get();

                if ($candidateUnits->count() < $quantity) {
                    throw new HttpException(409, "Unit kamera {$itemData['camera_name']} tidak lagi tersedia pada rentang tanggal tersebut.");
                }

                /** @var BookingItem $bookingItem */
                $bookingItem = BookingItem::query()->create([
                    'booking_id' => $booking->id,
                    'camera_id' => $cameraId,
                    'camera_name_snapshot' => $itemData['camera_name'],
                    'daily_price_snapshot' => $itemData['daily_price'],
                    'quantity' => $quantity,
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'total_days' => $itemData['total_days'],
                    'subtotal' => $itemData['subtotal'],
                ]);

                // Create physical unit allocations
                foreach ($candidateUnits as $unit) {
                    BookingItemUnit::query()->create([
                        'booking_item_id' => $bookingItem->id,
                        'camera_unit_id' => $unit->id,
                        'unit_code_snapshot' => $unit->unit_code,
                        'start_date' => $startDate,
                        'end_date' => $endDate,
                        'released_at' => null,
                    ]);
                }
            }

            // Create initial payment record
            Payment::query()->create([
                'booking_id' => $booking->id,
                'payment_method_id' => $paymentMethod->id,
                'method_snapshot' => [
                    'provider_name' => $paymentMethod->provider_name,
                    'account_number' => $paymentMethod->account_number,
                    'account_holder' => $paymentMethod->account_holder,
                    'instructions' => $paymentMethod->instructions,
                ],
                'amount_due' => $booking->total_amount,
                'status' => 'waiting',
            ]);

            // Log status history
            BookingStatusHistory::query()->create([
                'booking_id' => $booking->id,
                'from_status' => null,
                'to_status' => 'pending_payment',
                'actor_type' => 'customer',
                'actor_id' => $customer->id,
                'reason' => 'Pemesanan dibuat oleh pelanggan.',
                'created_at' => now(),
            ]);

            // Clear customer cart items if any matching cameras were booked
            if ($customer->relationLoaded('cart') || $customer->cart) {
                $customer->cart->items()->whereIn('camera_id', collect($pricing['items'])->pluck('camera_id'))->delete();
            }

            return $booking->load(['items.itemUnits', 'payment']);
        });
    }

    /**
     * Cancel a booking and release all physical unit allocations.
     */
    public function cancelBooking(Booking $booking, User $actor, string $reason, string $actorType = 'customer'): Booking
    {
        if (in_array($booking->status, ['cancelled', 'completed', 'active'])) {
            throw new HttpException(422, "Pemesanan dengan status {$booking->status} tidak dapat dibatalkan.");
        }

        return DB::transaction(function () use ($booking, $actor, $reason, $actorType) {
            $fromStatus = $booking->status;

            $booking->update([
                'status' => 'cancelled',
                'cancelled_at' => now(),
                'cancel_reason' => $reason,
                'cancelled_by' => $actor->id,
            ]);

            // Release all allocated camera units
            $itemIds = $booking->items()->pluck('id');
            BookingItemUnit::query()
                ->whereIn('booking_item_id', $itemIds)
                ->whereNull('released_at')
                ->update(['released_at' => now()]);

            // Update payment record if waiting
            if ($booking->payment && $booking->payment->status === 'waiting') {
                $booking->payment->update(['status' => 'rejected', 'rejection_reason' => 'Pemesanan dibatalkan.']);
            }

            // Log status history
            BookingStatusHistory::query()->create([
                'booking_id' => $booking->id,
                'from_status' => $fromStatus,
                'to_status' => 'cancelled',
                'actor_type' => $actorType,
                'actor_id' => $actor->id,
                'reason' => $reason,
                'created_at' => now(),
            ]);

            return $booking->fresh(['items.itemUnits', 'payment']);
        });
    }

    /**
     * Transition booking to 'confirmed' if both payment and all required guarantee documents are verified.
     */
    public function checkAndTransitionConfirmation(Booking $booking): bool
    {
        // 1. Payment must be verified
        $payment = $booking->payment;
        if (! $payment || $payment->status !== 'verified') {
            return false;
        }

        // 2. Check if all required guarantee document types have been verified
        $requiredTypeIds = GuaranteeDocumentType::query()
            ->where('is_required', true)
            ->where('is_active', true)
            ->pluck('id');

        if ($requiredTypeIds->isNotEmpty()) {
            $verifiedTypeCount = BookingDocument::query()
                ->where('booking_id', $booking->id)
                ->whereIn('guarantee_document_type_id', $requiredTypeIds)
                ->where('status', 'verified')
                ->where('is_current', true)
                ->distinct('guarantee_document_type_id')
                ->count('guarantee_document_type_id');

            if ($verifiedTypeCount < $requiredTypeIds->count()) {
                return false;
            }
        }

        // Both payment and documents are verified! Transition to confirmed
        DB::transaction(function () use ($booking): void {
            $fromStatus = $booking->status;

            $booking->update([
                'status' => 'confirmed',
                'confirmed_at' => now(),
            ]);

            BookingStatusHistory::query()->create([
                'booking_id' => $booking->id,
                'from_status' => $fromStatus,
                'to_status' => 'confirmed',
                'actor_type' => 'system',
                'actor_id' => null,
                'reason' => 'Pembayaran dan seluruh dokumen jaminan wajib telah diverifikasi admin.',
                'created_at' => now(),
            ]);
        });

        return true;
    }
}
