<?php

namespace App\Http\Controllers\Api\Student;

use App\Http\Controllers\Controller;
use App\Http\Resources\LessonResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** "Agenda" do aluno — aulas semanais marcadas pelos personais com quem tem vínculo ativo */
class ScheduleController extends Controller
{
    /** GET /student/schedule */
    public function index(Request $request): AnonymousResourceCollection
    {
        $aluno = $request->user();
        $personais = $aluno->trainerLinks()->active()->pluck('trainer_id');

        $aulas = $aluno->lessons()
            ->whereIn('trainer_id', $personais)
            ->with('trainer')
            ->orderBy('weekday')
            ->orderBy('start_time')
            ->get();

        return LessonResource::collection($aulas);
    }
}
