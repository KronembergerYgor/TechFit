import Panel from "../ui/Panel";
import LoadState from "../ui/LoadState";
import OwnDayWorkout from "./OwnDayWorkout";
import { DIAS_CURTOS, weekdayIndex } from "../../utils/date";
import { useOwnWorkouts } from "../../hooks/useOwnWorkouts";

const DIAS_LONGOS = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado", "Domingo"];

interface OwnWorkoutsProps {
  /** dia selecionado (0 = segunda ... 6 = domingo) */
  dia: number;
  onSelectDia: (dia: number) => void;
}

/** Treinos criados pelo aluno: escolhe o dia da semana e cria/edita o treino daquele dia (um por dia) */
export default function OwnWorkouts({ dia, onSelectDia }: OwnWorkoutsProps) {
  const { semana, loading, error, reload, salvarDia, excluirDia } = useOwnWorkouts();
  const hoje = weekdayIndex(new Date());
  const total = Object.keys(semana).length;

  if (loading || error) return <LoadState loading={loading} error={error} onRetry={reload} label="Carregando seus treinos..." />;

  return (
    <>
      <Panel className="mb-3">
        <div className="al-trainer-info">
          <div className="d-flex flex-column min-w-0">
            <span className="fs-5 fw-bold">Meus treinos</span>
            <span className="text-secondary small">
              Um treino seu para cada dia da semana · {total} de 7 {total === 1 ? "dia preenchido" : "dias preenchidos"}
            </span>
          </div>
        </div>

        {/* Seletor do dia: o pontinho indica que o dia já tem treino */}
        <div className="al-weekdays" role="tablist" aria-label="Dia da semana">
          {DIAS_CURTOS.map((label, d) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={d === dia}
              className={`al-weekday${d === dia ? " al-weekday--active" : ""}${d === hoje ? " al-weekday--today" : ""}`}
              onClick={() => onSelectDia(d)}
            >
              <span>{label}</span>
              {semana[d] ? <span className="al-weekday__dot" aria-label="com treino" /> : <span className="al-weekday__empty" />}
            </button>
          ))}
        </div>
      </Panel>

      <Panel>
        {/* key: ao trocar de dia, fecha qualquer formulário aberto */}
        <OwnDayWorkout
          key={dia}
          diaLabel={DIAS_LONGOS[dia]}
          treino={semana[dia]}
          onSave={(dados) => salvarDia(dia, dados)}
          onDelete={() => excluirDia(dia)}
        />
      </Panel>
    </>
  );
}
