<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Registro de uma aula em uma data: realizada, falta ou desmarcada */
class LessonRecord extends Model
{
    public const DONE = 'done';

    public const MISSED = 'missed';

    public const CANCELLED = 'cancelled';

    public const STATUSES = [self::DONE, self::MISSED, self::CANCELLED];

    protected $fillable = ['lesson_id', 'trainer_id', 'student_id', 'date', 'status', 'title', 'notes'];

    protected function casts(): array
    {
        return ['date' => 'date'];
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }
}
