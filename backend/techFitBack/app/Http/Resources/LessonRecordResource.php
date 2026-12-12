<?php

namespace App\Http\Resources;

use App\Models\LessonRecord;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin LessonRecord */
class LessonRecordResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'lesson_id' => $this->lesson_id,
            'date' => $this->date->toDateString(),
            'status' => $this->status,
            'title' => $this->title,
            'notes' => $this->notes,
        ];
    }
}
