<?php

namespace App\Http\Controllers\Api;

use App\Events\MessageSent;
use App\Events\MessagesRead;
use App\Http\Controllers\Controller;
use App\Http\Resources\ConversationResource;
use App\Http\Resources\MessageResource;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\TrainerStudent;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Chat entre aluno e personal (para os dois perfis). Só funciona com vínculo ativo.
 * As mensagens novas chegam em tempo real pelo WebSocket (Reverb): eventos MessageSent e MessagesRead.
 */
class ChatController extends Controller
{
    private const PAGE_SIZE = 30;

    /** GET /chat/conversations — conversas com vínculo ativo, mais recentes primeiro */
    public function index(Request $request): AnonymousResourceCollection
    {
        $eu = $request->user();

        $conversas = $this->activeConversations($eu)
            ->with(['trainer', 'student', 'latestMessage'])
            ->withCount(['messages as unread_count' => fn (Builder $q) => $q->where('sender_id', '!=', $eu->id)->whereNull('read_at')])
            ->orderByDesc('last_message_at')
            ->orderByDesc('id')
            ->get();

        return ConversationResource::collection($conversas);
    }

    /**
     * GET /chat/contacts — com quem o usuário pode conversar (vínculos ativos),
     * para iniciar uma conversa nova. Já indica o id da conversa, se existir.
     */
    public function contacts(Request $request): JsonResponse
    {
        $eu = $request->user();
        $souPersonal = $eu->isTrainer();

        $vinculos = TrainerStudent::query()->active()
            ->where($souPersonal ? 'trainer_id' : 'student_id', $eu->id)
            ->with($souPersonal ? 'student' : 'trainer')
            ->get();

        $conversas = Conversation::forUser($eu)->get()->keyBy(fn ($c) => $c->otherParticipantId($eu));

        $contatos = $vinculos->map(function (TrainerStudent $v) use ($souPersonal, $conversas) {
            $pessoa = $souPersonal ? $v->student : $v->trainer;

            return [
                'id' => $pessoa->id,
                'name' => $pessoa->name,
                'avatar_url' => $pessoa->avatar_url,
                'profile' => $souPersonal ? 'aluno' : 'personal',
                'conversation_id' => $conversas->get($pessoa->id)?->id,
            ];
        })->sortBy('name')->values();

        return response()->json(['data' => $contatos]);
    }

    /** POST /chat/conversations — abre (ou reaproveita) a conversa com alguém com quem há vínculo ativo */
    public function store(Request $request): JsonResponse
    {
        $request->validate(['participant_id' => ['required', 'integer']], ['participant_id.required' => 'Escolha com quem conversar.']);
        $eu = $request->user();
        $outro = User::find($request->integer('participant_id'));

        [$personalId, $alunoId] = $eu->isTrainer() ? [$eu->id, $outro?->id] : [$outro?->id, $eu->id];
        $temVinculo = $outro && TrainerStudent::query()->active()->where('trainer_id', $personalId)->where('student_id', $alunoId)->exists();

        if (! $temVinculo) {
            return response()->json(['message' => 'Você só pode conversar com quem tem vínculo ativo com você.'], 403);
        }

        $conversa = Conversation::firstOrCreate(['trainer_id' => $personalId, 'student_id' => $alunoId]);
        $conversa->load(['trainer', 'student', 'latestMessage'])->loadCount([
            'messages as unread_count' => fn (Builder $q) => $q->where('sender_id', '!=', $eu->id)->whereNull('read_at'),
        ]);

        return (new ConversationResource($conversa))->response()->setStatusCode($conversa->wasRecentlyCreated ? 201 : 200);
    }

    /**
     * GET /chat/conversations/{conversation}/messages?before_id=
     * Últimas mensagens (em ordem cronológica). Para carregar as mais antigas, envie before_id.
     */
    public function messages(Request $request, int $conversation): JsonResponse
    {
        $conversa = $this->accessible($request, $conversation);
        $antesDe = $request->integer('before_id') ?: null;

        $lote = $conversa->messages()
            ->when($antesDe, fn ($q) => $q->where('id', '<', $antesDe))
            ->orderByDesc('id')
            ->limit(self::PAGE_SIZE + 1)
            ->get();

        return response()->json([
            'data' => MessageResource::collection($lote->take(self::PAGE_SIZE)->reverse()->values()),
            'has_more' => $lote->count() > self::PAGE_SIZE,
        ]);
    }

    /** POST /chat/conversations/{conversation}/messages — envia uma mensagem */
    public function send(Request $request, int $conversation): JsonResponse
    {
        $request->validate(
            ['body' => ['required', 'string', 'max:2000']],
            ['body.required' => 'Digite uma mensagem.', 'body.max' => 'A mensagem pode ter no máximo 2000 caracteres.'],
        );

        $eu = $request->user();
        $conversa = $this->accessible($request, $conversation);
        $texto = trim($request->input('body'));

        if ($texto === '') {
            return response()->json(['message' => 'Digite uma mensagem.', 'errors' => ['body' => ['Digite uma mensagem.']]], 422);
        }

        $mensagem = DB::transaction(function () use ($conversa, $eu, $texto) {
            $mensagem = $conversa->messages()->create(['sender_id' => $eu->id, 'body' => $texto]);
            $conversa->update(['last_message_at' => $mensagem->created_at]);

            return $mensagem;
        });

        $this->broadcastSafely(new MessageSent($mensagem, $conversa->otherParticipantId($eu)));

        return (new MessageResource($mensagem))->response()->setStatusCode(201);
    }

    /** POST /chat/conversations/{conversation}/read — marca como lidas as mensagens recebidas */
    public function read(Request $request, int $conversation): JsonResponse
    {
        $eu = $request->user();
        $conversa = $this->accessible($request, $conversation);
        $agora = Carbon::now();

        $lidas = $conversa->messages()->where('sender_id', '!=', $eu->id)->whereNull('read_at')->update(['read_at' => $agora]);

        if ($lidas > 0) {
            $this->broadcastSafely(new MessagesRead($conversa->id, $eu->id, $agora->toIso8601String()));
        }

        return response()->json(['marked' => $lidas]);
    }

    /** GET /chat/unread-count — total de mensagens não lidas (para o contador no menu) */
    public function unreadCount(Request $request): JsonResponse
    {
        $eu = $request->user();
        $ids = $this->activeConversations($eu)->pluck('id');

        $total = Message::whereIn('conversation_id', $ids)->where('sender_id', '!=', $eu->id)->whereNull('read_at')->count();

        return response()->json(['count' => $total]);
    }

    /** Conversas do usuário cujo vínculo personal/aluno está ativo */
    private function activeConversations(User $user): Builder
    {
        return Conversation::forUser($user)
            ->whereExists(fn ($q) => $q->select(DB::raw(1))->from('trainer_students')
                ->whereColumn('trainer_students.trainer_id', 'conversations.trainer_id')
                ->whereColumn('trainer_students.student_id', 'conversations.student_id')
                ->where('trainer_students.active', true));
    }

    /**
     * Conversa que o usuário pode acessar: 404 se não participa, 403 se o vínculo não está ativo.
     */
    private function accessible(Request $request, int $id): Conversation
    {
        $conversa = Conversation::forUser($request->user())->findOrFail($id);

        abort_unless($conversa->linkIsActive(), 403, 'O vínculo com essa pessoa não está ativo.');

        return $conversa;
    }

    /** Envia pelo WebSocket sem quebrar a requisição se o servidor de WebSocket estiver fora do ar */
    private function broadcastSafely(object $evento): void
    {
        try {
            broadcast($evento);
        } catch (Throwable $e) {
            Log::warning('Falha ao enviar evento do chat pelo WebSocket: '.$e->getMessage());
        }
    }
}
