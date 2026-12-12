<?php

namespace App\Http\Resources;

use App\Models\BodyMeasurement;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin BodyMeasurement */
class BodyMeasurementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'measured_at' => $this->measured_at->toDateString(),
            'weight' => $this->weight,
            'height' => $this->height,
            'bmi' => $this->bmi(),
            'muscle_mass' => $this->muscle_mass,
            'body_fat' => $this->body_fat,
            'waist' => $this->waist,
            'hip' => $this->hip,
            'arm' => $this->arm,
            'thigh' => $this->thigh,
        ];
    }
}
