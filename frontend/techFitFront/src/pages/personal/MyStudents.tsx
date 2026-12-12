// Personal — "Meus Alunos": indicadores + lista de alunos (tabela no desktop, cards no mobile).
import CardStatus from "../../components/ui/CardStatus";
import Pagination from "../../components/ui/Pagination";
import PageHeader from "../../components/ui/PageHeader";
import Panel from "../../components/ui/Panel";
import Avatar from "../../components/ui/Avatar";
import ActionsMenu from "../../components/ui/ActionsMenu";
import { ActiveBadge } from "../../components/ui/Badge";
import { usePagination } from "../../hooks/usePagination";

import { FaUserFriends, FaUserCheck, FaDumbbell, FaAppleAlt, FaPlus } from "react-icons/fa";
import { students, studentsSummary } from "../../data/studentsMock";
import type { Student } from "../../data/studentsMock";

const PAGE_SIZE = 6;

/** "Hoje" / "Há 1 dia" / "Há 3 dias" */
function diasTexto(dias: number) {
  if (dias === 0) return "Hoje";
  return `Há ${dias} ${dias === 1 ? "dia" : "dias"}`;
}

/** Botões Treino/Dieta + menu "⋮" de cada aluno (iguais na tabela e nos cards) */
function StudentActions({ aluno }: { aluno: Student }) {
  // TODO: ligar às telas de prescrição de treino/dieta e às ações do menu quando existirem
  return (
    <div className="st-actions">
      <button type="button" className="st-btn" aria-label={`Treino de ${aluno.nome}`}>
        <FaDumbbell /> Treino
      </button>
      <button type="button" className="st-btn" aria-label={`Dieta de ${aluno.nome}`}>
        <FaAppleAlt /> Dieta
      </button>
      <ActionsMenu
        label={`Mais opções para ${aluno.nome}`}
        items={[{ label: "Ver perfil" }, { label: "Editar" }, { label: "Inativar", danger: true }]}
      />
    </div>
  );
}

export default function MyStudents() {
  const { visiveis, pagina, totalPaginas, setPagina, resumo } = usePagination(students, PAGE_SIZE);

  const total = students.length;
  const ativos = students.filter((s) => s.status === "ativo").length;
  const percentAtivos = total ? ((ativos / total) * 100).toFixed(1).replace(".", ",") : "0";

  return (
    <>
      <PageHeader
        title="Meus Alunos"
        subtitle="Gerencie seus alunos, prescrições de treinos e dietas"
        action={
          // TODO: abrir cadastro de aluno
          <button type="button" className="st-new">
            <FaPlus /> Novo Aluno
          </button>
        }
      />

      {/* Indicadores */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <CardStatus icon={<FaUserFriends />} title="Total de Alunos" value={total} deltaText={`+${studentsSummary.novosNoMes} este mês`} />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <CardStatus icon={<FaUserCheck />} title="Alunos Ativos" value={ativos} deltaText={`${percentAtivos}% do total`} deltaMuted />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <CardStatus icon={<FaDumbbell />} title="Treinos Prescritos" value={studentsSummary.treinosPrescritos} deltaText={`+${studentsSummary.treinosSemana} esta semana`} />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <CardStatus icon={<FaAppleAlt />} title="Dietas Prescritas" value={studentsSummary.dietasPrescritas} deltaText={`+${studentsSummary.dietasSemana} esta semana`} />
        </div>
      </div>

      <Panel>
        {/* Desktop: tabela */}
        <div className="table-responsive d-none d-lg-block">
          <table className="table st-table align-middle mb-0">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Plano</th>
                <th>Status</th>
                <th>Último Treino</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {visiveis.map((aluno) => (
                <tr key={aluno.id}>
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      <Avatar name={aluno.nome} />
                      <div className="d-flex flex-column">
                        <span className="fw-semibold">{aluno.nome}</span>
                        <span className="text-secondary small">{aluno.email}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="d-flex flex-column">
                      <span>{aluno.plano}</span>
                      <span className="text-secondary small">Venc. {aluno.vencimento}</span>
                    </div>
                  </td>
                  <td><ActiveBadge active={aluno.status === "ativo"} /></td>
                  <td>
                    <div className="d-flex flex-column">
                      <span>{aluno.ultimoTreino}</span>
                      <span className="text-secondary small">{diasTexto(aluno.diasDesdeTreino)}</span>
                    </div>
                  </td>
                  <td><StudentActions aluno={aluno} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile/tablet: cards */}
        <ul className="st-list d-lg-none">
          {visiveis.map((aluno) => (
            <li key={aluno.id} className="st-item">
              <div className="d-flex align-items-center gap-3 mb-3">
                <Avatar name={aluno.nome} />
                <div className="d-flex flex-column flex-grow-1 min-w-0">
                  <span className="fw-semibold text-truncate">{aluno.nome}</span>
                  <span className="text-secondary small text-truncate">{aluno.email}</span>
                </div>
                <ActiveBadge active={aluno.status === "ativo"} />
              </div>
              <div className="row g-2 small mb-3">
                <div className="col-6">
                  <span className="d-block text-secondary">Plano</span>
                  <span className="d-block">{aluno.plano}</span>
                  <span className="d-block text-secondary">Venc. {aluno.vencimento}</span>
                </div>
                <div className="col-6">
                  <span className="d-block text-secondary">Último treino</span>
                  <span className="d-block">{aluno.ultimoTreino}</span>
                  <span className="d-block text-secondary">{diasTexto(aluno.diasDesdeTreino)}</span>
                </div>
              </div>
              <StudentActions aluno={aluno} />
            </li>
          ))}
        </ul>

        <Pagination pagina={pagina} totalPaginas={totalPaginas} onChange={setPagina} resumo={resumo("alunos")} />
      </Panel>
    </>
  );
}
