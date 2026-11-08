<?php

namespace Database\Factories;

use App\Models\BookingItem;
use App\Models\Camera;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Review>
 */
class ReviewFactory extends Factory
{
    protected $model = Review::class;

    public function definition(): array
    {
        return [
            'booking_item_id' => BookingItem::factory(),
            'user_id' => User::factory(),
            'camera_id' => Camera::factory(),
            'rating' => 5,
            'comment' => 'Kamera sangat tajam, sensor bersih, dan baterai awet!',
            'is_visible' => true,
            'hidden_by' => null,
        ];
    }
}
