import { useOutletContext } from 'react-router-dom';
import type { AuthUser } from '../types/AuthUser';

/** O que as rotas internas recebem do PrivateRoute: o usuário logado e como atualizá-lo */
export interface AuthContext {
  user: AuthUser | null;
  /** atualiza o usuário em memória (ex.: depois de editar o perfil, a Topbar já mostra o novo nome) */
  setUser: (user: AuthUser) => void;
}

/** Usuário logado (GET /me), para usar dentro das páginas internas */
export function useAuthUser() {
  return useOutletContext<AuthContext>().user;
}

/** Função para atualizar o usuário logado depois de alterar o perfil */
export function useSetAuthUser() {
  return useOutletContext<AuthContext>().setUser;
}
