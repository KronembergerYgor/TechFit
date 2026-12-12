<?php

namespace App\Http\Controllers\Api\Trainer;

use App\Http\Controllers\Controller;
use App\Models\TrainerStudent;
use Illuminate\Http\Request;

/** Base dos controllers do personal: acesso seguro aos alunos vinculados */
abstract class TrainerController extends Controller
{
    /**
     * Vínculo do personal logado com o aluno (ativo ou não).
     * Aluno de outro personal (ou sem vínculo) responde 404.
     */
    protected function linkFor(Request $request, int $studentId): TrainerStudent
    {
        return $request->user()->studentLinks()->where('student_id', $studentId)->with('student')->firstOrFail();
    }

    /** Igual ao linkFor, mas exige vínculo ativo (para criar treinos, dietas e aulas) */
    protected function activeLinkFor(Request $request, int $studentId): TrainerStudent
    {
        return $request->user()->studentLinks()->active()->where('student_id', $studentId)->with('student')->firstOrFail();
    }
}
