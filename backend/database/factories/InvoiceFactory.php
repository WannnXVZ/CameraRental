<?php

namespace Database\Factories;

use App\Models\Booking;
use App\Models\Invoice;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Invoice>
 */
class InvoiceFactory extends Factory
{
    protected $model = Invoice::class;

    public function definition(): array
    {
        return [
            'invoice_number' => 'INV/'.now()->format('Y/m').'/'.str_pad((string) fake()->unique()->numberBetween(1, 9999), 4, '0', STR_PAD_LEFT),
            'booking_id' => Booking::factory(),
            'type' => 'rental',
            'status' => 'paid',
            'issued_at' => now(),
            'due_at' => now()->addDays(2),
            'paid_at' => now(),
            'voided_at' => null,
            'subtotal' => 500000,
            'delivery_fee' => 50000,
            'penalty_total' => 0,
            'total' => 550000,
            'snapshot' => [
                'customer' => [
                    'name' => 'Budi Santoso',
                    'email' => 'budi@example.com',
                    'phone' => '081234567890',
                ],
                'items' => [
                    [
                        'camera_name' => 'Sony Alpha A7 IV',
                        'daily_price' => 250000,
                        'total_days' => 2,
                        'quantity' => 1,
                        'subtotal' => 500000,
                        'unit_codes' => ['CAM-001'],
                    ],
                ],
                'delivery_address' => null,
                'penalties' => [],
            ],
            'pdf_path' => null,
            'void_reason' => null,
        ];
    }
}
