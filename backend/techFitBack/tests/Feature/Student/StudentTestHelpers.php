<?php

namespace Tests\Feature\Student;

use App\Models\TrainerStudent;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

/** Atalhos para montar o cenário dos testes da área do aluno */
trait StudentTestHelpers
{
    protected function loginAsStudent(array $attrs = []): User
    {
        $aluno = User::factory()->student()->create($attrs);
        Sanctum::actingAs($aluno);

        return $aluno;
    }

    protected function createTrainer(array $attrs = []): User
    {
        return User::factory()->trainer()->create($attrs);
    }

    protected function link(User $trainer, User $student, array $attrs = []): TrainerStudent
    {
        return TrainerStudent::create(array_merge([
            'trainer_id' => $trainer->id,
            'student_id' => $student->id,
            'monthly_fee' => 250,
            'next_due_date' => now()->addDays(5)->toDateString(),
            'active' => true,
        ], $attrs));
    }
}
