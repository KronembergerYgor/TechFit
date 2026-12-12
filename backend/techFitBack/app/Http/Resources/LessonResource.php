<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Lesson */
class LessonResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'weekday' => $this->weekday,
            'start_time' => substr($this->start_time, 0, 5), // "07:00"
            'duration_minutes' => $this->duration_minutes,
            'title' => $this->title,
            'location_name' => $this->location_name,
            'location_address' => $this->location_address,
            'trainer' => $this->whenLoaded('trainer', fn () => [
                'id' => $this->trainer->id,
                'name' => $this->trainer->name,
                'whatsapp' => $this->trainer->cell_phone,
            ]),
        ];
    }
}
