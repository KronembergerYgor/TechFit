<?php

namespace App\Http\Requests\Student;

use Illuminate\Foundation\Http\FormRequest;

/** Treino próprio de um dia da semana, com a lista completa de exercícios (substitui a anterior) */
class SaveOwnWorkoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'focus' => ['nullable', 'string', 'max:120'],
            'exercises' => ['present', 'array', 'max:30'],
            'exercises.*.name' => ['required', 'string', 'max:120'],
            'exercises.*.sets' => ['required', 'integer', 'min:1', 'max:50'],
            'exercises.*.reps' => ['required', 'string', 'max:30'],
            'exercises.*.load' => ['nullable', 'string', 'max:30'],
            'exercises.*.rest' => ['nullable', 'string', 'max:30'],
            'exercises.*.notes' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Dê um nome ao treino.',
            'name.max' => 'O nome do treino pode ter no máximo 100 caracteres.',
            'exercises.present' => 'Envie a lista de exercícios (pode ser vazia).',
            'exercises.max' => 'Um treino pode ter no máximo 30 exercícios.',
            'exercises.*.name.required' => 'Informe o nome de cada exercício.',
            'exercises.*.sets.required' => 'Informe as séries de cada exercício.',
            'exercises.*.sets.integer' => 'As séries precisam ser um número inteiro.',
            'exercises.*.sets.min' => 'Séries entre 1 e 50.',
            'exercises.*.sets.max' => 'Séries entre 1 e 50.',
            'exercises.*.reps.required' => 'Informe as repetições de cada exercício (ex.: 12 ou 30s).',
        ];
    }
}
