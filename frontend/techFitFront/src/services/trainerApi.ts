// Chamadas da área do personal + conversão entre o formato da API (inglês) e o das telas (português).
import { apiGet } from './api';
import type { TrainerDashboardData } from '../types/trainer';

interface ApiTrainerDashboard {
  active_students: number;
  new_students_this_month: number;
  monthly_revenue: number;
  revenue_change_percent: number | null;
  lessons_this_week: number;
  lessons_done_last_week: number;
  revenue_chart: { month: string; total: number }[]; // month: "2026-07"
  upcoming_lessons: {
    lesson_id: number;
    starts_at: string;
    title: string;
    location_name: string;
    duration_minutes: number;
    student: { id: number; name: string };
  }[];
  payment_status: { up_to_date: number; overdue: number };
}

/** "2026-07" -> "Jul/26" */
function rotuloMes(anoMes: string) {
  const [ano, mes] = anoMes.split('-').map(Number);
  const nome = new Date(ano, mes - 1, 1).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
  return `${nome.charAt(0).toUpperCase()}${nome.slice(1)}/${String(ano).slice(2)}`;
}

export async function getTrainerDashboard(): Promise<TrainerDashboardData> {
  const d = await apiGet<ApiTrainerDashboard>('/trainer/dashboard');
  return {
    alunosAtivos: d.active_students,
    novosAlunosNoMes: d.new_students_this_month,
    receitaMes: d.monthly_revenue,
    variacaoReceita: d.revenue_change_percent,
    aulasNaSemana: d.lessons_this_week,
    aulasRealizadasSemanaPassada: d.lessons_done_last_week,
    mensalidades: d.revenue_chart.map((m) => ({ mes: rotuloMes(m.month), valor: m.total })),
    compromissos: d.upcoming_lessons.map((a) => ({
      id: a.lesson_id,
      inicio: new Date(a.starts_at),
      tipo: a.title,
      aluno: a.student.name,
      detalhe: a.location_name,
    })),
    statusAlunos: { emDia: d.payment_status.up_to_date, atrasado: d.payment_status.overdue },
  };
}
