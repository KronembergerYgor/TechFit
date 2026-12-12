import { sameDay } from "../../utils/format";
import { DIAS_CURTOS } from "../../utils/date";

interface DayStripProps {
  /** os 7 dias da semana (segunda a domingo) */
  dias: Date[];
  selecionado: Date;
  onSelect: (dia: Date) => void;
  /** se true, mostra um pontinho indicando que o dia tem compromissos */
  temItens?: (dia: Date) => boolean;
}

/** Faixa com os 7 dias da semana para escolher um dia (usada nas agendas no mobile) */
export default function DayStrip({ dias, selecionado, onSelect, temItens }: DayStripProps) {
  const hoje = new Date();
  return (
    <div className="ag-daystrip">
      {dias.map((d, i) => (
        <button
          type="button"
          key={d.toDateString()}
          className={`ag-daystrip__day${sameDay(d, selecionado) ? " ag-daystrip__day--active" : ""}${sameDay(d, hoje) ? " ag-daystrip__day--today" : ""}`}
          aria-pressed={sameDay(d, selecionado)}
          onClick={() => onSelect(d)}
        >
          <span>{DIAS_CURTOS[i]}</span>
          <strong>{d.getDate()}</strong>
          {temItens?.(d) && <span className="ag-daystrip__dot" />}
        </button>
      ))}
    </div>
  );
}
