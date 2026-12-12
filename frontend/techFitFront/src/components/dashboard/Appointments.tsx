import { Link } from "react-router-dom";
import { FaRegCalendarAlt, FaRegClock } from "react-icons/fa";
import Panel from "../ui/Panel";
import type { Compromisso } from "../../types/trainer";
import "../../styles/Dashboard.css";

interface AppointmentsProps {
  itens: Compromisso[];
}

/** "Hoje" / "Amanhã" / "Ter, 15/12" */
function rotuloDia(d: Date) {
  const hoje = new Date();
  const amanha = new Date();
  amanha.setDate(hoje.getDate() + 1);
  if (d.toDateString() === hoje.toDateString()) return "Hoje";
  if (d.toDateString() === amanha.toDateString()) return "Amanhã";
  const semana = d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
  return `${semana.charAt(0).toUpperCase()}${semana.slice(1)}, ${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}`;
}

/** Próximas aulas da agenda do personal */
export default function Appointments({ itens }: AppointmentsProps) {
  return (
    <Panel className="h-100">
      <div className="card-body p-3 p-md-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <h2 className="dash-title d-flex align-items-center gap-2">
            <FaRegCalendarAlt /> Próximos Compromissos
          </h2>
        </div>

        {itens.length === 0 ? (
          <p className="text-secondary text-center py-4 mb-0">Nenhuma aula marcada na agenda.</p>
        ) : (
          itens.map((item) => (
            <div className="appt d-flex align-items-center gap-3" key={`${item.id}-${item.inicio.getTime()}`}>
              <FaRegClock className="appt__clock d-none d-sm-block" />

              <div className="appt__time">
                <strong>{item.inicio.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</strong>
                <small className="dash-orange">{rotuloDia(item.inicio)}</small>
              </div>

              <div className="flex-grow-1 d-flex flex-column min-w-0">
                <strong className="text-truncate">{item.aluno}</strong>
                <small className="text-secondary text-truncate">
                  {item.tipo} · {item.detalhe}
                </small>
              </div>
            </div>
          ))
        )}

        <Link to="/agenda" className="dash-orange d-block text-center mt-2">
          Ver agenda completa
        </Link>
      </div>
    </Panel>
  );
}
