<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Treino de um aluno. Dois tipos:
 *  - do personal (trainer_id preenchido): dias em `weekdays`, pode ser bloqueado;
 *  - próprio do aluno (trainer_id nulo): um dia em `weekday`, no máximo um por dia.
 * Dias: 0 = segunda ... 6 = domingo.
 */
class Workout extends Model
{
    protected $fillable = ['student_id', 'trainer_id', 'name', 'focus', 'weekday', 'weekdays', 'is_blocked'];

    protected function casts(): array
    {
        return [
            'weekday' => 'integer',
            'weekdays' => 'array',
            'is_blocked' => 'boolean',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function trainer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'trainer_id');
    }

    public function exercises(): HasMany
    {
        return $this->hasMany(Exercise::class)->orderBy('position');
    }

    /** Treinos criados pelo próprio aluno */
    public function scopeOwn(Builder $query): Builder
    {
        return $query->whereNull('trainer_id');
    }

    /** Treinos prescritos por personais e liberados para o aluno */
    public function scopeFromTrainers(Builder $query): Builder
    {
        return $query->whereNotNull('trainer_id')->where('is_blocked', false);
    }

    public function isOwn(): bool
    {
        return $this->trainer_id === null;
    }

    /** O treino é feito neste dia da semana? */
    public function isScheduledOn(int $weekday): bool
    {
        return $this->isOwn()
            ? $this->weekday === $weekday
            : in_array($weekday, $this->weekdays ?? [], true);
    }
}
