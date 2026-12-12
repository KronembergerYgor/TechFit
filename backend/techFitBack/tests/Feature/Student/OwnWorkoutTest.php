<?php

namespace Tests\Feature\Student;

use App\Models\User;
use App\Models\Workout;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Treinos próprios: um por dia da semana */
class OwnWorkoutTest extends TestCase
{
    use RefreshDatabase, StudentTestHelpers;

    private function payload(string $nome = 'Treino de pernas'): array
    {
        return [
            'name' => $nome,
            'focus' => 'Quadríceps',
            'exercises' => [
                ['name' => 'Agachamento', 'sets' => 4, 'reps' => '10', 'load' => '50 kg', 'rest' => '90s'],
                ['name' => 'Leg press', 'sets' => 3, 'reps' => '12'],
            ],
        ];
    }

    public function test_cria_treino_do_dia_com_exercicios_em_ordem(): void
    {
        $this->loginAsStudent();

        // criar responde 201; atualizar um treino que já existe responde 200
        $this->putJson('/api/student/own-workouts/2', $this->payload())
            ->assertCreated()
            ->assertJsonPath('data.weekday', 2)
            ->assertJsonPath('data.is_own', true)
            ->assertJsonPath('data.exercises.0.name', 'Agachamento')
            ->assertJsonPath('data.exercises.1.name', 'Leg press');
    }

    public function test_salvar_de_novo_no_mesmo_dia_atualiza_sem_duplicar(): void
    {
        $aluno = $this->loginAsStudent();

        $this->putJson('/api/student/own-workouts/0', $this->payload('Primeiro'))->assertCreated();
        $this->putJson('/api/student/own-workouts/0', ['name' => 'Segundo', 'exercises' => []])
            ->assertOk()
            ->assertJsonPath('data.name', 'Segundo')
            ->assertJsonCount(0, 'data.exercises');

        $this->assertSame(1, $aluno->workouts()->own()->where('weekday', 0)->count());
    }

    public function test_lista_apenas_os_treinos_proprios_do_aluno_logado(): void
    {
        $outro = User::factory()->student()->create();
        Workout::create(['student_id' => $outro->id, 'name' => 'Do outro', 'weekday' => 1]);

        $this->loginAsStudent();
        $this->putJson('/api/student/own-workouts/3', $this->payload('Meu'))->assertCreated();

        $this->getJson('/api/student/own-workouts')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Meu');
    }

    public function test_exclui_treino_do_dia(): void
    {
        $aluno = $this->loginAsStudent();
        $this->putJson('/api/student/own-workouts/4', $this->payload())->assertCreated();

        $this->deleteJson('/api/student/own-workouts/4')->assertOk();
        $this->deleteJson('/api/student/own-workouts/4')->assertNotFound();
        $this->assertSame(0, $aluno->workouts()->count());
    }

    public function test_dia_invalido_da_404(): void
    {
        $this->loginAsStudent();

        $this->putJson('/api/student/own-workouts/7', $this->payload())->assertNotFound();
    }

    public function test_valida_campos(): void
    {
        $this->loginAsStudent();

        $this->putJson('/api/student/own-workouts/1', ['exercises' => [['sets' => 0]]])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'exercises.0.name', 'exercises.0.sets', 'exercises.0.reps']);
    }
}
