// Barra superior das páginas internas: menu (mobile), notificações e menu do perfil.
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaBars,
  FaRegBell,
  FaChevronDown,
  FaRegUser,
  FaCog,
  FaSignOutAlt,
} from "react-icons/fa";
import logo from "../../assets/LogoCompleta.png";
import { useLogout } from "../../hooks/useLogout";
import type { AuthUser } from "../../types/AuthUser";
import { initials } from "../../utils/format";
import { getProfile } from "../../utils/profile";
import { notifications as notificationsMock } from "../../data/notificationsMock";
import "../../styles/Topbar.css";

interface TopbarProps {
  user: AuthUser | null;
  /** Abre a sidebar (botão só aparece no mobile/tablet) */
  onMenuClick: () => void;
}

/** Deixa o nome do perfil apresentável: "personal" -> "Personal" */
function roleLabel(user: AuthUser | null) {
  const nome = user?.role?.name;
  if (!nome) return "";
  return nome.charAt(0).toUpperCase() + nome.slice(1).toLowerCase();
}

export default function Topbar({ user, onMenuClick }: TopbarProps) {
  const { logout, loggingOut } = useLogout();
  // TODO: buscar da API quando existir endpoint de notificações
  const [notifications, setNotifications] = useState(notificationsMock);
  const naoLidas = notifications.filter((n) => !n.lida).length;

  function marcarTodasComoLidas() {
    setNotifications((lista) => lista.map((n) => ({ ...n, lida: true })));
  }

  function marcarComoLida(id: number) {
    setNotifications((lista) => lista.map((n) => (n.id === id ? { ...n, lida: true } : n)));
  }

  const nome = user?.name ?? "";

  return (
    <header className="topbar">
      <button type="button" className="topbar__icon-btn topbar__menu" aria-label="Abrir menu" onClick={onMenuClick}>
        <FaBars />
      </button>
      <img className="topbar__logo" src={logo} alt="TechFit" />

      <div className="topbar__right">
        {/* Notificações */}
        <div className="dropdown">
          <button
            type="button"
            className="topbar__icon-btn topbar__bell"
            data-bs-toggle="dropdown"
            data-bs-auto-close="outside"
            aria-expanded="false"
            aria-label={naoLidas ? `${naoLidas} notificações não lidas` : "Notificações"}
          >
            <FaRegBell />
            {naoLidas > 0 && <span className="topbar__badge">{naoLidas > 9 ? "9+" : naoLidas}</span>}
          </button>

          <div className="dropdown-menu dropdown-menu-end topbar__panel shadow border-0">
            <div className="topbar__panel-head">
              <span className="fw-semibold">Notificações</span>
              {naoLidas > 0 && (
                <button type="button" className="topbar__link-btn" onClick={marcarTodasComoLidas}>
                  Marcar todas como lidas
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <p className="text-secondary small text-center py-4 mb-0">Nenhuma notificação.</p>
            ) : (
              <ul className="topbar__notif-list">
                {notifications.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      className={`topbar__notif${n.lida ? "" : " topbar__notif--unread"}`}
                      onClick={() => marcarComoLida(n.id)}
                    >
                      <span className="topbar__notif-dot" aria-hidden="true" />
                      <span className="d-flex flex-column text-start">
                        <span className="fw-semibold small">{n.titulo}</span>
                        <span className="text-secondary small">{n.descricao}</span>
                        <span className="topbar__notif-time">{n.quando}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Perfil */}
        <div className="dropdown">
          <button
            type="button"
            className="topbar__profile"
            data-bs-toggle="dropdown"
            aria-expanded="false"
            aria-label="Menu do perfil"
          >
            <span className="topbar__avatar">{nome ? initials(nome) : <FaRegUser />}</span>
            <span className="topbar__profile-text">
              <span className="topbar__name">{nome || "Carregando..."}</span>
              <span className="topbar__role">{roleLabel(user)}</span>
            </span>
            <FaChevronDown className="topbar__chevron" />
          </button>

          <ul className="dropdown-menu dropdown-menu-end shadow border-0 topbar__profile-menu">
            {/* no mobile o nome não cabe na barra, então aparece aqui */}
            <li className="topbar__profile-head">
              <span className="fw-semibold d-block text-truncate">{nome}</span>
              <span className="text-secondary small d-block text-truncate">{user?.email}</span>
            </li>
            <li><hr className="dropdown-divider" /></li>
            {/* Configurações por enquanto só existe para o personal */}
            {getProfile(user) === "personal" && (
              <>
                <li>
                  <Link className="dropdown-item" to="/configuracoes">
                    <FaCog /> Configurações
                  </Link>
                </li>
                <li><hr className="dropdown-divider" /></li>
              </>
            )}
            <li>
              <button type="button" className="dropdown-item text-danger" onClick={logout} disabled={loggingOut}>
                <FaSignOutAlt /> {loggingOut ? "Saindo..." : "Sair"}
              </button>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
}
