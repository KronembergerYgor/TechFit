<?php

namespace Tests\Feature\Student;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** Só alunos logados e ativos acessam /api/student/* */
class StudentAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_visitante_recebe_401(): void
    {
        $this->getJson('/api/student/dashboard')->assertUnauthorized();
    }

    public function test_personal_recebe_403(): void
    {
        Sanctum::actingAs(User::factory()->trainer()->create());

        $this->getJson('/api/student/dashboard')->assertForbidden();
    }

    public function test_aluno_inativo_recebe_403(): void
    {
        Sanctum::actingAs(User::factory()->student()->inactive()->create());

        $this->getJson('/api/student/dashboard')->assertForbidden();
    }

    public function test_aluno_ativo_acessa(): void
    {
        Sanctum::actingAs(User::factory()->student()->create());

        $this->getJson('/api/student/dashboard')->assertOk();
    }
}
