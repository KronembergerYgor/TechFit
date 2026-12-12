<?php

namespace App\Http\Controllers\Api\Trainer;

use App\Http\Requests\Trainer\SaveDietPlanRequest;
use App\Http\Resources\DietPlanResource;
use App\Models\DietPlan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** Planos de alimentação que o personal passa para cada aluno (incluir, editar, excluir, bloquear) */
class DietPlanController extends TrainerController
{
    /** GET /trainer/students/{student}/diet-plans */
    public function index(Request $request, int $student): AnonymousResourceCollection
    {
        $this->linkFor($request, $student);

        return DietPlanResource::collection(
            DietPlan::where('trainer_id', $request->user()->id)->where('student_id', $student)->latest()->get()
        );
    }

    /** POST /trainer/students/{student}/diet-plans */
    public function store(SaveDietPlanRequest $request, int $student): JsonResponse
    {
        $this->activeLinkFor($request, $student);

        $plano = DietPlan::create([
            ...$request->validated(),
            'trainer_id' => $request->user()->id,
            'student_id' => $student,
        ]);

        return (new DietPlanResource($plano))->response()->setStatusCode(201);
    }

    /** PUT /trainer/diet-plans/{dietPlan} */
    public function update(SaveDietPlanRequest $request, int $dietPlan): DietPlanResource
    {
        $plano = $this->find($request, $dietPlan);
        $plano->update($request->validated());

        return new DietPlanResource($plano);
    }

    /** PATCH /trainer/diet-plans/{dietPlan}/block */
    public function block(Request $request, int $dietPlan): DietPlanResource
    {
        $request->validate(['is_blocked' => ['required', 'boolean']]);
        $plano = $this->find($request, $dietPlan);
        $plano->update(['is_blocked' => $request->boolean('is_blocked')]);

        return new DietPlanResource($plano);
    }

    /** DELETE /trainer/diet-plans/{dietPlan} */
    public function destroy(Request $request, int $dietPlan): JsonResponse
    {
        $this->find($request, $dietPlan)->delete();

        return response()->json(['message' => 'Plano de alimentação excluído.']);
    }

    private function find(Request $request, int $id): DietPlan
    {
        return DietPlan::where('trainer_id', $request->user()->id)->findOrFail($id);
    }
}
