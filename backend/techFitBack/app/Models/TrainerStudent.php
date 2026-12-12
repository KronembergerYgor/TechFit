<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * Vínculo personal ↔ aluno, com o valor e o próximo vencimento da mensalidade.
 * O pagamento é combinado fora do portal; aqui só se calcula o status.
 */
class TrainerStudent extends Model
{
    protected $fillable = ['trainer_id', 'student_id', 'monthly_fee', 'next_due_date', 'notes', 'active'];

    protected function casts(): array
    {
        return [
            'monthly_fee' => 'decimal:2',
            'next_due_date' => 'date',
            'active' => 'boolean',
        ];
    }

    public function trainer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'trainer_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class)->latest('paid_at')->latest('id');
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('active', true);
    }

    /** Dias até o vencimento (negativo = vencida há N dias; null = sem vencimento) */
    public function daysUntilDue(?CarbonInterface $hoje = null): ?int
    {
        if (! $this->next_due_date) {
            return null;
        }
        $hoje = ($hoje ?? Carbon::today())->copy()->startOfDay();

        return (int) $hoje->diffInDays($this->next_due_date->copy()->startOfDay(), false);
    }

    public function isOverdue(?CarbonInterface $hoje = null): bool
    {
        $dias = $this->daysUntilDue($hoje);

        return $dias !== null && $dias < 0;
    }
}
