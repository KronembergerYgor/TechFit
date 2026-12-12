import { useState } from "react";
import { FaPlus, FaPen, FaTrashAlt, FaUserEdit } from "react-icons/fa";
import ExerciseList from "./ExerciseList";
import WorkoutForm from "./WorkoutForm";
import type { WorkoutFormValues } from "./WorkoutForm";
import ExerciseForm from "./ExerciseForm";
import type { Exercise, Workout } from "../../data/studentAreaMock";

/** O que está sendo editado no momento (só um formulário aberto por vez) */
type Edicao =
  | { tipo: "treino" }
  | { tipo: "novo-exercicio" }
  | { tipo: "editar-exercicio"; index: number }
  | null;

interface OwnDayWorkoutProps {
  /** nome do dia, ex.: "Segunda-feira" */
  diaLabel: string;
  /** treino do dia (undefined = ainda não criado) */
  treino?: Workout;
  onSave: (treino: Workout) => void;
  onDelete: () => void;
}

/** Treino próprio de UM dia da semana: criar (se não existir), editar dados e exercícios, excluir */
export default function OwnDayWorkout({ diaLabel, treino, onSave, onDelete }: OwnDayWorkoutProps) {
  const [edicao, setEdicao] = useState<Edicao>(null);

  function salvarDadosTreino(v: WorkoutFormValues) {
    onSave({ id: "", exercicios: [], ...treino, nome: v.nome, foco: v.foco });
    setEdicao(null);
  }

  function removerTreino() {
    if (!treino || !window.confirm(`Excluir o treino de ${diaLabel.toLowerCase()} e todos os exercícios dele?`)) return;
    onDelete();
    setEdicao(null);
  }

  function salvarExercicio(ex: Exercise) {
    if (!treino) return;
    const exercicios =
      edicao?.tipo === "editar-exercicio" ? treino.exercicios.map((e, i) => (i === edicao.index ? ex : e)) : [...treino.exercicios, ex];
    onSave({ ...treino, exercicios });
    setEdicao(null);
  }

  function removerExercicio(index: number) {
    if (!treino || !window.confirm(`Excluir "${treino.exercicios[index].nome}"?`)) return;
    onSave({ ...treino, exercicios: treino.exercicios.filter((_, i) => i !== index) });
  }

  // ---------- formulário de dados do treino (criar ou editar) ----------
  if (edicao?.tipo === "treino") {
    return (
      <>
        <div className="al-own-bar">
          <span className="fw-semibold">{treino ? `Editar treino de ${diaLabel.toLowerCase()}` : `Criar treino de ${diaLabel.toLowerCase()}`}</span>
        </div>
        <WorkoutForm
          inicial={treino && { nome: treino.nome, foco: treino.foco }}
          onSave={salvarDadosTreino}
          onCancel={() => setEdicao(null)}
        />
      </>
    );
  }

  // ---------- dia sem treino: convite para criar ----------
  if (!treino) {
    return (
      <div className="p-5 text-center">
        <FaUserEdit size={32} className="text-orange mb-3" />
        <h2 className="fs-6 fw-semibold mb-1">Nenhum treino seu para {diaLabel.toLowerCase()}</h2>
        <p className="text-secondary small mb-4">Monte um treino para este dia, além dos passados pelos seus personais.</p>
        <button type="button" className="st-new mx-auto" onClick={() => setEdicao({ tipo: "treino" })}>
          <FaPlus /> Criar treino
        </button>
      </div>
    );
  }

  // ---------- dia com treino: visualizar/editar ----------
  return (
    <>
      <div className="al-own-bar">
        <div className="d-flex flex-column min-w-0">
          <span className="fw-bold text-truncate">{treino.nome}</span>
          {treino.foco && <span className="text-secondary small">{treino.foco}</span>}
        </div>
        <div className="d-flex gap-2">
          <button type="button" className="st-more" onClick={() => setEdicao({ tipo: "treino" })} aria-label="Editar treino">
            <FaPen />
          </button>
          <button type="button" className="st-more al-danger" onClick={removerTreino} aria-label="Excluir treino">
            <FaTrashAlt />
          </button>
        </div>
      </div>

      <ExerciseList exercicios={treino.exercicios} onEdit={(index) => setEdicao({ tipo: "editar-exercicio", index })} onDelete={removerExercicio} />

      {edicao?.tipo === "novo-exercicio" || edicao?.tipo === "editar-exercicio" ? (
        <ExerciseForm
          key={edicao.tipo === "editar-exercicio" ? edicao.index : "novo"}
          inicial={edicao.tipo === "editar-exercicio" ? treino.exercicios[edicao.index] : undefined}
          onSave={salvarExercicio}
          onCancel={() => setEdicao(null)}
        />
      ) : (
        <div className="p-3 border-top">
          <button type="button" className="al-add" onClick={() => setEdicao({ tipo: "novo-exercicio" })}>
            <FaPlus /> Adicionar exercício
          </button>
        </div>
      )}
    </>
  );
}
