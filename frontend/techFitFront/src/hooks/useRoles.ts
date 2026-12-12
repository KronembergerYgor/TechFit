import { useEffect, useState } from 'react';
import { apiGet } from '../services/api';
import type { Role } from '../types/Role';

/** Lista de perfis (GET /roles), usada no cabeçalho, login, cadastro e landing. */
export function useRoles() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true; // evita setState depois que o componente saiu da tela
    apiGet<Role[]>('/roles')
      .then((lista) => ativo && setRoles(lista))
      .catch((err: { message?: string }) => ativo && setError(err?.message ?? 'Erro ao carregar perfis.'))
      .finally(() => ativo && setLoading(false));
    return () => {
      ativo = false;
    };
  }, []);

  return { roles, loading, error };
}
