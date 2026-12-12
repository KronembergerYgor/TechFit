import { useState } from "react";
import { FaPlus, FaPen, FaTrashAlt, FaUserEdit } from "react-icons/fa";
import ExerciseList from "./ExerciseList";
import WorkoutForm from "./WorkoutForm";
import type { WorkoutFormValues } from "./WorkoutForm";
import ExerciseForm from "./ExerciseForm";
import type { Exercise, Workout } from "../../types/student";
import type { ApiErrorResponse } from "../../types/Api";

/** O que está sendo editado no momento (só um formulário aberto por vez) */
type Edicao =
  | { tipo: "treino" }
  | { tipo: "novo-exercicio" }
  | { tipo: "editar-exercicio"; index: number }
  | null;

type DadosTreino = Pick<Workout, "nome" | "foco" | "exercicios">;

interface OwnDayWorkoutProps {
  /** nome do dia, ex.: "Segunda-feira" */
  diaLabel: string;
  /** treino do dia (undefined = ainda não criado) */
  treino?: Workout;
  /** salva na API; se falhar, a promessa é rejeitada com o erro da API */
  onSave: (dados: DadosTreino) => Promise<void>;
  onDelete: () => Promise<void>;
}

/** Primeira mensagem de erro da API (validação ou geral) */
function mensagemDeErro(err: unknown) {
  const api = err as ApiErrorResponse;
  const primeiroCampo = api?.errors && Object.values(api.errors)[0]?.[0];
  return primeiroCampo || api?.message || "Não foi possível salvar.";
}

/** Treino próprio de UM dia da semana: criar (se não existir), editar dados e exercícios, excluir */
export default function OwnDayWorkout({ diaLabel, treino, onSave, onDelete }: OwnDayWorkoutProps) {
  const [edicao, setEdicao] = useState<Edicao>(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  /** salva e fecha o formulário; em erro, mantém aberto e mostra a mensagem */
  async function salvar(dados: DadosTreino) {
    setSalvando(true);
    setErro("");
    try {
      await onSave(dados);
      setEdicao(null);
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setSalvando(false);
    }
  }

  const atual: DadosTreino = { nome: treino?.nome ?? "", foco: treino?.foco ?? "", exercicios: treino?.exercicios ?? [] };

  function salvarDadosTreino(v: WorkoutFormValues) {
    return salvar({ ...atual, nome: v.nome, foco: v.foco });
  }

  async function removerTreino() {
    if (!treino || !window.confirm(`Excluir o treino de ${diaLabel.toLowerCase()} e todos os exercícios dele?`)) return;
    setSalvando(true);
    setErro("");
    try {
      await onDelete();
      setEdicao(null);
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setSalvando(false);
    }
  }

  function salvarExercicio(ex: Exercise) {
    const exercicios =
      edicao?.tipo === "editar-exercicio" ? atual.exercicios.map((e, i) => (i === edicao.index ? ex : e)) : [...atual.exercicios, ex];
    return salvar({ ...atual, exercicios });
  }

  function removerExercicio(index: number) {
    if (!window.confirm(`Excluir "${atual.exercicios[index].nome}"?`)) return;
    void salvar({ ...atual, exercicios: atual.exercicios.filter((_, i) => i !== index) });
  }

  const avisos = (
    <>
      {salvando && <p className="text-secondary small px-3 pt-2 mb-0">Salvando...</p>}
      {erro && <p className="text-danger small px-3 pt-2 mb-0" role="alert">{erro}</p>}
    </>
  );

  // ---------- formulário de dados do treino (criar ou editar) ----------
  if (edicao?.tipo === "treino") {
    return (
      <>
        <div className="al-own-bar">
          <span className="fw-semibold">{treino ? `Editar treino de ${diaLabel.toLowerCase()}` : `Criar treino de ${diaLabel.toLowerCase()}`}</span>
        </div>
        {avisos}
        <WorkoutForm inicial={treino && { nome: treino.nome, foco: treino.foco }} onSave={salvarDadosTreino} onCancel={() => setEdicao(null)} />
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
          <button type="button" className="st-more" onClick={() => setEdicao({ tipo: "treino" })} aria-label="Editar treino" disabled={salvando}>
            <FaPen />
          </button>
          <button type="button" className="st-more al-danger" onClick={removerTreino} aria-label="Excluir treino" disabled={salvando}>
            <FaTrashAlt />
          </button>
        </div>
      </div>
      {avisos}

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
          <button type="button" className="al-add" onClick={() => setEdicao({ tipo: "novo-exercicio" })} disabled={salvando}>
            <FaPlus /> Adicionar exercício
          </button>
        </div>
      )}
    </>
  );
}
