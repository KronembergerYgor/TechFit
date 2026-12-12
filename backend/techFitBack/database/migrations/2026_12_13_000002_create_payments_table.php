<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Pagamentos de mensalidade REGISTRADOS MANUALMENTE pelo personal
 * (o pagamento em si acontece fora do portal). Guarda valor, desconto e a qual vencimento se refere.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trainer_student_id')->constrained('trainer_students')->cascadeOnDelete();
            $table->date('due_date')->nullable();       // vencimento que este pagamento quitou
            $table->decimal('amount', 8, 2);            // valor efetivamente recebido
            $table->decimal('discount', 8, 2)->default(0);
            $table->date('paid_at');
            $table->string('notes', 255)->nullable();   // ex.: "desconto por 2 aulas desmarcadas"
            $table->timestamps();

            $table->index('paid_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
