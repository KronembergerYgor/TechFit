// Agenda de exemplo. Os compromissos são semanais (se repetem toda semana), então a
// agenda sempre mostra dados em qualquer semana/mês navegado.
// TODO: trocar por chamada à API (apiGet) com datas reais quando o endpoint existir.

export type Modalidade = "presencial" | "online";

export interface ScheduleItem {
  id: number;
  /** 0 = segunda ... 6 = domingo */
  diaSemana: number;
  hora: string; // HH:mm
  aluno: string;
  modalidade: Modalidade;
  tipo: string;
}

export const schedule: ScheduleItem[] = [
  { id: 1, diaSemana: 0, hora: "07:00", aluno: "Maria Oliveira", modalidade: "presencial", tipo: "Treino de Força" },
  { id: 2, diaSemana: 0, hora: "10:00", aluno: "Carlos Santos", modalidade: "online", tipo: "Treino Funcional" },
  { id: 3, diaSemana: 0, hora: "15:00", aluno: "Juliana Costa", modalidade: "presencial", tipo: "Hipertrofia" },
  { id: 4, diaSemana: 0, hora: "18:00", aluno: "Rafael Lima", modalidade: "online", tipo: "Condicionamento" },
  { id: 5, diaSemana: 1, hora: "08:00", aluno: "Pedro Almeida", modalidade: "presencial", tipo: "Treino de Força" },
  { id: 6, diaSemana: 1, hora: "14:00", aluno: "Fernanda Souza", modalidade: "online", tipo: "Mobilidade" },
  { id: 7, diaSemana: 1, hora: "19:00", aluno: "Lucas Pereira", modalidade: "presencial", tipo: "Hipertrofia" },
  { id: 8, diaSemana: 2, hora: "07:00", aluno: "Ana Beatriz", modalidade: "presencial", tipo: "Treino de Força" },
  { id: 9, diaSemana: 2, hora: "11:00", aluno: "Bruno Rodrigues", modalidade: "online", tipo: "Treino Funcional" },
  { id: 10, diaSemana: 2, hora: "17:00", aluno: "Marcos Vinicius", modalidade: "presencial", tipo: "Hipertrofia" },
  { id: 11, diaSemana: 3, hora: "09:00", aluno: "Juliana Costa", modalidade: "presencial", tipo: "Hipertrofia" },
  { id: 12, diaSemana: 3, hora: "16:00", aluno: "Carlos Santos", modalidade: "online", tipo: "Treino Funcional" },
  { id: 13, diaSemana: 3, hora: "19:00", aluno: "Maria Oliveira", modalidade: "presencial", tipo: "Treino de Força" },
  { id: 14, diaSemana: 4, hora: "08:00", aluno: "Rafael Lima", modalidade: "online", tipo: "Condicionamento" },
  { id: 15, diaSemana: 4, hora: "14:00", aluno: "Ana Beatriz", modalidade: "presencial", tipo: "Avaliação Física" },
  { id: 16, diaSemana: 5, hora: "10:00", aluno: "Pedro Almeida", modalidade: "presencial", tipo: "Treino de Força" },
  { id: 17, diaSemana: 6, hora: "09:00", aluno: "Fernanda Souza", modalidade: "online", tipo: "Mobilidade" },
];

/** Faixa de horários exibida na visão semanal */
export const HORA_INICIO = 6;
export const HORA_FIM = 20;
