import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getToken, clearToken, apiGet } from '../services/api';

function PublicOnlyRoute() {
  const [status, setStatus] = useState<'checking' | 'logged' | 'guest'>(
    () => (getToken() ? 'checking' : 'guest')
  );

  useEffect(() => {
    if (!getToken()) return;

    apiGet('/me')
      .then(() => setStatus('logged'))
      .catch(() => {
        clearToken(); // token inválido ou expirado
        setStatus('guest');
      });
  }, []);

  if (status === 'checking') {
    return <p>Verificando acesso...</p>;
  }

  if (status === 'logged') {
    return <Navigate to="/DashboardInit" replace />;
  }

  return <Outlet />;
}

export default PublicOnlyRoute;