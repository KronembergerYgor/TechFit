// Comunicação com a API (Laravel + Sanctum). O token fica no localStorage.
const API_URL = import.meta.env.VITE_API_URL;
const TOKEN_KEY = 'techfit_token';

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/**
 * Faz a requisição e devolve o JSON. Em erro (status >= 400), lança o JSON da API
 * (formato ApiErrorResponse: { message, errors? }).
 * `body` pode ser um objeto (vira JSON) ou FormData (upload de arquivo).
 */
async function request<T>(method: string, endpoint: string, body?: object | FormData): Promise<T> {
  const token = getToken();
  const isForm = body instanceof FormData;

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers: {
      Accept: 'application/json',
      // no FormData o navegador define o Content-Type (com o boundary) sozinho
      ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw data ?? { message: `Erro ${response.status}` };
  }

  return data as T;
}

export function apiGet<T>(endpoint: string): Promise<T> {
  return request<T>('GET', endpoint);
}

export function apiPost<T>(endpoint: string, body: object | FormData): Promise<T> {
  return request<T>('POST', endpoint, body);
}

export function apiPut<T>(endpoint: string, body: object): Promise<T> {
  return request<T>('PUT', endpoint, body);
}

export function apiDelete<T>(endpoint: string, body?: object): Promise<T> {
  return request<T>('DELETE', endpoint, body);
}
