import { DIAS_CURTOS } from './date';

/** [0, 2, 4] -> "Seg, Qua, Sex" */
export function diasLabel(dias: number[]) {
  return [...dias].sort((a, b) => a - b).map((d) => DIAS_CURTOS[d]).join(', ');
}
