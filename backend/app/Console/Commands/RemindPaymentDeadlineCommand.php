<?php

namespace App\Console\Commands;

use App\Models\Booking;
use App\Notifications\BookingCreatedNotification;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;

class RemindPaymentDeadlineCommand extends Command
{
    protected $signature = 'booking:remind-payment';

    protected $description = 'Kirim pengingat batas waktu pembayaran untuk booking pending yang mendekati kedaluwarsa';

    public function handle(): int
    {
        $now = Carbon::now();
        $soon = $now->copy()->addMinutes(30);

        /** @var Collection<int, Booking> $bookings */
        $bookings = Booking::query()
            ->where('status', 'pending_payment')
            ->where('expires_at', '>', $now)
            ->where('expires_at', '<=', $soon)
            ->with('user')
            ->get();

        $count = 0;
        foreach ($bookings as $booking) {
            $user = $booking->user;
            if ($user) {
                $user->notify(new BookingCreatedNotification($booking));
                $count++;
            }
        }

        $this->info("Pengingat batas waktu pembayaran dikirimkan ke {$count} pesanan.");

        return self::SUCCESS;
    }
}
