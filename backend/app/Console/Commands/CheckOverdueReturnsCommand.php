<?php

namespace App\Console\Commands;

use App\Models\Booking;
use App\Notifications\BookingConfirmedNotification;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;

class CheckOverdueReturnsCommand extends Command
{
    protected $signature = 'booking:check-overdue';

    protected $description = 'Deteksi pesanan ongoing yang telah melewati tanggal akhir sewa dan kirim peringatan keterlambatan';

    public function handle(): int
    {
        $today = Carbon::today()->toDateString();

        /** @var Collection<int, Booking> $overdueBookings */
        $overdueBookings = Booking::query()
            ->with(['user'])
            ->where('status', 'ongoing')
            ->whereDate('end_date', '<', $today)
            ->get();

        $count = 0;
        foreach ($overdueBookings as $booking) {
            $user = $booking->user;
            if ($user) {
                $user->notify(new BookingConfirmedNotification($booking));
                $count++;
            }
        }

        $this->info("Pemeriksaan pengembalian terlambat selesai: {$count} pesanan terdeteksi.");

        return self::SUCCESS;
    }
}
