<?php

namespace Database\Factories;

use App\Models\Booking;
use App\Models\Payment;
use App\Models\PaymentMethod;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    protected $model = Payment::class;

    public function definition(): array
    {
        return [
            'booking_id' => Booking::factory(),
            'payment_method_id' => PaymentMethod::factory(),
            'method_snapshot' => [
                'provider_name' => 'BCA',
                'account_number' => '1234567890',
                'account_holder' => 'PT CAMERA RENTAL INDONESIA',
            ],
            'amount_due' => 750000,
            'status' => 'waiting',
        ];
    }
}
