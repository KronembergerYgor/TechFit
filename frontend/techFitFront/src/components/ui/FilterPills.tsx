import type { ReactNode } from "react";

export interface FilterOption<T extends string | null> {
  value: T;
  label: string;
  /** ícone exibido quando a opção NÃO está selecionada */
  icon?: ReactNode;
}

interface FilterPillsProps<T extends string | null> {
  options: FilterOption<T>[];
  value: T;
  onChange: (valor: T) => void;
  label: string;
}

/** Grupo de filtros em "pílula" (um selecionado por vez). Rola de lado em telas estreitas. */
export default function FilterPills<T extends string | null>({ options, value, onChange, label }: FilterPillsProps<T>) {
  return (
    <div className="ui-pills" role="group" aria-label={label}>
      {options.map((o) => {
        const ativo = o.value === value;
        return (
          <button
            key={o.label}
            type="button"
            className={`ui-pill${ativo ? " ui-pill--active" : ""}`}
            aria-pressed={ativo}
            onClick={() => onChange(o.value)}
          >
            {!ativo && o.icon} {o.label}
          </button>
        );
      })}
    </div>
  );
}
