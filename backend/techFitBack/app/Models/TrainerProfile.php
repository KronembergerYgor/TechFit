<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Dados profissionais do personal (CREF, cidade, bio, especialidades) */
class TrainerProfile extends Model
{
    protected $fillable = ['user_id', 'cref', 'city', 'bio', 'show_whatsapp', 'default_monthly_fee', 'subscription_due_date'];

    protected function casts(): array
    {
        return [
            'show_whatsapp' => 'boolean',
            'default_monthly_fee' => 'decimal:2',
            'subscription_due_date' => 'date',
        ];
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
