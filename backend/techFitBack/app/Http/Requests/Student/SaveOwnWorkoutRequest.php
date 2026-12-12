<?php

namespace App\Http\Requests\Student;

use App\Http\Requests\Concerns\ExerciseRules;
use Illuminate\Foundation\Http\FormRequest;

/** Treino próprio de um dia da semana, com a lista completa de exercícios (substitui a anterior) */
class SaveOwnWorkoutRequest extends FormRequest
{
    use ExerciseRules;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'focus' => ['nullable', 'string', 'max:120'],
            ...$this->exerciseRules(),
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Dê um nome ao treino.',
            'name.max' => 'O nome do treino pode ter no máximo 100 caracteres.',
            ...$this->exerciseMessages(),
        ];
    }
}
