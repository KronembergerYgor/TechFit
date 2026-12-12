// Conexão com o WebSocket do chat (Laravel Reverb, protocolo Pusher) via Laravel Echo.
// A autorização dos canais privados usa o mesmo token Sanctum das outras chamadas.
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import { getToken } from './api';

declare global {
  interface Window {
    Pusher: typeof Pusher;
  }
}
window.Pusher = Pusher;

const API_URL = import.meta.env.VITE_API_URL;

let instancia: Echo<'reverb'> | null = null;
let tokenDaInstancia: string | null = null;

/** Echo conectado com o token atual (cria na primeira vez; recria se o token mudar, ex.: outro login) */
export function getEcho(): Echo<'reverb'> | null {
  const token = getToken();
  if (!token || !import.meta.env.VITE_REVERB_APP_KEY) return null;

  if (instancia && tokenDaInstancia === token) return instancia;
  instancia?.disconnect();

  const https = import.meta.env.VITE_REVERB_SCHEME === 'https';
  instancia = new Echo({
    broadcaster: 'reverb',
    key: import.meta.env.VITE_REVERB_APP_KEY,
    wsHost: import.meta.env.VITE_REVERB_HOST,
    wsPort: Number(import.meta.env.VITE_REVERB_PORT ?? 80),
    wssPort: Number(import.meta.env.VITE_REVERB_PORT ?? 443),
    forceTLS: https,
    enabledTransports: ['ws', 'wss'],
    authEndpoint: `${API_URL}/broadcasting/auth`,
    auth: { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } },
  });
  tokenDaInstancia = token;
  return instancia;
}

/** Fecha a conexão (no logout) */
export function disconnectEcho() {
  instancia?.disconnect();
  instancia = null;
  tokenDaInstancia = null;
}
