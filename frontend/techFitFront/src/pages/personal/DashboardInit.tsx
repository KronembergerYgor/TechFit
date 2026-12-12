// Personal — Dashboard: indicadores, gráfico de mensalidades, próximos compromissos e status dos alunos.
// Dados de GET /trainer/dashboard (os pagamentos são os registrados manualmente pelo personal).
import CardStatus from "../../components/ui/CardStatus";
import LoadState from "../../components/ui/LoadState";
import RevenueChart from "../../components/dashboard/RevenueChart";
import Appointments from "../../components/dashboard/Appointments";
import StudentStatus from "../../components/dashboard/StudentStatus";
import { useApiData } from "../../hooks/useApiData";
import { getTrainerDashboard } from "../../services/trainerApi";
import { formatBRL } from "../../utils/format";
import "../../styles/Dashboard.css";

import { FaUserFriends, FaDollarSign, FaCalendarAlt } from "react-icons/fa";

/** "+12,5% em relação ao mês anterior" / "−8% ..." / sem comparação */
function textoVariacao(percentual: number | null) {
  if (percentual === null) return "Sem pagamentos no mês anterior para comparar";
  const sinal = percentual > 0 ? "+" : percentual < 0 ? "−" : "";
  return `${sinal}${Math.abs(percentual).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% em relação ao mês anterior`;
}

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export default function DashboardInit() {
  const { data, loading, error, reload } = useApiData(getTrainerDashboard);

  if (loading || error || !data) {
    return <LoadState loading={loading} error={error} onRetry={reload} label="Carregando seu dashboard..." />;
  }

  return (
    <>
      {/* Indicadores */}
      <div className="row g-3 mb-3">
        <div className="col-12 col-md-6 col-xxl-4">
          <CardStatus
            icon={<FaUserFriends />}
            title="Total de Alunos Ativos"
            value={data.alunosAtivos}
            deltaText={data.novosAlunosNoMes > 0 ? `+${plural(data.novosAlunosNoMes, "novo", "novos")} este mês` : "Nenhum aluno novo este mês"}
            deltaMuted={data.novosAlunosNoMes === 0}
          />
        </div>
        <div className="col-12 col-md-6 col-xxl-4">
          <CardStatus
            icon={<FaDollarSign />}
            title="Receita do Mês"
            value={formatBRL(data.receitaMes)}
            deltaText={textoVariacao(data.variacaoReceita)}
            deltaPositive={(data.variacaoReceita ?? 0) >= 0}
            deltaMuted={data.variacaoReceita === null}
          />
        </div>
        <div className="col-12 col-xxl-4">
          <CardStatus
            icon={<FaCalendarAlt />}
            title="Aulas Esta Semana"
            value={data.aulasNaSemana}
            deltaText={`${plural(data.aulasRealizadasSemanaPassada, "aula realizada", "aulas realizadas")} na semana passada`}
            deltaMuted
          />
        </div>
      </div>

      {/* Gráfico + compromissos */}
      <div className="row g-3 mb-3">
        <div className="col-12 col-xxl-7">
          <RevenueChart dados={data.mensalidades} />
        </div>
        <div className="col-12 col-xxl-5">
          <Appointments itens={data.compromissos} />
        </div>
      </div>

      {/* Status dos alunos */}
      <StudentStatus status={data.statusAlunos} />
    </>
  );
}
