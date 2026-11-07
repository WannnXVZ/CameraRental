<?php

namespace App\Http\Requests\Admin\CameraUnit;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreCameraUnitRequest extends FormRequest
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
            'unit_code' => ['required', 'string', 'max:50', 'unique:camera_units,unit_code'],
            'serial_number' => ['nullable', 'string', 'max:100', 'unique:camera_units,serial_number'],
            'operational_status' => ['nullable', 'string', 'in:active,maintenance,damaged,lost'],
            'condition_notes' => ['nullable', 'string'],
            'purchase_date' => ['nullable', 'date'],
        ];
    }
}
