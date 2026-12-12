<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Histórico de aulas: o personal registra, por data, se a aula foi realizada, se o aluno faltou
 * ou se foi desmarcada. Fica mesmo se a aula semanal for removida depois (lesson_id vira nulo).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lesson_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->nullable()->constrained('lessons')->nullOnDelete();
            $table->foreignId('trainer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->date('date');
            $table->string('status', 20); // done | missed | cancelled
            $table->string('title', 120)->nullable();
            $table->string('notes', 255)->nullable();
            $table->timestamps();

            $table->unique(['lesson_id', 'date']); // uma marcação por aula por dia
            $table->index(['trainer_id', 'student_id', 'date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lesson_records');
    }
};
