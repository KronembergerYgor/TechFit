<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Pagamento de mensalidade registrado manualmente pelo personal */
class Payment extends Model
{
    protected $fillable = ['trainer_student_id', 'due_date', 'amount', 'discount', 'paid_at', 'notes'];

    protected function casts(): array
    {
        return [
            'due_date' => 'date',
            'paid_at' => 'date',
            'amount' => 'decimal:2',
            'discount' => 'decimal:2',
        ];
    }

    public function link(): BelongsTo
    {
        return $this->belongsTo(TrainerStudent::class, 'trainer_student_id');
    }
}
