<?php

namespace App\Http\Requests\Admin\CameraUnit;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCameraUnitRequest extends FormRequest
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
        $unitId = (string) $this->route('unit');

        return [
            'unit_code' => ['sometimes', 'required', 'string', 'max:50', Rule::unique('camera_units', 'unit_code')->ignore($unitId)],
            'serial_number' => ['nullable', 'string', 'max:100', Rule::unique('camera_units', 'serial_number')->ignore($unitId)],
            'operational_status' => ['sometimes', 'required', 'string', 'in:active,maintenance,damaged,lost'],
            'condition_notes' => ['nullable', 'string'],
            'purchase_date' => ['nullable', 'date'],
        ];
    }
}
