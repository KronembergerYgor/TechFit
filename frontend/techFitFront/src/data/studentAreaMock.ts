// Dados de exemplo da área do Aluno.
// TODO: trocar por chamadas à API (apiGet) quando os endpoints existirem.
// Agenda e treinos são semanais (se repetem toda semana) e o vencimento das mensalidades é
// calculado a partir de hoje, para as telas sempre terem dados "atuais".

import { addDays, diffDays } from "../utils/date";

// ---------- Personais com vínculo ativo ----------
export interface Exercise {
  nome: string;
  series: number;
  repeticoes: string;
  carga?: string;
  descanso: string;
  obs?: string;
}

export interface Workout {
  id: string; // "A", "B", ...
  nome: string;
  foco: string;
  exercicios: Exercise[];
}

/** Plano de treinos: treinos (A, B, C...) + qual treino é feito em cada dia da semana */
export interface WorkoutPlan {
  treinos: Workout[];
  /** treino de cada dia da semana (0 = segunda ... 6 = domingo) */
  diasTreino: Partial<Record<number, string>>;
}

export interface LinkedTrainer {
  id: number;
  nome: string;
  especialidade: string;
  whatsapp: string;
  email: string;
  valorMensal: number;
  /** dias a partir de hoje até o vencimento (negativo = vencida) */
  vencimentoEmDias: number;
  observacoes: string;
  treinos: Workout[];
  /** treino de cada dia da semana (0 = segunda ... 6 = domingo) */
  diasTreino: Partial<Record<number, string>>;
}

export const linkedTrainers: LinkedTrainer[] = [
  {
    id: 1,
    nome: "Carlos Mendes",
    especialidade: "Musculação",
    whatsapp: "(11)98765-4321",
    email: "carlos.mendes@techfit.com",
    valorMensal: 250,
    vencimentoEmDias: 5,
    observacoes:
      "Priorizar execução correta antes de aumentar a carga. Beber pelo menos 3L de água por dia e manter a ingestão de proteína pós-treino.",
    diasTreino: { 0: "A", 2: "B", 4: "C" },
    treinos: [
      {
        id: "A",
        nome: "Treino A",
        foco: "Peito e Tríceps",
        exercicios: [
          { nome: "Supino reto com barra", series: 4, repeticoes: "10", carga: "40 kg", descanso: "90s" },
          { nome: "Supino inclinado com halteres", series: 3, repeticoes: "12", carga: "14 kg", descanso: "60s" },
          { nome: "Crucifixo na máquina", series: 3, repeticoes: "12", carga: "35 kg", descanso: "60s" },
          { nome: "Tríceps na polia (corda)", series: 4, repeticoes: "12", carga: "20 kg", descanso: "60s" },
          { nome: "Tríceps francês", series: 3, repeticoes: "10", carga: "10 kg", descanso: "60s", obs: "Cotovelos fechados" },
        ],
      },
      {
        id: "B",
        nome: "Treino B",
        foco: "Costas e Bíceps",
        exercicios: [
          { nome: "Puxada frontal", series: 4, repeticoes: "10", carga: "45 kg", descanso: "90s" },
          { nome: "Remada baixa", series: 4, repeticoes: "10", carga: "40 kg", descanso: "90s" },
          { nome: "Remada unilateral com halter", series: 3, repeticoes: "12", carga: "16 kg", descanso: "60s" },
          { nome: "Rosca direta com barra", series: 3, repeticoes: "12", carga: "20 kg", descanso: "60s" },
          { nome: "Rosca martelo", series: 3, repeticoes: "12", carga: "10 kg", descanso: "60s" },
        ],
      },
      {
        id: "C",
        nome: "Treino C",
        foco: "Pernas e Ombros",
        exercicios: [
          { nome: "Agachamento livre", series: 4, repeticoes: "10", carga: "50 kg", descanso: "120s", obs: "Descer até 90°" },
          { nome: "Leg press 45°", series: 4, repeticoes: "12", carga: "120 kg", descanso: "90s" },
          { nome: "Cadeira extensora", series: 3, repeticoes: "15", carga: "40 kg", descanso: "60s" },
          { nome: "Desenvolvimento com halteres", series: 4, repeticoes: "10", carga: "12 kg", descanso: "60s" },
          { nome: "Elevação lateral", series: 3, repeticoes: "15", carga: "6 kg", descanso: "45s" },
        ],
      },
    ],
  },
  {
    id: 2,
    nome: "Fernanda Lima",
    especialidade: "Funcional",
    whatsapp: "(11)91234-5678",
    email: "fernanda.lima@techfit.com",
    valorMensal: 180,
    vencimentoEmDias: -2,
    observacoes: "Treino em circuito: fazer os exercícios em sequência e descansar 2 minutos ao fim de cada volta.",
    diasTreino: { 1: "F1", 3: "F1", 5: "F2" },
    treinos: [
      {
        id: "F1",
        nome: "Circuito 1",
        foco: "Condicionamento",
        exercicios: [
          { nome: "Burpee", series: 3, repeticoes: "15", descanso: "—" },
          { nome: "Kettlebell swing", series: 3, repeticoes: "20", carga: "12 kg", descanso: "—" },
          { nome: "Corda naval", series: 3, repeticoes: "30s", descanso: "—" },
          { nome: "Prancha", series: 3, repeticoes: "45s", descanso: "120s" },
        ],
      },
      {
        id: "F2",
        nome: "Circuito 2",
        foco: "Core e Mobilidade",
        exercicios: [
          { nome: "Agachamento com salto", series: 3, repeticoes: "12", descanso: "—" },
          { nome: "Mountain climber", series: 3, repeticoes: "30s", descanso: "—" },
          { nome: "Abdominal remador", series: 3, repeticoes: "15", descanso: "—" },
          { nome: "Alongamento dinâmico", series: 1, repeticoes: "10 min", descanso: "—" },
        ],
      },
    ],
  },
];

/** Data de vencimento da mensalidade de um personal (calculada a partir de hoje no mock) */
export function vencimentoDe(trainer: LinkedTrainer, hoje = new Date()) {
  return addDays(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()), trainer.vencimentoEmDias);
}

/** Dias até o vencimento (negativo = vencida há N dias) */
export function diasParaVencimento(trainer: LinkedTrainer, hoje = new Date()) {
  return diffDays(hoje, vencimentoDe(trainer, hoje));
}

// ---------- Treinos criados pelo próprio aluno ----------
/**
 * Treinos próprios do aluno: no máximo UM por dia da semana (0 = segunda ... 6 = domingo).
 * Ficam além dos treinos passados pelos personais.
 */
export type OwnWeek = Partial<Record<number, Workout>>;

/** Semana de exemplo: só o domingo tem treino próprio (editável em "Meus Treinos") */
export const defaultOwnWeek: OwnWeek = {
  6: {
    id: "dia-6",
    nome: "Cardio de domingo",
    foco: "Cardio e abdômen",
    exercicios: [
      { nome: "Esteira (corrida leve)", series: 1, repeticoes: "20 min", descanso: "—" },
      { nome: "Bicicleta ergométrica", series: 1, repeticoes: "15 min", descanso: "—" },
      { nome: "Abdominal supra", series: 3, repeticoes: "20", descanso: "45s" },
    ],
  },
};

// ---------- Agenda do aluno (aulas marcadas pelos personais) ----------
export interface StudentClass {
  id: number;
  diaSemana: number; // 0 = segunda ... 6 = domingo
  hora: string; // HH:mm
  duracaoMin: number;
  trainerId: number;
  tipo: string;
  local: string;
  endereco: string;
}

export const studentClasses: StudentClass[] = [
  { id: 1, diaSemana: 0, hora: "07:00", duracaoMin: 60, trainerId: 1, tipo: "Treino A — Peito e Tríceps", local: "Academia Power Fit", endereco: "Rua das Flores, 123 — Centro, São Paulo/SP" },
  { id: 2, diaSemana: 1, hora: "18:30", duracaoMin: 50, trainerId: 2, tipo: "Circuito Funcional", local: "Parque Ibirapuera (portão 3)", endereco: "Av. Pedro Álvares Cabral, s/n — Vila Mariana, São Paulo/SP" },
  { id: 3, diaSemana: 2, hora: "07:00", duracaoMin: 60, trainerId: 1, tipo: "Treino B — Costas e Bíceps", local: "Academia Power Fit", endereco: "Rua das Flores, 123 — Centro, São Paulo/SP" },
  { id: 4, diaSemana: 3, hora: "18:30", duracaoMin: 50, trainerId: 2, tipo: "Circuito Funcional", local: "Parque Ibirapuera (portão 3)", endereco: "Av. Pedro Álvares Cabral, s/n — Vila Mariana, São Paulo/SP" },
  { id: 5, diaSemana: 4, hora: "07:00", duracaoMin: 60, trainerId: 1, tipo: "Treino C — Pernas e Ombros", local: "Academia Power Fit", endereco: "Rua das Flores, 123 — Centro, São Paulo/SP" },
  { id: 6, diaSemana: 5, hora: "09:00", duracaoMin: 45, trainerId: 2, tipo: "Core e Mobilidade", local: "Studio Move", endereco: "Rua Augusta, 900 — Consolação, São Paulo/SP" },
];

// ---------- Profissionais cadastrados (busca) ----------
export interface Professional {
  id: number;
  nome: string;
  especialidades: string[];
  cidade: string;
  bio: string;
  email: string;
  /** só aparece se o profissional disponibilizou */
  whatsapp?: string;
}

export const especialidades = ["Musculação", "Funcional", "Crossfit", "Pilates", "Yoga", "Corrida", "Emagrecimento", "Reabilitação"];

export const professionals: Professional[] = [
  { id: 1, nome: "Carlos Mendes", especialidades: ["Musculação", "Emagrecimento"], cidade: "São Paulo/SP", bio: "10 anos de experiência com hipertrofia e recomposição corporal.", email: "carlos.mendes@techfit.com", whatsapp: "(11)98765-4321" },
  { id: 2, nome: "Fernanda Lima", especialidades: ["Funcional", "Corrida"], cidade: "São Paulo/SP", bio: "Treinos ao ar livre e preparação para provas de 5 e 10 km.", email: "fernanda.lima@techfit.com", whatsapp: "(11)91234-5678" },
  { id: 3, nome: "Rafael Torres", especialidades: ["Crossfit", "Funcional"], cidade: "Campinas/SP", bio: "Coach de crossfit, foco em força e condicionamento.", email: "rafael.torres@techfit.com", whatsapp: "(19)99876-1122" },
  { id: 4, nome: "Juliana Prado", especialidades: ["Pilates", "Reabilitação"], cidade: "São Paulo/SP", bio: "Fisioterapeuta e instrutora de pilates, atendimento pós-lesão.", email: "juliana.prado@techfit.com" },
  { id: 5, nome: "Marcos Vinícius", especialidades: ["Musculação"], cidade: "Santo André/SP", bio: "Preparação para fisiculturismo e treinos de força.", email: "marcos.v@techfit.com", whatsapp: "(11)97777-3344" },
  { id: 6, nome: "Patrícia Gomes", especialidades: ["Yoga", "Reabilitação"], cidade: "São Paulo/SP", bio: "Yoga terapêutico, respiração e mobilidade.", email: "patricia.gomes@techfit.com", whatsapp: "(11)96543-2109" },
  { id: 7, nome: "Bruno Ferraz", especialidades: ["Emagrecimento", "Funcional"], cidade: "Guarulhos/SP", bio: "Programas de emagrecimento com acompanhamento semanal.", email: "bruno.ferraz@techfit.com" },
  { id: 8, nome: "Aline Castro", especialidades: ["Corrida"], cidade: "São Paulo/SP", bio: "Assessoria de corrida para iniciantes e maratonistas.", email: "aline.castro@techfit.com", whatsapp: "(11)95432-1098" },
  { id: 9, nome: "Diego Souza", especialidades: ["Musculação", "Crossfit"], cidade: "Osasco/SP", bio: "Treino de força e técnica de levantamentos olímpicos.", email: "diego.souza@techfit.com", whatsapp: "(11)94321-0987" },
];

// ---------- Minha Ficha (medidas físicas) ----------
export interface BodyRecord {
  id: number;
  data: string; // aaaa-mm-dd
  peso: number; // kg
  altura: number; // cm
  massaMuscular?: number; // kg
  gordura?: number; // %
  cintura?: number; // cm
  quadril?: number; // cm
  braco?: number; // cm
  coxa?: number; // cm
}

export const bodyRecords: BodyRecord[] = [
  { id: 1, data: "2025-03-01", peso: 82.4, altura: 178, massaMuscular: 34.1, gordura: 22.5, cintura: 92, quadril: 104, braco: 34, coxa: 58 },
  { id: 2, data: "2025-04-01", peso: 80.9, altura: 178, massaMuscular: 34.8, gordura: 21.0, cintura: 90, quadril: 103, braco: 34.5, coxa: 58.5 },
  { id: 3, data: "2025-05-01", peso: 79.6, altura: 178, massaMuscular: 35.4, gordura: 19.8, cintura: 88, quadril: 102, braco: 35, coxa: 59 },
];
