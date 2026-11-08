<?php

namespace App\Jobs;

use App\Models\Invoice;
use App\Services\InvoiceService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class GenerateInvoicePdfJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(
        public string $invoiceId
    ) {}

    public function handle(InvoiceService $service): void
    {
        /** @var Invoice|null $invoice */
        $invoice = Invoice::query()->find($this->invoiceId);

        if ($invoice) {
            $service->generatePdf($invoice);
        }
    }
}
