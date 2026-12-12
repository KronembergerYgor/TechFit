import { FaRegCalendarAlt, FaRegClock, FaEllipsisV } from "react-icons/fa";
import type { Compromisso } from "../../data/dashboardMock";
import "../../styles/Dashboard.css";

interface AppointmentsProps {
  itens: Compromisso[];
}

export default function Appointments({ itens }: AppointmentsProps) {
  const hoje = new Date().toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
  });

  return (
    <div className="card border-0 shadow-sm rounded-4 h-100">
      <div className="card-body p-3 p-md-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <h2 className="dash-title d-flex align-items-center gap-2">
            <FaRegCalendarAlt /> Próximos Compromissos
          </h2>
          <span className="dash-orange small">Hoje, {hoje}</span>
        </div>

        {itens.map((item) => (
          <div className="appt d-flex align-items-center gap-3" key={item.id}>
            <FaRegClock className="appt__clock d-none d-sm-block" />

            <div className="appt__time">
              <strong>{item.hora}</strong>
              <small className="text-secondary">{item.tipo}</small>
            </div>

            <div className="flex-grow-1 d-flex flex-column">
              <strong>{item.aluno}</strong>
              <small className="text-secondary">{item.detalhe}</small>
            </div>

            <button type="button" className="appt__more" aria-label="Mais opções">
              <FaEllipsisV />
            </button>
          </div>
        ))}

        <a href="#" className="dash-orange d-block text-center mt-2" onClick={(e) => e.preventDefault()}>
          Ver agenda completa
        </a>
      </div>
    </div>
  );
}
