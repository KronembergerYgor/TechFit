<?php

namespace Tests\Feature\Trainer;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** Acesso à área do personal e configurações profissionais */
class TrainerAccessAndProfileTest extends TestCase
{
    use RefreshDatabase, TrainerTestHelpers;

    public function test_aluno_recebe_403_na_area_do_personal(): void
    {
        Sanctum::actingAs(User::factory()->student()->create());

        $this->getJson('/api/trainer/dashboard')->assertForbidden();
        $this->getJson('/api/trainer/students')->assertForbidden();
    }

    public function test_personal_inativo_recebe_403(): void
    {
        Sanctum::actingAs(User::factory()->trainer()->inactive()->create());

        $this->getJson('/api/trainer/dashboard')->assertForbidden();
    }

    public function test_mostra_e_atualiza_configuracoes_com_especialidades(): void
    {
        $this->loginAsTrainer();

        $this->getJson('/api/trainer/profile')->assertOk()->assertJsonPath('data.specialties', []);

        $this->putJson('/api/trainer/profile', [
            'cref' => '012345-G/SP',
            'city' => 'São Paulo/SP',
            'show_whatsapp' => true,
            'default_monthly_fee' => 200,
            'specialties' => ['Musculação', 'Funcional'],
        ])->assertOk()
            ->assertJsonPath('data.cref', '012345-G/SP')
            ->assertJsonPath('data.default_monthly_fee', 200)
            ->assertJsonPath('data.show_whatsapp', true)
            ->assertJsonCount(2, 'data.specialties');

        // a lista enviada substitui a anterior
        $this->putJson('/api/trainer/profile', ['specialties' => ['Pilates']])
            ->assertOk()
            ->assertJsonPath('data.specialties', ['Pilates'])
            ->assertJsonPath('data.cref', '012345-G/SP');
    }

    public function test_especialidade_repetida_e_invalida(): void
    {
        $this->loginAsTrainer();

        $this->putJson('/api/trainer/profile', ['specialties' => ['Yoga', 'Yoga']])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('specialties.0');
    }
}
