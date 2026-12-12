<?php

namespace Tests\Feature\Student;

use App\Models\TrainerProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** "Profissionais": busca por nome/especialidade, só personais ativos */
class ProfessionalSearchTest extends TestCase
{
    use RefreshDatabase, StudentTestHelpers;

    private function personal(string $nome, array $especialidades, bool $mostrarWhats = false, bool $ativo = true): User
    {
        $user = $this->createTrainer(['name' => $nome, 'cell_phone' => '11900000000', 'status_active' => $ativo]);
        $perfil = TrainerProfile::create(['user_id' => $user->id, 'city' => 'São Paulo/SP', 'show_whatsapp' => $mostrarWhats]);
        foreach ($especialidades as $e) {
            $perfil->specialties()->create(['name' => $e]);
        }

        return $user;
    }

    protected function setUp(): void
    {
        parent::setUp();
        $this->loginAsStudent();
        $this->personal('Ana Funcional', ['Funcional', 'Corrida'], mostrarWhats: true);
        $this->personal('Bruno Força', ['Musculação']);
        $this->personal('Inativo', ['Musculação'], ativo: false);
    }

    public function test_lista_so_personais_ativos(): void
    {
        $this->getJson('/api/student/professionals')->assertOk()->assertJsonCount(2, 'data');
    }

    public function test_busca_por_nome_ou_especialidade(): void
    {
        $this->getJson('/api/student/professionals?search=bruno')->assertJsonCount(1, 'data')->assertJsonPath('data.0.name', 'Bruno Força');
        $this->getJson('/api/student/professionals?search=corr')->assertJsonCount(1, 'data')->assertJsonPath('data.0.name', 'Ana Funcional');
    }

    public function test_filtra_por_especialidade(): void
    {
        $this->getJson('/api/student/professionals?specialty=Musculação')->assertJsonCount(1, 'data')->assertJsonPath('data.0.name', 'Bruno Força');
    }

    public function test_whatsapp_so_aparece_se_permitido(): void
    {
        $this->getJson('/api/student/professionals')
            ->assertJsonPath('data.0.whatsapp', '11900000000') // Ana permitiu
            ->assertJsonPath('data.1.whatsapp', null);         // Bruno não
    }

    public function test_lista_especialidades(): void
    {
        $this->getJson('/api/student/professionals/specialties')
            ->assertOk()
            ->assertJsonPath('data', ['Corrida', 'Funcional', 'Musculação']);
    }
}
