<?php

namespace App\Http\Controllers\Api\Trainer;

use App\Http\Requests\Trainer\SaveScheduleBlockRequest;
use App\Http\Resources\ScheduleBlockResource;
use App\Support\TimeSlot;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/** Travar/destravar horários da semana na agenda do personal */
class ScheduleBlockController extends TrainerController
{
    /** POST /trainer/schedule-blocks — não pode travar um horário que já tem aula */
    public function store(SaveScheduleBlockRequest $request): JsonResponse
    {
        $dados = $request->validated();
        $de = TimeSlot::toMinutes($dados['start_time']);
        $ate = TimeSlot::toMinutes($dados['end_time']);

        $comAula = $request->user()->trainerLessons()->where('weekday', $dados['weekday'])->with('student:id,name')->get()
            ->first(fn ($aula) => TimeSlot::overlaps($de, $ate, TimeSlot::toMinutes($aula->start_time), TimeSlot::toMinutes($aula->start_time) + $aula->duration_minutes));

        if ($comAula) {
            throw ValidationException::withMessages([
                'start_time' => ["Já existe aula com {$comAula->student->name} às ".substr($comAula->start_time, 0, 5).' nesse intervalo. Desmarque-a antes de travar o horário.'],
            ]);
        }

        $bloqueio = $request->user()->scheduleBlocks()->create($dados);

        return (new ScheduleBlockResource($bloqueio))->response()->setStatusCode(201);
    }

    /** DELETE /trainer/schedule-blocks/{block} */
    public function destroy(Request $request, int $block): JsonResponse
    {
        $request->user()->scheduleBlocks()->findOrFail($block)->delete();

        return response()->json(['message' => 'Horário liberado.']);
    }
}
