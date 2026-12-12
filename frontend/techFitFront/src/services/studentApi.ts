// Chamadas da área do aluno + conversão entre o formato da API (inglês, snake_case)
// e o formato das telas (português). Se a API mudar, ajuste só aqui.
import { apiDelete, apiGet, apiPost, apiPut } from "./api";
import type {
  BodyRecord, BodyRecordInput, Exercise, LinkedTrainer, OwnWeek, Page,
  Professional, StudentClass, StudentDashboardData, Workout,
} from "../types/student";

// ---------- formato da API ----------
interface ApiExercise { id?: number; name: string; sets: number; reps: string; load: string | null; rest: string | null; notes: string | null }
interface ApiWorkout { id: number; name: string; focus: string | null; is_own: boolean; weekday?: number; weekdays?: number[]; exercises?: ApiExercise[] }
interface ApiTrainerLink {
  trainer: { id: number; name: string; email: string; avatar_url: string | null; specialties: string[]; whatsapp: string | null };
  monthly_fee: number; next_due_date: string | null; days_until_due: number | null; is_overdue: boolean; notes: string | null;
  workouts?: ApiWorkout[];
}
interface ApiLesson {
  id: number; weekday: number; start_time: string; duration_minutes: number; title: string;
  location_name: string; location_address: string | null; trainer: { id: number; name: string; whatsapp: string | null };
}
interface ApiProfessional { id: number; name: string; email: string; avatar_url: string | null; city: string | null; bio: string | null; specialties: string[]; whatsapp: string | null }
interface ApiMeasurement {
  id: number; measured_at: string; weight: number; height: number; bmi: number | null;
  muscle_mass: number | null; body_fat: number | null; waist: number | null; hip: number | null; arm: number | null; thigh: number | null;
}
interface ApiDashboard {
  today_workout: { source: "own" | "trainer"; trainer: { id: number; name: string } | null; workout: ApiWorkout } | null;
  next_lesson: { starts_at: string; title: string; location_name: string; location_address: string | null; trainer: { id: number; name: string } } | null;
  fees: { trainer_id: number; trainer_name: string; monthly_fee: number; next_due_date: string | null; days_until_due: number | null; is_overdue: boolean }[];
  overdue_count: number;
}
interface ApiPaginated<T> { data: T[]; meta: { current_page: number; last_page: number; total: number; from: number | null; to: number | null } }

// ---------- conversões ----------
const semNulo = <T,>(v: T | null | undefined) => (v === null ? undefined : v);

function toExercise(e: ApiExercise): Exercise {
  return { nome: e.name, series: e.sets, repeticoes: e.reps, carga: semNulo(e.load), descanso: semNulo(e.rest), obs: semNulo(e.notes) };
}

function fromExercise(e: Exercise) {
  return { name: e.nome, sets: e.series, reps: e.repeticoes, load: e.carga || null, rest: e.descanso || null, notes: e.obs || null };
}

function toWorkout(w: ApiWorkout): Workout {
  return {
    id: String(w.id),
    nome: w.name,
    foco: w.focus ?? "",
    exercicios: (w.exercises ?? []).map(toExercise),
    dias: w.is_own ? (w.weekday !== undefined ? [w.weekday] : []) : (w.weekdays ?? []),
  };
}

/** campos da medição: front -> API */
export const CAMPOS_MEDIDA = {
  data: "measured_at", peso: "weight", altura: "height", massaMuscular: "muscle_mass", gordura: "body_fat",
  cintura: "waist", quadril: "hip", braco: "arm", coxa: "thigh",
} as const satisfies Record<keyof BodyRecordInput, string>;

function toMeasurement(m: ApiMeasurement): BodyRecord {
  return {
    id: m.id, data: m.measured_at, peso: m.weight, altura: m.height, imc: m.bmi,
    massaMuscular: semNulo(m.muscle_mass), gordura: semNulo(m.body_fat), cintura: semNulo(m.waist),
    quadril: semNulo(m.hip), braco: semNulo(m.arm), coxa: semNulo(m.thigh),
  };
}

function fromMeasurement(r: BodyRecordInput) {
  return Object.fromEntries(
    (Object.keys(CAMPOS_MEDIDA) as (keyof BodyRecordInput)[]).map((k) => [CAMPOS_MEDIDA[k], r[k] ?? null]),
  );
}

/** Converte os erros de validação da API (nomes em inglês) para os nomes dos campos do formulário */
export function errosDaMedida(errors: Record<string, string[]> = {}) {
  const inverso = Object.fromEntries(Object.entries(CAMPOS_MEDIDA).map(([front, api]) => [api, front]));
  return Object.fromEntries(Object.entries(errors).map(([campo, msgs]) => [inverso[campo] ?? campo, msgs[0]]));
}

// ---------- chamadas ----------
export async function getDashboard(): Promise<StudentDashboardData> {
  const d = await apiGet<ApiDashboard>("/student/dashboard");
  return {
    treinoHoje: d.today_workout && {
      origem: d.today_workout.source,
      personal: d.today_workout.trainer && { id: d.today_workout.trainer.id, nome: d.today_workout.trainer.name },
      treino: toWorkout(d.today_workout.workout),
    },
    proximaAula: d.next_lesson && {
      inicio: new Date(d.next_lesson.starts_at),
      tipo: d.next_lesson.title,
      local: d.next_lesson.location_name,
      endereco: d.next_lesson.location_address,
      personal: { id: d.next_lesson.trainer.id, nome: d.next_lesson.trainer.name },
    },
    mensalidades: d.fees.map((f) => ({
      personalId: f.trainer_id, personalNome: f.trainer_name, valorMensal: f.monthly_fee,
      vencimento: f.next_due_date, diasParaVencimento: f.days_until_due, vencida: f.is_overdue,
    })),
    vencidas: d.overdue_count,
  };
}

export async function getTrainers(): Promise<LinkedTrainer[]> {
  const { data } = await apiGet<{ data: ApiTrainerLink[] }>("/student/trainers");
  return data.map((v) => ({
    id: v.trainer.id,
    nome: v.trainer.name,
    especialidades: v.trainer.specialties,
    whatsapp: v.trainer.whatsapp,
    email: v.trainer.email,
    avatarUrl: v.trainer.avatar_url,
    valorMensal: v.monthly_fee,
    vencimento: v.next_due_date,
    diasParaVencimento: v.days_until_due,
    vencida: v.is_overdue,
    observacoes: v.notes,
    treinos: (v.workouts ?? []).map(toWorkout),
  }));
}

export async function getOwnWorkouts(): Promise<OwnWeek> {
  const { data } = await apiGet<{ data: ApiWorkout[] }>("/student/own-workouts");
  return Object.fromEntries(data.map((w) => [w.weekday, toWorkout(w)]));
}

export async function saveOwnWorkout(dia: number, treino: Pick<Workout, "nome" | "foco" | "exercicios">): Promise<Workout> {
  const { data } = await apiPut<{ data: ApiWorkout }>(`/student/own-workouts/${dia}`, {
    name: treino.nome, focus: treino.foco || null, exercises: treino.exercicios.map(fromExercise),
  });
  return toWorkout(data);
}

export function deleteOwnWorkout(dia: number) {
  return apiDelete(`/student/own-workouts/${dia}`);
}

export async function getSchedule(): Promise<StudentClass[]> {
  const { data } = await apiGet<{ data: ApiLesson[] }>("/student/schedule");
  return data.map((a) => ({
    id: a.id, diaSemana: a.weekday, hora: a.start_time, duracaoMin: a.duration_minutes, tipo: a.title,
    local: a.location_name, endereco: a.location_address,
    personal: { id: a.trainer.id, nome: a.trainer.name, whatsapp: a.trainer.whatsapp },
  }));
}

export async function searchProfessionals(params: { busca: string; especialidade: string | null; pagina: number; porPagina: number }): Promise<Page<Professional>> {
  const qs = new URLSearchParams({ page: String(params.pagina), per_page: String(params.porPagina) });
  if (params.busca.trim()) qs.set("search", params.busca.trim());
  if (params.especialidade) qs.set("specialty", params.especialidade);

  const r = await apiGet<ApiPaginated<ApiProfessional>>(`/student/professionals?${qs}`);
  return {
    itens: r.data.map((p) => ({
      id: p.id, nome: p.name, especialidades: p.specialties, cidade: p.city, bio: p.bio,
      email: p.email, avatarUrl: p.avatar_url, whatsapp: p.whatsapp,
    })),
    pagina: r.meta.current_page,
    totalPaginas: Math.max(1, r.meta.last_page),
    total: r.meta.total,
    de: r.meta.from ?? 0,
    ate: r.meta.to ?? 0,
  };
}

export async function getSpecialties(): Promise<string[]> {
  return (await apiGet<{ data: string[] }>("/student/professionals/specialties")).data;
}

export async function getMeasurements(): Promise<BodyRecord[]> {
  return (await apiGet<{ data: ApiMeasurement[] }>("/student/measurements")).data.map(toMeasurement);
}

export async function createMeasurement(r: BodyRecordInput): Promise<BodyRecord> {
  return toMeasurement((await apiPost<{ data: ApiMeasurement }>("/student/measurements", fromMeasurement(r))).data);
}

export async function updateMeasurement(id: number, r: BodyRecordInput): Promise<BodyRecord> {
  return toMeasurement((await apiPut<{ data: ApiMeasurement }>(`/student/measurements/${id}`, fromMeasurement(r))).data);
}

export function deleteMeasurement(id: number) {
  return apiDelete(`/student/measurements/${id}`);
}
