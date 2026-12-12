import { useApiData } from './useApiData';
import { deleteOwnWorkout, getOwnWorkouts, saveOwnWorkout } from '../services/studentApi';
import type { Workout } from '../types/student';

/**
 * Treinos criados pelo próprio aluno (API /student/own-workouts).
 * Regra: no máximo UM treino por dia da semana (0 = segunda ... 6 = domingo).
 */
export function useOwnWorkouts() {
  const { data, loading, error, reload, setData } = useApiData(getOwnWorkouts);
  const semana = data ?? {};

  /** Cria ou atualiza o treino do dia (lança o erro da API para a tela mostrar) */
  async function salvarDia(dia: number, treino: Pick<Workout, 'nome' | 'foco' | 'exercicios'>) {
    const salvo = await saveOwnWorkout(dia, treino);
    setData((atual) => ({ ...atual, [dia]: salvo }));
  }

  async function excluirDia(dia: number) {
    await deleteOwnWorkout(dia);
    setData((atual) => {
      const nova = { ...atual };
      delete nova[dia];
      return nova;
    });
  }

  return { semana, loading, error, reload, salvarDia, excluirDia };
}
