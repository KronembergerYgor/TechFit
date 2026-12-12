<?php

namespace Tests\Feature\Student;

use App\Models\Lesson;
use App\Models\Workout;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

/** Dashboard do aluno */
class DashboardTest extends TestCase
{
    use RefreshDatabase, StudentTestHelpers;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-14 10:00:00'); // segunda-feira (weekday 0)
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_treino_do_personal_tem_prioridade_sobre_o_proprio(): void
    {
        $aluno = $this->loginAsStudent();
        $personal = $this->createTrainer(['name' => 'Carlos']);
        $this->link($personal, $aluno);

        Workout::create(['student_id' => $aluno->id, 'name' => 'Meu', 'weekday' => 0]);
        Workout::create(['student_id' => $aluno->id, 'trainer_id' => $personal->id, 'name' => 'Do Carlos', 'weekdays' => [0]]);

        $this->getJson('/api/student/dashboard')
            ->assertOk()
            ->assertJsonPath('today_workout.source', 'trainer')
            ->assertJsonPath('today_workout.trainer.name', 'Carlos')
            ->assertJsonPath('today_workout.workout.name', 'Do Carlos');
    }

    public function test_sem_treino_do_personal_usa_o_proprio(): void
    {
        $aluno = $this->loginAsStudent();
        Workout::create(['student_id' => $aluno->id, 'name' => 'Meu de segunda', 'weekday' => 0]);

        $this->getJson('/api/student/dashboard')
            ->assertJsonPath('today_workout.source', 'own')
            ->assertJsonPath('today_workout.workout.name', 'Meu de segunda');
    }

    public function test_proxima_aula_e_mensalidades(): void
    {
        $aluno = $this->loginAsStudent();
        $personal = $this->createTrainer();
        $this->link($personal, $aluno, ['next_due_date' => '2026-12-12']); // vencida há 2 dias

        $base = ['trainer_id' => $personal->id, 'student_id' => $aluno->id, 'title' => 'Treino', 'location_name' => 'Academia'];
        Lesson::create($base + ['weekday' => 0, 'start_time' => '07:00']); // já passou hoje -> próxima segunda
        Lesson::create($base + ['weekday' => 1, 'start_time' => '18:30']); // amanhã

        $this->getJson('/api/student/dashboard')
            ->assertJsonPath('next_lesson.starts_at', Carbon::parse('2026-12-15 18:30:00')->toIso8601String())
            ->assertJsonPath('overdue_count', 1)
            ->assertJsonPath('fees.0.days_until_due', -2);
    }
}
