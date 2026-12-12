<?php

namespace App\Http\Resources;

use App\Models\Exercise;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Exercise */
class ExerciseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'sets' => $this->sets,
            'reps' => $this->reps,
            'load' => $this->load,
            'rest' => $this->rest,
            'notes' => $this->notes,
        ];
    }
}
