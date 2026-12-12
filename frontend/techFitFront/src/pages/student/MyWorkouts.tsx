// Aluno — "Meus Treinos": treinos criados pelo próprio aluno (um por dia da semana) + treinos
// de cada personal com vínculo (abas, observações e mensalidade). Dados da API.
import { useSearchParams } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import Panel from "../../components/ui/Panel";
import Avatar from "../../components/ui/Avatar";
import LoadState from "../../components/ui/LoadState";
import SectionHeader from "../../components/ui/SectionHeader";
import WhatsAppButton from "../../components/ui/WhatsAppButton";
import { PaymentBadge } from "../../components/ui/Badge";
import WorkoutTabs from "../../components/student/WorkoutTabs";
import ExerciseList from "../../components/student/ExerciseList";
import OwnWorkouts from "../../components/student/OwnWorkouts";
import { useApiData } from "../../hooks/useApiData";
import { getTrainers } from "../../services/studentApi";
import { formatBRL } from "../../utils/format";
import { diasLabel } from "../../utils/workout";
import { weekdayIndex } from "../../utils/date";
import type { LinkedTrainer } from "../../types/student";
import "../../styles/StudentArea.css";

import { FaRegStickyNote, FaUserEdit } from "react-icons/fa";

/** valor de ?personal= para a seção dos treinos próprios */
const PROPRIOS = "eu";

/** "AAAA-MM-DD" -> "DD/MM/AAAA" */
const dataBR = (iso: string | null) => (iso ? iso.split("-").reverse().join("/") : "—");

/** Treinos, observações e mensalidade de um personal (somente leitura) */
function TrainerWorkouts({ trainer, treinoId, onSelectTreino }: { trainer: LinkedTrainer; treinoId: string | null; onSelectTreino: (id: string) => void }) {
  const treino = trainer.treinos.find((w) => w.id === treinoId) ?? trainer.treinos[0];

  return (
    <>
      <Panel className="mb-3">
        <div className="al-trainer-info">
          <div className="d-flex align-items-center gap-3 min-w-0">
            <Avatar name={trainer.nome} size="lg" />
            <div className="d-flex flex-column min-w-0">
              <span className="fs-5 fw-bold text-truncate">{trainer.nome}</span>
              <span className="text-secondary small">{trainer.especialidades.join(", ") || "Personal trainer"}</span>
            </div>
          </div>
          {trainer.whatsapp && (
            <WhatsAppButton phone={trainer.whatsapp} message={`Olá, ${trainer.nome.split(" ")[0]}! Sou seu aluno(a) no TechFit.`} />
          )}
        </div>
        {/* Mensalidade: o pagamento é combinado direto com o personal; aqui só mostramos o status */}
        <div className="al-trainer-pay">
          <div>
            <span className="d-block text-secondary small">Mensalidade</span>
            <span className="fw-semibold">{formatBRL(trainer.valorMensal)}</span>
          </div>
          <div>
            <span className="d-block text-secondary small">Vencimento</span>
            <span className={`fw-semibold${trainer.vencida ? " text-danger" : ""}`}>{dataBR(trainer.vencimento)}</span>
          </div>
          <div>
            <span className="d-block text-secondary small">Status</span>
            <PaymentBadge late={trainer.vencida} lateLabel="Vencida" />
          </div>
        </div>
      </Panel>

      <Panel className="mb-3">
        {trainer.treinos.length === 0 ? (
          <p className="text-secondary text-center py-5 mb-0">{trainer.nome.split(" ")[0]} ainda não passou treinos para você.</p>
        ) : (
          <>
            <WorkoutTabs treinos={trainer.treinos} selecionadoId={treino?.id} onSelect={onSelectTreino} />
            {treino && (
              <>
                {treino.dias.length > 0 && <p className="text-secondary small px-3 px-md-4 pt-3 mb-0">Dias: {diasLabel(treino.dias)}</p>}
                <ExerciseList exercicios={treino.exercicios} />
              </>
            )}
          </>
        )}
      </Panel>

      <Panel className="p-3 p-md-4">
        <h2 className="ui-section-title d-flex align-items-center gap-2 mb-2">
          <FaRegStickyNote className="text-orange" /> Observações do personal
        </h2>
        <p className="mb-0 text-secondary">{trainer.observacoes || "Nenhuma observação registrada."}</p>
      </Panel>
    </>
  );
}

export default function MyWorkouts() {
  const { data: trainers, loading, error, reload } = useApiData(getTrainers);

  // seção (personal ou treinos próprios) e treino/dia selecionados ficam na URL (o dashboard linka direto pra cá)
  const [params, setParams] = useSearchParams();
  const secao = params.get("personal");
  const treinoId = params.get("treino");
  const diaParam = Number(params.get("dia"));
  const diaProprio = params.get("dia") !== null && diaParam >= 0 && diaParam <= 6 ? diaParam : weekdayIndex(new Date());

  const lista = trainers ?? [];
  // sem seleção: abre o primeiro personal; sem personais, os treinos próprios
  const trainer = secao === PROPRIOS ? undefined : lista.find((t) => String(t.id) === secao) ?? lista[0];
  const verProprios = secao === PROPRIOS || (!loading && !error && !trainer);

  function selecionar(personal: string, extra?: Record<string, string>) {
    setParams({ personal, ...extra }, { replace: true });
  }

  return (
    <>
      <PageHeader title="Meus Treinos" subtitle="Seus treinos e os treinos passados pelos seus personais" />

      <div className="row g-3">
        {/* Lista: treinos próprios + personais com vínculo */}
        <div className="col-12 col-lg-4">
          <Panel>
            <ul className="al-trainers border-bottom">
              <li>
                <button
                  type="button"
                  className={`al-trainer${verProprios ? " al-trainer--active" : ""}`}
                  aria-current={verProprios}
                  onClick={() => selecionar(PROPRIOS)}
                >
                  <span className="st-avatar" aria-hidden="true"><FaUserEdit /></span>
                  <span className="d-flex flex-column text-start flex-grow-1 min-w-0">
                    <span className="fw-semibold">Meus treinos</span>
                    <span className="text-secondary small">Um por dia da semana, criados por você</span>
                  </span>
                </button>
              </li>
            </ul>

            <SectionHeader title="Meus personais" />
            {loading ? (
              <p className="text-secondary small p-3 mb-0">Carregando...</p>
            ) : error ? (
              <p className="text-danger small p-3 mb-0">
                {error}{" "}
                <button type="button" className="cfg-link-btn" onClick={reload}>Tentar de novo</button>
              </p>
            ) : lista.length === 0 ? (
              <p className="text-secondary small p-3 mb-0">Você ainda não tem vínculo com nenhum personal. Procure um em "Profissionais".</p>
            ) : (
              <ul className="al-trainers">
                {lista.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      className={`al-trainer${t.id === trainer?.id && !verProprios ? " al-trainer--active" : ""}`}
                      aria-current={t.id === trainer?.id && !verProprios}
                      onClick={() => selecionar(String(t.id))}
                    >
                      <Avatar name={t.nome} />
                      <span className="d-flex flex-column text-start flex-grow-1 min-w-0">
                        <span className="fw-semibold text-truncate">{t.nome}</span>
                        <span className="text-secondary small text-truncate">{t.especialidades.join(", ")}</span>
                      </span>
                      <PaymentBadge late={t.vencida} lateLabel="Vencida" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        {/* Detalhe da seção selecionada */}
        <div className="col-12 col-lg-8">
          {verProprios ? (
            <OwnWorkouts dia={diaProprio} onSelectDia={(d) => selecionar(PROPRIOS, { dia: String(d) })} />
          ) : loading || error || !trainer ? (
            <LoadState loading={loading} error={error} onRetry={reload} />
          ) : (
            <TrainerWorkouts trainer={trainer} treinoId={treinoId} onSelectTreino={(id) => selecionar(String(trainer.id), { treino: id })} />
          )}
        </div>
      </div>
    </>
  );
}
