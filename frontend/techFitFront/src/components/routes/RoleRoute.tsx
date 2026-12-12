import { Navigate, Outlet, useOutletContext } from 'react-router-dom';
import type { AuthContext } from '../../hooks/useAuthUser';
import { getProfile, homePath } from '../../utils/profile';
import type { Profile } from '../../utils/profile';

interface RoleRouteProps {
  allow: Profile;
}

/**
 * Libera as rotas filhas só para o perfil informado.
 * Quem for de outro perfil é mandado para a página inicial do próprio perfil.
 * Deve ficar dentro do PrivateRoute (que carrega o usuário pelo GET /me).
 */
export default function RoleRoute({ allow }: RoleRouteProps) {
  const contexto = useOutletContext<AuthContext>();
  const user = contexto.user;
  const profile = getProfile(user);

  if (profile === allow) return <Outlet context={contexto} />;

  if (profile) return <Navigate to={homePath(profile)} replace />;

  // perfil desconhecido: mostra aviso aqui (redirecionar para /Unauthorized geraria loop,
  // porque o PublicOnlyRoute manda usuários logados de volta pro dashboard)
  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 text-center">
      <h1 className="st-title fs-4">Acesso não permitido</h1>
      <p className="text-secondary mb-0">Seu perfil não tem acesso a esta área.</p>
    </div>
  );
}
