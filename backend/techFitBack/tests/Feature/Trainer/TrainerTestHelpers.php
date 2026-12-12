<?php

namespace Tests\Feature\Trainer;

use App\Models\TrainerStudent;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

/** Atalhos para montar o cenário dos testes da área do personal */
trait TrainerTestHelpers
{
    protected function loginAsTrainer(array $attrs = []): User
    {
        $personal = User::factory()->trainer()->create($attrs);
        Sanctum::actingAs($personal);

        return $personal;
    }

    protected function student(array $attrs = []): User
    {
        return User::factory()->student()->create($attrs);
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
