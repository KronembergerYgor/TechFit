<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Plano de alimentação passado pelo personal (refeições em `meals`) */
class DietPlan extends Model
{
    protected $fillable = ['trainer_id', 'student_id', 'title', 'guidelines', 'meals', 'is_blocked'];

    protected function casts(): array
    {
        return ['meals' => 'array', 'is_blocked' => 'boolean'];
    }

    public function trainer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'trainer_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    /** Planos liberados para o aluno ver */
    public function scopeVisible(Builder $query): Builder
    {
        return $query->where('is_blocked', false);
    }
}
