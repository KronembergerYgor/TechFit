import { useState } from 'react';

/**
 * Paginação no front de uma lista já filtrada.
 * Se a lista diminuir (ex.: filtro), a página atual é ajustada automaticamente.
 */
export function usePagination<T>(items: T[], pageSize: number) {
  const [pagina, setPagina] = useState(1);

  const totalPaginas = Math.max(1, Math.ceil(items.length / pageSize));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const visiveis = items.slice((paginaAtual - 1) * pageSize, paginaAtual * pageSize);
  const inicio = items.length ? (paginaAtual - 1) * pageSize + 1 : 0;
  const fim = Math.min(paginaAtual * pageSize, items.length);

  return {
    pagina: paginaAtual,
    totalPaginas,
    visiveis,
    setPagina,
    /** volta pra primeira página (usar ao trocar filtro/busca) */
    reset: () => setPagina(1),
    /** "Mostrando 1 a 6 de 42 alunos" */
    resumo: (substantivo: string) => `Mostrando ${inicio} a ${fim} de ${items.length} ${substantivo}`,
  };
}
