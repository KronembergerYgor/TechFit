import { FaEllipsisV } from "react-icons/fa";

export interface ActionItem {
  label: string;
  onClick?: () => void;
  /** mostra em vermelho (ações destrutivas: inativar, cancelar...) */
  danger?: boolean;
}

interface ActionsMenuProps {
  /** texto para leitores de tela, ex.: "Mais opções para Carlos" */
  label: string;
  items: ActionItem[];
}

/** Botão "⋮" que abre um menu (dropdown do Bootstrap) com ações da linha */
export default function ActionsMenu({ label, items }: ActionsMenuProps) {
  return (
    <div className="dropdown">
      <button type="button" className="st-more" data-bs-toggle="dropdown" aria-expanded="false" aria-label={label}>
        <FaEllipsisV />
      </button>
      <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0">
        {items.map((item) => (
          <li key={item.label}>
            <button type="button" className={`dropdown-item${item.danger ? " text-danger" : ""}`} onClick={item.onClick}>
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
