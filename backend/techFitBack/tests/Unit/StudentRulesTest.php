<?php

namespace Tests\Unit;

use App\Models\BodyMeasurement;
use App\Models\Lesson;
use App\Models\Roles;
use App\Models\TrainerStudent;
use App\Models\Workout;
use Illuminate\Support\Carbon;
use Tests\TestCase;

/** Regras de negócio da área do aluno que não dependem de banco */
class StudentRulesTest extends TestCase
{
    public function test_perfil_pelo_nome_do_role(): void
    {
        $this->assertSame('aluno', Roles::profileFromName('Aluno'));
        $this->assertSame('aluno', Roles::profileFromName('ESTUDANTE'));
        $this->assertSame('personal', Roles::profileFromName('Personal Trainer'));
        $this->assertSame('personal', Roles::profileFromName('Professor'));
        $this->assertNull(Roles::profileFromName('Admin'));
        $this->assertNull(Roles::profileFromName(null));
    }

    public function test_dias_ate_o_vencimento(): void
    {
        $hoje = Carbon::parse('2026-12-14');
        $vinculo = new TrainerStudent(['next_due_date' => '2026-12-19']);
        $this->assertSame(5, $vinculo->daysUntilDue($hoje));
        $this->assertFalse($vinculo->isOverdue($hoje));

        $vencido = new TrainerStudent(['next_due_date' => '2026-12-12']);
        $this->assertSame(-2, $vencido->daysUntilDue($hoje));
        $this->assertTrue($vencido->isOverdue($hoje));

        $semData = new TrainerStudent();
        $this->assertNull($semData->daysUntilDue($hoje));
        $this->assertFalse($semData->isOverdue($hoje));
    }

    public function test_proxima_ocorrencia_da_aula_semanal(): void
    {
        $segunda10h = Carbon::parse('2026-12-14 10:00:00'); // segunda-feira

        $hojeMaisTarde = new Lesson(['weekday' => 0, 'start_time' => '18:00:00']);
        $this->assertEquals(Carbon::parse('2026-12-14 18:00:00'), $hojeMaisTarde->nextOccurrence($segunda10h));

        $hojeJaPassou = new Lesson(['weekday' => 0, 'start_time' => '07:00:00']);
        $this->assertEquals(Carbon::parse('2026-12-21 07:00:00'), $hojeJaPassou->nextOccurrence($segunda10h));

        $domingo = new Lesson(['weekday' => 6, 'start_time' => '09:00']);
        $this->assertEquals(Carbon::parse('2026-12-20 09:00:00'), $domingo->nextOccurrence($segunda10h));
    }

    public function test_dia_do_treino(): void
    {
        $proprio = new Workout(['weekday' => 2]);
        $this->assertTrue($proprio->isScheduledOn(2));
        $this->assertFalse($proprio->isScheduledOn(3));

        $doPersonal = new Workout(['trainer_id' => 5, 'weekdays' => [0, 4]]);
        $this->assertTrue($doPersonal->isScheduledOn(4));
        $this->assertFalse($doPersonal->isScheduledOn(2));
    }

    public function test_imc(): void
    {
        $this->assertSame(24.7, (new BodyMeasurement(['weight' => 80, 'height' => 180]))->bmi());
    }
}
