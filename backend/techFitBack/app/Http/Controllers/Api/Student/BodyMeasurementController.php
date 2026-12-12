<?php

namespace App\Http\Controllers\Api\Student;

use App\Http\Controllers\Controller;
use App\Http\Requests\Student\SaveBodyMeasurementRequest;
use App\Http\Resources\BodyMeasurementResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** "Minha Ficha" — CRUD das medidas físicas do aluno (cada aluno só vê/altera as próprias) */
class BodyMeasurementController extends Controller
{
    /** GET /student/measurements — da mais recente para a mais antiga */
    public function index(Request $request): AnonymousResourceCollection
    {
        $medidas = $request->user()->bodyMeasurements()
            ->orderByDesc('measured_at')
            ->orderByDesc('id')
            ->get();

        return BodyMeasurementResource::collection($medidas);
    }

    /** POST /student/measurements */
    public function store(SaveBodyMeasurementRequest $request): JsonResponse
    {
        $medida = $request->user()->bodyMeasurements()->create($request->validated());

        return (new BodyMeasurementResource($medida))->response()->setStatusCode(201);
    }

    /** PUT /student/measurements/{id} */
    public function update(SaveBodyMeasurementRequest $request, int $measurement): BodyMeasurementResource
    {
        // busca dentro das medidas do próprio aluno: de outro aluno dá 404
        $medida = $request->user()->bodyMeasurements()->findOrFail($measurement);
        $medida->update($request->validated());

        return new BodyMeasurementResource($medida);
    }

    /** DELETE /student/measurements/{id} */
    public function destroy(Request $request, int $measurement): JsonResponse
    {
        $request->user()->bodyMeasurements()->findOrFail($measurement)->delete();

        return response()->json(['message' => 'Medição excluída.']);
    }
}
