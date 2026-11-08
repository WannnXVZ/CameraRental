<?php

namespace App\Notifications;

use App\Models\Booking;
use App\Services\ExpoPushService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class BookingCreatedNotification extends Notification implements ShouldQueue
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
            ->subject("Pesanan Diterima - {$this->booking->booking_code}")
            ->greeting("Halo {$this->booking->customer_name},")
            ->line("Pesanan sewa kamera Anda dengan kode {$this->booking->booking_code} telah kami terima.")
            ->line('Total Pembayaran: Rp '.number_format($this->booking->total_amount, 0, ',', '.'))
            ->line('Batas Waktu Pembayaran: '.$this->booking->expires_at->format('d M Y H:i').' WIB')
            ->action('Lihat Detail Pesanan', url("/bookings/{$this->booking->id}"))
            ->line('Silakan lakukan pembayaran dan unggah dokumen jaminan sebelum batas waktu berakhir.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'booking_id' => $this->booking->id,
            'booking_code' => $this->booking->booking_code,
            'title' => 'Pesanan Baru Dibuat',
            'message' => "Pesanan {$this->booking->booking_code} berhasil dibuat. Silakan selesaikan pembayaran sebelum {$this->booking->expires_at->format('H:i')} WIB.",
            'action_url' => "/bookings/{$this->booking->id}",
            'type' => 'booking_created',
        ];
    }

    public function toExpo(object $notifiable): void
    {
        if (method_exists($notifiable, 'deviceTokens')) {
            app(ExpoPushService::class)->sendToUser(
                $notifiable,
                'Pesanan Baru Dibuat',
                "Pesanan {$this->booking->booking_code} berhasil dibuat. Segera selesaikan pembayaran Anda.",
                ['booking_id' => $this->booking->id]
            );
        }
    }
}
