<?php

namespace App\Http\Controllers\Api\Student;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProfessionalResource;
use App\Models\Roles;
use App\Models\TrainerSpecialty;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** "Profissionais" — busca de personais ativos por nome ou especialidade */
class ProfessionalController extends Controller
{
    /**
     * GET /student/professionals?search=&specialty=&page=&per_page=
     * `search` casa com o nome OU com uma especialidade; `specialty` restringe a uma especialidade.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'specialty' => ['nullable', 'string', 'max:60'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        $termo = trim((string) $request->input('search'));
        $especialidade = $request->input('specialty');

        $personais = User::query()
            ->ofProfile(Roles::TRAINER)
            ->where('status_active', true)
            ->with('trainerProfile.specialties')
            ->when($termo !== '', fn (Builder $q) => $q->where(function (Builder $q) use ($termo) {
                $q->where('name', 'like', "%{$termo}%")
                    ->orWhereHas('trainerProfile.specialties', fn (Builder $s) => $s->where('name', 'like', "%{$termo}%"));
            }))
            ->when($especialidade, fn (Builder $q) => $q->whereHas(
                'trainerProfile.specialties',
                fn (Builder $s) => $s->where('name', $especialidade),
            ))
            ->orderBy('name')
            ->paginate($request->integer('per_page', 12));

        return ProfessionalResource::collection($personais);
    }

    /** GET /student/professionals/specialties — especialidades existentes (para os filtros) */
    public function specialties(): JsonResponse
    {
        return response()->json([
            'data' => TrainerSpecialty::query()->distinct()->orderBy('name')->pluck('name'),
        ]);
    }
}
