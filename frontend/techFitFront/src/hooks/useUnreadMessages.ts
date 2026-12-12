import { useEffect } from 'react';
import { useApiData } from './useApiData';
import { useChannel } from './useChannel';
import { getUnreadCount } from '../services/chatApi';

/** avisado pela tela de Mensagens quando uma conversa é lida (ver CHAT_READ_EVENT) */
const CHAT_READ_EVENT = 'techfit:chat-read';

/**
 * Total de mensagens não lidas, para o contador do menu.
 * Atualiza na hora quando chega mensagem (WebSocket) ou quando uma conversa é lida.
 */
export function useUnreadMessages(userId: number | undefined) {
  const { data, reload } = useApiData(getUnreadCount);

  useChannel(userId ? `user.${userId}` : null, { 'message.sent': () => reload() });

  useEffect(() => {
    window.addEventListener(CHAT_READ_EVENT, reload);
    return () => window.removeEventListener(CHAT_READ_EVENT, reload);
  }, [reload]);

  return data ?? 0;
}
