<?php

namespace App\Http\Resources;

use App\Models\Workout;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Workout */
class WorkoutResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'focus' => $this->focus,
            'is_own' => $this->isOwn(),
            // treino próprio: um dia; treino do personal: lista de dias (0 = segunda ... 6 = domingo)
            'weekday' => $this->when($this->isOwn(), $this->weekday),
            'weekdays' => $this->when(! $this->isOwn(), $this->weekdays ?? []),
            'is_blocked' => $this->when(! $this->isOwn(), $this->is_blocked),
            'exercises' => ExerciseResource::collection($this->whenLoaded('exercises')),
        ];
    }
}
