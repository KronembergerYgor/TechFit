<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Vínculo entre personal e aluno.
 * A mensalidade NÃO é paga pelo portal: aqui só ficam o valor e o próximo vencimento,
 * atualizados manualmente pelo personal, para exibir o status (em dia / vencida).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('trainer_students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trainer_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->decimal('monthly_fee', 8, 2)->default(0);
            $table->date('next_due_date')->nullable();
            $table->text('notes')->nullable(); // observações do personal para o aluno
            $table->boolean('active')->default(true);
            $table->timestamps();

            $table->unique(['trainer_id', 'student_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('trainer_students');
    }
};
