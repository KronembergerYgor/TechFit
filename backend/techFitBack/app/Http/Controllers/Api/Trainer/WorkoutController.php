<?php

namespace App\Http\Controllers\Api\Trainer;

use App\Http\Requests\Trainer\SavePrescribedWorkoutRequest;
use App\Http\Resources\WorkoutResource;
use App\Models\Workout;
use App\Services\WorkoutService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** Treinos que o personal prescreve para cada aluno (incluir, editar, excluir, bloquear) */
class WorkoutController extends TrainerController
{
    public function __construct(private readonly WorkoutService $workouts) {}

    /** GET /trainer/students/{student}/workouts — inclui os bloqueados */
    public function index(Request $request, int $student): AnonymousResourceCollection
    {
        $this->linkFor($request, $student);

        return WorkoutResource::collection(
            Workout::where('trainer_id', $request->user()->id)->where('student_id', $student)->with('exercises')->orderBy('name')->get()
        );
    }

    /** POST /trainer/students/{student}/workouts */
    public function store(SavePrescribedWorkoutRequest $request, int $student): JsonResponse
    {
        $this->activeLinkFor($request, $student);
        $dados = $request->validated();

        $treino = Workout::create([
            'student_id' => $student,
            'trainer_id' => $request->user()->id,
            'name' => $dados['name'],
            'focus' => $dados['focus'] ?? null,
            'weekdays' => array_values(array_unique($dados['weekdays'] ?? [])),
            'is_blocked' => $dados['is_blocked'] ?? false,
        ]);

        return (new WorkoutResource($this->workouts->syncExercises($treino, $dados['exercises'])))->response()->setStatusCode(201);
    }

    /** PUT /trainer/workouts/{workout} — substitui dados e exercícios */
    public function update(SavePrescribedWorkoutRequest $request, int $workout): WorkoutResource
    {
        $treino = $this->find($request, $workout);
        $dados = $request->validated();

        $treino->update([
            'name' => $dados['name'],
            'focus' => $dados['focus'] ?? null,
            'weekdays' => array_values(array_unique($dados['weekdays'] ?? [])),
            'is_blocked' => $dados['is_blocked'] ?? $treino->is_blocked,
        ]);

        return new WorkoutResource($this->workouts->syncExercises($treino, $dados['exercises']));
    }

    /** PATCH /trainer/workouts/{workout}/block — bloqueia/libera o treino para o aluno */
    public function block(Request $request, int $workout): WorkoutResource
    {
        $request->validate(['is_blocked' => ['required', 'boolean']]);
        $treino = $this->find($request, $workout);
        $treino->update(['is_blocked' => $request->boolean('is_blocked')]);

        return new WorkoutResource($treino->load('exercises'));
    }

    /** DELETE /trainer/workouts/{workout} */
    public function destroy(Request $request, int $workout): JsonResponse
    {
        $this->find($request, $workout)->delete();

        return response()->json(['message' => 'Treino excluído.']);
    }

    /** Treino prescrito pelo personal logado (de outro personal ou próprio do aluno: 404) */
    private function find(Request $request, int $id): Workout
    {
        return Workout::where('trainer_id', $request->user()->id)->findOrFail($id);
    }
}
