import type { Workout } from "../../data/studentAreaMock";

interface WorkoutTabsProps {
  treinos: Workout[];
  selecionadoId?: string;
  onSelect: (id: string) => void;
}

/** Abas com os treinos de um plano (Treino A, Treino B...) */
export default function WorkoutTabs({ treinos, selecionadoId, onSelect }: WorkoutTabsProps) {
  return (
    <div className="al-tabs" role="tablist" aria-label="Treinos">
      {treinos.map((w) => (
        <button
          key={w.id}
          type="button"
          role="tab"
          aria-selected={w.id === selecionadoId}
          className={`al-tab${w.id === selecionadoId ? " al-tab--active" : ""}`}
          onClick={() => onSelect(w.id)}
        >
          <span className="fw-semibold">{w.nome}</span>
          <span className="al-tab__sub">{w.foco}</span>
        </button>
      ))}
    </div>
  );
}
