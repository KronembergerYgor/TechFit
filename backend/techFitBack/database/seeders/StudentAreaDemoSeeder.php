<?php

namespace Database\Seeders;

use App\Models\BodyMeasurement;
use App\Models\DietPlan;
use App\Models\Lesson;
use App\Models\LessonRecord;
use App\Models\Payment;
use App\Models\Roles;
use App\Models\ScheduleBlock;
use App\Models\TrainerProfile;
use App\Models\TrainerStudent;
use App\Models\User;
use App\Models\Workout;
use Illuminate\Database\Seeder;

/**
 * Dados de demonstração das áreas do aluno e do personal (NÃO roda no DatabaseSeeder).
 *   php artisan db:seed --class=StudentAreaDemoSeeder
 * Logins criados (senha "password"): aluno.demo@techfit.test, carlos.demo@techfit.test, fernanda.demo@techfit.test
 * Pode rodar mais de uma vez: reaproveita os usuários pelo e-mail.
 */
class StudentAreaDemoSeeder extends Seeder
{
    public function run(): void
    {
        $roleAluno = $this->roleId(Roles::STUDENT, 'Aluno');
        $rolePersonal = $this->roleId(Roles::TRAINER, 'Personal');

        $aluno = $this->user('aluno.demo@techfit.test', 'Aluno Demo', $roleAluno, '11911112222');
        $carlos = $this->user('carlos.demo@techfit.test', 'Carlos Mendes', $rolePersonal, '11987654321');
        $fernanda = $this->user('fernanda.demo@techfit.test', 'Fernanda Lima', $rolePersonal, '11912345678');

        $this->profile($carlos, 'São Paulo/SP', '10 anos de experiência com hipertrofia.', ['Musculação', 'Emagrecimento'], true);
        $this->profile($fernanda, 'São Paulo/SP', 'Treinos ao ar livre e corrida.', ['Funcional', 'Corrida'], false);

        $vinculoCarlos = TrainerStudent::updateOrCreate(
            ['trainer_id' => $carlos->id, 'student_id' => $aluno->id],
            ['monthly_fee' => 250, 'next_due_date' => now()->addDays(5), 'notes' => 'Priorize a execução antes de aumentar a carga.', 'active' => true],
        );
        TrainerStudent::updateOrCreate(
            ['trainer_id' => $fernanda->id, 'student_id' => $aluno->id],
            ['monthly_fee' => 180, 'next_due_date' => now()->subDays(2), 'notes' => 'Descanse 2 min ao fim de cada volta.', 'active' => true],
        );

        // recomeça os dados do aluno demo para não duplicar
        $aluno->workouts()->delete();
        $aluno->lessons()->delete();
        $aluno->bodyMeasurements()->delete();
        $aluno->dietPlans()->delete();
        $vinculoCarlos->payments()->delete();
        $carlos->scheduleBlocks()->delete();
        LessonRecord::where('student_id', $aluno->id)->delete();

        $this->workout($aluno, $carlos, 'Treino A', 'Peito e Tríceps', [0], [['Supino reto', 4, '10', '40 kg', '90s'], ['Tríceps corda', 4, '12', '20 kg', '60s']]);
        $this->workout($aluno, $carlos, 'Treino B', 'Costas e Bíceps', [2], [['Puxada frontal', 4, '10', '45 kg', '90s'], ['Rosca direta', 3, '12', '20 kg', '60s']]);
        $this->workout($aluno, $fernanda, 'Circuito', 'Condicionamento', [1, 3], [['Burpee', 3, '15', null, null], ['Prancha', 3, '45s', null, '120s']]);
        $proprio = Workout::create(['student_id' => $aluno->id, 'name' => 'Cardio de domingo', 'focus' => 'Cardio', 'weekday' => 6]);
        $proprio->exercises()->create(['name' => 'Esteira', 'sets' => 1, 'reps' => '20 min', 'position' => 0]);

        foreach ([[$carlos, 0, '07:00'], [$fernanda, 1, '18:30'], [$carlos, 2, '07:00'], [$fernanda, 3, '18:30']] as [$personal, $dia, $hora]) {
            Lesson::create([
                'trainer_id' => $personal->id, 'student_id' => $aluno->id, 'weekday' => $dia, 'start_time' => $hora,
                'duration_minutes' => 60, 'title' => 'Treino', 'location_name' => 'Academia Power Fit',
                'location_address' => 'Rua das Flores, 123 — Centro, São Paulo/SP',
            ]);
        }

        // ---------- lado do personal: dieta, pagamentos, horário travado e histórico ----------
        DietPlan::create([
            'trainer_id' => $carlos->id, 'student_id' => $aluno->id, 'title' => 'Plano de hipertrofia',
            'guidelines' => 'Beba 3L de água por dia e evite ultraprocessados.',
            'meals' => [
                ['name' => 'Café da manhã', 'time' => '07:30', 'items' => '3 ovos, 2 fatias de pão integral, 1 fruta'],
                ['name' => 'Almoço', 'time' => '12:30', 'items' => 'Arroz, feijão, 150g de frango e salada'],
            ],
        ]);
        foreach ([2, 1] as $mesesAtras) {
            Payment::create(['trainer_student_id' => $vinculoCarlos->id, 'amount' => 250, 'paid_at' => now()->subMonthsNoOverflow($mesesAtras)->toDateString()]);
        }
        ScheduleBlock::create(['trainer_id' => $carlos->id, 'weekday' => 0, 'start_time' => '12:00', 'end_time' => '14:00', 'reason' => 'Almoço']);
        $aulaSegunda = $aluno->lessons()->where('trainer_id', $carlos->id)->where('weekday', 0)->first();
        LessonRecord::create([
            'lesson_id' => $aulaSegunda->id, 'trainer_id' => $carlos->id, 'student_id' => $aluno->id,
            'date' => now()->subWeek()->startOfWeek()->toDateString(), 'status' => LessonRecord::DONE, 'title' => $aulaSegunda->title,
        ]);
        $carlos->trainerProfile->update(['default_monthly_fee' => 250, 'subscription_due_date' => now()->addDays(20)]);

        foreach ([[3, 82.4, 34.1, 22.5], [2, 80.9, 34.8, 21.0], [1, 79.6, 35.4, 19.8]] as [$meses, $peso, $massa, $gordura]) {
            BodyMeasurement::create([
                'student_id' => $aluno->id, 'measured_at' => now()->subMonths($meses)->toDateString(),
                'weight' => $peso, 'height' => 178, 'muscle_mass' => $massa, 'body_fat' => $gordura,
            ]);
        }
    }

    /** id de um role existente do perfil (pelo nome) ou cria um novo */
    private function roleId(string $perfil, string $nomePadrao): int
    {
        return Roles::idsFor($perfil)[0] ?? Roles::create(['name' => $nomePadrao])->id;
    }

    private function user(string $email, string $nome, int $roleId, string $celular): User
    {
        return User::updateOrCreate(['email' => $email], [
            'name' => $nome, 'password' => 'password', 'role_id' => $roleId,
            'status_active' => true, 'cell_phone' => $celular,
        ]);
    }

    private function profile(User $personal, string $cidade, string $bio, array $especialidades, bool $mostrarWhats): void
    {
        $perfil = TrainerProfile::updateOrCreate(['user_id' => $personal->id], ['city' => $cidade, 'bio' => $bio, 'show_whatsapp' => $mostrarWhats]);
        $perfil->specialties()->delete();
        foreach ($especialidades as $nome) {
            $perfil->specialties()->create(['name' => $nome]);
        }
    }

    /** @param array<int, array{0:string,1:int,2:string,3:?string,4:?string}> $exercicios */
    private function workout(User $aluno, User $personal, string $nome, string $foco, array $dias, array $exercicios): void
    {
        $treino = Workout::create(['student_id' => $aluno->id, 'trainer_id' => $personal->id, 'name' => $nome, 'focus' => $foco, 'weekdays' => $dias]);
        foreach ($exercicios as $i => [$ex, $series, $reps, $carga, $descanso]) {
            $treino->exercises()->create(['name' => $ex, 'sets' => $series, 'reps' => $reps, 'load' => $carga, 'rest' => $descanso, 'position' => $i]);
        }
    }
}
