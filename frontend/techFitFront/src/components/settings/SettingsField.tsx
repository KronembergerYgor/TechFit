import type { ReactNode } from "react";

interface SettingsFieldProps {
  id: string;
  icon: ReactNode;
  label: string;
  value: string;
  onChange: (valor: string) => void;
  type?: string;
  placeholder?: string;
  /** mensagem de erro (ex.: validação da API) */
  error?: string;
  autoComplete?: string;
}

/** Campo editável com ícone e rótulo, sem "cara de input" até receber foco */
export default function SettingsField({ id, icon, label, value, onChange, type = "text", placeholder, error, autoComplete }: SettingsFieldProps) {
  return (
    <div className="cfg-field">
      <span className="cfg-field__icon">{icon}</span>
      <div className="cfg-field__body">
        <label htmlFor={id} className="cfg-field__label">{label}</label>
        <input
          id={id}
          type={type}
          className={`cfg-field__input${error ? " is-invalid" : ""}`}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          onChange={(e) => onChange(e.target.value)}
        />
        {error && <span className="cfg-field__error">{error}</span>}
      </div>
    </div>
  );
}
