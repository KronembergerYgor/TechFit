// Tipos do chat (formato da API, que já é simples o bastante para usar direto nas telas)

export interface ChatMessage {
  id: number;
  conversation_id: number;
  sender_id: number;
  body: string;
  read_at: string | null;
  created_at: string;
}

export interface ChatParticipant {
  id: number;
  name: string;
  avatar_url: string | null;
  profile: 'aluno' | 'personal';
}

export interface Conversation {
  id: number;
  participant: ChatParticipant;
  last_message: ChatMessage | null;
  unread_count: number;
  last_message_at: string | null;
}

/** Pessoa com quem dá para conversar (vínculo ativo) */
export interface ChatContact extends ChatParticipant {
  conversation_id: number | null;
}
