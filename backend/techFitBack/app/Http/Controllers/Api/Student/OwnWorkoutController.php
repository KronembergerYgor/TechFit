<?php

namespace App\Http\Controllers\Api\Student;

use App\Http\Controllers\Controller;
use App\Http\Requests\Student\SaveOwnWorkoutRequest;
use App\Http\Resources\WorkoutResource;
use App\Models\Workout;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

/**
 * Treinos criados pelo próprio aluno: no máximo UM por dia da semana (0 = segunda ... 6 = domingo).
 * O dia é a "chave": PUT cria ou atualiza o treino daquele dia.
 */
class OwnWorkoutController extends Controller
{
    /** GET /student/own-workouts — treinos próprios da semana */
    public function index(Request $request): AnonymousResourceCollection
    {
        $treinos = $request->user()->workouts()->own()
            ->with('exercises')
            ->orderBy('weekday')
            ->get();

        return WorkoutResource::collection($treinos);
    }

    /** PUT /student/own-workouts/{weekday} — cria ou substitui o treino do dia (com os exercícios) */
    public function update(SaveOwnWorkoutRequest $request, int $weekday): WorkoutResource
    {
        $dados = $request->validated();

        $treino = DB::transaction(function () use ($request, $weekday, $dados) {
            $treino = Workout::updateOrCreate(
                ['student_id' => $request->user()->id, 'trainer_id' => null, 'weekday' => $weekday],
                ['name' => $dados['name'], 'focus' => $dados['focus'] ?? null],
            );

            // a lista enviada substitui a anterior, na ordem recebida
            $treino->exercises()->delete();
            foreach ($dados['exercises'] as $posicao => $ex) {
                $treino->exercises()->create([...$ex, 'position' => $posicao]);
            }

            return $treino;
        });

        return new WorkoutResource($treino->load('exercises'));
    }

    /** DELETE /student/own-workouts/{weekday} */
    public function destroy(Request $request, int $weekday): JsonResponse
    {
        $request->user()->workouts()->own()->where('weekday', $weekday)->firstOrFail()->delete();

        return response()->json(['message' => 'Treino excluído.']);
    }
}
