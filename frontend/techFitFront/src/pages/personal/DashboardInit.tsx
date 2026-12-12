// Personal — Dashboard: indicadores, gráfico de mensalidades, próximos compromissos e status dos alunos.
import CardStatus from "../../components/ui/CardStatus";
import RevenueChart from "../../components/dashboard/RevenueChart";
import Appointments from "../../components/dashboard/Appointments";
import StudentStatus from "../../components/dashboard/StudentStatus";
import "../../styles/Dashboard.css";

import { FaUserFriends, FaDollarSign, FaCalendarAlt } from "react-icons/fa";
import { mensalidades, compromissos, statusAlunos } from "../../data/dashboardMock";

export default function DashboardInit() {
  return (
    <>
        {/* Indicadores */}
        <div className="row g-3 mb-3">
          <div className="col-12 col-md-6 col-xxl-4">
            <CardStatus
              icon={<FaUserFriends />}
              title="Total de Alunos Ativos"
              value="42"
              deltaText="+8 em relação ao mês anterior"
            />
          </div>
          <div className="col-12 col-md-6 col-xxl-4">
            <CardStatus
              icon={<FaDollarSign />}
              title="Receita do Mês"
              value="R$ 8.450,00"
              deltaText="+12,5% em relação ao mês anterior"
            />
          </div>
          <div className="col-12 col-xxl-4">
            <CardStatus
              icon={<FaCalendarAlt />}
              title="Aulas Esta Semana"
              value="18"
              deltaText="+3 em relação à semana anterior"
            />
          </div>
        </div>

        {/* Gráfico + compromissos */}
        <div className="row g-3 mb-3">
          <div className="col-12 col-xxl-7">
            <RevenueChart dados={mensalidades} />
          </div>
          <div className="col-12 col-xxl-5">
            <Appointments itens={compromissos} />
          </div>
        </div>

        {/* Status dos alunos */}
        <StudentStatus status={statusAlunos} />
    </>
  );
}
