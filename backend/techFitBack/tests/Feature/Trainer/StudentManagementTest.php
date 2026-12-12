<?php

namespace Tests\Feature\Trainer;

use App\Models\Lesson;
use App\Models\TrainerProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** "Meus Alunos": vincular, listar, detalhar, editar, remover e mensalidade padrão */
class StudentManagementTest extends TestCase
{
    use RefreshDatabase, TrainerTestHelpers;

    public function test_vincula_aluno_pelo_email_usando_a_mensalidade_padrao(): void
    {
        $personal = $this->loginAsTrainer();
        TrainerProfile::create(['user_id' => $personal->id, 'default_monthly_fee' => 199.9]);
        $this->student(['email' => 'aluno@techfit.test', 'name' => 'João']);

        $this->postJson('/api/trainer/students', ['email' => 'aluno@techfit.test'])
            ->assertCreated()
            ->assertJsonPath('data.student.name', 'João')
            ->assertJsonPath('data.monthly_fee', 199.9)
            ->assertJsonPath('data.active', true);
    }

    public function test_nao_vincula_email_inexistente_de_personal_ou_ja_vinculado(): void
    {
        $personal = $this->loginAsTrainer();
        User::factory()->trainer()->create(['email' => 'outro.personal@techfit.test']);
        $aluno = $this->student(['email' => 'ja@techfit.test']);
        $this->link($personal, $aluno);

        $this->postJson('/api/trainer/students', ['email' => 'nao.existe@techfit.test'])->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->postJson('/api/trainer/students', ['email' => 'outro.personal@techfit.test'])->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->postJson('/api/trainer/students', ['email' => 'ja@techfit.test'])->assertUnprocessable()->assertJsonValidationErrors('email');
    }

    public function test_reativa_vinculo_desativado(): void
    {
        $personal = $this->loginAsTrainer();
        $aluno = $this->student(['email' => 'volta@techfit.test']);
        $this->link($personal, $aluno, ['active' => false, 'notes' => 'Anotação antiga']);

        $this->postJson('/api/trainer/students', ['email' => 'volta@techfit.test', 'monthly_fee' => 300])
            ->assertCreated()
            ->assertJsonPath('data.active', true)
            ->assertJsonPath('data.monthly_fee', 300)
            ->assertJsonPath('data.notes', 'Anotação antiga');
    }

    public function test_lista_so_os_alunos_do_personal_com_busca_e_indicadores(): void
    {
        $personal = $this->loginAsTrainer();
        $this->link($personal, $this->student(['name' => 'Ana Souza']));
        $this->link($personal, $this->student(['name' => 'Bruno Lima']));
        $this->link($personal, $this->student(['name' => 'Inativo']), ['active' => false]);
        $this->link(User::factory()->trainer()->create(), $this->student(['name' => 'De outro personal']));

        $this->getJson('/api/trainer/students')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.student.name', 'Ana Souza')
            ->assertJsonPath('summary.total', 3)
            ->assertJsonPath('summary.active', 2);

        $this->getJson('/api/trainer/students?search=bruno')->assertJsonCount(1, 'data');
        $this->getJson('/api/trainer/students?status=all')->assertJsonCount(3, 'data');
    }

    public function test_detalhe_edicao_e_aluno_de_outro_personal(): void
    {
        $personal = $this->loginAsTrainer();
        $aluno = $this->student();
        $this->link($personal, $aluno);
        $deOutro = $this->student();
        $this->link(User::factory()->trainer()->create(), $deOutro);

        $this->getJson("/api/trainer/students/{$aluno->id}")->assertOk()->assertJsonPath('data.workouts', [])->assertJsonPath('data.diet_plans', []);
        $this->putJson("/api/trainer/students/{$aluno->id}", ['monthly_fee' => 320, 'notes' => 'Foco em hipertrofia'])
            ->assertOk()
            ->assertJsonPath('data.monthly_fee', 320)
            ->assertJsonPath('data.notes', 'Foco em hipertrofia');

        $this->getJson("/api/trainer/students/{$deOutro->id}")->assertNotFound();
        $this->putJson("/api/trainer/students/{$deOutro->id}", ['notes' => 'x'])->assertNotFound();
    }

    public function test_remover_aluno_libera_os_horarios_dele(): void
    {
        $personal = $this->loginAsTrainer();
        $aluno = $this->student();
        $this->link($personal, $aluno);
        Lesson::create(['trainer_id' => $personal->id, 'student_id' => $aluno->id, 'weekday' => 0, 'start_time' => '07:00', 'title' => 'Treino', 'location_name' => 'Academia']);

        $this->deleteJson("/api/trainer/students/{$aluno->id}")->assertOk();

        $this->assertDatabaseCount('trainer_students', 0);
        $this->assertDatabaseCount('lessons', 0);
    }

    public function test_aplica_mensalidade_padrao_a_todos_os_ativos(): void
    {
        $personal = $this->loginAsTrainer();
        $this->postJson('/api/trainer/students/apply-default-fee')->assertUnprocessable(); // sem padrão definido

        TrainerProfile::create(['user_id' => $personal->id, 'default_monthly_fee' => 180]);
        $this->link($personal, $this->student());
        $this->link($personal, $this->student());
        $inativo = $this->link($personal, $this->student(), ['active' => false, 'monthly_fee' => 99]);

        $this->postJson('/api/trainer/students/apply-default-fee')->assertOk()->assertJsonPath('updated', 2);
        $this->assertEquals(99, $inativo->fresh()->monthly_fee);
    }
}
