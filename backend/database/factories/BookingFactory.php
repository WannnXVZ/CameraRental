<?php

namespace Database\Factories;

use App\Models\Booking;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Booking>
 */
class BookingFactory extends Factory
{
    protected $model = Booking::class;

    public function definition(): array
    {
        $start = now()->addDays(2);
        $end = now()->addDays(5);

        return [
            'booking_code' => 'BK-'.date('Ymd').'-'.strtoupper(Str::random(5)),
            'user_id' => User::factory()->create(['role' => 'customer'])->id,
            'status' => 'pending_payment',
            'fulfillment_method' => 'pickup',
            'customer_name' => fake()->name(),
            'customer_email' => fake()->safeEmail(),
            'customer_phone' => '0812'.fake()->numerify('########'),
            'delivery_address_snapshot' => null,
            'rental_subtotal' => 600000,
            'delivery_fee' => 0,
            'deposit_amount' => 150000,
            'total_amount' => 750000,
            'start_date' => $start->toDateString(),
            'end_date' => $end->toDateString(),
            'expires_at' => now()->addHours(24),
            'notes' => fake()->sentence(),
            'idempotency_key' => (string) Str::uuid(),
        ];
    }
}
