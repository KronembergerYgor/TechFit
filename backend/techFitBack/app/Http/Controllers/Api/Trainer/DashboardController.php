<?php

namespace App\Http\Controllers\Api\Trainer;

use App\Models\Lesson;
use App\Models\LessonRecord;
use App\Models\Payment;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

/** Dashboard do personal: indicadores, gráfico de mensalidades, próximos compromissos e status dos alunos */
class DashboardController extends TrainerController
{
    /** GET /trainer/dashboard */
    public function __invoke(Request $request): JsonResponse
    {
        $personal = $request->user();
        $agora = Carbon::now();
        $hoje = Carbon::today()->toDateString();

        $ativos = $personal->studentLinks()->active();
        $alunosAtivos = (clone $ativos)->pluck('student_id');

        // ---------- gráfico: recebido nos últimos 6 meses (inclui o atual) ----------
        $inicio = $agora->copy()->subMonthsNoOverflow(5)->startOfMonth();
        $pagamentos = Payment::whereHas('link', fn (Builder $q) => $q->where('trainer_id', $personal->id))
            ->where('paid_at', '>=', $inicio->toDateString())
            ->get(['amount', 'paid_at'])
            ->groupBy(fn (Payment $p) => $p->paid_at->format('Y-m'));

        $grafico = collect(range(0, 5))->map(function (int $i) use ($inicio, $pagamentos) {
            $mes = $inicio->copy()->addMonthsNoOverflow($i);

            return ['month' => $mes->format('Y-m'), 'total' => (float) $pagamentos->get($mes->format('Y-m'), collect())->sum('amount')];
        });

        $receitaMes = $grafico->last()['total'];
        $receitaAnterior = $grafico->get(4)['total'];

        // ---------- aulas da semana e próximos compromissos ----------
        $aulas = $personal->trainerLessons()->whereIn('student_id', $alunosAtivos)->with('student')->get();
        $proximas = $aulas
            ->map(fn (Lesson $aula) => ['aula' => $aula, 'quando' => $aula->nextOccurrence($agora)])
            ->sortBy('quando')
            ->take(5)
            ->map(fn ($p) => [
                'lesson_id' => $p['aula']->id,
                'starts_at' => $p['quando']->toIso8601String(),
                'title' => $p['aula']->title,
                'location_name' => $p['aula']->location_name,
                'duration_minutes' => $p['aula']->duration_minutes,
                'student' => ['id' => $p['aula']->student->id, 'name' => $p['aula']->student->name],
            ])
            ->values();

        $vencidos = (clone $ativos)->whereNotNull('next_due_date')->where('next_due_date', '<', $hoje)->count();

        // aulas realizadas na semana passada (segunda a domingo), pelo histórico de presença
        $semanaPassada = $agora->copy()->subWeek();
        $realizadasSemanaPassada = LessonRecord::where('trainer_id', $personal->id)
            ->where('status', LessonRecord::DONE)
            ->whereBetween('date', [$semanaPassada->copy()->startOfWeek()->toDateString(), $semanaPassada->copy()->endOfWeek()->toDateString()])
            ->count();

        return response()->json([
            'active_students' => $alunosAtivos->count(),
            'new_students_this_month' => (clone $ativos)->where('created_at', '>=', $agora->copy()->startOfMonth())->count(),
            'monthly_revenue' => $receitaMes,
            'revenue_change_percent' => $receitaAnterior > 0 ? round(($receitaMes - $receitaAnterior) / $receitaAnterior * 100, 1) : null,
            'lessons_this_week' => $aulas->count(), // aulas semanais = aulas por semana
            'lessons_done_last_week' => $realizadasSemanaPassada,
            'revenue_chart' => $grafico,
            'upcoming_lessons' => $proximas,
            'payment_status' => [
                'up_to_date' => $alunosAtivos->count() - $vencidos,
                'overdue' => $vencidos,
            ],
        ]);
    }
}
