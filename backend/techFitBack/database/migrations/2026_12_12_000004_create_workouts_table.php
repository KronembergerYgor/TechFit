<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Treinos do aluno, de dois tipos:
 *  - prescritos por um personal: trainer_id preenchido, dias em "weekdays" (lista), podem ser bloqueados;
 *  - criados pelo próprio aluno: trainer_id nulo e UM dia em "weekday" (no máximo um treino próprio por dia).
 * Dias da semana: 0 = segunda ... 6 = domingo (mesmo padrão do front).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('workouts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('trainer_id')->nullable()->constrained('users')->cascadeOnDelete();
            $table->string('name', 100);
            $table->string('focus', 120)->nullable();
            $table->unsignedTinyInteger('weekday')->nullable(); // treinos próprios
            $table->json('weekdays')->nullable();               // treinos do personal
            $table->boolean('is_blocked')->default(false);
            $table->timestamps();

            // um treino próprio por dia: em treinos do personal weekday é NULL e não conflita
            $table->unique(['student_id', 'weekday']);
            $table->index(['student_id', 'trainer_id']);
        });

        Schema::create('exercises', function (Blueprint $table) {
            $table->id();
            $table->foreignId('workout_id')->constrained('workouts')->cascadeOnDelete();
            $table->unsignedSmallInteger('position')->default(0);
            $table->string('name', 120);
            $table->unsignedSmallInteger('sets');
            $table->string('reps', 30);
            $table->string('load', 30)->nullable();
            $table->string('rest', 30)->nullable();
            $table->string('notes', 255)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exercises');
        Schema::dropIfExists('workouts');
    }
};
