<?php

namespace Database\Factories;

use App\Models\BookingItem;
use App\Models\BookingItemUnit;
use App\Models\CameraUnit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BookingItemUnit>
 */
class BookingItemUnitFactory extends Factory
{
    protected $model = BookingItemUnit::class;

    public function definition(): array
    {
        return [
            'booking_item_id' => BookingItem::factory(),
            'camera_unit_id' => CameraUnit::factory(),
            'unit_code_snapshot' => 'UNIT-TEST-001',
            'start_date' => now()->addDay()->toDateString(),
            'end_date' => now()->addDays(2)->toDateString(),
            'released_at' => null,
            'handed_over_at' => null,
            'handover_condition_notes' => null,
            'returned_at' => null,
        ];
    }
}
