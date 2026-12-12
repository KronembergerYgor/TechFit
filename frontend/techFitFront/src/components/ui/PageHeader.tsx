import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** Botão/ação à direita (ex.: "Novo Aluno") */
  action?: ReactNode;
}

/** Título + subtítulo das páginas internas (estilos em InternalPages.css) */
export default function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mb-4">
      <div>
        <h1 className="st-title">{title}</h1>
        {subtitle && <p className="text-secondary mb-0">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
