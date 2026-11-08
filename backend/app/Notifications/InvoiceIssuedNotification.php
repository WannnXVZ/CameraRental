<?php

namespace App\Notifications;

use App\Models\Invoice;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class InvoiceIssuedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Invoice $invoice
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
            ->subject("Invoice Transaksi - {$this->invoice->invoice_number}")
            ->greeting('Halo Pelanggan Setia,')
            ->line("Invoice transaksi dengan nomor {$this->invoice->invoice_number} telah diterbitkan.")
            ->line('Total Tagihan: Rp '.number_format($this->invoice->total, 0, ',', '.'))
            ->line('Status Pembayaran: '.strtoupper($this->invoice->status))
            ->action('Unduh Invoice', url("/invoices/{$this->invoice->id}/download"))
            ->line('Simpan invoice ini sebagai bukti sah sewa di Camera Rental Indonesia.');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'invoice_id' => $this->invoice->id,
            'invoice_number' => $this->invoice->invoice_number,
            'booking_id' => $this->invoice->booking_id,
            'title' => 'Invoice Resmi Diterbitkan',
            'message' => "Invoice {$this->invoice->invoice_number} sebesar Rp ".number_format($this->invoice->total, 0, ',', '.').' telah siap diunduh.',
            'action_url' => "/invoices/{$this->invoice->id}",
            'type' => 'invoice_issued',
        ];
    }
}
