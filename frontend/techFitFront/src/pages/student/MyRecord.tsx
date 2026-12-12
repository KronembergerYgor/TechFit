// Aluno — "Minha Ficha": cadastro, edição e exclusão de medidas físicas + indicadores (peso, IMC...).
// Dados da API (/student/measurements).
import { useState } from "react";
import SectionHeader from "../../components/ui/SectionHeader";
import EmptyState from "../../components/ui/EmptyState";
import { toInputDate } from "../../utils/date";
import PageHeader from "../../components/ui/PageHeader";
import Panel from "../../components/ui/Panel";
import CardStatus from "../../components/ui/CardStatus";
import LoadState from "../../components/ui/LoadState";
import { useApiData } from "../../hooks/useApiData";
import { createMeasurement, deleteMeasurement, errosDaMedida, getMeasurements, updateMeasurement } from "../../services/studentApi";
import type { ApiErrorResponse } from "../../types/Api";
import "../../styles/StudentArea.css";

import { FaWeight, FaRulerVertical, FaHeartbeat, FaDumbbell, FaPlus, FaPen, FaTrashAlt, FaTimes } from "react-icons/fa";
import type { BodyRecord, BodyRecordInput } from "../../types/student";

// campos opcionais do formulário (além de data, peso e altura)
const CAMPOS_EXTRAS: { chave: keyof BodyRecord; label: string; unidade: string }[] = [
  { chave: "massaMuscular", label: "Massa muscular", unidade: "kg" },
  { chave: "gordura", label: "Gordura corporal", unidade: "%" },
  { chave: "cintura", label: "Cintura", unidade: "cm" },
  { chave: "quadril", label: "Quadril", unidade: "cm" },
  { chave: "braco", label: "Braço", unidade: "cm" },
  { chave: "coxa", label: "Coxa", unidade: "cm" },
];

type FormState = Record<"data" | "peso" | "altura" | "massaMuscular" | "gordura" | "cintura" | "quadril" | "braco" | "coxa", string>;

function formVazio(base?: BodyRecord): FormState {
  // ao criar, já sugere a altura do último registro (raramente muda)
  return {
    data: toInputDate(new Date()),
    peso: "",
    altura: base ? String(base.altura) : "",
    massaMuscular: "",
    gordura: "",
    cintura: "",
    quadril: "",
    braco: "",
    coxa: "",
  };
}

function formDe(r: BodyRecord): FormState {
  const v = (n?: number) => (n === undefined ? "" : String(n));
  return {
    data: r.data,
    peso: v(r.peso),
    altura: v(r.altura),
    massaMuscular: v(r.massaMuscular),
    gordura: v(r.gordura),
    cintura: v(r.cintura),
    quadril: v(r.quadril),
    braco: v(r.braco),
    coxa: v(r.coxa),
  };
}

/** aceita vírgula ou ponto como separador decimal */
function num(s: string): number | undefined {
  const n = Number(s.replace(",", "."));
  return s.trim() === "" || Number.isNaN(n) ? undefined : n;
}

function fmt(n: number | undefined, unidade: string, casas = 1) {
  return n === undefined ? "—" : `${n.toLocaleString("pt-BR", { maximumFractionDigits: casas })} ${unidade}`;
}

function dataBR(iso: string) {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

function imc(r?: BodyRecord) {
  if (!r || !r.altura) return undefined;
  const m = r.altura / 100;
  return r.peso / (m * m);
}

function imcClasse(v?: number) {
  if (v === undefined) return "";
  if (v < 18.5) return "Abaixo do peso";
  if (v < 25) return "Peso normal";
  if (v < 30) return "Sobrepeso";
  return "Obesidade";
}

/** "+1,2 kg" / "-0,8 kg" em relação ao registro anterior */
function variacao(atual?: number, anterior?: number, unidade = "kg") {
  if (atual === undefined || anterior === undefined) return undefined;
  const d = atual - anterior;
  if (Math.abs(d) < 0.05) return "Sem variação";
  return `${d > 0 ? "+" : ""}${d.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} ${unidade} desde a última medição`;
}

export default function MyRecord() {
  const { data, loading, error, reload, setData: setRegistros } = useApiData(getMeasurements);
  const registros = data ?? [];
  const [form, setForm] = useState<FormState | null>(null);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [erros, setErros] = useState<Partial<Record<keyof FormState, string>>>({});
  const [salvando, setSalvando] = useState(false);
  const [erroGeral, setErroGeral] = useState("");

  const ordenados = [...registros].sort((a, b) => b.data.localeCompare(a.data));
  const atual = ordenados[0];
  const anterior = ordenados[1];
  const imcAtual = imc(atual);

  function abrirNovo() {
    setForm(formVazio(atual));
    setEditandoId(null);
    setErros({});
  }

  function abrirEdicao(r: BodyRecord) {
    setForm(formDe(r));
    setEditandoId(r.id);
    setErros({});
  }

  function fechar() {
    setForm(null);
    setEditandoId(null);
    setErros({});
  }

  async function excluir(r: BodyRecord) {
    if (!window.confirm(`Excluir a medição de ${dataBR(r.data)}?`)) return;
    setErroGeral("");
    try {
      await deleteMeasurement(r.id);
      setRegistros((lista) => (lista ?? []).filter((x) => x.id !== r.id));
      if (editandoId === r.id) fechar();
    } catch (err) {
      setErroGeral((err as ApiErrorResponse).message || "Não foi possível excluir.");
    }
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;

    const novosErros: typeof erros = {};
    const peso = num(form.peso);
    const altura = num(form.altura);
    if (!form.data) novosErros.data = "Informe a data.";
    if (peso === undefined || peso <= 0 || peso > 400) novosErros.peso = "Informe um peso válido.";
    if (altura === undefined || altura < 50 || altura > 250) novosErros.altura = "Informe a altura em cm.";
    CAMPOS_EXTRAS.forEach(({ chave }) => {
      const valor = form[chave as keyof FormState];
      if (valor.trim() && (num(valor) === undefined || (num(valor) as number) < 0)) {
        novosErros[chave as keyof FormState] = "Valor inválido.";
      }
    });
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    const registro: BodyRecordInput = {
      data: form.data,
      peso: peso as number,
      altura: altura as number,
      massaMuscular: num(form.massaMuscular),
      gordura: num(form.gordura),
      cintura: num(form.cintura),
      quadril: num(form.quadril),
      braco: num(form.braco),
      coxa: num(form.coxa),
    };

    // validação rápida no front acima; a validação definitiva é a do backend
    setSalvando(true);
    setErroGeral("");
    try {
      const salvo = editandoId === null ? await createMeasurement(registro) : await updateMeasurement(editandoId, registro);
      setRegistros((lista) =>
        editandoId === null ? [...(lista ?? []), salvo] : (lista ?? []).map((x) => (x.id === editandoId ? salvo : x)),
      );
      fechar();
    } catch (err) {
      const api = err as ApiErrorResponse;
      setErros(errosDaMedida(api.errors));
      if (!api.errors) setErroGeral(api.message || "Não foi possível salvar.");
    } finally {
      setSalvando(false);
    }
  }

  function campo(chave: keyof FormState, label: string, unidade?: string, tipo = "text") {
    return (
      <div className="col-6 col-md-4 col-xl-3" key={chave}>
        <label htmlFor={`ficha-${chave}`} className="form-label small text-secondary mb-1">
          {label}{unidade ? ` (${unidade})` : ""}
        </label>
        <input
          id={`ficha-${chave}`}
          type={tipo}
          inputMode={tipo === "text" ? "decimal" : undefined}
          className={`form-control al-input${erros[chave] ? " is-invalid" : ""}`}
          value={form?.[chave] ?? ""}
          onChange={(e) => setForm((f) => (f ? { ...f, [chave]: e.target.value } : f))}
        />
        {erros[chave] && <div className="invalid-feedback">{erros[chave]}</div>}
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Minha Ficha"
        subtitle="Seus dados físicos e a evolução das suas medidas"
        action={
          !form && (
            <button type="button" className="st-new" onClick={abrirNovo}>
              <FaPlus /> Nova Medição
            </button>
          )
        }
      />

      {erroGeral && <div className="al-alert mb-3" role="alert">{erroGeral}</div>}

      {loading || error ? (
        <LoadState loading={loading} error={error} onRetry={reload} label="Carregando sua ficha..." />
      ) : (
      <>
      {/* Indicadores da medição mais recente */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <CardStatus icon={<FaWeight />} title="Peso" value={fmt(atual?.peso, "kg")} deltaText={variacao(atual?.peso, anterior?.peso)} deltaMuted />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <CardStatus icon={<FaRulerVertical />} title="Altura" value={fmt(atual?.altura, "cm", 0)} />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <CardStatus icon={<FaHeartbeat />} title="IMC" value={imcAtual === undefined ? "—" : imcAtual.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} deltaText={imcClasse(imcAtual)} deltaMuted />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <CardStatus icon={<FaDumbbell />} title="Massa Muscular" value={fmt(atual?.massaMuscular, "kg")} deltaText={variacao(atual?.massaMuscular, anterior?.massaMuscular)} deltaMuted />
        </div>
      </div>

      {/* Formulário de cadastro/edição */}
      {form && (
        <form className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4" onSubmit={salvar} noValidate>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h2 className="ui-section-title m-0">{editandoId === null ? "Nova medição" : "Editar medição"}</h2>
            <button type="button" className="st-more" onClick={fechar} aria-label="Fechar formulário">
              <FaTimes />
            </button>
          </div>
          <div className="row g-3">
            {campo("data", "Data", undefined, "date")}
            {campo("peso", "Peso", "kg")}
            {campo("altura", "Altura", "cm")}
            {CAMPOS_EXTRAS.map((c) => campo(c.chave as keyof FormState, c.label, c.unidade))}
          </div>
          <div className="d-flex flex-column flex-sm-row justify-content-end gap-2 mt-4">
            <button type="button" className="al-btn-secondary" onClick={fechar}>Cancelar</button>
            <button type="submit" className="st-new" disabled={salvando}>
              {salvando ? "Salvando..." : editandoId === null ? "Adicionar" : "Salvar alterações"}
            </button>
          </div>
        </form>
      )}

      {/* Histórico */}
      <Panel>
        <SectionHeader
          title="Histórico de medições"
          aside={`${registros.length} ${registros.length === 1 ? "registro" : "registros"}`}
        />

        {ordenados.length === 0 ? (
          <EmptyState>Nenhuma medição cadastrada ainda.</EmptyState>
        ) : (
          <>
            {/* Desktop: tabela */}
            <div className="table-responsive d-none d-lg-block">
              <table className="table st-table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Peso</th>
                    <th>Altura</th>
                    <th>IMC</th>
                    {CAMPOS_EXTRAS.map((c) => <th key={c.chave}>{c.label}</th>)}
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {ordenados.map((r) => (
                    <tr key={r.id}>
                      <td className="fw-semibold">{dataBR(r.data)}</td>
                      <td>{fmt(r.peso, "kg")}</td>
                      <td>{fmt(r.altura, "cm", 0)}</td>
                      <td>{imc(r)?.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) ?? "—"}</td>
                      {CAMPOS_EXTRAS.map((c) => <td key={c.chave}>{fmt(r[c.chave] as number | undefined, c.unidade)}</td>)}
                      <td>
                        <div className="d-flex gap-1">
                          <button type="button" className="st-more" onClick={() => abrirEdicao(r)} aria-label={`Editar medição de ${dataBR(r.data)}`}><FaPen /></button>
                          <button type="button" className="st-more al-danger" onClick={() => excluir(r)} aria-label={`Excluir medição de ${dataBR(r.data)}`}><FaTrashAlt /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile/tablet: cards */}
            <ul className="st-list d-lg-none">
              {ordenados.map((r) => (
                <li key={r.id} className="st-item">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="fw-semibold">{dataBR(r.data)}</span>
                    <div className="d-flex gap-1">
                      <button type="button" className="st-more" onClick={() => abrirEdicao(r)} aria-label={`Editar medição de ${dataBR(r.data)}`}><FaPen /></button>
                      <button type="button" className="st-more al-danger" onClick={() => excluir(r)} aria-label={`Excluir medição de ${dataBR(r.data)}`}><FaTrashAlt /></button>
                    </div>
                  </div>
                  <div className="row g-2 small">
                    <div className="col-4"><span className="d-block text-secondary">Peso</span>{fmt(r.peso, "kg")}</div>
                    <div className="col-4"><span className="d-block text-secondary">Altura</span>{fmt(r.altura, "cm", 0)}</div>
                    <div className="col-4"><span className="d-block text-secondary">IMC</span>{imc(r)?.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) ?? "—"}</div>
                    {CAMPOS_EXTRAS.map((c) => (
                      <div className="col-4" key={c.chave}>
                        <span className="d-block text-secondary">{c.label}</span>
                        {fmt(r[c.chave] as number | undefined, c.unidade)}
                      </div>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Panel>
      </>
      )}
    </>
  );
}
