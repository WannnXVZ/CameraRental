<?php

namespace App\Notifications;

use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PaymentVerifiedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Booking $booking,
        public Payment $payment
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
            ->subject("Pembayaran Terverifikasi - {$this->booking->booking_code}")
            ->greeting("Halo {$this->booking->customer_name},")
            ->line("Bukti pembayaran untuk pesanan {$this->booking->booking_code} sebesar Rp ".number_format($this->payment->amount_due, 0, ',', '.').' telah berhasil diverifikasi oleh admin.')
            ->action('Lihat Pesanan', url("/bookings/{$this->booking->id}"));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'booking_id' => $this->booking->id,
            'booking_code' => $this->booking->booking_code,
            'title' => 'Pembayaran Diterima & Terverifikasi',
            'message' => 'Pembayaran sebesar Rp '.number_format($this->payment->amount_due, 0, ',', '.')." untuk pesanan {$this->booking->booking_code} telah disetujui.",
            'action_url' => "/bookings/{$this->booking->id}",
            'type' => 'payment_verified',
        ];
    }
}
