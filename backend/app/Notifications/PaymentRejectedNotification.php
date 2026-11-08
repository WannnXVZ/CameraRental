<?php

namespace App\Notifications;

use App\Models\Booking;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PaymentRejectedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Booking $booking,
        public string $reason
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
            ->subject("Bukti Pembayaran Ditolak - {$this->booking->booking_code}")
            ->greeting("Halo {$this->booking->customer_name},")
            ->line("Bukti pembayaran yang Anda unggah untuk pesanan {$this->booking->booking_code} belum dapat diverifikasi.")
            ->line("Alasan Penolakan: {$this->reason}")
            ->action('Unggah Ulang Bukti Pembayaran', url("/bookings/{$this->booking->id}/payment"))
            ->line('Silakan unggah bukti transfer yang jelas dan sesuai nominal sebelum batas waktu pembayaran.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'booking_id' => $this->booking->id,
            'booking_code' => $this->booking->booking_code,
            'title' => 'Bukti Pembayaran Ditolak',
            'message' => "Bukti pembayaran pesanan {$this->booking->booking_code} ditolak. Alasan: {$this->reason}",
            'action_url' => "/bookings/{$this->booking->id}/payment",
            'type' => 'payment_rejected',
        ];
    }
}
