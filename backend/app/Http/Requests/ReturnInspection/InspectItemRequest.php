<?php

namespace App\Http\Requests\ReturnInspection;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class InspectItemRequest extends FormRequest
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
            'returned_at' => ['nullable', 'date'],
            'condition_result' => ['required', 'string', 'in:good,damaged,lost'],
            'checklist' => ['nullable', 'array'],
            'notes' => ['nullable', 'string', 'max:500'],
            'damage_fee' => ['nullable', 'numeric', 'min:0'],
            'loss_fee' => ['nullable', 'numeric', 'min:0'],
        ];
    }
}
