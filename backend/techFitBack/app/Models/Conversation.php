<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

/** Conversa do chat entre um personal e um aluno (uma por par) */
class Conversation extends Model
{
    protected $fillable = ['trainer_id', 'student_id', 'last_message_at'];

    protected function casts(): array
    {
        return ['last_message_at' => 'datetime'];
    }

    public function trainer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'trainer_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }

    public function latestMessage(): HasOne
    {
        return $this->hasOne(Message::class)->latestOfMany();
    }

    /** Conversas das quais o usuário participa */
    public function scopeForUser(Builder $query, User $user): Builder
    {
        return $query->where(fn (Builder $q) => $q->where('trainer_id', $user->id)->orWhere('student_id', $user->id));
    }

    public function hasParticipant(User $user): bool
    {
        return in_array($user->id, [$this->trainer_id, $this->student_id], true);
    }

    /** O outro participante (para quem a mensagem vai) */
    public function otherParticipantId(User $user): int
    {
        return $user->id === $this->trainer_id ? $this->student_id : $this->trainer_id;
    }

    /** O chat só funciona com vínculo ativo entre o personal e o aluno */
    public function linkIsActive(): bool
    {
        return TrainerStudent::query()
            ->where('trainer_id', $this->trainer_id)
            ->where('student_id', $this->student_id)
            ->where('active', true)
            ->exists();
    }

    /** Usuário pode ler/escrever nesta conversa? */
    public function isAccessibleBy(User $user): bool
    {
        return $this->hasParticipant($user) && $this->linkIsActive();
    }
}
