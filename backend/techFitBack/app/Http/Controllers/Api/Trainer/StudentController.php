<?php

namespace App\Http\Controllers\Api\Trainer;

use App\Http\Requests\Trainer\LinkStudentRequest;
use App\Http\Requests\Trainer\UpdateStudentLinkRequest;
use App\Http\Resources\StudentLinkResource;
use App\Models\DietPlan;
use App\Models\Roles;
use App\Models\User;
use App\Models\Workout;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/** "Meus Alunos" — vínculos do personal com alunos já cadastrados na plataforma */
class StudentController extends TrainerController
{
    /** GET /trainer/students?search=&status=active|inactive|all&per_page= */
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:active,inactive,all'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        $personal = $request->user();
        $termo = trim((string) $request->input('search'));
        $status = $request->input('status', 'active');

        $vinculos = $personal->studentLinks()
            ->with('student')
            ->when($status !== 'all', fn (Builder $q) => $q->where('active', $status === 'active'))
            ->when($termo !== '', fn (Builder $q) => $q->whereHas('student', fn (Builder $s) => $s
                ->where('name', 'like', "%{$termo}%")
                ->orWhere('email', 'like', "%{$termo}%")))
            ->join('users', 'users.id', '=', 'trainer_students.student_id')
            ->orderBy('users.name')
            ->select('trainer_students.*')
            ->paginate($request->integer('per_page', 10));

        // indicadores do topo da tela (sobre todos os alunos, não só a página)
        $alunosAtivos = $personal->studentLinks()->active()->pluck('student_id');

        return StudentLinkResource::collection($vinculos)->additional(['summary' => [
            'total' => $personal->studentLinks()->count(),
            'active' => $alunosAtivos->count(),
            'new_this_month' => $personal->studentLinks()->where('created_at', '>=', now()->startOfMonth())->count(),
            'workouts' => Workout::where('trainer_id', $personal->id)->whereIn('student_id', $alunosAtivos)->count(),
            'diet_plans' => DietPlan::where('trainer_id', $personal->id)->whereIn('student_id', $alunosAtivos)->count(),
        ]]);
    }

    /**
     * POST /trainer/students — vincula um aluno pelo e-mail.
     * Sem mensalidade informada, usa a mensalidade padrão do personal.
     * Se o aluno já esteve vinculado e foi desativado, reativa o vínculo.
     */
    public function store(LinkStudentRequest $request): JsonResponse
    {
        $personal = $request->user();
        $aluno = User::query()->ofProfile(Roles::STUDENT)->where('email', $request->input('email'))->first();

        if (! $aluno) {
            throw ValidationException::withMessages(['email' => ['Nenhum aluno cadastrado com esse e-mail. Peça para ele criar a conta no TechFit.']]);
        }

        $existente = $personal->studentLinks()->where('student_id', $aluno->id)->first();
        if ($existente?->active) {
            throw ValidationException::withMessages(['email' => ['Esse aluno já está na sua lista.']]);
        }

        $vinculo = $personal->studentLinks()->updateOrCreate(
            ['student_id' => $aluno->id],
            [
                'monthly_fee' => $request->input('monthly_fee', $personal->trainerProfile()->value('default_monthly_fee') ?? 0),
                'next_due_date' => $request->input('next_due_date'),
                'notes' => $request->input('notes', $existente?->notes),
                'active' => true,
            ],
        );

        return (new StudentLinkResource($vinculo->load('student')))->response()->setStatusCode(201);
    }

    /** GET /trainer/students/{student} — detalhe: vínculo + treinos, dietas e últimos pagamentos */
    public function show(Request $request, int $student): StudentLinkResource
    {
        $vinculo = $this->linkFor($request, $student);
        $personalId = $request->user()->id;

        $vinculo->setRelation('workouts', Workout::where('trainer_id', $personalId)->where('student_id', $student)->with('exercises')->orderBy('name')->get());
        $vinculo->setRelation('dietPlans', DietPlan::where('trainer_id', $personalId)->where('student_id', $student)->latest()->get());
        $vinculo->load(['payments' => fn ($q) => $q->limit(12)]);

        return new StudentLinkResource($vinculo);
    }

    /** PUT /trainer/students/{student} — mensalidade, vencimento, observações, ativo */
    public function update(UpdateStudentLinkRequest $request, int $student): StudentLinkResource
    {
        $vinculo = $this->linkFor($request, $student);
        $vinculo->update($request->validated());

        return new StudentLinkResource($vinculo);
    }

    /**
     * DELETE /trainer/students/{student} — tira o aluno da lista e libera os horários dele na agenda.
     * Treinos, dietas e histórico ficam guardados (voltam se o aluno for vinculado de novo).
     */
    public function destroy(Request $request, int $student): JsonResponse
    {
        $vinculo = $this->linkFor($request, $student);

        DB::transaction(function () use ($request, $vinculo, $student) {
            $request->user()->trainerLessons()->where('student_id', $student)->delete();
            $vinculo->delete();
        });

        return response()->json(['message' => 'Aluno removido da sua lista.']);
    }

    /** POST /trainer/students/apply-default-fee — aplica a mensalidade padrão a todos os alunos ativos */
    public function applyDefaultFee(Request $request): JsonResponse
    {
        $personal = $request->user();
        $padrao = $personal->trainerProfile()->value('default_monthly_fee'); // consulta direta: sempre o valor atual

        if ($padrao === null) {
            throw ValidationException::withMessages(['default_monthly_fee' => ['Defina a mensalidade padrão nas configurações primeiro.']]);
        }

        $total = $personal->studentLinks()->active()->update(['monthly_fee' => $padrao]);

        return response()->json(['message' => "Mensalidade padrão aplicada a {$total} aluno(s).", 'updated' => $total]);
    }
}
