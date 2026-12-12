// Aluno — Dashboard: treino do dia, próximo agendamento (com contagem regressiva) e mensalidades.
import { Link } from "react-router-dom";
import IconCircle from "../../components/ui/IconCircle";
import SectionHeader from "../../components/ui/SectionHeader";
import { PaymentBadge } from "../../components/ui/Badge";
import PageHeader from "../../components/ui/PageHeader";
import Panel from "../../components/ui/Panel";
import { useAuthUser } from "../../hooks/useAuthUser";
import { useNow } from "../../hooks/useNow";
import { useOwnWorkouts } from "../../hooks/useOwnWorkouts";
import { formatBRL, formatDate } from "../../utils/format";
import { addDays, weekdayIndex, countdownLabel, longDayLabel } from "../../utils/date";
import "../../styles/StudentArea.css";

import {
  FaDumbbell,
  FaRegCalendarAlt,
  FaWallet,
  FaMapMarkerAlt,
  FaRegClock,
  FaExclamationTriangle,
  FaBed,
} from "react-icons/fa";
import { linkedTrainers, studentClasses, vencimentoDe, diasParaVencimento } from "../../data/studentAreaMock";
import type { StudentClass, Workout, WorkoutPlan } from "../../data/studentAreaMock";

/** Próxima ocorrência (data + hora) de uma aula semanal a partir de agora */
function proximaOcorrencia(aula: StudentClass, agora: Date) {
  const [h, m] = aula.hora.split(":").map(Number);
  for (let i = 0; i < 8; i++) {
    const dia = addDays(agora, i);
    if (weekdayIndex(dia) !== aula.diaSemana) continue;
    const data = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), h, m);
    if (data > agora) return data;
  }
  return null;
}

function vencimentoTexto(dias: number) {
  if (dias < 0) return `Vencida há ${-dias} ${-dias === 1 ? "dia" : "dias"}`;
  if (dias === 0) return "Vence hoje";
  return `Vence em ${dias} ${dias === 1 ? "dia" : "dias"}`;
}

export default function StudentDashboard() {
  const user = useAuthUser();
  const agora = useNow();
  const { semana: semanaPropria } = useOwnWorkouts();
  const primeiroNome = user?.name?.split(" ")[0] ?? "";

  // ---------- treino do dia ----------
  // prioridade para o treino passado por um personal; se não houver, usa o treino criado pelo aluno
  const hojeIdx = weekdayIndex(agora);
  const planos = [
    ...linkedTrainers.map((t) => ({ plano: t, responsavel: `Professor(a): ${t.nome}`, secao: String(t.id) })),
    // treinos próprios: um por dia da semana -> vira um "plano" com o mapa dia -> treino
    {
      plano: {
        treinos: Object.values(semanaPropria).filter((t): t is Workout => Boolean(t)),
        diasTreino: Object.fromEntries(Object.entries(semanaPropria).map(([d, t]) => [d, t?.id])) as WorkoutPlan["diasTreino"],
      },
      responsavel: "Treino criado por você",
      secao: "eu",
    },
  ];
  const treinoHoje = planos
    .map(({ plano, responsavel, secao }) => {
      const id = plano.diasTreino[hojeIdx];
      const treino = id ? plano.treinos.find((w) => w.id === id) : undefined;
      return treino ? { treino, responsavel, secao } : null;
    })
    .find(Boolean);

  // ---------- próximo agendamento ----------
  const proxima = studentClasses
    .map((aula) => ({ aula, data: proximaOcorrencia(aula, agora) }))
    .filter((x): x is { aula: StudentClass; data: Date } => x.data !== null)
    .sort((a, b) => a.data.getTime() - b.data.getTime())[0];
  const proximaTrainer = proxima && linkedTrainers.find((t) => t.id === proxima.aula.trainerId);

  // ---------- mensalidades ----------
  const mensalidades = linkedTrainers
    .map((t) => {
      return { trainer: t, vencimento: vencimentoDe(t, agora), dias: diasParaVencimento(t, agora) };
    })
    .sort((a, b) => a.dias - b.dias);
  const maisProxima = mensalidades[0];
  const vencidas = mensalidades.filter((m) => m.dias < 0).length;

  return (
    <>
      <PageHeader
        title={primeiroNome ? `Olá, ${primeiroNome}!` : "Dashboard"}
        subtitle="Acompanhe seu treino do dia, seus agendamentos e mensalidades"
      />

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
                <span className="al-card__value">{treinoHoje.treino.nome} — {treinoHoje.treino.foco}</span>
                <span className="text-secondary small">{treinoHoje.responsavel}</span>
                <span className="text-secondary small">{treinoHoje.treino.exercicios.length} exercícios</span>
                <Link to={treinoHoje.secao === "eu" ? `/aluno/treinos?personal=eu&dia=${hojeIdx}` : `/aluno/treinos?personal=${treinoHoje.secao}&treino=${treinoHoje.treino.id}`} className="al-card__link">
                  Ver treino completo
                </Link>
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
            {proxima && proximaTrainer ? (
              <>
                <span className="al-countdown">
                  <FaRegClock /> {countdownLabel(proxima.data.getTime() - agora.getTime())}
                </span>
                <span className="al-card__value">
                  {longDayLabel(proxima.data)}, {proxima.aula.hora}
                </span>
                <span className="text-secondary small">{proxima.aula.tipo} · {proximaTrainer.nome}</span>
                <span className="text-secondary small d-flex gap-1">
                  <FaMapMarkerAlt className="flex-shrink-0 mt-1" /> {proxima.aula.local}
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
          <Panel className={`h-100 al-card${maisProxima && maisProxima.dias < 0 ? " al-card--danger" : ""}`}>
            <div className="al-card__head">
              <IconCircle variant={maisProxima && maisProxima.dias < 0 ? "danger" : "orange"}><FaWallet /></IconCircle>
              <span className="text-secondary">Mensalidade</span>
            </div>
            {maisProxima ? (
              <>
                <span className={`al-card__value${maisProxima.dias < 0 ? " text-danger" : ""}`}>{vencimentoTexto(maisProxima.dias)}</span>
                <span className="text-secondary small">
                  {maisProxima.trainer.nome} · {formatBRL(maisProxima.trainer.valorMensal)}
                </span>
                <span className="text-secondary small">Vencimento: {formatDate(maisProxima.vencimento)}</span>
              </>
            ) : (
              <span className="text-secondary small">Nenhuma mensalidade.</span>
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
              aside={treinoHoje && `${treinoHoje.treino.nome} · ${treinoHoje.treino.foco}`}
            />
            {treinoHoje ? (
              <ul className="al-exlist">
                {treinoHoje.treino.exercicios.map((ex, i) => (
                  <li key={ex.nome} className="al-exlist__item">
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
            <ul className="al-paylist">
              {mensalidades.map((m) => (
                <li key={m.trainer.id} className="al-paylist__item">
                  <div className="d-flex flex-column min-w-0">
                    <span className="fw-semibold text-truncate">{m.trainer.nome}</span>
                    <span className="text-secondary small">
                      {formatBRL(m.trainer.valorMensal)} · {formatDate(m.vencimento)}
                    </span>
                  </div>
                  <PaymentBadge late={m.dias < 0} lateLabel="Vencida" />
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
