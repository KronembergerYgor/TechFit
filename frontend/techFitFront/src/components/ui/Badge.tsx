import type { ReactNode } from "react";
import { FaRegCheckCircle, FaExclamationTriangle } from "react-icons/fa";

interface BadgeProps {
  variant: "success" | "danger";
  icon?: ReactNode;
  children: ReactNode;
}

/** Etiqueta de status em formato de pílula: verde (ok) ou vermelha (problema) */
export default function Badge({ variant, icon, children }: BadgeProps) {
  return (
    <span className={`st-badge st-badge--${variant}`}>
      {icon}
      {children}
    </span>
  );
}

/** Status de pagamento: "Em dia" (verde) ou atraso (vermelho, com o texto escolhido) */
export function PaymentBadge({ late, lateLabel = "Atraso" }: { late: boolean; lateLabel?: string }) {
  return late ? (
    <Badge variant="danger" icon={<FaExclamationTriangle />}>{lateLabel}</Badge>
  ) : (
    <Badge variant="success" icon={<FaRegCheckCircle />}>Em dia</Badge>
  );
}

/** Status ativo/inativo (aluno, assinatura) */
export function ActiveBadge({ active }: { active: boolean }) {
  return <Badge variant={active ? "success" : "danger"}>{active ? "Ativo" : "Inativo"}</Badge>;
}
