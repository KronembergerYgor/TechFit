import type { ReactNode } from "react";

export type IconCircleVariant = "orange" | "success" | "danger";

/** Ícone dentro de um círculo colorido (indicadores e cards do dashboard) */
export default function IconCircle({ children, variant = "orange" }: { children: ReactNode; variant?: IconCircleVariant }) {
  return (
    <span className={`stat-icon stat-icon--${variant} rounded-circle d-flex align-items-center justify-content-center flex-shrink-0`}>
      {children}
    </span>
  );
}
