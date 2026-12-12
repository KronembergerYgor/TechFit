import type { ReactNode } from "react";
import { FaUserFriends } from "react-icons/fa";
import Panel from "./Panel";
import IconCircle from "./IconCircle";
import type { IconCircleVariant } from "./IconCircle";

interface CardStatusProps {
  icon?: ReactNode;
  title: string;
  value: string | number;
  /** texto pequeno abaixo do valor, ex.: "+5 este mês" */
  deltaText?: string;
  /** verde (true) ou vermelho (false) */
  deltaPositive?: boolean;
  /** mostra o delta em cinza (informativo, nem bom nem ruim) */
  deltaMuted?: boolean;
  iconVariant?: IconCircleVariant;
}

/**
 * Card de indicador: ícone + título + valor (+ variação).
 * A largura é definida por quem usa (col-12 col-md-6...).
 */
export default function CardStatus({
  icon = <FaUserFriends />,
  title,
  value,
  deltaText,
  deltaPositive = true,
  deltaMuted = false,
  iconVariant = "orange",
}: CardStatusProps) {
  const corDelta = deltaMuted ? "text-secondary fw-normal" : deltaPositive ? "text-success" : "text-danger";

  return (
    <Panel className="h-100">
      <div className="card-body d-flex align-items-center gap-3 p-3 p-md-4">
        <IconCircle variant={iconVariant}>{icon}</IconCircle>
        <div className="d-flex flex-column">
          <span className="text-secondary small mb-1">{title}</span>
          <span className="fw-bold fs-3 lh-1 mb-1">{value}</span>
          {deltaText && <span className={`small fw-semibold ${corDelta}`}>{deltaText}</span>}
        </div>
      </div>
    </Panel>
  );
}
