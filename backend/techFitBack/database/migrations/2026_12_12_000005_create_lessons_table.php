<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Aulas semanais marcadas pelo personal para o aluno (repetem toda semana).
 * Dia da semana: 0 = segunda ... 6 = domingo.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lessons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trainer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->unsignedTinyInteger('weekday');
            $table->time('start_time');
            $table->unsignedSmallInteger('duration_minutes')->default(60);
            $table->string('title', 120);
            $table->string('location_name', 120);
            $table->string('location_address', 255)->nullable();
            $table->timestamps();

            $table->index(['student_id', 'weekday']);
            $table->index(['trainer_id', 'weekday']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lessons');
    }
};
