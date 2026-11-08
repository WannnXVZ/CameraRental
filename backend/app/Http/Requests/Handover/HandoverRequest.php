<?php

namespace App\Http\Requests\Handover;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class HandoverRequest extends FormRequest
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
            'items' => ['required', 'array', 'min:1'],
            'items.*.booking_item_unit_id' => ['required', 'uuid', 'exists:booking_item_units,id'],
            'items.*.notes' => ['nullable', 'string', 'max:500'],
            'proof_path' => ['nullable', 'string', 'max:500'],
        ];
    }
}
