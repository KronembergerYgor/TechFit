<?php

namespace App\Http\Resources;

use App\Models\Conversation;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Conversa vista por um dos participantes: dados do outro participante, última mensagem e não lidas.
 * Espera `unread_count` (withCount) e o relacionamento `latestMessage` carregados.
 *
 * @mixin Conversation
 */
class ConversationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $eu = $request->user();
        $outro = $eu->id === $this->trainer_id ? $this->student : $this->trainer;

        return [
            'id' => $this->id,
            'participant' => [
                'id' => $outro->id,
                'name' => $outro->name,
                'avatar_url' => $outro->avatar_url,
                'profile' => $outro->id === $this->trainer_id ? 'personal' : 'aluno',
            ],
            'last_message' => $this->whenLoaded('latestMessage', fn () => $this->latestMessage ? new MessageResource($this->latestMessage) : null),
            'unread_count' => (int) ($this->unread_count ?? 0),
            'last_message_at' => $this->last_message_at?->toIso8601String(),
        ];
    }
}
