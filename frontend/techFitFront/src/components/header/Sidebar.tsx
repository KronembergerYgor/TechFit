import React, { useEffect } from 'react';
import { NavLink } from "react-router-dom";
import { FaSignOutAlt } from "react-icons/fa";
import { useLogout } from "../../hooks/useLogout";
import { GiWeightLiftingUp } from "react-icons/gi";
import type { Profile } from "../../utils/profile";
import LogoCompleta from "../../assets/LogoCompleta.png";
import '../../styles/App.css';
import '../../styles/HeaderHomePage.css';

import {
  FaThLarge,
  FaRegUser,
  FaRegCalendarAlt,
  FaDollarSign,
  FaCog,
  FaSearch,
  FaClipboardList,
  FaRegComments,
} from "react-icons/fa";


interface MenuItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

/** Menus de cada perfil (conforme a documentação do sistema) */
const menuPorPerfil: Record<Profile, MenuItem[]> = {
  personal: [
    { label: "Dashboard", path: "/DashboardInit", icon: <FaThLarge /> },
    { label: "Meus Alunos", path: "/alunos", icon: <FaRegUser /> },
    { label: "Controle de Pagamento", path: "/pagamentos", icon: <FaDollarSign /> },
    { label: "Agenda", path: "/agenda", icon: <FaRegCalendarAlt /> },
    { label: "Mensagens", path: "/mensagens", icon: <FaRegComments /> },
    { label: "Configurações", path: "/configuracoes", icon: <FaCog /> },
  ],
  aluno: [
    { label: "Dashboard", path: "/aluno/dashboard", icon: <FaThLarge /> },
    { label: "Meus Treinos", path: "/aluno/treinos", icon: <GiWeightLiftingUp /> },
    { label: "Profissionais", path: "/aluno/profissionais", icon: <FaSearch /> },
    { label: "Minha Ficha", path: "/aluno/ficha", icon: <FaClipboardList /> },
    { label: "Agenda", path: "/aluno/agenda", icon: <FaRegCalendarAlt /> },
    { label: "Mensagens", path: "/aluno/mensagens", icon: <FaRegComments /> },
    { label: "Configurações", path: "/aluno/configuracoes", icon: <FaCog /> },
  ],
};

/**
 * Menu lateral das páginas internas. Os itens dependem do perfil (personal ou aluno).
 * Desktop: fixo à esquerda. Mobile/tablet: desliza por cima do conteúdo (abre pelo botão da Topbar).
 */
interface SidebarProps {
  /** Perfil do usuário logado: define quais menus aparecem */
  profile: Profile | null;
  /** mensagens não lidas (contador no item "Mensagens") */
  unreadMessages?: number;
  /** Só vale no mobile/tablet: controla se o menu está aberto. No desktop ele é sempre fixo. */
  open?: boolean;
  onClose?: () => void;
}

function Sidebar({ profile, unreadMessages = 0, open = false, onClose }: SidebarProps) {
  const menuItems = profile ? menuPorPerfil[profile] : [];
  const { logout: handleLogout, loggingOut } = useLogout();

  // fecha o menu com a tecla Esc
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <>
      {open && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}

      <aside className={`sidebar${open ? " sidebar--open" : ""}`}>
        <img
          src={LogoCompleta}
          alt="Logo TechFit"
          className="sidebar__logo mb-5"
        />

        <nav className="sidebar__nav">
          <ul className="sidebar__list">
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `sidebar__item${isActive ? " sidebar__item--active" : ""}`
                  }
                >
                  <span className="sidebar__icon">{item.icon}</span>
                  <span className="sidebar__label">{item.label}</span>
                  {item.path.endsWith("mensagens") && unreadMessages > 0 && (
                    <span className="sidebar__badge" aria-label={`${unreadMessages} mensagens não lidas`}>
                      {unreadMessages > 99 ? "99+" : unreadMessages}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}

            <li>
              <button
                type="button"
                className="sidebar__item sidebar__logout"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <span className="sidebar__icon"><FaSignOutAlt /></span>
                <span className="sidebar__label">{loggingOut ? 'Saindo...' : 'Sair'}</span>
              </button>
            </li>
          </ul>
        </nav>

        <span className="sidebar__promo-brand">TechFit</span>
      </aside>
    </>
  );
}

export default Sidebar;