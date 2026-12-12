<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Horário travado na agenda do personal (dia: 0 = segunda ... 6 = domingo) */
class ScheduleBlock extends Model
{
    protected $fillable = ['trainer_id', 'weekday', 'start_time', 'end_time', 'reason'];

    protected function casts(): array
    {
        return ['weekday' => 'integer'];
    }

    public function trainer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'trainer_id');
    }
}
