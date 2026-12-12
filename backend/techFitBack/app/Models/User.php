<?php

namespace App\Models;

use App\Notifications\CustomResetPasswordNotification;
use Database\Factories\UserFactory;
use Illuminate\Auth\Passwords\CanResetPassword as CanResetPasswordTrait;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use CanResetPasswordTrait, HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role_id',
        'status_active',
        'cell_phone',
        'avatar_path',
    ];

    /** campos calculados que vão junto no JSON (ex.: GET /me) */
    protected $appends = ['avatar_url'];

    protected $hidden = [
        'password',
        'remember_token',
        'avatar_path',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'status_active' => 'boolean',
        ];
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Roles::class);
    }

    // ---------- Perfil ----------

    /** "aluno", "personal" ou null (ver Roles::profileFromName) */
    public function profile(): ?string
    {
        return Roles::profileFromName($this->role?->name);
    }

    public function isStudent(): bool
    {
        return $this->profile() === Roles::STUDENT;
    }

    public function isTrainer(): bool
    {
        return $this->profile() === Roles::TRAINER;
    }

    /** Filtra usuários de um perfil: User::query()->ofProfile('personal') */
    public function scopeOfProfile(Builder $query, string $profile): Builder
    {
        return $query->whereIn('role_id', Roles::idsFor($profile));
    }

    /**
     * URL pública da foto de perfil (null se não tiver).
     * Usa o mesmo endereço pelo qual a API foi chamada (ex.: http://127.0.0.1:8000), em vez do APP_URL,
     * para a imagem abrir mesmo quando o APP_URL do .env não tem a porta certa.
     */
    public function getAvatarUrlAttribute(): ?string
    {
        return $this->avatar_path ? asset('storage/'.$this->avatar_path) : null;
    }

    // ---------- Relações do personal ----------

    public function trainerProfile(): HasOne
    {
        return $this->hasOne(TrainerProfile::class);
    }

    /** Vínculos com alunos (quando o usuário é personal) */
    public function studentLinks(): HasMany
    {
        return $this->hasMany(TrainerStudent::class, 'trainer_id');
    }

    /** Aulas semanais que o personal dá */
    public function trainerLessons(): HasMany
    {
        return $this->hasMany(Lesson::class, 'trainer_id');
    }

    public function scheduleBlocks(): HasMany
    {
        return $this->hasMany(ScheduleBlock::class, 'trainer_id');
    }

    // ---------- Relações do aluno ----------

    /** Vínculos com personais (quando o usuário é aluno) */
    public function trainerLinks(): HasMany
    {
        return $this->hasMany(TrainerStudent::class, 'student_id');
    }

    public function workouts(): HasMany
    {
        return $this->hasMany(Workout::class, 'student_id');
    }

    public function lessons(): HasMany
    {
        return $this->hasMany(Lesson::class, 'student_id');
    }

    public function dietPlans(): HasMany
    {
        return $this->hasMany(DietPlan::class, 'student_id');
    }

    public function bodyMeasurements(): HasMany
    {
        return $this->hasMany(BodyMeasurement::class, 'student_id');
    }

    public function sendPasswordResetNotification($token)
    {
        $this->notify(new CustomResetPasswordNotification($token));
    }
}
