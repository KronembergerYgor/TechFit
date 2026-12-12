// Aluno — Dashboard: treino do dia, próximo agendamento (com contagem regressiva) e mensalidades.
// Os dados e as regras (prioridade do treino do personal, próxima aula, vencimentos) vêm de GET /student/dashboard.
import { Link } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import Panel from "../../components/ui/Panel";
import IconCircle from "../../components/ui/IconCircle";
import SectionHeader from "../../components/ui/SectionHeader";
import LoadState from "../../components/ui/LoadState";
import { PaymentBadge } from "../../components/ui/Badge";
import { useAuthUser } from "../../hooks/useAuthUser";
import { useNow } from "../../hooks/useNow";
import { useApiData } from "../../hooks/useApiData";
import { getDashboard } from "../../services/studentApi";
import { formatBRL } from "../../utils/format";
import { weekdayIndex, countdownLabel, longDayLabel } from "../../utils/date";
import "../../styles/StudentArea.css";

import { FaDumbbell, FaRegCalendarAlt, FaWallet, FaMapMarkerAlt, FaRegClock, FaExclamationTriangle, FaBed } from "react-icons/fa";

/** "Vence em 5 dias" / "Vence hoje" / "Vencida há 2 dias" */
function vencimentoTexto(dias: number | null) {
  if (dias === null) return "Sem vencimento definido";
  if (dias < 0) return `Vencida há ${-dias} ${-dias === 1 ? "dia" : "dias"}`;
  if (dias === 0) return "Vence hoje";
  return `Vence em ${dias} ${dias === 1 ? "dia" : "dias"}`;
}

/** "AAAA-MM-DD" -> "DD/MM/AAAA" */
const dataBR = (iso: string | null) => (iso ? iso.split("-").reverse().join("/") : "—");

/** "07:00" a partir de uma Date */
const horaDe = (d: Date) => d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export default function StudentDashboard() {
  const user = useAuthUser();
  const agora = useNow(); // atualiza a contagem regressiva a cada 30s
  const { data, loading, error, reload } = useApiData(getDashboard);
  const primeiroNome = user?.name?.split(" ")[0] ?? "";

  const header = (
    <PageHeader
      title={primeiroNome ? `Olá, ${primeiroNome}!` : "Dashboard"}
      subtitle="Acompanhe seu treino do dia, seus agendamentos e mensalidades"
    />
  );

  if (loading || error || !data) {
    return (
      <>
        {header}
        <LoadState loading={loading} error={error} onRetry={reload} />
      </>
    );
  }

  const { treinoHoje, proximaAula, mensalidades, vencidas } = data;
  const maisProxima = mensalidades[0];
  const linkTreino = treinoHoje
    ? treinoHoje.origem === "own"
      ? `/aluno/treinos?personal=eu&dia=${weekdayIndex(agora)}`
      : `/aluno/treinos?personal=${treinoHoje.personal?.id}&treino=${treinoHoje.treino.id}`
    : "";

  return (
    <>
      {header}

      {/* Alerta de mensalidade vencida */}
      {vencidas > 0 && (
        <div className="al-alert mb-4" role="alert">
          <FaExclamationTriangle className="flex-shrink-0" />
          <span>
            Você tem {vencidas} {vencidas === 1 ? "mensalidade vencida" : "mensalidades vencidas"}. Fale com seu personal para regularizar.
          </span>
        </div>
      )}

      <div className="row g-3 mb-4">
        {/* Treino do dia */}
        <div className="col-12 col-md-6 col-xl-4">
          <Panel className="h-100 al-card">
            <div className="al-card__head">
              <IconCircle>{treinoHoje ? <FaDumbbell /> : <FaBed />}</IconCircle>
              <span className="text-secondary">Treino do dia</span>
            </div>
            {treinoHoje ? (
              <>
                <span className="al-card__value">
                  {treinoHoje.treino.nome}
                  {treinoHoje.treino.foco && ` — ${treinoHoje.treino.foco}`}
                </span>
                <span className="text-secondary small">
                  {treinoHoje.personal ? `Professor(a): ${treinoHoje.personal.nome}` : "Treino criado por você"}
                </span>
                <span className="text-secondary small">{treinoHoje.treino.exercicios.length} exercícios</span>
                <Link to={linkTreino} className="al-card__link">Ver treino completo</Link>
              </>
            ) : (
              <>
                <span className="al-card__value">Dia de descanso</span>
                <span className="text-secondary small">Nenhum treino programado para hoje. Aproveite para recuperar!</span>
              </>
            )}
          </Panel>
        </div>

        {/* Próximo agendamento */}
        <div className="col-12 col-md-6 col-xl-4">
          <Panel className="h-100 al-card">
            <div className="al-card__head">
              <IconCircle><FaRegCalendarAlt /></IconCircle>
              <span className="text-secondary">Próximo agendamento</span>
            </div>
            {proximaAula ? (
              <>
                <span className="al-countdown">
                  <FaRegClock /> {countdownLabel(proximaAula.inicio.getTime() - agora.getTime())}
                </span>
                <span className="al-card__value">
                  {longDayLabel(proximaAula.inicio)}, {horaDe(proximaAula.inicio)}
                </span>
                <span className="text-secondary small">{proximaAula.tipo} · {proximaAula.personal.nome}</span>
                <span className="text-secondary small d-flex gap-1">
                  <FaMapMarkerAlt className="flex-shrink-0 mt-1" /> {proximaAula.local}
                </span>
                <Link to="/aluno/agenda" className="al-card__link">Ver agenda</Link>
              </>
            ) : (
              <span className="text-secondary small">Nenhum agendamento marcado.</span>
            )}
          </Panel>
        </div>

        {/* Mensalidade mais próxima */}
        <div className="col-12 col-xl-4">
          <Panel className={`h-100 al-card${maisProxima?.vencida ? " al-card--danger" : ""}`}>
            <div className="al-card__head">
              <IconCircle variant={maisProxima?.vencida ? "danger" : "orange"}><FaWallet /></IconCircle>
              <span className="text-secondary">Mensalidade</span>
            </div>
            {maisProxima ? (
              <>
                <span className={`al-card__value${maisProxima.vencida ? " text-danger" : ""}`}>{vencimentoTexto(maisProxima.diasParaVencimento)}</span>
                <span className="text-secondary small">{maisProxima.personalNome} · {formatBRL(maisProxima.valorMensal)}</span>
                <span className="text-secondary small">Vencimento: {dataBR(maisProxima.vencimento)}</span>
              </>
            ) : (
              <span className="text-secondary small">Você ainda não tem mensalidades com personais.</span>
            )}
          </Panel>
        </div>
      </div>

      <div className="row g-3">
        {/* Exercícios de hoje */}
        <div className="col-12 col-xl-8">
          <Panel className="h-100">
            <SectionHeader
              title="Exercícios de hoje"
              aside={treinoHoje && `${treinoHoje.treino.nome}${treinoHoje.treino.foco ? ` · ${treinoHoje.treino.foco}` : ""}`}
            />
            {treinoHoje && treinoHoje.treino.exercicios.length > 0 ? (
              <ul className="al-exlist">
                {treinoHoje.treino.exercicios.map((ex, i) => (
                  <li key={`${ex.nome}-${i}`} className="al-exlist__item">
                    <span className="al-exlist__num">{i + 1}</span>
                    <div className="d-flex flex-column flex-grow-1 min-w-0">
                      <span className="fw-semibold">{ex.nome}</span>
                      {ex.obs && <span className="text-secondary small">{ex.obs}</span>}
                    </div>
                    <span className="al-exlist__meta">
                      {ex.series}x{ex.repeticoes}
                      {ex.carga && <span className="text-secondary"> · {ex.carga}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-secondary text-center py-5 mb-0">Sem exercícios programados para hoje.</p>
            )}
          </Panel>
        </div>

        {/* Mensalidades por personal */}
        <div className="col-12 col-xl-4">
          <Panel className="h-100">
            <SectionHeader title="Minhas mensalidades" />
            {mensalidades.length === 0 ? (
              <p className="text-secondary small p-3 mb-0">Nenhuma mensalidade.</p>
            ) : (
              <ul className="al-paylist">
                {mensalidades.map((m) => (
                  <li key={m.personalId} className="al-paylist__item">
                    <div className="d-flex flex-column min-w-0">
                      <span className="fw-semibold text-truncate">{m.personalNome}</span>
                      <span className="text-secondary small">
                        {formatBRL(m.valorMensal)} · {dataBR(m.vencimento)}
                      </span>
                    </div>
                    <PaymentBadge late={m.vencida} lateLabel="Vencida" />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
