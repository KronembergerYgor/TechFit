import { useOutletContext } from 'react-router-dom';
import type { AuthUser } from '../types/AuthUser';

/** Usuário logado (GET /me), para usar dentro das páginas internas */
export function useAuthUser() {
  return useOutletContext<AuthUser | null>();
}
