import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiPost, clearToken } from '../services/api';

/** Faz logout na API (se o token ainda valer), limpa o token local e volta pro login. */
export function useLogout() {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    try {
      await apiPost('/logout', {});
    } catch {
      // se o token já expirou, segue o logout local mesmo assim
    } finally {
      clearToken();
      navigate('/login', { replace: true });
    }
  }

  return { logout, loggingOut };
}
