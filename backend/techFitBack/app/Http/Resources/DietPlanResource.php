<?php

namespace App\Http\Resources;

use App\Models\DietPlan;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin DietPlan */
class DietPlanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'guidelines' => $this->guidelines,
            'meals' => $this->meals ?? [],
            'is_blocked' => $this->is_blocked,
            'updated_at' => $this->updated_at?->toDateString(),
            'trainer' => $this->whenLoaded('trainer', fn () => ['id' => $this->trainer->id, 'name' => $this->trainer->name]),
        ];
    }
}
