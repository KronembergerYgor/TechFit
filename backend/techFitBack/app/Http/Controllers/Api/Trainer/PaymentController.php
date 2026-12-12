<?php

namespace App\Http\Controllers\Api\Trainer;

use App\Http\Requests\Trainer\RegisterPaymentRequest;
use App\Http\Resources\PaymentResource;
use App\Http\Resources\StudentLinkResource;
use App\Models\Payment;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * "Controle de Pagamento". O pagamento acontece FORA do portal: o personal só registra
 * que recebeu, e o sistema calcula quem está em dia ou inadimplente pelo próximo vencimento.
 */
class PaymentController extends TrainerController
{
    /** GET /trainer/payments?status=up_to_date|overdue&search=&per_page= */
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'status' => ['nullable', 'in:up_to_date,overdue'],
            'search' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        $personal = $request->user();
        $hoje = Carbon::today()->toDateString();
        $termo = trim((string) $request->input('search'));

        $vencidos = fn (Builder $q) => $q->whereNotNull('next_due_date')->where('next_due_date', '<', $hoje);
        $emDia = fn (Builder $q) => $q->where(fn (Builder $w) => $w->whereNull('next_due_date')->orWhere('next_due_date', '>=', $hoje));

        $lista = $personal->studentLinks()->active()
            ->with('student')
            ->when($request->input('status') === 'overdue', $vencidos)
            ->when($request->input('status') === 'up_to_date', $emDia)
            ->when($termo !== '', fn (Builder $q) => $q->whereHas('student', fn (Builder $s) => $s->where('name', 'like', "%{$termo}%")))
            ->orderBy('next_due_date')
            ->paginate($request->integer('per_page', 10));

        // ---------- indicadores (sobre todos os alunos ativos) ----------
        $ativos = $personal->studentLinks()->active();
        $receitaMes = $this->revenue($personal->id, Carbon::now()->startOfMonth(), Carbon::now()->endOfMonth());
        $receitaMesAnterior = $this->revenue($personal->id, Carbon::now()->subMonthNoOverflow()->startOfMonth(), Carbon::now()->subMonthNoOverflow()->endOfMonth());
        $inadimplentes = (clone $ativos)->where($vencidos);

        return StudentLinkResource::collection($lista)->additional(['summary' => [
            'monthly_revenue' => $receitaMes,
            'revenue_change_percent' => $receitaMesAnterior > 0 ? round(($receitaMes - $receitaMesAnterior) / $receitaMesAnterior * 100, 1) : null,
            'up_to_date' => (clone $ativos)->where($emDia)->count(),
            'overdue' => (clone $inadimplentes)->count(),
            'receivable' => (float) (clone $inadimplentes)->sum('monthly_fee'),
            'active_students' => (clone $ativos)->count(),
        ]]);
    }

    /**
     * POST /trainer/students/{student}/payments — registra que o aluno pagou.
     * Valor padrão = mensalidade − desconto. O próximo vencimento avança um mês.
     */
    public function store(RegisterPaymentRequest $request, int $student): JsonResponse
    {
        $vinculo = $this->activeLinkFor($request, $student);
        $desconto = (float) $request->input('discount', 0);
        $valor = $request->input('amount', max((float) $vinculo->monthly_fee - $desconto, 0));

        $pagamento = DB::transaction(function () use ($request, $vinculo, $desconto, $valor) {
            $pagamento = $vinculo->payments()->create([
                'due_date' => $vinculo->next_due_date,
                'amount' => $valor,
                'discount' => $desconto,
                'paid_at' => $request->input('paid_at', Carbon::today()),
                'notes' => $request->input('notes'),
            ]);

            $base = $vinculo->next_due_date ?? Carbon::today();
            $vinculo->update(['next_due_date' => $base->copy()->addMonthNoOverflow()]);

            return $pagamento;
        });

        return response()->json([
            'data' => new PaymentResource($pagamento),
            'link' => new StudentLinkResource($vinculo->fresh('student')),
        ], 201);
    }

    /** GET /trainer/students/{student}/payments — histórico de pagamentos do aluno */
    public function history(Request $request, int $student): AnonymousResourceCollection
    {
        $vinculo = $this->linkFor($request, $student);

        return PaymentResource::collection($vinculo->payments()->paginate($request->integer('per_page', 12)));
    }

    /**
     * DELETE /trainer/payments/{payment} — desfaz um registro feito por engano.
     * Só o último pagamento do aluno pode ser desfeito; o vencimento volta ao que era.
     */
    public function destroy(Request $request, int $payment): JsonResponse
    {
        $pagamento = Payment::whereHas('link', fn (Builder $q) => $q->where('trainer_id', $request->user()->id))
            ->findOrFail($payment);
        $vinculo = $pagamento->link;

        if ($vinculo->payments()->value('id') !== $pagamento->id) {
            throw ValidationException::withMessages(['payment' => ['Só é possível desfazer o pagamento mais recente.']]);
        }

        DB::transaction(function () use ($pagamento, $vinculo) {
            $vinculo->update(['next_due_date' => $pagamento->due_date]);
            $pagamento->delete();
        });

        return response()->json(['message' => 'Pagamento desfeito.']);
    }

    /** Soma dos pagamentos recebidos pelo personal num período */
    private function revenue(int $personalId, Carbon $de, Carbon $ate): float
    {
        return (float) Payment::whereHas('link', fn (Builder $q) => $q->where('trainer_id', $personalId))
            ->whereBetween('paid_at', [$de->toDateString(), $ate->toDateString()])
            ->sum('amount');
    }
}
