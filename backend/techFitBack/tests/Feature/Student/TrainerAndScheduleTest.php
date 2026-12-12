<?php

namespace Tests\Feature\Student;

use App\Models\Lesson;
use App\Models\Workout;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** "Meus Treinos" (personais com vínculo) e "Agenda" */
class TrainerAndScheduleTest extends TestCase
{
    use RefreshDatabase, StudentTestHelpers;

    public function test_lista_personais_ativos_com_treinos_liberados_e_status_da_mensalidade(): void
    {
        $aluno = $this->loginAsStudent();
        $carlos = $this->createTrainer(['name' => 'Carlos', 'cell_phone' => '11987654321']);
        $ex = $this->createTrainer(['name' => 'Ex-personal']);

        $this->link($carlos, $aluno, ['next_due_date' => now()->subDays(2)->toDateString(), 'notes' => 'Beba água']);
        $this->link($ex, $aluno, ['active' => false]);

        $liberado = Workout::create(['student_id' => $aluno->id, 'trainer_id' => $carlos->id, 'name' => 'Treino A', 'weekdays' => [0, 2]]);
        $liberado->exercises()->create(['name' => 'Supino', 'sets' => 4, 'reps' => '10', 'position' => 0]);
        Workout::create(['student_id' => $aluno->id, 'trainer_id' => $carlos->id, 'name' => 'Bloqueado', 'is_blocked' => true]);

        $this->getJson('/api/student/trainers')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.trainer.name', 'Carlos')
            ->assertJsonPath('data.0.trainer.whatsapp', '11987654321')
            ->assertJsonPath('data.0.is_overdue', true)
            ->assertJsonPath('data.0.days_until_due', -2)
            ->assertJsonPath('data.0.notes', 'Beba água')
            ->assertJsonCount(1, 'data.0.workouts')
            ->assertJsonPath('data.0.workouts.0.weekdays', [0, 2])
            ->assertJsonPath('data.0.workouts.0.exercises.0.name', 'Supino');
    }

    public function test_agenda_mostra_so_aulas_de_vinculos_ativos(): void
    {
        $aluno = $this->loginAsStudent();
        $ativo = $this->createTrainer();
        $inativo = $this->createTrainer();
        $this->link($ativo, $aluno);
        $this->link($inativo, $aluno, ['active' => false]);

        $base = ['student_id' => $aluno->id, 'start_time' => '07:00', 'title' => 'Treino', 'location_name' => 'Academia'];
        Lesson::create($base + ['trainer_id' => $ativo->id, 'weekday' => 0]);
        Lesson::create($base + ['trainer_id' => $inativo->id, 'weekday' => 1]);

        $this->getJson('/api/student/schedule')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.start_time', '07:00')
            ->assertJsonPath('data.0.trainer.id', $ativo->id);
    }
}
