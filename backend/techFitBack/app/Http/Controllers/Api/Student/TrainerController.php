<?php

namespace App\Http\Controllers\Api\Student;

use App\Http\Controllers\Controller;
use App\Http\Resources\TrainerLinkResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** "Meus Treinos" — personais com vínculo ativo, com mensalidade, observações e treinos liberados */
class TrainerController extends Controller
{
    /** GET /student/trainers */
    public function index(Request $request): AnonymousResourceCollection
    {
        $aluno = $request->user();

        $vinculos = $aluno->trainerLinks()->active()
            ->with('trainer.trainerProfile.specialties')
            ->get()
            ->sortBy(fn ($v) => $v->trainer->name)
            ->values();

        // treinos (não bloqueados) de todos os personais em uma consulta, depois distribuídos por vínculo
        $treinos = $aluno->workouts()->fromTrainers()
            ->whereIn('trainer_id', $vinculos->pluck('trainer_id'))
            ->with('exercises')
            ->orderBy('name')
            ->get()
            ->groupBy('trainer_id');

        $vinculos->each(fn ($v) => $v->setRelation('workouts', $treinos->get($v->trainer_id, collect())));

        return TrainerLinkResource::collection($vinculos);
    }
}
