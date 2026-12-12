import type { Role } from './Role';

/** Resposta do GET /me: usuário logado com o perfil (role) carregado */
export interface AuthUser {
  id: number;
  role_id: number;
  name: string;
  email: string;
  cell_phone?: string | null;
  /** URL pública da foto de perfil (null se não tiver) */
  avatar_url?: string | null;
  role?: Pick<Role, 'id' | 'name'> | null;
}
