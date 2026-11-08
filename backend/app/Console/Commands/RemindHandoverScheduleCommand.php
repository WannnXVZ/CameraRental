<?php

namespace App\Console\Commands;

use App\Models\Booking;
use App\Notifications\BookingConfirmedNotification;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;

class RemindHandoverScheduleCommand extends Command
{
    protected $signature = 'booking:remind-handover';

    protected $description = 'Kirim pengingat jadwal serah-terima unit untuk pesanan confirmed (H-1 dan Hari H)';

    public function handle(): int
    {
        $today = Carbon::today()->toDateString();
        $tomorrow = Carbon::tomorrow()->toDateString();

        /** @var Collection<int, Booking> $bookings */
        $bookings = Booking::query()
            ->where('status', 'confirmed')
            ->where(function ($q) use ($today, $tomorrow): void {
                $q->whereDate('start_date', $today)
                    ->orWhereDate('start_date', $tomorrow);
            })
            ->with('user')
            ->get();

        $count = 0;
        foreach ($bookings as $booking) {
            $user = $booking->user;
            if ($user) {
                $user->notify(new BookingConfirmedNotification($booking));
                $count++;
            }
        }

        $this->info("Pengingat jadwal serah-terima dikirimkan ke {$count} pesanan.");

        return self::SUCCESS;
    }
}
