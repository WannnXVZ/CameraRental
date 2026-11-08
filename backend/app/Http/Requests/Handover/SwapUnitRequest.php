<?php

namespace App\Http\Requests\Handover;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class SwapUnitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'booking_item_unit_id' => ['required', 'uuid', 'exists:booking_item_units,id'],
            'new_camera_unit_id' => ['required', 'uuid', 'exists:camera_units,id'],
            'reason' => ['required', 'string', 'max:500'],
        ];
    }
}
