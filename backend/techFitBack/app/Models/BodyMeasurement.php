<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Medição física do aluno ("Minha Ficha"). Peso em kg, medidas em cm, gordura em %. */
class BodyMeasurement extends Model
{
    protected $fillable = [
        'student_id', 'measured_at', 'weight', 'height', 'muscle_mass',
        'body_fat', 'waist', 'hip', 'arm', 'thigh',
    ];

    protected function casts(): array
    {
        return [
            'measured_at' => 'date:Y-m-d',
            'weight' => 'float',
            'height' => 'float',
            'muscle_mass' => 'float',
            'body_fat' => 'float',
            'waist' => 'float',
            'hip' => 'float',
            'arm' => 'float',
            'thigh' => 'float',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    /** IMC = peso / altura² (altura em metros) */
    public function bmi(): ?float
    {
        if (! $this->height) {
            return null;
        }
        $metros = $this->height / 100;

        return round($this->weight / ($metros * $metros), 1);
    }
}
