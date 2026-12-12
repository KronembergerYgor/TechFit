import { useCallback, useEffect, useState } from 'react';
import type { SetStateAction } from 'react';
import type { ApiErrorResponse } from '../types/Api';

interface Estado<T> {
  data: T | null;
  error: string | null;
  /** qual busca (função + versão) gerou o estado atual */
  fonte: unknown;
  versao: number;
}

/**
 * Carrega dados da API ao abrir a tela (e de novo quando `deps` mudam).
 * Devolve { data, loading, error, reload, setData }:
 *  - enquanto uma nova busca roda, `data` continua com o resultado anterior (a tela não "pisca");
 *  - `setData` atualiza localmente depois de criar/editar/excluir, sem recarregar tudo.
 */
export function useApiData<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- quem chama controla quando recarregar via `deps`
  const carregar = useCallback(fetcher, deps);
  const [versao, setVersao] = useState(0);
  const [estado, setEstado] = useState<Estado<T>>({ data: null, error: null, fonte: null, versao: -1 });

  useEffect(() => {
    let ativo = true; // ignora respostas que chegam depois de sair da tela ou de uma busca mais nova
    carregar()
      .then((data) => ativo && setEstado({ data, error: null, fonte: carregar, versao }))
      .catch((err: ApiErrorResponse) =>
        ativo && setEstado((s) => ({ ...s, error: err?.message || 'Não foi possível carregar os dados.', fonte: carregar, versao })),
      );
    return () => {
      ativo = false;
    };
  }, [carregar, versao]);

  const loading = estado.fonte !== carregar || estado.versao !== versao;

  /** busca de novo (ex.: botão "Tentar de novo") */
  const reload = useCallback(() => setVersao((v) => v + 1), []);

  const setData = useCallback((valor: SetStateAction<T | null>) => {
    setEstado((s) => ({ ...s, data: typeof valor === 'function' ? (valor as (atual: T | null) => T | null)(s.data) : valor }));
  }, []);

  return { data: estado.data, loading, error: loading ? null : estado.error, reload, setData };
}
