<?php

namespace Tests\Feature\Student;

use App\Models\BodyMeasurement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** "Minha Ficha": CRUD de medidas, isolado por aluno */
class BodyMeasurementTest extends TestCase
{
    use RefreshDatabase, StudentTestHelpers;

    public function test_cadastra_lista_edita_e_exclui(): void
    {
        $this->loginAsStudent();

        $id = $this->postJson('/api/student/measurements', [
            'measured_at' => now()->subDay()->toDateString(),
            'weight' => 80,
            'height' => 180,
            'body_fat' => 20.5,
        ])->assertCreated()->assertJsonPath('data.bmi', 24.7)->json('data.id');

        $this->getJson('/api/student/measurements')->assertOk()->assertJsonCount(1, 'data');

        $this->putJson("/api/student/measurements/{$id}", [
            'measured_at' => now()->toDateString(),
            'weight' => 78.5,
            'height' => 180,
        ])->assertOk()->assertJsonPath('data.weight', 78.5);

        $this->deleteJson("/api/student/measurements/{$id}")->assertOk();
        $this->assertDatabaseCount('body_measurements', 0);
    }

    public function test_nao_acessa_medida_de_outro_aluno(): void
    {
        $outro = User::factory()->student()->create();
        $medida = BodyMeasurement::create(['student_id' => $outro->id, 'measured_at' => now(), 'weight' => 70, 'height' => 170]);

        $this->loginAsStudent();

        $this->putJson("/api/student/measurements/{$medida->id}", ['measured_at' => now()->toDateString(), 'weight' => 1, 'height' => 170])->assertNotFound();
        $this->deleteJson("/api/student/measurements/{$medida->id}")->assertNotFound();
    }

    public function test_valida_data_futura_e_obrigatorios(): void
    {
        $this->loginAsStudent();

        $this->postJson('/api/student/measurements', ['measured_at' => now()->addDay()->toDateString()])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['measured_at', 'weight', 'height']);
    }
}
