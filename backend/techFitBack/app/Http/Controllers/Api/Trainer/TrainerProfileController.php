<?php

namespace App\Http\Controllers\Api\Trainer;

use App\Http\Requests\Trainer\UpdateTrainerProfileRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Configurações profissionais do personal (os dados de conta — nome, e-mail, senha, foto —
 * ficam em /api/profile, iguais para todos os perfis).
 */
class TrainerProfileController extends TrainerController
{
    /** GET /trainer/profile */
    public function show(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->payload($request)]);
    }

    /** PUT /trainer/profile */
    public function update(UpdateTrainerProfileRequest $request): JsonResponse
    {
        $dados = $request->validated();

        DB::transaction(function () use ($request, $dados) {
            $perfil = $request->user()->trainerProfile()->firstOrCreate([]);
            $perfil->update(collect($dados)->except('specialties')->all());

            if (array_key_exists('specialties', $dados)) {
                $perfil->specialties()->delete();
                foreach ($dados['specialties'] as $nome) {
                    $perfil->specialties()->create(['name' => trim($nome)]);
                }
            }
        });

        return response()->json(['data' => $this->payload($request)]);
    }

    private function payload(Request $request): array
    {
        $perfil = $request->user()->trainerProfile()->with('specialties')->firstOrCreate([]);
        $vencimento = $perfil->subscription_due_date;

        return [
            'cref' => $perfil->cref,
            'city' => $perfil->city,
            'bio' => $perfil->bio,
            'show_whatsapp' => (bool) $perfil->show_whatsapp,
            'default_monthly_fee' => $perfil->default_monthly_fee !== null ? (float) $perfil->default_monthly_fee : null,
            'specialties' => $perfil->specialties->pluck('name')->values(),
            // assinatura do TechFit: só leitura para o personal (atualizada pela administração)
            'subscription' => [
                'due_date' => $vencimento?->toDateString(),
                'days_until_due' => $vencimento ? (int) now()->startOfDay()->diffInDays($vencimento, false) : null,
            ],
        ];
    }
}
