import { useState } from "react";

export interface WorkoutFormValues {
  nome: string;
  foco: string;
}

interface WorkoutFormProps {
  inicial?: WorkoutFormValues;
  onSave: (valores: WorkoutFormValues) => void;
  onCancel: () => void;
}

/** Formulário com os dados do treino: nome e foco (o dia da semana é escolhido fora) */
export default function WorkoutForm({ inicial, onSave, onCancel }: WorkoutFormProps) {
  const [nome, setNome] = useState(inicial?.nome ?? "");
  const [foco, setFoco] = useState(inicial?.foco ?? "");
  const [erro, setErro] = useState("");

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) {
      setErro("Dê um nome ao treino.");
      return;
    }
    onSave({ nome: nome.trim(), foco: foco.trim() });
  }

  return (
    <form className="al-form" onSubmit={enviar} noValidate>
      <div className="row g-3">
        <div className="col-12 col-md-6">
          <label htmlFor="treino-nome" className="form-label small text-secondary mb-1">Nome do treino *</label>
          <input
            id="treino-nome"
            className={`form-control al-input${erro ? " is-invalid" : ""}`}
            placeholder="Ex.: Treino de pernas"
            value={nome}
            onChange={(e) => {
              setNome(e.target.value);
              setErro("");
            }}
          />
          {erro && <div className="invalid-feedback">{erro}</div>}
        </div>
        <div className="col-12 col-md-6">
          <label htmlFor="treino-foco" className="form-label small text-secondary mb-1">Foco</label>
          <input id="treino-foco" className="form-control al-input" placeholder="Ex.: Quadríceps e glúteos" value={foco} onChange={(e) => setFoco(e.target.value)} />
        </div>
      </div>
      <div className="d-flex flex-column flex-sm-row justify-content-end gap-2 mt-3">
        <button type="button" className="al-btn-secondary" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="st-new">Salvar treino</button>
      </div>
    </form>
  );
}
