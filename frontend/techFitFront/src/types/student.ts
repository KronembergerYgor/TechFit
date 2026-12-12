// Tipos da área do aluno usados pelas telas (em português).
// Os dados vêm da API em inglês e são convertidos em services/studentApi.ts.

export interface Exercise {
  nome: string;
  series: number;
  repeticoes: string;
  carga?: string;
  descanso?: string;
  obs?: string;
}

export interface Workout {
  id: string;
  nome: string;
  foco: string;
  exercicios: Exercise[];
  /** dias da semana em que o treino é feito (0 = segunda ... 6 = domingo) */
  dias: number[];
}

/** Personal com quem o aluno tem vínculo ativo */
export interface LinkedTrainer {
  id: number;
  nome: string;
  especialidades: string[];
  whatsapp: string | null;
  email: string;
  avatarUrl: string | null;
  valorMensal: number;
  /** "AAAA-MM-DD" ou null */
  vencimento: string | null;
  diasParaVencimento: number | null;
  vencida: boolean;
  observacoes: string | null;
  treinos: Workout[];
}

/** Treinos criados pelo aluno: no máximo um por dia da semana */
export type OwnWeek = Partial<Record<number, Workout>>;

/** Aula semanal marcada por um personal */
export interface StudentClass {
  id: number;
  diaSemana: number;
  hora: string; // "HH:MM"
  duracaoMin: number;
  tipo: string;
  local: string;
  endereco: string | null;
  personal: { id: number; nome: string; whatsapp: string | null };
}

export interface Professional {
  id: number;
  nome: string;
  especialidades: string[];
  cidade: string | null;
  bio: string | null;
  email: string;
  avatarUrl: string | null;
  /** só vem se o profissional permitiu */
  whatsapp: string | null;
}

/** Medição da "Minha Ficha" */
export interface BodyRecord {
  id: number;
  data: string; // "AAAA-MM-DD"
  peso: number;
  altura: number;
  imc: number | null;
  massaMuscular?: number;
  gordura?: number;
  cintura?: number;
  quadril?: number;
  braco?: number;
  coxa?: number;
}

/** Campos editáveis de uma medição (sem id e IMC, que vêm do backend) */
export type BodyRecordInput = Omit<BodyRecord, "id" | "imc">;

export interface StudentDashboardData {
  treinoHoje: {
    origem: "own" | "trainer";
    personal: { id: number; nome: string } | null;
    treino: Workout;
  } | null;
  proximaAula: {
    inicio: Date;
    tipo: string;
    local: string;
    endereco: string | null;
    personal: { id: number; nome: string };
  } | null;
  mensalidades: {
    personalId: number;
    personalNome: string;
    valorMensal: number;
    vencimento: string | null;
    diasParaVencimento: number | null;
    vencida: boolean;
  }[];
  vencidas: number;
}

/** Página de resultados (listas paginadas pelo backend) */
export interface Page<T> {
  itens: T[];
  pagina: number;
  totalPaginas: number;
  total: number;
  de: number;
  ate: number;
}
