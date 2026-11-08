<?php

namespace Database\Factories;

use App\Models\BookingItemUnit;
use App\Models\RentalReturn;
use App\Models\ReturnItem;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ReturnItem>
 */
class ReturnItemFactory extends Factory
{
    protected $model = ReturnItem::class;

    public function definition(): array
    {
        return [
            'return_id' => RentalReturn::factory(),
            'booking_item_unit_id' => BookingItemUnit::factory(),
            'returned_at' => now(),
            'late_days' => 0,
            'condition_result' => 'good',
            'checklist' => ['lens' => 'clean', 'sensor' => 'clean', 'body' => 'good'],
            'photo_paths' => [],
            'notes' => 'Kondisi fisik dan fungsi prima.',
            'inspected_by' => User::factory(),
            'inspected_at' => now(),
        ];
    }
}
