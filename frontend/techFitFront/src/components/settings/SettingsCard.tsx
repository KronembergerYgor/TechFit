import type { ReactNode } from "react";
import "../../styles/Settings.css";

interface SettingsCardProps {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}

/** Bloco das telas de Configurações: card com título e ícone laranja */
export default function SettingsCard({ icon, title, children }: SettingsCardProps) {
  return (
    <section className="card border-0 shadow-sm rounded-4 h-100 cfg-card">
      <h2 className="cfg-card__title">
        <span className="cfg-card__icon">{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}
