// Chamadas do chat (REST). As mensagens novas chegam em tempo real pelo WebSocket (ver hooks/useChannel.ts).
import { apiGet, apiPost } from './api';
import type { ChatContact, ChatMessage, Conversation } from '../types/chat';

export async function getConversations(): Promise<Conversation[]> {
  return (await apiGet<{ data: Conversation[] }>('/chat/conversations')).data;
}

export async function getContacts(): Promise<ChatContact[]> {
  return (await apiGet<{ data: ChatContact[] }>('/chat/contacts')).data;
}

/** Abre (ou reaproveita) a conversa com alguém com quem há vínculo ativo */
export async function openConversation(participantId: number): Promise<Conversation> {
  return (await apiPost<{ data: Conversation }>('/chat/conversations', { participant_id: participantId })).data;
}

/** Últimas mensagens (ordem cronológica); `beforeId` carrega as anteriores */
export function getMessages(conversationId: number, beforeId?: number) {
  const qs = beforeId ? `?before_id=${beforeId}` : '';
  return apiGet<{ data: ChatMessage[]; has_more: boolean }>(`/chat/conversations/${conversationId}/messages${qs}`);
}

export async function sendMessage(conversationId: number, body: string): Promise<ChatMessage> {
  return (await apiPost<{ data: ChatMessage }>(`/chat/conversations/${conversationId}/messages`, { body })).data;
}

export function markAsRead(conversationId: number) {
  return apiPost<{ marked: number }>(`/chat/conversations/${conversationId}/read`, {});
}

export async function getUnreadCount(): Promise<number> {
  return (await apiGet<{ count: number }>('/chat/unread-count')).count;
}
