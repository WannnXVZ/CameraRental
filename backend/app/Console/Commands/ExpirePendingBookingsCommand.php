<?php

namespace App\Console\Commands;

use App\Models\Booking;
use App\Models\BookingItemUnit;
use App\Models\BookingStatusHistory;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ExpirePendingBookingsCommand extends Command
{
    protected $signature = 'booking:expire-pending';

    protected $description = 'Batalkan secara otomatis booking pending_payment yang telah melewati batas waktu expires_at';

    public function handle(): int
    {
        $now = Carbon::now();

        /** @var Collection<int, Booking> $expiredBookings */
        $expiredBookings = Booking::query()
            ->where('status', 'pending_payment')
            ->where('expires_at', '<', $now)
            ->get();

        if ($expiredBookings->isEmpty()) {
            $this->info('Tidak ada booking pending yang kedaluwarsa.');

            return self::SUCCESS;
        }

        $count = 0;
        foreach ($expiredBookings as $booking) {
            DB::transaction(function () use ($booking, $now): void {
                // 1. Release all allocated units
                BookingItemUnit::query()
                    ->whereHas('bookingItem', fn ($q) => $q->where('booking_id', $booking->id))
                    ->whereNull('released_at')
                    ->update(['released_at' => $now]);

                // 2. Update booking status
                $booking->update([
                    'status' => 'cancelled',
                    'cancelled_at' => $now,
                    'cancel_reason' => 'Batas waktu pembayaran telah kedaluwarsa (auto-expired).',
                    'cancelled_by' => null,
                ]);

                // 3. Record status history
                BookingStatusHistory::query()->create([
                    'booking_id' => $booking->id,
                    'from_status' => 'pending_payment',
                    'to_status' => 'cancelled',
                    'actor_type' => 'system',
                    'actor_id' => null,
                    'reason' => 'Batas waktu pembayaran habis sebelum pembayaran diverifikasi.',
                    'created_at' => $now,
                ]);
            });

            $count++;
        }

        $this->info("Berhasil membatalkan {$count} booking yang kedaluwarsa.");

        return self::SUCCESS;
    }
}
