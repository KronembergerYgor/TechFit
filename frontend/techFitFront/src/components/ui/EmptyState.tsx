import type { ReactNode } from "react";

/** Mensagem centralizada para listas vazias ("Nenhum aluno encontrado.") */
export default function EmptyState({ children }: { children: ReactNode }) {
  return <p className="text-secondary text-center py-5 px-3 mb-0">{children}</p>;
}
