<?php

namespace Tests\Feature\Trainer;

use App\Models\Lesson;
use App\Models\LessonRecord;
use App\Models\Payment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

/** Dashboard do personal */
class TrainerDashboardTest extends TestCase
{
    use RefreshDatabase, TrainerTestHelpers;

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_indicadores_grafico_e_proximas_aulas(): void
    {
        Carbon::setTestNow('2026-12-14 10:00:00'); // segunda
        $personal = $this->loginAsTrainer();
        $ana = $this->student(['name' => 'Ana']);
        $vinculoAna = $this->link($personal, $ana, ['next_due_date' => '2026-12-01']); // vencida
        $this->link($personal, $this->student(), ['next_due_date' => '2026-12-30']);
        $this->link($personal, $this->student(), ['active' => false]);

        Payment::create(['trainer_student_id' => $vinculoAna->id, 'amount' => 250, 'paid_at' => '2026-12-05']);
        Payment::create(['trainer_student_id' => $vinculoAna->id, 'amount' => 200, 'paid_at' => '2026-11-05']);
        Payment::create(['trainer_student_id' => $vinculoAna->id, 'amount' => 999, 'paid_at' => '2026-05-05']); // fora dos 6 meses

        $base = ['trainer_id' => $personal->id, 'student_id' => $ana->id, 'title' => 'Treino', 'location_name' => 'Academia'];
        Lesson::create($base + ['weekday' => 0, 'start_time' => '18:00']); // hoje mais tarde
        Lesson::create($base + ['weekday' => 2, 'start_time' => '07:00']);

        // semana passada (07 a 13/12): 2 realizadas e 1 falta; a da semana retrasada não conta
        $aulaSegunda = Lesson::where('weekday', 0)->first();
        foreach ([['2026-12-07', 'done'], ['2026-12-09', 'done'], ['2026-12-11', 'missed'], ['2026-11-30', 'done']] as [$data, $status]) {
            LessonRecord::create(['trainer_id' => $personal->id, 'student_id' => $ana->id, 'date' => $data, 'status' => $status]);
        }
        $this->assertNotNull($aulaSegunda);

        $this->getJson('/api/trainer/dashboard')
            ->assertOk()
            ->assertJsonPath('active_students', 2)
            ->assertJsonPath('monthly_revenue', 250)
            ->assertJsonPath('revenue_change_percent', 25)
            ->assertJsonPath('lessons_this_week', 2)
            ->assertJsonPath('lessons_done_last_week', 2)
            ->assertJsonPath('upcoming_lessons.0.duration_minutes', 60)
            ->assertJsonCount(6, 'revenue_chart')
            ->assertJsonPath('revenue_chart.0.month', '2026-07')
            ->assertJsonPath('revenue_chart.5.total', 250)
            ->assertJsonPath('upcoming_lessons.0.student.name', 'Ana')
            ->assertJsonPath('upcoming_lessons.0.starts_at', Carbon::parse('2026-12-14 18:00:00')->toIso8601String())
            ->assertJsonPath('payment_status.overdue', 1)
            ->assertJsonPath('payment_status.up_to_date', 1);
    }
}
