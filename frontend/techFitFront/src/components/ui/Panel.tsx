import type { HTMLAttributes } from "react";

/**
 * Card branco padrão das páginas internas (sem borda, sombra leve, cantos arredondados).
 * Aceita qualquer atributo de <div> (className extra, style, etc.).
 */
export default function Panel({ className = "", children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`card border-0 shadow-sm rounded-4 ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}
