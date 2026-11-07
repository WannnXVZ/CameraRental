<?php

namespace Database\Factories;

use App\Models\Camera;
use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Camera>
 */
class CameraFactory extends Factory
{
    protected $model = Camera::class;

    public function definition(): array
    {
        $name = fake()->unique()->words(3, true).' '.fake()->numerify('###');

        return [
            'category_id' => Category::factory(),
            'name' => ucwords($name),
            'slug' => Str::slug($name),
            'brand' => fake()->randomElement(['Sony', 'Canon', 'Fujifilm', 'Nikon']),
            'description' => fake()->paragraph(),
            'kit_contents' => '1x Body Kamera, 2x Baterai, 1x Charger, 1x Strap',
            'daily_price' => fake()->randomElement([150000, 250000, 350000, 500000]),
            'replacement_value' => fake()->randomElement([15000000, 25000000, 35000000]),
            'is_active' => true,
        ];
    }
}
