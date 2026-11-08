<?php

namespace Database\Factories;

use App\Models\GuaranteeDocumentType;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GuaranteeDocumentType>
 */
class GuaranteeDocumentTypeFactory extends Factory
{
    protected $model = GuaranteeDocumentType::class;

    public function definition(): array
    {
        return [
            'name' => 'KTP Elektronik / Paspor',
            'description' => 'Foto atau scan KTP asli yang masih berlaku.',
            'is_required' => true,
            'allowed_mime_types' => ['image/jpeg', 'image/png', 'application/pdf'],
            'max_size_kb' => 5120,
            'is_active' => true,
            'sort_order' => 1,
        ];
    }
}
