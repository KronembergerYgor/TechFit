<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Configurações do personal:
 *  - default_monthly_fee: mensalidade padrão para aplicar a todos os alunos;
 *  - subscription_due_date: vencimento da assinatura do TechFit (atualizado pela administração).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('trainer_profiles', function (Blueprint $table) {
            $table->decimal('default_monthly_fee', 8, 2)->nullable()->after('show_whatsapp');
            $table->date('subscription_due_date')->nullable()->after('default_monthly_fee');
        });
    }

    public function down(): void
    {
        Schema::table('trainer_profiles', function (Blueprint $table) {
            $table->dropColumn(['default_monthly_fee', 'subscription_due_date']);
        });
    }
};
