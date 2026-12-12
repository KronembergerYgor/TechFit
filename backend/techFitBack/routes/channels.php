<?php

use App\Models\Conversation;
use Illuminate\Support\Facades\Broadcast;

/*
| Canais privados do WebSocket (chat). A autorização acontece em POST /api/broadcasting/auth,
| com o token Sanctum do front (ver bootstrap/app.php).
*/

// Canal de uma conversa: só os dois participantes, e só com vínculo ativo
Broadcast::channel('conversation.{conversationId}', function ($user, int $conversationId) {
    return (bool) Conversation::find($conversationId)?->isAccessibleBy($user);
});

// Canal pessoal: avisos de mensagens novas para a lista de conversas / contador
Broadcast::channel('user.{id}', function ($user, int $id) {
    return (int) $user->id === $id;
});
