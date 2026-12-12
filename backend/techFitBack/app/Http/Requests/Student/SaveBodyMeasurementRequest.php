<?php

namespace App\Http\Requests\Student;

use Illuminate\Foundation\Http\FormRequest;

/** Medição da "Minha Ficha" (peso em kg, medidas em cm, gordura em %) */
class SaveBodyMeasurementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $medida = ['nullable', 'numeric', 'min:0', 'max:300'];

        return [
            'measured_at' => ['required', 'date', 'before_or_equal:today'],
            'weight' => ['required', 'numeric', 'gt:0', 'max:400'],
            'height' => ['required', 'numeric', 'min:50', 'max:250'],
            'muscle_mass' => ['nullable', 'numeric', 'min:0', 'max:200'],
            'body_fat' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'waist' => $medida,
            'hip' => $medida,
            'arm' => $medida,
            'thigh' => $medida,
        ];
    }

    public function messages(): array
    {
        return [
            'measured_at.required' => 'Informe a data.',
            'measured_at.before_or_equal' => 'A data não pode ser no futuro.',
            'weight.required' => 'Informe o peso.',
            'weight.*' => 'Informe um peso válido.',
            'height.required' => 'Informe a altura.',
            'height.*' => 'Informe a altura em cm (entre 50 e 250).',
            'body_fat.*' => 'A gordura corporal deve estar entre 0 e 100%.',
            '*.numeric' => 'Valor inválido.',
            '*.min' => 'Valor inválido.',
            '*.max' => 'Valor muito alto.',
        ];
    }
}
