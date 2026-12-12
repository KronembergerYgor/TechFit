<?php

namespace App\Services;

use App\Models\Workout;
use Illuminate\Support\Facades\DB;

/** Regras de gravação de treinos, usadas tanto pelo aluno (treino próprio) quanto pelo personal */
class WorkoutService
{
    /**
     * Substitui os exercícios do treino pela lista recebida, na ordem recebida.
     *
     * @param  array<int, array<string, mixed>>  $exercicios
     */
    public function syncExercises(Workout $treino, array $exercicios): Workout
    {
        DB::transaction(function () use ($treino, $exercicios) {
            $treino->exercises()->delete();
            foreach (array_values($exercicios) as $posicao => $ex) {
                $treino->exercises()->create([...$ex, 'position' => $posicao]);
            }
        });

        return $treino->load('exercises');
    }
}
