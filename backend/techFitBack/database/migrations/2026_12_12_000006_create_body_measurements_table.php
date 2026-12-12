<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** "Minha Ficha": medidas físicas registradas pelo aluno */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('body_measurements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->date('measured_at');
            $table->decimal('weight', 5, 2);        // kg
            $table->decimal('height', 5, 1);        // cm
            $table->decimal('muscle_mass', 5, 2)->nullable(); // kg
            $table->decimal('body_fat', 4, 1)->nullable();    // %
            $table->decimal('waist', 5, 1)->nullable();       // cm
            $table->decimal('hip', 5, 1)->nullable();         // cm
            $table->decimal('arm', 5, 1)->nullable();         // cm
            $table->decimal('thigh', 5, 1)->nullable();       // cm
            $table->timestamps();

            $table->index(['student_id', 'measured_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('body_measurements');
    }
};
