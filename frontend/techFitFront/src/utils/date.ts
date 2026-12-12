// Helpers de data compartilhados (agendas, dashboards)

/** Dias da semana começando na segunda (índice 0 = segunda) */
export const DIAS_CURTOS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

export function addDays(d: Date, n: number) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

/** segunda-feira da semana da data */
export function startOfWeek(d: Date) {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return addDays(r, -((r.getDay() + 6) % 7));
}

/** 0 = segunda ... 6 = domingo */
export function weekdayIndex(d: Date) {
  return (d.getDay() + 6) % 7;
}

export function ddmm(d: Date) {
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

export function rangeLabel(inicio: Date) {
  const fim = addDays(inicio, 6);
  const mesAno = (d: Date) => d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  if (inicio.getMonth() === fim.getMonth()) {
    return `${inicio.getDate()} a ${fim.getDate()} de ${mesAno(fim)}`;
  }
  const diaMes = (d: Date) => d.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
  return `${diaMes(inicio)} a ${diaMes(fim)}${inicio.getFullYear() !== fim.getFullYear() ? ` de ${inicio.getFullYear()}` : ""} de ${fim.getFullYear()}`;
}

export function longDayLabel(d: Date) {
  const s = d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function toInputDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** "Faltam 2h 15min" / "Faltam 3 dias" a partir de uma diferença em ms */
export function countdownLabel(ms: number) {
  if (ms <= 0) return "Agora";
  const min = Math.floor(ms / 60000);
  const dias = Math.floor(min / 1440);
  const horas = Math.floor((min % 1440) / 60);
  const minutos = min % 60;
  if (dias >= 2) return `Faltam ${dias} dias`;
  if (dias === 1) return `Falta 1 dia e ${horas}h`;
  if (horas > 0) return `Faltam ${horas}h ${String(minutos).padStart(2, "0")}min`;
  return `Faltam ${minutos} min`;
}

/** Diferença em dias de calendário (b - a), ignorando o horário */
export function diffDays(a: Date, b: Date) {
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ub - ua) / 86400000);
}
