<?php

namespace Database\Factories;

use App\Models\Booking;
use App\Models\Fulfillment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Fulfillment>
 */
class FulfillmentFactory extends Factory
{
    protected $model = Fulfillment::class;

    public function definition(): array
    {
        return [
            'booking_id' => Booking::factory(),
            'direction' => 'outbound',
            'method' => 'pickup',
            'status' => 'scheduled',
            'scheduled_at' => now()->addDay()->setHour(10)->setMinute(0),
            'address_snapshot' => null,
            'fee' => 0,
            'courier_name' => null,
            'courier_phone' => null,
            'notes' => 'Pickup at storefront counter.',
        ];
    }
}
