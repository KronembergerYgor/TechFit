<?php

namespace Database\Factories;

use App\Models\Roles;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
            'status_active' => true,
        ];
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }

    /** Usuário com perfil de aluno (cria o role "Aluno" se não existir) */
    public function student(): static
    {
        return $this->state(fn () => ['role_id' => Roles::firstOrCreate(['name' => 'Aluno'])->id]);
    }

    /** Usuário com perfil de personal (cria o role "Personal" se não existir) */
    public function trainer(): static
    {
        return $this->state(fn () => ['role_id' => Roles::firstOrCreate(['name' => 'Personal'])->id]);
    }

    public function inactive(): static
    {
        return $this->state(fn () => ['status_active' => false]);
    }
}
