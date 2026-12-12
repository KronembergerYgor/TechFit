<?php

namespace App\Http\Controllers\Api\Trainer;

use App\Http\Requests\Trainer\RecordLessonRequest;
use App\Http\Requests\Trainer\SaveLessonRequest;
use App\Http\Resources\LessonRecordResource;
use App\Http\Resources\LessonResource;
use App\Http\Resources\ScheduleBlockResource;
use App\Models\Lesson;
use App\Models\LessonRecord;
use App\Services\ScheduleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Carbon;

/**
 * "Agenda" do personal: aulas semanais (marcar, editar, desmarcar), horários travados
 * e registro do que aconteceu em cada aula (histórico por aluno).
 */
class LessonController extends TrainerController
{
    public function __construct(private readonly ScheduleService $agenda) {}

    /** GET /trainer/schedule — aulas da semana (alunos ativos) + horários travados */
    public function index(Request $request): JsonResponse
    {
        $personal = $request->user();
        $ativos = $personal->studentLinks()->active()->pluck('student_id');

        $aulas = $personal->trainerLessons()
            ->whereIn('student_id', $ativos)
            ->with('student')
            ->orderBy('weekday')
            ->orderBy('start_time')
            ->get();

        return response()->json([
            'lessons' => LessonResource::collection($aulas),
            'blocks' => ScheduleBlockResource::collection($personal->scheduleBlocks()->orderBy('weekday')->orderBy('start_time')->get()),
        ]);
    }

    /** POST /trainer/lessons — marca uma aula semanal (o horário precisa estar livre) */
    public function store(SaveLessonRequest $request): JsonResponse
    {
        $dados = $request->validated();
        $this->activeLinkFor($request, $dados['student_id']);
        $this->agenda->assertSlotFree($request->user(), $dados['weekday'], $dados['start_time'], $dados['duration_minutes']);

        $aula = $request->user()->trainerLessons()->create($dados);

        return (new LessonResource($aula->load('student')))->response()->setStatusCode(201);
    }

    /** PUT /trainer/lessons/{lesson} */
    public function update(SaveLessonRequest $request, int $lesson): LessonResource
    {
        $aula = $this->find($request, $lesson);
        $dados = $request->validated();
        $this->activeLinkFor($request, $dados['student_id']);
        $this->agenda->assertSlotFree($request->user(), $dados['weekday'], $dados['start_time'], $dados['duration_minutes'], $aula->id);

        $aula->update($dados);

        return new LessonResource($aula->load('student'));
    }

    /** DELETE /trainer/lessons/{lesson} — desmarca a aula semanal (o histórico continua) */
    public function destroy(Request $request, int $lesson): JsonResponse
    {
        $this->find($request, $lesson)->delete();

        return response()->json(['message' => 'Aula desmarcada.']);
    }

    /** POST /trainer/lessons/{lesson}/records — registra realizada/falta/desmarcada numa data */
    public function record(RecordLessonRequest $request, int $lesson): JsonResponse
    {
        $aula = $this->find($request, $lesson);
        $dados = $request->validated();

        if (Carbon::parse($dados['date'])->dayOfWeekIso - 1 !== $aula->weekday) {
            return response()->json([
                'message' => 'Essa aula não acontece nesse dia da semana.',
                'errors' => ['date' => ['Essa aula não acontece nesse dia da semana.']],
            ], 422);
        }

        $registro = LessonRecord::updateOrCreate(
            ['lesson_id' => $aula->id, 'date' => $dados['date']],
            [
                'trainer_id' => $aula->trainer_id,
                'student_id' => $aula->student_id,
                'status' => $dados['status'],
                'title' => $aula->title,
                'notes' => $dados['notes'] ?? null,
            ],
        );

        return (new LessonRecordResource($registro))->response()->setStatusCode($registro->wasRecentlyCreated ? 201 : 200);
    }

    /** GET /trainer/students/{student}/lessons/history — histórico de aulas do aluno */
    public function history(Request $request, int $student): AnonymousResourceCollection
    {
        $this->linkFor($request, $student);

        $registros = LessonRecord::where('trainer_id', $request->user()->id)
            ->where('student_id', $student)
            ->orderByDesc('date')
            ->paginate($request->integer('per_page', 20));

        return LessonRecordResource::collection($registros)->additional(['summary' => [
            'done' => LessonRecord::where('trainer_id', $request->user()->id)->where('student_id', $student)->where('status', LessonRecord::DONE)->count(),
            'missed' => LessonRecord::where('trainer_id', $request->user()->id)->where('student_id', $student)->where('status', LessonRecord::MISSED)->count(),
        ]]);
    }

    private function find(Request $request, int $id): Lesson
    {
        return $request->user()->trainerLessons()->findOrFail($id);
    }
}
