import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '../../hooks/useSession';
import type { AuthContext } from '../../hooks/useAuthUser';

/**
 * Libera as rotas filhas só para usuários logados.
 * O usuário do GET /me é repassado às páginas pelo contexto do Outlet (ver useAuthUser).
 */
function PrivateRoute() {
  const { status, user, setUser } = useSession();

  if (status === 'checking') return <p>Verificando acesso...</p>;
  if (status === 'guest') return <Navigate to="/Unauthorized" replace />;

  return <Outlet context={{ user, setUser } satisfies AuthContext} />;
}

export default PrivateRoute;
