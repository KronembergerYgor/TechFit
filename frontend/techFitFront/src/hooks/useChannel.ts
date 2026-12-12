import { useEffect, useRef } from 'react';
import { getEcho } from '../services/echo';

/** quantos componentes estão usando cada canal (só sai do canal quando o último deixar de usar) */
const usos = new Map<string, number>();

/**
 * Escuta eventos de um canal privado do WebSocket enquanto o componente estiver na tela.
 * `canal` sem o prefixo "private-" (ex.: "conversation.12"); `null` = não escutar.
 * Os nomes de evento são os de broadcastAs() no backend, ex.: { 'message.sent': fn }.
 */
export function useChannel(canal: string | null, eventos: Record<string, (dados: never) => void>) {
  // guarda os callbacks mais recentes sem reinscrever no canal a cada render
  const ref = useRef(eventos);
  useEffect(() => {
    ref.current = eventos;
  });

  const nomes = Object.keys(eventos).sort().join('|');

  useEffect(() => {
    const echo = getEcho();
    if (!canal || !echo) return;

    const privado = echo.private(canal);
    usos.set(canal, (usos.get(canal) ?? 0) + 1);

    // um handler por evento, para remover só os deste componente na saída
    const handlers = nomes.split('|').filter(Boolean).map((nome) => {
      const handler = (dados: never) => ref.current[nome]?.(dados);
      // o ponto inicial diz ao Echo para não prefixar o nome com o namespace App\Events
      privado.listen(`.${nome}`, handler);
      return [nome, handler] as const;
    });

    return () => {
      handlers.forEach(([nome, handler]) => privado.stopListening(`.${nome}`, handler));
      const restantes = (usos.get(canal) ?? 1) - 1;
      if (restantes <= 0) {
        usos.delete(canal);
        echo.leave(canal);
      } else {
        usos.set(canal, restantes);
      }
    };
  }, [canal, nomes]);
}
