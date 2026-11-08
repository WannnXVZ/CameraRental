<?php

namespace App\Notifications;

use App\Models\Booking;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class BookingConfirmedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Booking $booking
    ) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("Pesanan Dikonfirmasi - {$this->booking->booking_code}")
            ->greeting("Kabar Baik, {$this->booking->customer_name}!")
            ->line("Pembayaran dan dokumen jaminan untuk pesanan {$this->booking->booking_code} telah terverifikasi penuh.")
            ->line('Unit kamera pesanan Anda telah diamankan dan dijadwalkan untuk serah-terima.')
            ->line('Rentang Sewa: '.$this->booking->start_date->format('d M Y').' s/d '.$this->booking->end_date->format('d M Y'))
            ->action('Lihat Detail Jadwal', url("/bookings/{$this->booking->id}"))
            ->line('Terima kasih telah menyewa kamera di Camera Rental Indonesia.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'booking_id' => $this->booking->id,
            'booking_code' => $this->booking->booking_code,
            'title' => 'Pesanan Berhasil Dikonfirmasi!',
            'message' => "Pembayaran dan dokumen Anda untuk pesanan {$this->booking->booking_code} telah diverifikasi. Unit kamera siap diserahterimakan.",
            'action_url' => "/bookings/{$this->booking->id}",
            'type' => 'booking_confirmed',
        ];
    }
}
