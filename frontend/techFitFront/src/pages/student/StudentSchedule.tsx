// Aluno — "Agenda": treinos da semana marcados pelos personais, com local e atalho para pedir desmarque.
// Dados da API (/student/schedule); as aulas são semanais (repetem toda semana).
import { useState } from "react";
import DayStrip from "../../components/ui/DayStrip";
import WhatsAppButton from "../../components/ui/WhatsAppButton";
import PageHeader from "../../components/ui/PageHeader";
import Panel from "../../components/ui/Panel";
import LoadState from "../../components/ui/LoadState";
import { useApiData } from "../../hooks/useApiData";
import { getSchedule } from "../../services/studentApi";
import { sameDay } from "../../utils/format";
import { DIAS_CURTOS, addDays, startOfWeek, weekdayIndex, ddmm, rangeLabel, longDayLabel } from "../../utils/date";
import "../../styles/Schedule.css";
import "../../styles/StudentArea.css";

import { FaChevronLeft, FaChevronRight, FaMapMarkerAlt, FaRegClock } from "react-icons/fa";
import type { StudentClass } from "../../types/student";

function horaFim(hora: string, duracaoMin: number) {
  const [h, m] = hora.split(":").map(Number);
  const total = h * 60 + m + duracaoMin;
  return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/** aulas de um dia (a API já devolve ordenadas por dia e horário) */
function aulasDoDia(aulas: StudentClass[], d: Date) {
  const idx = weekdayIndex(d);
  return aulas.filter((a) => a.diaSemana === idx);
}

function ClassCard({ aula, dia, compacto = false }: { aula: StudentClass; dia: Date; compacto?: boolean }) {
  const trainer = aula.personal;
  const mensagem = `Olá, ${trainer.nome.split(" ")[0]}! Preciso desmarcar o treino de ${longDayLabel(dia).toLowerCase()} às ${aula.hora} (${aula.local}). Podemos remarcar?`;
  const mapa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(aula.endereco || aula.local)}`;

  return (
    <div className={`al-class${compacto ? " al-class--compact" : ""}`}>
      <span className="al-class__time">
        <FaRegClock /> {aula.hora} – {horaFim(aula.hora, aula.duracaoMin)}
      </span>
      <span className="fw-semibold">{aula.tipo}</span>
      <span className="text-secondary small">com {trainer.nome}</span>
      <a className="al-class__place" href={mapa} target="_blank" rel="noopener noreferrer" title="Abrir no mapa">
        <FaMapMarkerAlt className="flex-shrink-0 mt-1" />
        <span>
          <span className="d-block fw-medium">{aula.local}</span>
          {aula.endereco && <span className="d-block text-secondary">{aula.endereco}</span>}
        </span>
      </a>
      {trainer.whatsapp && <WhatsAppButton phone={trainer.whatsapp} message={mensagem} label="Solicitar desmarque" size="sm" />}
    </div>
  );
}

export default function StudentSchedule() {
  const { data, loading, error, reload } = useApiData(getSchedule);
  const aulas = data ?? [];
  const hoje = new Date();
  const [referencia, setReferencia] = useState(() => hoje);
  const [diaSelecionado, setDiaSelecionado] = useState(() => hoje);

  const inicioSemana = startOfWeek(referencia);
  const dias = Array.from({ length: 7 }, (_, i) => addDays(inicioSemana, i));
  const totalSemana = dias.reduce((soma, d) => soma + aulasDoDia(aulas, d).length, 0);

  function irPara(d: Date) {
    setReferencia(d);
    setDiaSelecionado(d);
  }

  return (
    <>
      <PageHeader title="Agenda" subtitle="Seus treinos marcados pelos personais nesta semana" />

      {loading || error ? (
        <LoadState loading={loading} error={error} onRetry={reload} label="Carregando sua agenda..." />
      ) : (

      <Panel>
        {/* Navegação da semana */}
        <div className="ag-toolbar">
          <div className="ag-nav">
            <button type="button" className="ag-tool" onClick={() => irPara(addDays(referencia, -7))} aria-label="Semana anterior">
              <FaChevronLeft />
            </button>
            <button type="button" className="ag-tool" onClick={() => irPara(addDays(referencia, 7))} aria-label="Próxima semana">
              <FaChevronRight />
            </button>
            <button type="button" className="ag-tool ag-tool--text" onClick={() => irPara(new Date())}>
              Hoje
            </button>
          </div>
          <div className="ag-range">
            <span className="ag-range__btn" style={{ cursor: "default" }}>{rangeLabel(inicioSemana)}</span>
          </div>
          <span className="text-secondary small">
            {totalSemana} {totalSemana === 1 ? "treino" : "treinos"} na semana
          </span>
        </div>

        {/* Desktop: uma coluna por dia */}
        <div className="al-week d-none d-lg-grid">
          {dias.map((d, i) => {
            const doDia = aulasDoDia(aulas, d);
            return (
              <div key={i} className={`al-week__col${sameDay(d, hoje) ? " al-week__col--today" : ""}`}>
                <div className="al-week__head">
                  <span>{DIAS_CURTOS[i]}</span>
                  <strong>{ddmm(d)}</strong>
                </div>
                <div className="al-week__body">
                  {doDia.length === 0 ? (
                    <span className="al-week__empty">Livre</span>
                  ) : (
                    doDia.map((a) => <ClassCard key={a.id} aula={a} dia={d} compacto />)
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile/tablet: faixa de dias + lista do dia */}
        <div className="d-lg-none">
          <DayStrip dias={dias} selecionado={diaSelecionado} onSelect={setDiaSelecionado} temItens={(d) => aulasDoDia(aulas, d).length > 0} />
          <div className="p-3">
            <p className="fw-semibold mb-3">{longDayLabel(diaSelecionado)}</p>
            {aulasDoDia(aulas, diaSelecionado).length === 0 ? (
              <p className="text-secondary small mb-0">Nenhum treino marcado neste dia.</p>
            ) : (
              <div className="d-flex flex-column gap-3">
                {aulasDoDia(aulas, diaSelecionado).map((a) => (
                  <ClassCard key={a.id} aula={a} dia={diaSelecionado} />
                ))}
              </div>
            )}
          </div>
        </div>
      </Panel>
      )}
    </>
  );
}
