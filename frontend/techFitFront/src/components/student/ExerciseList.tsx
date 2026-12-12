import { FaPen, FaTrashAlt } from "react-icons/fa";
import type { Exercise } from "../../data/studentAreaMock";

interface ExerciseListProps {
  exercicios: Exercise[];
  /** se informados, cada exercício ganha botões de editar/excluir (treinos do próprio aluno) */
  onEdit?: (index: number) => void;
  onDelete?: (index: number) => void;
}

/** Exercícios de um treino: tabela no desktop, lista numerada no mobile */
export default function ExerciseList({ exercicios, onEdit, onDelete }: ExerciseListProps) {
  const editavel = Boolean(onEdit || onDelete);

  if (exercicios.length === 0) {
    return <p className="text-secondary text-center py-4 mb-0">Nenhum exercício neste treino ainda.</p>;
  }

  const acoes = (i: number, ex: Exercise) =>
    editavel && (
      <div className="d-flex gap-1 flex-shrink-0">
        {onEdit && (
          <button type="button" className="st-more" onClick={() => onEdit(i)} aria-label={`Editar ${ex.nome}`}>
            <FaPen />
          </button>
        )}
        {onDelete && (
          <button type="button" className="st-more al-danger" onClick={() => onDelete(i)} aria-label={`Excluir ${ex.nome}`}>
            <FaTrashAlt />
          </button>
        )}
      </div>
    );

  return (
    <>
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
              {editavel && <th>Ações</th>}
            </tr>
          </thead>
          <tbody>
            {exercicios.map((ex, i) => (
              <tr key={`${ex.nome}-${i}`}>
                <td>
                  <span className="fw-semibold d-block">{ex.nome}</span>
                  {ex.obs && <span className="text-secondary small">{ex.obs}</span>}
                </td>
                <td>{ex.series}</td>
                <td>{ex.repeticoes}</td>
                <td>{ex.carga || "—"}</td>
                <td>{ex.descanso || "—"}</td>
                {editavel && <td>{acoes(i, ex)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: lista */}
      <ul className="al-exlist d-md-none">
        {exercicios.map((ex, i) => (
          <li key={`${ex.nome}-${i}`} className="al-exlist__item">
            <span className="al-exlist__num">{i + 1}</span>
            <div className="d-flex flex-column flex-grow-1 min-w-0">
              <span className="fw-semibold">{ex.nome}</span>
              <span className="text-secondary small">
                {ex.series}x{ex.repeticoes}
                {ex.carga && ` · ${ex.carga}`}
                {ex.descanso && ` · descanso ${ex.descanso}`}
              </span>
              {ex.obs && <span className="text-secondary small fst-italic">{ex.obs}</span>}
            </div>
            {acoes(i, ex)}
          </li>
        ))}
      </ul>
    </>
  );
}
