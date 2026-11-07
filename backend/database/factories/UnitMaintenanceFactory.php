<?php

namespace Database\Factories;

use App\Models\CameraUnit;
use App\Models\UnitMaintenance;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<UnitMaintenance>
 */
class UnitMaintenanceFactory extends Factory
{
    protected $model = UnitMaintenance::class;

    public function definition(): array
    {
        return [
            'camera_unit_id' => CameraUnit::factory(),
            'start_date' => now()->addDays(1)->toDateString(),
            'end_date' => now()->addDays(5)->toDateString(),
            'reason' => 'Pembersihan sensor berkala dan kalibrasi shutter.',
            'status' => 'scheduled',
            'created_by' => User::factory()->create(['role' => 'admin'])->id,
        ];
    }
}

