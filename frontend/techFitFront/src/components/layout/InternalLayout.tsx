import { useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import Sidebar from "../header/Sidebar";
import Topbar from "../header/Topbar";
import type { AuthContext } from "../../hooks/useAuthUser";
import { getProfile } from "../../utils/profile";
import { useUnreadMessages } from "../../hooks/useUnreadMessages";
import "../../styles/Chat.css";
import "../../styles/HeaderHomePage.css";
import "../../styles/BodyPageInit.css";
import "../../styles/InternalPages.css";

/**
 * Layout de todas as páginas internas (logadas): Sidebar + Topbar + conteúdo.
 * Para adicionar uma página interna nova, basta colocar a rota dentro deste layout no App.tsx.
 * O usuário logado vem do PrivateRoute (GET /me) e é repassado às páginas via useAuthUser().
 */
export default function InternalLayout() {
  const contexto = useOutletContext<AuthContext>();
  const user = contexto.user;
  const [menuAberto, setMenuAberto] = useState(false);
  const naoLidas = useUnreadMessages(user?.id);

  return (
    <div className="dashboard-layout">
      <Topbar user={user} onMenuClick={() => setMenuAberto(true)} />
      <Sidebar profile={getProfile(user)} unreadMessages={naoLidas} open={menuAberto} onClose={() => setMenuAberto(false)} />

      <main className="dashboard-layout__content">
        <Outlet context={contexto} />
      </main>
    </div>
  );
}
