<?php

namespace App\Http\Requests\Booking;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class PreviewBookingRequest extends FormRequest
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
            'fulfillment_method' => ['required', 'string', 'in:pickup,delivery'],
            'address_id' => ['nullable', 'uuid', 'exists:addresses,id'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.camera_id' => ['required', 'uuid', 'exists:cameras,id'],
            'items.*.start_date' => ['required', 'date', 'after_or_equal:today'],
            'items.*.end_date' => ['required', 'date', 'after_or_equal:items.*.start_date'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:10'],
        ];
    }
}
