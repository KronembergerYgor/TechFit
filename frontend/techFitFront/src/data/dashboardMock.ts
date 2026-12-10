// Dados de exemplo do dashboard.
// TODO: trocar por chamadas à API (apiGet) quando os endpoints existirem.

export interface Mensalidade {
  mes: string;
  valor: number;
}

export interface Compromisso {
  id: number;
  hora: string;
  tipo: string;
  aluno: string;
  detalhe: string;
}

export interface StatusAlunos {
  emDia: number;
  atrasado: number;
  trial: number;
}

export const mensalidades: Mensalidade[] = [
  { mes: "Dez/23", valor: 6200 },
  { mes: "Jan/24", valor: 7100 },
  { mes: "Fev/24", valor: 6800 },
  { mes: "Mar/24", valor: 7900 },
  { mes: "Abr/24", valor: 8200 },
  { mes: "Mai/24", valor: 8450 },
];

export const compromissos: Compromisso[] = [
  { id: 1, hora: "14:00", tipo: "Personal Training", aluno: "João Silva", detalhe: "Avaliação Física" },
  { id: 2, hora: "16:00", tipo: "Personal Training", aluno: "Maria Oliveira", detalhe: "Treino de Força" },
  { id: 3, hora: "18:00", tipo: "Personal Training", aluno: "Carlos Santos", detalhe: "Treino Funcional" },
];

export const statusAlunos: StatusAlunos = { emDia: 35, atrasado: 5, trial: 2 };
