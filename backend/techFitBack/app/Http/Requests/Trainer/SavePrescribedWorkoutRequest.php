<?php

namespace App\Http\Requests\Trainer;

use App\Http\Requests\Concerns\ExerciseRules;
use Illuminate\Foundation\Http\FormRequest;

/** Treino prescrito pelo personal para um aluno (dias da semana + exercícios) */
class SavePrescribedWorkoutRequest extends FormRequest
{
    use ExerciseRules;

    public function authorize(): bool
    {
        return true; // a rota já exige login + perfil personal
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'focus' => ['nullable', 'string', 'max:120'],
            'weekdays' => ['array', 'max:7'],
            'weekdays.*' => ['integer', 'distinct', 'between:0,6'],
            'is_blocked' => ['boolean'],
            ...$this->exerciseRules(),
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Dê um nome ao treino.',
            'weekdays.*' => 'Dias da semana inválidos (0 = segunda ... 6 = domingo).',
            ...$this->exerciseMessages(),
        ];
    }
}
