import type { ReactNode } from "react";
import { FaCheck, FaExclamation, FaHourglassHalf } from "react-icons/fa";
import type { StatusAlunos } from "../data/dashboardMock";
import "../styles/Dashboard.css";

interface StatusBoxProps {
  variante: "ok" | "late" | "trial";
  icon: ReactNode;
  titulo: string;
  valor: number;
  total: number;
}

function StatusBox({ variante, icon, titulo, valor, total }: StatusBoxProps) {
  const percentual = ((valor / total) * 100).toFixed(1).replace(".", ",");

  return (
    <div className={`status-box status-box--${variante} d-flex align-items-center gap-3`}>
      <div className="status-box__icon">{icon}</div>
      <div className="d-flex flex-column">
        <span>{titulo}</span>
        <strong className="status-box__value">{valor}</strong>
        <small className="text-secondary">{percentual}% do total</small>
      </div>
    </div>
  );
}

interface StudentStatusProps {
  status: StatusAlunos;
}

export default function StudentStatus({ status }: StudentStatusProps) {
  const total = status.emDia + status.atrasado + status.trial;

  return (
    <div className="card border-0 shadow-sm rounded-4">
      <div className="card-body p-3 p-md-4">
        <h2 className="dash-title mb-3">Status dos Alunos</h2>

        <div className="row g-3">
          <div className="col-12 col-md-4">
            <StatusBox variante="ok" icon={<FaCheck />} titulo="Em dia" valor={status.emDia} total={total} />
          </div>
          <div className="col-12 col-md-4">
            <StatusBox variante="late" icon={<FaExclamation />} titulo="Atrasado" valor={status.atrasado} total={total} />
          </div>
          <div className="col-12 col-md-4">
            <StatusBox variante="trial" icon={<FaHourglassHalf />} titulo="Trial" valor={status.trial} total={total} />
          </div>
        </div>
      </div>
    </div>
  );
}
