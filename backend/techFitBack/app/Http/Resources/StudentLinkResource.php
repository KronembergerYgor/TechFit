<?php

namespace App\Http\Resources;

use App\Models\TrainerStudent;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Um aluno visto pelo personal: dados de contato, mensalidade (status) e observações.
 * Treinos, dietas e histórico vêm junto quando carregados (detalhe do aluno).
 *
 * @mixin TrainerStudent
 */
class StudentLinkResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'student' => [
                'id' => $this->student->id,
                'name' => $this->student->name,
                'email' => $this->student->email,
                'whatsapp' => $this->student->cell_phone,
                'avatar_url' => $this->student->avatar_url,
            ],
            'active' => $this->active,
            'monthly_fee' => (float) $this->monthly_fee,
            'next_due_date' => $this->next_due_date?->toDateString(),
            'days_until_due' => $this->daysUntilDue(),
            'is_overdue' => $this->isOverdue(),
            'notes' => $this->notes,
            'linked_at' => $this->created_at?->toDateString(),
            'workouts' => WorkoutResource::collection($this->whenLoaded('workouts')),
            'diet_plans' => DietPlanResource::collection($this->whenLoaded('dietPlans')),
            'payments' => PaymentResource::collection($this->whenLoaded('payments')),
        ];
    }
}
