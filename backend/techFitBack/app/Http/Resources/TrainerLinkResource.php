<?php

namespace App\Http\Resources;

use App\Models\TrainerStudent;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Um personal com quem o aluno tem vínculo: dados, mensalidade (só status), observações e treinos.
 *
 * @mixin TrainerStudent
 */
class TrainerLinkResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'trainer' => array_merge(
                (new TrainerSummaryResource($this->trainer))->toArray($request),
                // aluno vinculado sempre vê o WhatsApp do seu personal
                ['whatsapp' => $this->trainer->cell_phone],
            ),
            'monthly_fee' => (float) $this->monthly_fee,
            'next_due_date' => $this->next_due_date?->toDateString(),
            'days_until_due' => $this->daysUntilDue(),
            'is_overdue' => $this->isOverdue(),
            'notes' => $this->notes,
            'workouts' => WorkoutResource::collection($this->whenLoaded('workouts')),
        ];
    }
}
