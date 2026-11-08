<?php

namespace App\Notifications;

use App\Models\Booking;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class DocumentRejectedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Booking $booking,
        public string $documentName,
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
            ->subject("Dokumen Jaminan Ditolak - {$this->booking->booking_code}")
            ->greeting("Halo {$this->booking->customer_name},")
            ->line("Dokumen jaminan ({$this->documentName}) yang Anda unggah untuk pesanan {$this->booking->booking_code} belum memenuhi ketentuan.")
            ->line("Alasan Penolakan: {$this->reason}")
            ->action('Unggah Dokumen Pengganti', url("/bookings/{$this->booking->id}/documents"))
            ->line('Mohon segera unggah kembali foto dokumen yang terang, tidak terpotong, dan terbaca jelas.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'booking_id' => $this->booking->id,
            'booking_code' => $this->booking->booking_code,
            'title' => 'Dokumen Jaminan Ditolak',
            'message' => "Dokumen {$this->documentName} untuk pesanan {$this->booking->booking_code} ditolak: {$this->reason}",
            'action_url' => "/bookings/{$this->booking->id}/documents",
            'type' => 'document_rejected',
        ];
    }
}
