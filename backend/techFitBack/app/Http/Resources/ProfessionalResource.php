<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Personal na busca de "Profissionais".
 * O WhatsApp só aparece se o personal permitiu (trainer_profiles.show_whatsapp).
 *
 * @mixin User
 */
class ProfessionalResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $mostrarWhats = (bool) $this->trainerProfile?->show_whatsapp;

        return array_merge((new TrainerSummaryResource($this->resource))->toArray($request), [
            'whatsapp' => $mostrarWhats ? $this->cell_phone : null,
        ]);
    }
}
