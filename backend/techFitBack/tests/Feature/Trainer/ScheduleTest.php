<?php

namespace Tests\Feature\Trainer;

use App\Models\LessonRecord;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

/** "Agenda": marcar/desmarcar aulas, conflitos, horários travados e histórico */
class ScheduleTest extends TestCase
{
    use RefreshDatabase, TrainerTestHelpers;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-14 10:00:00'); // segunda-feira
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function aula(int $alunoId, string $hora = '07:00', int $dia = 0, int $duracao = 60): array
    {
        return [
            'student_id' => $alunoId, 'weekday' => $dia, 'start_time' => $hora, 'duration_minutes' => $duracao,
            'title' => 'Treino de força', 'location_name' => 'Academia', 'location_address' => 'Rua A, 1',
        ];
    }

    public function test_marca_aula_e_detecta_conflito(): void
    {
        $personal = $this->loginAsTrainer();
        $ana = $this->student(['name' => 'Ana']);
        $bruno = $this->student();
        $this->link($personal, $ana);
        $this->link($personal, $bruno);

        $this->postJson('/api/trainer/lessons', $this->aula($ana->id, '07:00'))->assertCreated()->assertJsonPath('data.student.name', 'Ana');

        $this->postJson('/api/trainer/lessons', $this->aula($bruno->id, '07:30'))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('start_time');
        $this->postJson('/api/trainer/lessons', $this->aula($bruno->id, '08:00'))->assertCreated(); // encostado, sem sobrepor
        $this->postJson('/api/trainer/lessons', $this->aula($bruno->id, '07:00', dia: 1))->assertCreated(); // outro dia

        $this->getJson('/api/trainer/schedule')->assertOk()->assertJsonCount(3, 'lessons');
    }

    public function test_editar_aula_nao_conflita_com_ela_mesma(): void
    {
        $personal = $this->loginAsTrainer();
        $ana = $this->student();
        $this->link($personal, $ana);
        $id = $this->postJson('/api/trainer/lessons', $this->aula($ana->id, '07:00'))->json('data.id');

        $this->putJson("/api/trainer/lessons/{$id}", $this->aula($ana->id, '07:30'))->assertOk()->assertJsonPath('data.start_time', '07:30');
    }

    public function test_horario_travado_impede_aula_e_vice_versa(): void
    {
        $personal = $this->loginAsTrainer();
        $ana = $this->student();
        $this->link($personal, $ana);

        $this->postJson('/api/trainer/schedule-blocks', ['weekday' => 0, 'start_time' => '12:00', 'end_time' => '14:00', 'reason' => 'Almoço'])->assertCreated();
        $this->postJson('/api/trainer/lessons', $this->aula($ana->id, '13:00'))->assertUnprocessable()->assertJsonValidationErrors('start_time');

        $this->postJson('/api/trainer/lessons', $this->aula($ana->id, '07:00'))->assertCreated();
        $this->postJson('/api/trainer/schedule-blocks', ['weekday' => 0, 'start_time' => '06:30', 'end_time' => '07:30'])->assertUnprocessable();

        $this->getJson('/api/trainer/schedule')->assertJsonCount(1, 'blocks');
    }

    public function test_aula_so_para_aluno_vinculado_e_ativo(): void
    {
        $personal = $this->loginAsTrainer();
        $semVinculo = $this->student();
        $inativo = $this->student();
        $this->link($personal, $inativo, ['active' => false]);

        $this->postJson('/api/trainer/lessons', $this->aula($semVinculo->id))->assertNotFound();
        $this->postJson('/api/trainer/lessons', $this->aula($inativo->id))->assertNotFound();
    }

    public function test_registra_presenca_e_mostra_historico_mesmo_apos_desmarcar(): void
    {
        $personal = $this->loginAsTrainer();
        $ana = $this->student();
        $this->link($personal, $ana);
        $id = $this->postJson('/api/trainer/lessons', $this->aula($ana->id, '07:00', dia: 0))->json('data.id');

        $this->postJson("/api/trainer/lessons/{$id}/records", ['date' => '2026-12-14', 'status' => 'done'])->assertCreated();
        $this->postJson("/api/trainer/lessons/{$id}/records", ['date' => '2026-12-07', 'status' => 'missed'])->assertCreated();
        $this->postJson("/api/trainer/lessons/{$id}/records", ['date' => '2026-12-07', 'status' => 'cancelled'])->assertOk(); // corrige o mesmo dia
        $this->postJson("/api/trainer/lessons/{$id}/records", ['date' => '2026-12-08', 'status' => 'done'])->assertUnprocessable(); // terça
        $this->postJson("/api/trainer/lessons/{$id}/records", ['date' => '2026-12-21', 'status' => 'done'])->assertUnprocessable(); // futuro

        $this->deleteJson("/api/trainer/lessons/{$id}")->assertOk();

        $this->getJson("/api/trainer/students/{$ana->id}/lessons/history")
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.date', '2026-12-14')
            ->assertJsonPath('data.0.lesson_id', null)
            ->assertJsonPath('summary.done', 1)
            ->assertJsonPath('summary.missed', 0);
        $this->assertSame(LessonRecord::CANCELLED, LessonRecord::where('date', '2026-12-07')->value('status'));
    }
}
