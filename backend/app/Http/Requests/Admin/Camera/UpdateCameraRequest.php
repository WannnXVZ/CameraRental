<?php

namespace App\Http\Requests\Admin\Camera;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCameraRequest extends FormRequest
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
        $cameraId = (string) $this->route('camera');

        return [
            'category_id' => ['sometimes', 'required', 'uuid', 'exists:categories,id'],
            'name' => ['sometimes', 'required', 'string', 'max:150', Rule::unique('cameras', 'name')->ignore($cameraId)],
            'brand' => ['sometimes', 'required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'kit_contents' => ['nullable', 'string'],
            'daily_price' => ['sometimes', 'required', 'numeric', 'min:0'],
            'replacement_value' => ['nullable', 'numeric', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
            'specifications' => ['nullable', 'array'],
            'specifications.*.spec_name' => ['required_with:specifications', 'string', 'max:100'],
            'specifications.*.spec_value' => ['required_with:specifications', 'string', 'max:255'],
            'specifications.*.sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
