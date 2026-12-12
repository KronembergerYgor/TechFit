// Aluno — "Meus Treinos": personais com vínculo, treinos (abas A/B/C), observações e mensalidade de cada um.
import { useSearchParams } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import { formatBRL, formatDate } from "../../utils/format";
import Panel from "../../components/ui/Panel";
import Avatar from "../../components/ui/Avatar";
import SectionHeader from "../../components/ui/SectionHeader";
import { PaymentBadge } from "../../components/ui/Badge";
import { DIAS_CURTOS } from "../../utils/date";
import WhatsAppButton from "../../components/ui/WhatsAppButton";
import "../../styles/StudentArea.css";

import { FaRegStickyNote } from "react-icons/fa";
import { linkedTrainers, vencimentoDe, diasParaVencimento } from "../../data/studentAreaMock";
import type { LinkedTrainer } from "../../data/studentAreaMock";

/** "Em dia" ou "Vencida" para a mensalidade de um personal */
function MensalidadeBadge({ trainer }: { trainer: LinkedTrainer }) {
  return <PaymentBadge late={diasParaVencimento(trainer) < 0} lateLabel="Vencida" />;
}

export default function MyWorkouts() {
  // personal e treino selecionados ficam na URL (o dashboard linka direto pra cá)
  const [params, setParams] = useSearchParams();
  const trainer = linkedTrainers.find((t) => t.id === Number(params.get("personal"))) ?? linkedTrainers[0];
  const treino = trainer?.treinos.find((w) => w.id === params.get("treino")) ?? trainer?.treinos[0];

  function selecionar(trainerId: number, treinoId?: string) {
    const novo: Record<string, string> = { personal: String(trainerId) };
    if (treinoId) novo.treino = treinoId;
    setParams(novo, { replace: true });
  }

  if (!trainer) {
    return (
      <>
        <PageHeader title="Meus Treinos" subtitle="Treinos passados pelos seus personais" />
        <Panel className="p-5 text-center text-secondary">
          Você ainda não tem vínculo com nenhum personal. Procure um em "Profissionais".
        </Panel>
      </>
    );
  }

  const vencimento = vencimentoDe(trainer);
  const diasDoTreino = (id: string) =>
    Object.entries(trainer.diasTreino)
      .filter(([, w]) => w === id)
      .map(([d]) => DIAS_CURTOS[Number(d)])
      .join(", ");

  return (
    <>
      <PageHeader title="Meus Treinos" subtitle="Treinos e orientações dos seus personais" />

      <div className="row g-3">
        {/* Personais com vínculo */}
        <div className="col-12 col-lg-4">
          <Panel>
            <SectionHeader title="Meus personais" />
            <ul className="al-trainers">
              {linkedTrainers.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    className={`al-trainer${t.id === trainer.id ? " al-trainer--active" : ""}`}
                    aria-current={t.id === trainer.id}
                    onClick={() => selecionar(t.id)}
                  >
                    <Avatar name={t.nome} />
                    <span className="d-flex flex-column text-start flex-grow-1 min-w-0">
                      <span className="fw-semibold text-truncate">{t.nome}</span>
                      <span className="text-secondary small">{t.especialidade}</span>
                    </span>
                    <MensalidadeBadge trainer={t} />
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        {/* Detalhe do personal selecionado */}
        <div className="col-12 col-lg-8">
          <Panel className="mb-3">
            <div className="al-trainer-info">
              <div className="d-flex align-items-center gap-3 min-w-0">
                <Avatar name={trainer.nome} size="lg" />
                <div className="d-flex flex-column min-w-0">
                  <span className="fs-5 fw-bold text-truncate">{trainer.nome}</span>
                  <span className="text-secondary small">{trainer.especialidade}</span>
                </div>
              </div>
              <WhatsAppButton
                phone={trainer.whatsapp}
                message={`Olá, ${trainer.nome.split(" ")[0]}! Sou seu aluno(a) no TechFit.`}
              />
            </div>
            <div className="al-trainer-pay">
              <div>
                <span className="d-block text-secondary small">Mensalidade</span>
                <span className="fw-semibold">{formatBRL(trainer.valorMensal)}</span>
              </div>
              <div>
                <span className="d-block text-secondary small">Vencimento</span>
                <span className={`fw-semibold${diasParaVencimento(trainer) < 0 ? " text-danger" : ""}`}>{formatDate(vencimento)}</span>
              </div>
              <div>
                <span className="d-block text-secondary small">Status</span>
                <MensalidadeBadge trainer={trainer} />
              </div>
            </div>
          </Panel>

          <Panel className="mb-3">
            {/* Abas dos treinos (A, B, C...) */}
            <div className="al-tabs" role="tablist" aria-label="Treinos">
              {trainer.treinos.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  role="tab"
                  aria-selected={w.id === treino?.id}
                  className={`al-tab${w.id === treino?.id ? " al-tab--active" : ""}`}
                  onClick={() => selecionar(trainer.id, w.id)}
                >
                  <span className="fw-semibold">{w.nome}</span>
                  <span className="al-tab__sub">{w.foco}</span>
                </button>
              ))}
            </div>

            {treino && (
              <>
                {diasDoTreino(treino.id) && (
                  <p className="text-secondary small px-3 px-md-4 pt-3 mb-0">Dias: {diasDoTreino(treino.id)}</p>
                )}

                {/* Desktop: tabela */}
                <div className="table-responsive d-none d-md-block">
                  <table className="table st-table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Exercício</th>
                        <th>Séries</th>
                        <th>Repetições</th>
                        <th>Carga</th>
                        <th>Descanso</th>
                      </tr>
                    </thead>
                    <tbody>
                      {treino.exercicios.map((ex) => (
                        <tr key={ex.nome}>
                          <td>
                            <span className="fw-semibold d-block">{ex.nome}</span>
                            {ex.obs && <span className="text-secondary small">{ex.obs}</span>}
                          </td>
                          <td>{ex.series}</td>
                          <td>{ex.repeticoes}</td>
                          <td>{ex.carga ?? "—"}</td>
                          <td>{ex.descanso}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile: lista */}
                <ul className="al-exlist d-md-none">
                  {treino.exercicios.map((ex, i) => (
                    <li key={ex.nome} className="al-exlist__item">
                      <span className="al-exlist__num">{i + 1}</span>
                      <div className="d-flex flex-column flex-grow-1 min-w-0">
                        <span className="fw-semibold">{ex.nome}</span>
                        <span className="text-secondary small">
                          {ex.series}x{ex.repeticoes}
                          {ex.carga && ` · ${ex.carga}`} · descanso {ex.descanso}
                        </span>
                        {ex.obs && <span className="text-secondary small fst-italic">{ex.obs}</span>}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Panel>

          {/* Observações do personal */}
          <Panel className="p-3 p-md-4">
            <h2 className="ui-section-title d-flex align-items-center gap-2 mb-2">
              <FaRegStickyNote className="text-orange" /> Observações do personal
            </h2>
            <p className="mb-0 text-secondary">{trainer.observacoes || "Nenhuma observação registrada."}</p>
          </Panel>
        </div>
      </div>
    </>
  );
}
