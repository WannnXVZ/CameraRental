<?php

namespace App\Services;

use App\Jobs\GenerateInvoicePdfJob;
use App\Models\Booking;
use App\Models\Invoice;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpKernel\Exception\HttpException;

class InvoiceService
{
    /**
     * Generate or retrieve existing invoice for a booking.
     */
    public function generateInvoice(Booking $booking, string $type = 'rental'): Invoice
    {
        $existing = Invoice::query()
            ->where('booking_id', $booking->id)
            ->where('type', $type)
            ->where('status', '!=', 'void')
            ->first();

        if ($existing) {
            return $existing;
        }

        return DB::transaction(function () use ($booking, $type) {
            $now = Carbon::now();
            $year = $now->format('Y');
            $month = $now->format('m');

            // Count existing invoices for this month to generate sequential number
            $count = Invoice::query()
                ->whereYear('issued_at', $year)
                ->whereMonth('issued_at', $month)
                ->count() + 1;

            $sequence = str_pad((string) $count, 4, '0', STR_PAD_LEFT);
            $invoiceNumber = "INV/{$year}/{$month}/{$sequence}";

            // Ensure invoice number uniqueness
            while (Invoice::query()->where('invoice_number', $invoiceNumber)->exists()) {
                $count++;
                $sequence = str_pad((string) $count, 4, '0', STR_PAD_LEFT);
                $invoiceNumber = "INV/{$year}/{$month}/{$sequence}";
            }

            // Prepare snapshot items
            $booking->loadMissing(['items.itemUnits', 'penalties']);
            $itemsSnapshot = [];

            foreach ($booking->items as $item) {
                $unitCodes = $item->itemUnits->pluck('unit_code_snapshot')->filter()->values()->all();
                $itemsSnapshot[] = [
                    'camera_name' => $item->camera_name_snapshot,
                    'daily_price' => $item->daily_price_snapshot,
                    'total_days' => $item->total_days,
                    'quantity' => $item->quantity,
                    'subtotal' => $item->subtotal,
                    'unit_codes' => $unitCodes,
                ];
            }

            $penaltiesSnapshot = [];
            $penaltyTotal = 0.0;
            foreach ($booking->penalties as $penalty) {
                $penaltiesSnapshot[] = [
                    'type' => $penalty->type,
                    'description' => $penalty->description,
                    'amount' => $penalty->amount,
                    'status' => $penalty->status,
                ];
                if ($penalty->status !== 'cancelled' && $penalty->status !== 'waived') {
                    $penaltyTotal += $penalty->amount;
                }
            }

            $subtotal = $booking->rental_subtotal;
            $deliveryFee = $booking->delivery_fee;
            $total = $subtotal + $deliveryFee + $penaltyTotal;

            $status = in_array($booking->status, ['confirmed', 'ongoing', 'completed']) ? 'paid' : 'issued';

            /** @var Invoice $invoice */
            $invoice = Invoice::query()->create([
                'invoice_number' => $invoiceNumber,
                'booking_id' => $booking->id,
                'type' => $type,
                'status' => $status,
                'issued_at' => $now,
                'due_at' => $booking->expires_at,
                'paid_at' => $status === 'paid' ? $now : null,
                'subtotal' => $subtotal,
                'delivery_fee' => $deliveryFee,
                'penalty_total' => $penaltyTotal,
                'total' => $total,
                'snapshot' => [
                    'customer' => [
                        'name' => $booking->customer_name,
                        'email' => $booking->customer_email,
                        'phone' => $booking->customer_phone,
                    ],
                    'delivery_address' => $booking->delivery_address_snapshot,
                    'items' => $itemsSnapshot,
                    'penalties' => $penaltiesSnapshot,
                ],
            ]);

            // Dispatch PDF generation job
            GenerateInvoicePdfJob::dispatch($invoice->id);

            return $invoice;
        });
    }

    /**
     * Render and store the PDF file for an invoice.
     */
    public function generatePdf(Invoice $invoice): string
    {
        $invoice->loadMissing(['booking.items']);

        /** @var \Barryvdh\DomPDF\PDF $pdf */
        $pdf = Pdf::loadView('invoices.pdf', ['invoice' => $invoice]);
        $content = $pdf->output();

        $storagePath = "invoices/{$invoice->id}.pdf";
        Storage::disk('local')->put($storagePath, $content);

        $invoice->update(['pdf_path' => $storagePath]);

        return $storagePath;
    }

    /**
     * Void an invoice (admin only).
     */
    public function voidInvoice(Invoice $invoice, string $reason, User $admin): Invoice
    {
        if ($invoice->status === 'void') {
            throw new HttpException(422, 'Invoice ini sudah dibatalkan sebelumnya.');
        }

        $invoice->update([
            'status' => 'void',
            'voided_at' => now(),
            'void_reason' => $reason,
        ]);

        return $invoice->fresh();
    }
}
