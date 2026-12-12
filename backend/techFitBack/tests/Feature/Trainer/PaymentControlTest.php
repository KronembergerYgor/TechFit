<?php

namespace Tests\Feature\Trainer;

use App\Models\Payment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

/** "Controle de Pagamento": registro manual, avanço do vencimento, indicadores e desfazer */
class PaymentControlTest extends TestCase
{
    use RefreshDatabase, TrainerTestHelpers;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-14 10:00:00');
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_registra_pagamento_com_desconto_e_avanca_o_vencimento(): void
    {
        $personal = $this->loginAsTrainer();
        $aluno = $this->student();
        $vinculo = $this->link($personal, $aluno, ['monthly_fee' => 250, 'next_due_date' => '2026-12-10']);

        $this->postJson("/api/trainer/students/{$aluno->id}/payments", ['discount' => 50, 'notes' => '2 aulas desmarcadas'])
            ->assertCreated()
            ->assertJsonPath('data.amount', 200)
            ->assertJsonPath('data.discount', 50)
            ->assertJsonPath('data.due_date', '2026-12-10')
            ->assertJsonPath('data.paid_at', '2026-12-14')
            ->assertJsonPath('link.next_due_date', '2027-01-10')
            ->assertJsonPath('link.is_overdue', false);

        $this->getJson("/api/trainer/students/{$aluno->id}/payments")->assertOk()->assertJsonCount(1, 'data');
        $this->assertSame('2027-01-10', $vinculo->fresh()->next_due_date->toDateString());
    }

    public function test_lista_com_filtro_e_indicadores(): void
    {
        $personal = $this->loginAsTrainer();
        $this->link($personal, $this->student(['name' => 'Em dia']), ['monthly_fee' => 250, 'next_due_date' => '2026-12-20']);
        $atrasado = $this->link($personal, $this->student(['name' => 'Atrasado']), ['monthly_fee' => 300, 'next_due_date' => '2026-12-01']);
        $this->link($personal, $this->student(['name' => 'Sem vencimento']), ['next_due_date' => null]);
        Payment::create(['trainer_student_id' => $atrasado->id, 'amount' => 300, 'paid_at' => '2026-12-02']);
        Payment::create(['trainer_student_id' => $atrasado->id, 'amount' => 150, 'paid_at' => '2026-11-02']);

        $this->getJson('/api/trainer/payments')
            ->assertOk()
            ->assertJsonPath('summary.monthly_revenue', 300)
            ->assertJsonPath('summary.revenue_change_percent', 100)
            ->assertJsonPath('summary.up_to_date', 2)
            ->assertJsonPath('summary.overdue', 1)
            ->assertJsonPath('summary.receivable', 300);

        $this->getJson('/api/trainer/payments?status=overdue')->assertJsonCount(1, 'data')->assertJsonPath('data.0.student.name', 'Atrasado');
        $this->getJson('/api/trainer/payments?status=up_to_date')->assertJsonCount(2, 'data');
    }

    public function test_desfaz_apenas_o_ultimo_pagamento(): void
    {
        $personal = $this->loginAsTrainer();
        $aluno = $this->student();
        $vinculo = $this->link($personal, $aluno, ['next_due_date' => '2026-12-10']);

        $primeiro = $this->postJson("/api/trainer/students/{$aluno->id}/payments", [])->json('data.id');
        $segundo = $this->postJson("/api/trainer/students/{$aluno->id}/payments", [])->json('data.id');
        $this->assertSame('2027-02-10', $vinculo->fresh()->next_due_date->toDateString());

        $this->deleteJson("/api/trainer/payments/{$primeiro}")->assertUnprocessable();
        $this->deleteJson("/api/trainer/payments/{$segundo}")->assertOk();
        $this->assertSame('2027-01-10', $vinculo->fresh()->next_due_date->toDateString());
    }
}
