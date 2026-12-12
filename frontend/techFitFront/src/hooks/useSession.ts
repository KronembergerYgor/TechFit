import { useEffect, useState } from 'react';
import { apiGet, clearToken, getToken } from '../services/api';
import type { AuthUser } from '../types/AuthUser';

export type SessionStatus = 'checking' | 'authenticated' | 'guest';

/**
 * Verifica se há um usuário logado: com token salvo, consulta GET /me.
 * Token inválido/expirado é apagado e o usuário vira "guest".
 * Usado pelo PrivateRoute e pelo PublicOnlyRoute.
 */
export function useSession() {
  const [status, setStatus] = useState<SessionStatus>(() => (getToken() ? 'checking' : 'guest'));
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    if (!getToken()) return; // já nasceu como 'guest'

    let ativo = true;
    apiGet<AuthUser>('/me')
      .then((me) => {
        if (!ativo) return;
        setUser(me);
        setStatus('authenticated');
      })
      .catch(() => {
        if (!ativo) return;
        clearToken();
        setStatus('guest');
      });
    return () => {
      ativo = false;
    };
  }, []);

  return { status, user, setUser };
}
