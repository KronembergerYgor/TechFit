import { Navigate, Outlet } from 'react-router-dom';
import { useSession } from '../../hooks/useSession';
import { getProfile, homePath } from '../../utils/profile';

/**
 * Rotas só para visitantes (landing, login, cadastro...).
 * Quem já está logado é mandado para a página inicial do próprio perfil.
 */
function PublicOnlyRoute() {
  const { status, user } = useSession();

  if (status === 'checking') return <p>Verificando acesso...</p>;
  if (status === 'authenticated') return <Navigate to={homePath(getProfile(user))} replace />;

  return <Outlet />;
}

export default PublicOnlyRoute;
