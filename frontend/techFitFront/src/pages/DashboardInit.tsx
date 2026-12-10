import { useState } from "react";
import Sidebar from "../components/header/Sidebar";
import CardStatus from "../components/CardStatus";
import RevenueChart from "../components/RevenueChart";
import Appointments from "../components/Appointments";
import StudentStatus from "../components/StudentStatus";
import "../styles/HeaderHomePage.css";
import "../styles/BodyPageInit.css";
import "../styles/Dashboard.css";

import { FaBars, FaUserFriends, FaDollarSign, FaCalendarAlt } from "react-icons/fa";
import logo from "../assets/LogoCompleta.png";
import { mensalidades, compromissos, statusAlunos } from "../data/dashboardMock";

export default function DashboardLayout() {
  const [menuAberto, setMenuAberto] = useState(false);

  return (
    <div className="dashboard-layout">
      {/* Barra superior com botão do menu (só no mobile/tablet) */}
      <header className="mobile-topbar">
        <button
          type="button"
          className="mobile-topbar__btn"
          aria-label="Abrir menu"
          onClick={() => setMenuAberto(true)}
        >
          <FaBars />
        </button>
        <img className="mobile-topbar__logo" src={logo} alt="TechFit" />
      </header>

      <Sidebar open={menuAberto} onClose={() => setMenuAberto(false)} />

      <main className="dashboard-layout__content">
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
      </main>
    </div>
  );
}
