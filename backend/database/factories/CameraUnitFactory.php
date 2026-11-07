<?php

namespace Database\Factories;

use App\Models\Camera;
use App\Models\CameraUnit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CameraUnit>
 */
class CameraUnitFactory extends Factory
{
    protected $model = CameraUnit::class;

    public function definition(): array
    {
        return [
            'camera_id' => Camera::factory(),
            'unit_code' => 'UNIT-'.fake()->unique()->bothify('??-####'),
            'serial_number' => 'SN-'.fake()->unique()->numerify('##########'),
            'operational_status' => 'active',
            'condition_notes' => 'Kondisi sensor bersih, optik prima.',
            'purchase_date' => fake()->date(),
        ];
    }
}
