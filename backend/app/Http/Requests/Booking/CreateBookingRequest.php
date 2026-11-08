<?php

namespace App\Http\Requests\Booking;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class CreateBookingRequest extends FormRequest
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
            'address_id' => ['required_if:fulfillment_method,delivery', 'nullable', 'uuid', 'exists:addresses,id'],
            'payment_method_id' => ['required', 'uuid', 'exists:payment_methods,id'],
            'notes' => ['nullable', 'string', 'max:500'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.camera_id' => ['required', 'uuid', 'exists:cameras,id'],
            'items.*.start_date' => ['required', 'date', 'after_or_equal:today'],
            'items.*.end_date' => ['required', 'date', 'after_or_equal:items.*.start_date'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:10'],
        ];
    }
}
