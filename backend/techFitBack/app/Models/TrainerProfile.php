<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Dados profissionais do personal (CREF, cidade, bio, especialidades) */
class TrainerProfile extends Model
{
    protected $fillable = ['user_id', 'cref', 'city', 'bio', 'show_whatsapp'];

    protected function casts(): array
    {
        return ['show_whatsapp' => 'boolean'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function specialties(): HasMany
    {
        return $this->hasMany(TrainerSpecialty::class);
    }
}
