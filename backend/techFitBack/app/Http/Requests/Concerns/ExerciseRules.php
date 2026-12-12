<?php

namespace App\Http\Requests\Concerns;

/** Regras e mensagens da lista de exercícios de um treino (aluno e personal) */
trait ExerciseRules
{
    protected function exerciseRules(): array
    {
        return [
            'exercises' => ['present', 'array', 'max:30'],
            'exercises.*.name' => ['required', 'string', 'max:120'],
            'exercises.*.sets' => ['required', 'integer', 'min:1', 'max:50'],
            'exercises.*.reps' => ['required', 'string', 'max:30'],
            'exercises.*.load' => ['nullable', 'string', 'max:30'],
            'exercises.*.rest' => ['nullable', 'string', 'max:30'],
            'exercises.*.notes' => ['nullable', 'string', 'max:255'],
        ];
    }

    protected function exerciseMessages(): array
    {
        return [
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
