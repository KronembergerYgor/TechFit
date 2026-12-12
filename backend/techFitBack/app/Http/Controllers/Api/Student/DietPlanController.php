<?php

namespace App\Http\Controllers\Api\Student;

use App\Http\Controllers\Controller;
use App\Http\Resources\DietPlanResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** Planos de alimentação liberados pelos personais com quem o aluno tem vínculo ativo */
class DietPlanController extends Controller
{
    /** GET /student/diet-plans */
    public function index(Request $request): AnonymousResourceCollection
    {
        $aluno = $request->user();

        $planos = $aluno->dietPlans()->visible()
            ->whereIn('trainer_id', $aluno->trainerLinks()->active()->pluck('trainer_id'))
            ->with('trainer')
            ->latest()
            ->get();

        return DietPlanResource::collection($planos);
    }
}
