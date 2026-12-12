import { useEffect, useState } from 'react';
import { getEcho } from '../services/echo';

export type ConnectionState = 'connecting' | 'connected' | 'unavailable' | 'disconnected' | 'failed' | 'initialized' | 'unknown';

/** Estado da conexão com o WebSocket (para avisar "reconectando..." no chat) */
export function useConnectionState(): ConnectionState {
  const [estado, setEstado] = useState<ConnectionState>(() => {
    const echo = getEcho();
    return echo ? (echo.connector.pusher.connection.state as ConnectionState) : 'unavailable';
  });

  useEffect(() => {
    const conexao = getEcho()?.connector.pusher.connection;
    if (!conexao) return;
    const aoMudar = ({ current }: { current: ConnectionState }) => setEstado(current);
    conexao.bind('state_change', aoMudar);
    return () => {
      conexao.unbind("state_change", aoMudar);
    };
  }, []);

  return estado;
}
