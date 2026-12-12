<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Plano/orientações de alimentação que o personal passa para o aluno.
 * `meals` é uma lista de refeições: [{ "name": "Café da manhã", "time": "07:00", "items": "..." }].
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('diet_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trainer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->string('title', 120);
            $table->text('guidelines')->nullable();
            $table->json('meals')->nullable();
            $table->boolean('is_blocked')->default(false);
            $table->timestamps();

            $table->index(['student_id', 'trainer_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('diet_plans');
    }
};
