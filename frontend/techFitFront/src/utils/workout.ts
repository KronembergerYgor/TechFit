import { DIAS_CURTOS } from './date';
import type { WorkoutPlan } from '../data/studentAreaMock';

/** Dias da semana (0 = segunda) em que um treino é feito */
export function diasDoTreino(plano: WorkoutPlan, treinoId: string): number[] {
  return Object.entries(plano.diasTreino)
    .filter(([, id]) => id === treinoId)
    .map(([d]) => Number(d))
    .sort((a, b) => a - b);
}

/** "Seg, Qua, Sex" */
export function diasLabel(dias: number[]) {
  return dias.map((d) => DIAS_CURTOS[d]).join(', ');
}
