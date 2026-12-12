// Tipos da área do personal usados pelas telas (em português).
// Os dados vêm da API em inglês e são convertidos em services/trainerApi.ts.

/** Barra do gráfico de mensalidades recebidas */
export interface Mensalidade {
  mes: string; // "Jul/26"
  valor: number;
}

/** Próxima aula na agenda do personal */
export interface Compromisso {
  id: number;
  inicio: Date;
  tipo: string;
  aluno: string;
  detalhe: string; // local da aula
}

export interface StatusAlunos {
  emDia: number;
  atrasado: number;
}

export interface TrainerDashboardData {
  alunosAtivos: number;
  novosAlunosNoMes: number;
  receitaMes: number;
  /** variação da receita em relação ao mês anterior, em % (null se o mês anterior foi zero) */
  variacaoReceita: number | null;
  aulasNaSemana: number;
  aulasRealizadasSemanaPassada: number;
  mensalidades: Mensalidade[];
  compromissos: Compromisso[];
  statusAlunos: StatusAlunos;
}
