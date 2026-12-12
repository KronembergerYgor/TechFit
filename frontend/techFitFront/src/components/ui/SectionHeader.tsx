import type { ReactNode } from "react";

interface SectionHeaderProps {
  title: ReactNode;
  /** conteúdo à direita do título (contador, subtítulo...) */
  aside?: ReactNode;
}

/** Cabeçalho de seção dentro de um Panel (título + linha divisória) */
export default function SectionHeader({ title, aside }: SectionHeaderProps) {
  return (
    <div className="ui-section-head">
      <h2 className="ui-section-title">{title}</h2>
      {aside && <span className="text-secondary small">{aside}</span>}
    </div>
  );
}
