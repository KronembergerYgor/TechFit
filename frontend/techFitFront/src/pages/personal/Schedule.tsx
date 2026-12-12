import { useMemo, useRef, useState } from "react";
// Personal — "Agenda": visão semanal (grade de horários) e mensal + próximos compromissos do dia.
import PageHeader from "../../components/ui/PageHeader";
import Panel from "../../components/ui/Panel";
import DayStrip from "../../components/ui/DayStrip";
import ActionsMenu from "../../components/ui/ActionsMenu";
import { sameDay } from "../../utils/format";
import { DIAS_CURTOS, addDays, startOfWeek, weekdayIndex, ddmm, rangeLabel, longDayLabel, toInputDate } from "../../utils/date";
import "../../styles/Schedule.css";

import {
  FaPlus,
  FaChevronLeft,
  FaChevronRight,
  FaChevronDown,
  FaFilter,
  FaRegClock,
  FaUser,
  FaVideo,
} from "react-icons/fa";
import { schedule, HORA_INICIO, HORA_FIM } from "../../data/scheduleMock";
import type { Modalidade, ScheduleItem } from "../../data/scheduleMock";

type View = "semana" | "mes";

const HORAS = Array.from({ length: HORA_FIM - HORA_INICIO + 1 }, (_, i) => HORA_INICIO + i);
const PROXIMOS_VISIVEIS = 3;

function ModalidadeTag({ modalidade }: { modalidade: Modalidade }) {
  return (
    <span className="ag-mod">
      {modalidade === "presencial" ? <FaUser /> : <FaVideo />}
      {modalidade === "presencial" ? "Presencial" : "Online"}
    </span>
  );
}

export default function Schedule() {
  const hoje = new Date();
  const [view, setView] = useState<View>("semana");
  const [referencia, setReferencia] = useState(() => hoje); // data que define a semana/mês exibidos
  const [diaSelecionado, setDiaSelecionado] = useState(() => hoje);
  const [modalidades, setModalidades] = useState<Record<Modalidade, boolean>>({ presencial: true, online: true });
  const [verTodos, setVerTodos] = useState(false);
  const dateInput = useRef<HTMLInputElement>(null);

  const inicioSemana = startOfWeek(referencia);
  const diasSemana = Array.from({ length: 7 }, (_, i) => addDays(inicioSemana, i));

  const itens = useMemo(() => schedule.filter((s) => modalidades[s.modalidade]), [modalidades]);

  function itensDoDia(d: Date): ScheduleItem[] {
    const idx = weekdayIndex(d);
    return itens.filter((s) => s.diaSemana === idx).sort((a, b) => a.hora.localeCompare(b.hora));
  }

  function selecionarDia(d: Date) {
    setDiaSelecionado(d);
    setVerTodos(false);
  }

  function irPara(d: Date) {
    setReferencia(d);
    selecionarDia(d);
  }

  function navegar(direcao: 1 | -1) {
    if (view === "semana") {
      irPara(addDays(referencia, 7 * direcao));
    } else {
      // mantém o dia 1 pra não pular meses (ex.: 31/01 + 1 mês)
      irPara(new Date(referencia.getFullYear(), referencia.getMonth() + direcao, 1));
    }
  }

  function abrirSeletorData() {
    const input = dateInput.current;
    if (!input) return;
    try {
      input.showPicker();
    } catch {
      input.focus();
    }
  }

  // ---------- visão mensal ----------
  const inicioMes = new Date(referencia.getFullYear(), referencia.getMonth(), 1);
  const inicioGradeMes = startOfWeek(inicioMes);
  const fimMes = new Date(referencia.getFullYear(), referencia.getMonth() + 1, 0);
  const semanasNoMes = Math.ceil((weekdayIndex(inicioMes) + fimMes.getDate()) / 7);
  const diasMes = Array.from({ length: semanasNoMes * 7 }, (_, i) => addDays(inicioGradeMes, i));

  const label =
    view === "semana"
      ? rangeLabel(inicioSemana)
      : referencia.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

  const doDiaSelecionado = itensDoDia(diaSelecionado);
  const proximos = verTodos ? doDiaSelecionado : doDiaSelecionado.slice(0, PROXIMOS_VISIVEIS);

  return (
    <>
      <PageHeader
        title="Agenda"
        subtitle="Gerencie seus horários e compromissos"
        action={
          // TODO: abrir formulário de novo agendamento
          <button type="button" className="st-new">
            <FaPlus /> Novo Agendamento
          </button>
        }
      />

      <div className="row g-3">
        <div className="col-12 col-xxl-9">
          <Panel className="h-100">
            {/* Barra de navegação */}
            <div className="ag-toolbar">
              <div className="ag-nav">
                <button type="button" className="ag-tool" onClick={() => navegar(-1)} aria-label={view === "semana" ? "Semana anterior" : "Mês anterior"}>
                  <FaChevronLeft />
                </button>
                <button type="button" className="ag-tool" onClick={() => navegar(1)} aria-label={view === "semana" ? "Próxima semana" : "Próximo mês"}>
                  <FaChevronRight />
                </button>
                <button type="button" className="ag-tool ag-tool--text" onClick={() => irPara(new Date())}>
                  Hoje
                </button>
              </div>

              <div className="ag-range">
                <button type="button" className="ag-range__btn" onClick={abrirSeletorData}>
                  {label} <FaChevronDown />
                </button>
                <input
                  ref={dateInput}
                  type="date"
                  className="ag-range__input"
                  tabIndex={-1}
                  aria-hidden="true"
                  value={toInputDate(referencia)}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    const [a, m, d] = e.target.value.split("-").map(Number);
                    irPara(new Date(a, m - 1, d));
                  }}
                />
              </div>

              <div className="ag-nav">
                <div className="ag-views" role="group" aria-label="Visualização">
                  <button type="button" className={`ag-tool ag-tool--text${view === "semana" ? " ag-tool--active" : ""}`} aria-pressed={view === "semana"} onClick={() => setView("semana")}>
                    Semana
                  </button>
                  <button type="button" className={`ag-tool ag-tool--text${view === "mes" ? " ag-tool--active" : ""}`} aria-pressed={view === "mes"} onClick={() => setView("mes")}>
                    Mês
                  </button>
                </div>
                <div className="dropdown">
                  <button
                    type="button"
                    className={`ag-tool${!modalidades.presencial || !modalidades.online ? " ag-tool--active" : ""}`}
                    data-bs-toggle="dropdown"
                    data-bs-auto-close="outside"
                    aria-expanded="false"
                    aria-label="Filtrar compromissos"
                  >
                    <FaFilter />
                  </button>
                  <div className="dropdown-menu dropdown-menu-end shadow border-0 p-3 ag-filter">
                    <span className="fw-semibold small d-block mb-2">Modalidade</span>
                    {(["presencial", "online"] as Modalidade[]).map((m) => (
                      <div className="form-check" key={m}>
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`filtro-${m}`}
                          checked={modalidades[m]}
                          onChange={(e) => setModalidades((atual) => ({ ...atual, [m]: e.target.checked }))}
                        />
                        <label className="form-check-label" htmlFor={`filtro-${m}`}>
                          {m === "presencial" ? "Presencial" : "Online"}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {view === "semana" ? (
              <>
                {/* Desktop/tablet: grade semanal */}
                <div className="ag-week-scroll d-none d-md-block">
                  <div className="ag-week" style={{ gridTemplateRows: `auto repeat(${HORAS.length}, var(--ag-row))` }}>
                    <div className="ag-week__corner">Horário</div>
                    {diasSemana.map((d, i) => (
                      <button
                        type="button"
                        key={i}
                        className={`ag-week__day${sameDay(d, hoje) ? " ag-week__day--today" : ""}${sameDay(d, diaSelecionado) ? " ag-week__day--selected" : ""}`}
                        style={{ gridColumn: i + 2 }}
                        onClick={() => selecionarDia(d)}
                      >
                        {DIAS_CURTOS[i]} {ddmm(d)}
                      </button>
                    ))}

                    {HORAS.map((h, r) => (
                      <div key={h} className="ag-week__hour" style={{ gridRow: r + 2 }}>
                        {String(h).padStart(2, "0")}:00
                      </div>
                    ))}

                    {/* linhas/colunas de fundo */}
                    {HORAS.map((h, r) =>
                      diasSemana.map((_, c) => (
                        <div key={`${h}-${c}`} className="ag-week__cell" style={{ gridRow: r + 2, gridColumn: c + 2 }} />
                      ))
                    )}

                    {itens.map((s) => {
                      const hora = Number(s.hora.slice(0, 2));
                      if (hora < HORA_INICIO || hora > HORA_FIM) return null;
                      return (
                        <div
                          key={s.id}
                          className="ag-event"
                          style={{ gridRow: hora - HORA_INICIO + 2, gridColumn: s.diaSemana + 2 }}
                          title={`${s.hora} · ${s.aluno} · ${s.tipo}`}
                        >
                          <span className="ag-event__time">{s.hora}</span>
                          <span className="ag-event__name">{s.aluno}</span>
                          <ModalidadeTag modalidade={s.modalidade} />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Mobile: seletor de dia + lista */}
                <div className="d-md-none">
                  <DayStrip dias={diasSemana} selecionado={diaSelecionado} onSelect={selecionarDia} temItens={(d) => itensDoDia(d).length > 0} />
                  <DayList dia={diaSelecionado} itens={doDiaSelecionado} />
                </div>
              </>
            ) : (
              <>
                <div className="ag-month">
                  {DIAS_CURTOS.map((d) => (
                    <div key={d} className="ag-month__head">{d}</div>
                  ))}
                  {diasMes.map((d) => {
                    const doDia = itensDoDia(d);
                    const foraDoMes = d.getMonth() !== referencia.getMonth();
                    return (
                      <button
                        type="button"
                        key={d.toISOString()}
                        className={`ag-month__cell${foraDoMes ? " ag-month__cell--out" : ""}${sameDay(d, diaSelecionado) ? " ag-month__cell--selected" : ""}`}
                        onClick={() => selecionarDia(d)}
                        aria-label={`${longDayLabel(d)}: ${doDia.length} compromissos`}
                      >
                        <span className={`ag-month__num${sameDay(d, hoje) ? " ag-month__num--today" : ""}`}>{d.getDate()}</span>
                        {/* desktop: até 2 compromissos + contador */}
                        <span className="ag-month__events">
                          {doDia.slice(0, 2).map((s) => (
                            <span key={s.id} className="ag-month__chip">{s.hora} {s.aluno.split(" ")[0]}</span>
                          ))}
                          {doDia.length > 2 && <span className="ag-month__more">+{doDia.length - 2}</span>}
                        </span>
                        {/* mobile: só um contador */}
                        {doDia.length > 0 && <span className="ag-month__count">{doDia.length}</span>}
                      </button>
                    );
                  })}
                </div>
                {/* no mobile a lista do dia escolhido fica abaixo do mês */}
                <div className="d-md-none border-top">
                  <DayList dia={diaSelecionado} itens={doDiaSelecionado} />
                </div>
              </>
            )}
          </Panel>
        </div>

        {/* Próximos compromissos (no mobile a lista do dia já aparece no calendário) */}
        <div className="col-12 col-xxl-3 d-none d-md-block">
          <Panel className="h-100 p-3 p-lg-4">
            <h2 className="ag-side__title">Próximos compromissos</h2>
            <p className="text-secondary small mb-3">{longDayLabel(diaSelecionado)}</p>

            {proximos.length === 0 ? (
              <p className="text-secondary small mb-0">Nenhum compromisso neste dia.</p>
            ) : (
              <div className="ag-side__list">
                {proximos.map((s) => (
                  <AppointmentItem key={s.id} item={s} completo />
                ))}
              </div>
            )}

            {doDiaSelecionado.length > PROXIMOS_VISIVEIS && (
              <button type="button" className="ag-side__more" onClick={() => setVerTodos(!verTodos)}>
                {verTodos ? "Ver menos" : `Ver agenda completa (${doDiaSelecionado.length})`}
              </button>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}

/**
 * Um compromisso: horário + modalidade + aluno + tipo.
 * `completo` adiciona o ícone de relógio e o menu de ações (painel lateral).
 */
function AppointmentItem({ item, completo = false }: { item: ScheduleItem; completo?: boolean }) {
  return (
    <div className="ag-appt">
      {completo && <FaRegClock className="ag-appt__clock" />}
      <div className="ag-appt__time">
        <span className="fw-semibold">{item.hora}</span>
        <ModalidadeTag modalidade={item.modalidade} />
      </div>
      <div className="ag-appt__info">
        <span className="fw-semibold text-truncate">{item.aluno}</span>
        <span className="text-secondary small text-truncate">{item.tipo}</span>
      </div>
      {completo && (
        // TODO: ligar reagendamento/cancelamento quando a API existir
        <ActionsMenu
          label={`Opções do compromisso de ${item.aluno}`}
          items={[{ label: "Reagendar" }, { label: "Cancelar", danger: true }]}
        />
      )}
    </div>
  );
}

/** Lista de compromissos de um dia (usada no mobile) */
function DayList({ dia, itens }: { dia: Date; itens: ScheduleItem[] }) {
  return (
    <div className="p-3">
      <p className="fw-semibold mb-3">{longDayLabel(dia)}</p>
      {itens.length === 0 ? (
        <p className="text-secondary small mb-0">Nenhum compromisso neste dia.</p>
      ) : (
        <div className="ag-side__list">
          {itens.map((s) => (
            <AppointmentItem key={s.id} item={s} />
          ))}
        </div>
      )}
    </div>
  );
}
