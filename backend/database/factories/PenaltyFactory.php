<?php

namespace Database\Factories;

use App\Models\Booking;
use App\Models\Penalty;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Penalty>
 */
class PenaltyFactory extends Factory
{
    protected $model = Penalty::class;

    public function definition(): array
    {
        return [
            'booking_id' => Booking::factory(),
            'return_item_id' => null,
            'type' => 'late',
            'description' => 'Denda keterlambatan pengembalian unit.',
            'amount' => 250000,
            'calculation_snapshot' => [
                'daily_price' => 250000,
                'late_days' => 1,
            ],
            'status' => 'unpaid',
            'paid_at' => null,
            'created_by' => User::factory(),
        ];
    }
}
