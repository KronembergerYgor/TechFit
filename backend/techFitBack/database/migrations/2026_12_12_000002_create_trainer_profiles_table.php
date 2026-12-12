<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Dados profissionais do Personal Trainer (usados na busca de "Profissionais" do aluno).
 * As especialidades ficam numa tabela própria para permitir filtrar por elas.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('trainer_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('cref', 30)->nullable();
            $table->string('city', 120)->nullable();
            $table->text('bio')->nullable();
            // o WhatsApp (cell_phone do usuário) só aparece na busca se o personal permitir
            $table->boolean('show_whatsapp')->default(false);
            $table->timestamps();
        });

        Schema::create('trainer_specialties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trainer_profile_id')->constrained('trainer_profiles')->cascadeOnDelete();
            $table->string('name', 60)->index();
            $table->unique(['trainer_profile_id', 'name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('trainer_specialties');
        Schema::dropIfExists('trainer_profiles');
    }
};
