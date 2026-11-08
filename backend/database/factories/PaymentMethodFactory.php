<?php

namespace Database\Factories;

use App\Models\PaymentMethod;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PaymentMethod>
 */
class PaymentMethodFactory extends Factory
{
    protected $model = PaymentMethod::class;

    public function definition(): array
    {
        return [
            'type' => 'bank_transfer',
            'provider_name' => fake()->randomElement(['Bank Central Asia (BCA)', 'Bank Mandiri', 'Bank BNI']),
            'account_number' => fake()->numerify('##########'),
            'account_holder' => 'PT CAMERA RENTAL INDONESIA',
            'instructions' => 'Transfer tepat hingga 3 digit terakhir untuk memudahkan verifikasi otomatis.',
            'is_active' => true,
            'sort_order' => 1,
        ];
    }
}
