import { useEffect, useState } from 'react';

/** Data/hora atual, atualizada a cada `intervaloMs` (padrão 30s) — usada em contagens regressivas */
export function useNow(intervaloMs = 30000) {
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setAgora(new Date()), intervaloMs);
    return () => clearInterval(t);
  }, [intervaloMs]);
  return agora;
}
