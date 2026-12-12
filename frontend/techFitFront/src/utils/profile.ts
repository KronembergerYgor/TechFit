import type { AuthUser } from '../types/AuthUser';
import { normalizeText } from './format';

export type Profile = 'personal' | 'aluno';

/**
 * Descobre o perfil do usuário pelo nome do role vindo do GET /me.
 * Se os nomes dos roles no banco mudarem, ajuste só aqui.
 */
export function getProfile(user: AuthUser | null): Profile | null {
  return profileFromRoleName(user?.role?.name);
}

/** Mesmo critério, a partir só do nome do role (ex.: lista do GET /roles) */
export function profileFromRoleName(roleName?: string | null): Profile | null {
  const nome = normalizeText(roleName ?? '');

  if (/personal|professor|trainer/.test(nome)) return 'personal';
  if (/aluno|estudante|student/.test(nome)) return 'aluno';
  return null;
}

/** Página inicial de cada perfil */
export function homePath(profile: Profile | null): string {
  return profile === 'aluno' ? '/aluno/dashboard' : '/DashboardInit';
}
