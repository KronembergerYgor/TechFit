<?php

namespace Tests\Feature\Trainer;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** Treinos prescritos e planos de alimentação (incluir, editar, excluir, bloquear) */
class WorkoutAndDietTest extends TestCase
{
    use RefreshDatabase, TrainerTestHelpers;

    private function treino(string $nome = 'Treino A'): array
    {
        return [
            'name' => $nome,
            'focus' => 'Peito',
            'weekdays' => [0, 2, 2],
            'exercises' => [['name' => 'Supino', 'sets' => 4, 'reps' => '10', 'load' => '40 kg']],
        ];
    }

    public function test_prescreve_treino_e_o_aluno_ve_ate_ser_bloqueado(): void
    {
        $personal = $this->loginAsTrainer();
        $aluno = $this->student();
        $this->link($personal, $aluno);

        $this->postJson("/api/trainer/students/{$aluno->id}/workouts", ['weekdays' => [0, 2], ...collect($this->treino())->except('weekdays')->all()])
            ->assertCreated()
            ->assertJsonPath('data.weekdays', [0, 2])
            ->assertJsonPath('data.is_blocked', false)
            ->assertJsonPath('data.exercises.0.name', 'Supino');
        $id = $this->getJson("/api/trainer/students/{$aluno->id}/workouts")->json('data.0.id');

        Sanctum::actingAs($aluno);
        $this->getJson('/api/student/trainers')->assertJsonCount(1, 'data.0.workouts');

        Sanctum::actingAs($personal);
        $this->patchJson("/api/trainer/workouts/{$id}/block", ['is_blocked' => true])->assertOk()->assertJsonPath('data.is_blocked', true);

        Sanctum::actingAs($aluno);
        $this->getJson('/api/student/trainers')->assertJsonCount(0, 'data.0.workouts');
    }

    public function test_dias_repetidos_sao_rejeitados(): void
    {
        $personal = $this->loginAsTrainer();
        $aluno = $this->student();
        $this->link($personal, $aluno);

        $this->postJson("/api/trainer/students/{$aluno->id}/workouts", $this->treino())
            ->assertUnprocessable()
            ->assertJsonValidationErrors('weekdays.1');
    }

    public function test_edita_substituindo_exercicios_e_exclui(): void
    {
        $personal = $this->loginAsTrainer();
        $aluno = $this->student();
        $this->link($personal, $aluno);
        $payload = ['weekdays' => [1]] + $this->treino();
        $payload['weekdays'] = [1];
        $id = $this->postJson("/api/trainer/students/{$aluno->id}/workouts", $payload)->json('data.id');

        $this->putJson("/api/trainer/workouts/{$id}", ['name' => 'Treino B', 'weekdays' => [3], 'exercises' => [
            ['name' => 'Remada', 'sets' => 3, 'reps' => '12'],
            ['name' => 'Rosca', 'sets' => 3, 'reps' => '12'],
        ]])->assertOk()->assertJsonPath('data.name', 'Treino B')->assertJsonCount(2, 'data.exercises');

        $this->deleteJson("/api/trainer/workouts/{$id}")->assertOk();
        $this->assertDatabaseCount('workouts', 0);
        $this->assertDatabaseCount('exercises', 0);
    }

    public function test_nao_mexe_em_treino_de_outro_personal_nem_no_treino_proprio_do_aluno(): void
    {
        $outro = User::factory()->trainer()->create();
        $aluno = $this->student();
        $this->link($outro, $aluno);
        Sanctum::actingAs($outro);
        $idDoOutro = $this->postJson("/api/trainer/students/{$aluno->id}/workouts", ['name' => 'X', 'exercises' => []])->json('data.id');

        $this->loginAsTrainer();
        $this->putJson("/api/trainer/workouts/{$idDoOutro}", ['name' => 'Y', 'exercises' => []])->assertNotFound();
        $this->deleteJson("/api/trainer/workouts/{$idDoOutro}")->assertNotFound();
        $this->postJson("/api/trainer/students/{$aluno->id}/workouts", ['name' => 'Z', 'exercises' => []])->assertNotFound(); // aluno não é dele
    }

    public function test_plano_de_alimentacao_com_bloqueio_visivel_para_o_aluno(): void
    {
        $personal = $this->loginAsTrainer();
        $aluno = $this->student();
        $this->link($personal, $aluno);

        $id = $this->postJson("/api/trainer/students/{$aluno->id}/diet-plans", [
            'title' => 'Dieta de cutting',
            'guidelines' => 'Beba 3L de água',
            'meals' => [['name' => 'Café da manhã', 'time' => '07:00', 'items' => 'Ovos e aveia']],
        ])->assertCreated()->assertJsonPath('data.meals.0.name', 'Café da manhã')->json('data.id');

        Sanctum::actingAs($aluno);
        $this->getJson('/api/student/diet-plans')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.trainer.id', $personal->id);

        Sanctum::actingAs($personal);
        $this->putJson("/api/trainer/diet-plans/{$id}", ['title' => 'Dieta nova', 'meals' => []])->assertOk()->assertJsonPath('data.title', 'Dieta nova');
        $this->patchJson("/api/trainer/diet-plans/{$id}/block", ['is_blocked' => true])->assertOk();

        Sanctum::actingAs($aluno);
        $this->getJson('/api/student/diet-plans')->assertJsonCount(0, 'data');

        Sanctum::actingAs($personal);
        $this->deleteJson("/api/trainer/diet-plans/{$id}")->assertOk();
        $this->assertDatabaseCount('diet_plans', 0);
    }

    public function test_valida_refeicoes(): void
    {
        $personal = $this->loginAsTrainer();
        $aluno = $this->student();
        $this->link($personal, $aluno);

        $this->postJson("/api/trainer/students/{$aluno->id}/diet-plans", ['meals' => [['time' => '25:99']]])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'meals.0.name', 'meals.0.time', 'meals.0.items']);
    }
}
