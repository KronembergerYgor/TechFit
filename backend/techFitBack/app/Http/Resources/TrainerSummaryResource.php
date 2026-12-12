<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Dados básicos de um personal para o aluno.
 * `whatsapp` vem preenchido só quando faz sentido mostrar (definido por quem monta a resposta).
 *
 * @mixin User
 */
class TrainerSummaryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $perfil = $this->trainerProfile;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'avatar_url' => $this->avatar_url,
            'city' => $perfil?->city,
            'bio' => $perfil?->bio,
            'specialties' => $perfil ? $perfil->specialties->pluck('name')->values() : [],
        ];
    }
}
