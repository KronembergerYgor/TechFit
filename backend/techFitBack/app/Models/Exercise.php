<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Exercício de um treino (a ordem vem de `position`) */
class Exercise extends Model
{
    protected $fillable = ['workout_id', 'position', 'name', 'sets', 'reps', 'load', 'rest', 'notes'];

    protected function casts(): array
    {
        return ['sets' => 'integer', 'position' => 'integer'];
    }

    public function workout(): BelongsTo
    {
        return $this->belongsTo(Workout::class);
    }
}
