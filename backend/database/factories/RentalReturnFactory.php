<?php

namespace Database\Factories;

use App\Models\Booking;
use App\Models\RentalReturn;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RentalReturn>
 */
class RentalReturnFactory extends Factory
{
    protected $model = RentalReturn::class;

    public function definition(): array
    {
        return [
            'booking_id' => Booking::factory(),
            'status' => 'inspecting',
            'scheduled_at' => now()->addDays(3)->setHour(18)->setMinute(0),
            'received_at' => now(),
            'completed_at' => null,
            'received_by' => User::factory(),
            'notes' => 'Penerimaan unit di konter.',
        ];
    }
}
