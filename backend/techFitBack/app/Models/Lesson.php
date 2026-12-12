<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/** Aula semanal marcada pelo personal (repete toda semana). Dia: 0 = segunda ... 6 = domingo. */
class Lesson extends Model
{
    protected $fillable = [
        'trainer_id', 'student_id', 'weekday', 'start_time', 'duration_minutes',
        'title', 'location_name', 'location_address',
    ];

    protected function casts(): array
    {
        return ['weekday' => 'integer', 'duration_minutes' => 'integer'];
    }

    public function trainer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'trainer_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    /** Próxima data/hora em que esta aula acontece a partir de `$agora` */
    public function nextOccurrence(?CarbonInterface $agora = null): Carbon
    {
        $agora = Carbon::instance($agora ?? Carbon::now());
        [$h, $m] = array_map('intval', explode(':', $this->start_time));

        for ($i = 0; $i <= 7; $i++) {
            $dia = $agora->copy()->addDays($i)->setTime($h, $m);
            if ($dia->dayOfWeekIso - 1 === $this->weekday && $dia->greaterThan($agora)) {
                return $dia;
            }
        }

        return $agora->copy()->addWeek(); // inalcançável: sempre há uma ocorrência em 7 dias
    }
}
