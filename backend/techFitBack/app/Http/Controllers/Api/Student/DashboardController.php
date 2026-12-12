<?php

namespace App\Http\Controllers\Api\Student;

use App\Http\Controllers\Controller;
use App\Http\Resources\WorkoutResource;
use App\Models\Lesson;
use App\Models\TrainerStudent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

/**
 * Dashboard do aluno: treino do dia, próximo agendamento e mensalidades.
 * Regra do treino do dia: o treino do personal tem prioridade; se não houver, vale o treino próprio.
 */
class DashboardController extends Controller
{
    /** GET /student/dashboard */
    public function __invoke(Request $request): JsonResponse
    {
        $aluno = $request->user();
        $agora = Carbon::now();
        $hoje = $agora->dayOfWeekIso - 1; // 0 = segunda ... 6 = domingo

        $vinculos = $aluno->trainerLinks()->active()->with('trainer')->get();
        $personais = $vinculos->pluck('trainer_id');

        // ---------- treino do dia ----------
        $doPersonal = $aluno->workouts()->fromTrainers()
            ->whereIn('trainer_id', $personais)
            ->with(['exercises', 'trainer'])
            ->get()
            ->first(fn ($treino) => $treino->isScheduledOn($hoje));

        $treinoHoje = $doPersonal ?? $aluno->workouts()->own()->where('weekday', $hoje)->with('exercises')->first();

        // ---------- próximo agendamento ----------
        $proxima = $aluno->lessons()->whereIn('trainer_id', $personais)->with('trainer')->get()
            ->map(fn (Lesson $aula) => ['aula' => $aula, 'quando' => $aula->nextOccurrence($agora)])
            ->sortBy('quando')
            ->first();

        // ---------- mensalidades (só status; o pagamento é feito fora do portal) ----------
        $mensalidades = $vinculos
            ->map(fn (TrainerStudent $v) => [
                'trainer_id' => $v->trainer_id,
                'trainer_name' => $v->trainer->name,
                'monthly_fee' => (float) $v->monthly_fee,
                'next_due_date' => $v->next_due_date?->toDateString(),
                'days_until_due' => $v->daysUntilDue(),
                'is_overdue' => $v->isOverdue(),
            ])
            ->sortBy(fn ($m) => $m['days_until_due'] ?? PHP_INT_MAX)
            ->values();

        return response()->json([
            'today_workout' => $treinoHoje ? [
                'source' => $treinoHoje->isOwn() ? 'own' : 'trainer',
                'trainer' => $treinoHoje->isOwn() ? null : ['id' => $treinoHoje->trainer->id, 'name' => $treinoHoje->trainer->name],
                'workout' => new WorkoutResource($treinoHoje),
            ] : null,
            'next_lesson' => $proxima ? [
                'starts_at' => $proxima['quando']->toIso8601String(),
                'title' => $proxima['aula']->title,
                'location_name' => $proxima['aula']->location_name,
                'location_address' => $proxima['aula']->location_address,
                'trainer' => ['id' => $proxima['aula']->trainer->id, 'name' => $proxima['aula']->trainer->name],
            ] : null,
            'fees' => $mensalidades,
            'overdue_count' => $mensalidades->where('is_overdue', true)->count(),
        ]);
    }
}
