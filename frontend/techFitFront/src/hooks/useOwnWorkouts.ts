import { useEffect, useState } from 'react';
import { defaultOwnWeek } from '../data/studentAreaMock';
import type { OwnWeek, Workout } from '../data/studentAreaMock';

// TODO: trocar o localStorage pela API (treinos do aluno por dia da semana) quando o endpoint existir
const STORAGE_KEY = 'techfit_own_week';

function carregar(): OwnWeek {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY);
    return salvo ? (JSON.parse(salvo) as OwnWeek) : defaultOwnWeek;
  } catch {
    return defaultOwnWeek;
  }
}

/**
 * Treinos criados pelo próprio aluno. Regra: no máximo UM treino por dia da semana
 * (0 = segunda ... 6 = domingo); cada um pode ser criado, editado e excluído.
 * Por enquanto ficam salvos no navegador, então aparecem no Dashboard e sobrevivem ao recarregar.
 */
export function useOwnWorkouts() {
  const [semana, setSemana] = useState<OwnWeek>(carregar);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(semana));
  }, [semana]);

  /** Cria ou atualiza o treino de um dia */
  function salvarDia(dia: number, treino: Workout) {
    setSemana((atual) => ({ ...atual, [dia]: { ...treino, id: `dia-${dia}` } }));
  }

  /** Remove o treino de um dia */
  function excluirDia(dia: number) {
    setSemana((atual) => {
      const nova = { ...atual };
      delete nova[dia];
      return nova;
    });
  }

  return { semana, salvarDia, excluirDia };
}
