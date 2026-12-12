import { useState } from "react";
import type { Exercise } from "../../data/studentAreaMock";

interface ExerciseFormProps {
  inicial?: Exercise;
  onSave: (exercicio: Exercise) => void;
  onCancel: () => void;
}

/** Formulário de exercício: nome, séries, repetições, carga, descanso e observação */
export default function ExerciseForm({ inicial, onSave, onCancel }: ExerciseFormProps) {
  const [valores, setValores] = useState({
    nome: inicial?.nome ?? "",
    series: inicial ? String(inicial.series) : "3",
    repeticoes: inicial?.repeticoes ?? "",
    carga: inicial?.carga ?? "",
    descanso: inicial?.descanso ?? "",
    obs: inicial?.obs ?? "",
  });
  const [erros, setErros] = useState<Partial<Record<keyof typeof valores, string>>>({});

  function mudar(campo: keyof typeof valores, valor: string) {
    setValores((v) => ({ ...v, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: undefined }));
  }

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    const series = Number(valores.series);
    const novosErros: typeof erros = {};
    if (!valores.nome.trim()) novosErros.nome = "Informe o exercício.";
    if (!Number.isInteger(series) || series < 1 || series > 50) novosErros.series = "Séries entre 1 e 50.";
    if (!valores.repeticoes.trim()) novosErros.repeticoes = "Ex.: 12 ou 30s.";
    setErros(novosErros);
    if (Object.keys(novosErros).length) return;

    onSave({
      nome: valores.nome.trim(),
      series,
      repeticoes: valores.repeticoes.trim(),
      carga: valores.carga.trim() || undefined,
      descanso: valores.descanso.trim(),
      obs: valores.obs.trim() || undefined,
    });
  }

  /** campo de texto com rótulo e mensagem de erro */
  function campo(chave: keyof typeof valores, label: string, placeholder: string, colunas: string) {
    return (
      <div className={colunas}>
        <label htmlFor={`ex-${chave}`} className="form-label small text-secondary mb-1">{label}</label>
        <input
          id={`ex-${chave}`}
          className={`form-control al-input${erros[chave] ? " is-invalid" : ""}`}
          placeholder={placeholder}
          inputMode={chave === "series" ? "numeric" : undefined}
          value={valores[chave]}
          onChange={(e) => mudar(chave, e.target.value)}
        />
        {erros[chave] && <div className="invalid-feedback">{erros[chave]}</div>}
      </div>
    );
  }

  return (
    <form className="al-form" onSubmit={enviar} noValidate>
      <div className="row g-3">
        {campo("nome", "Exercício *", "Ex.: Supino reto", "col-12 col-md-6")}
        {campo("series", "Séries *", "3", "col-4 col-md-2")}
        {campo("repeticoes", "Repetições *", "12", "col-8 col-md-4")}
        {campo("carga", "Carga", "Ex.: 20 kg", "col-6 col-md-4")}
        {campo("descanso", "Descanso", "Ex.: 60s", "col-6 col-md-4")}
        {campo("obs", "Observação", "Opcional", "col-12 col-md-4")}
      </div>
      <div className="d-flex flex-column flex-sm-row justify-content-end gap-2 mt-3">
        <button type="button" className="al-btn-secondary" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="st-new">{inicial ? "Salvar exercício" : "Adicionar exercício"}</button>
      </div>
    </form>
  );
}
