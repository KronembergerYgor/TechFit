import { useCallback, useEffect, useRef, useState } from 'react';

/** Duração da animação de saída do ModalWarning (ver .success-modal-fade-out no CSS) */
const FADE_MS = 400;

/**
 * Controla um aviso temporário (ex.: ModalWarning): aparece com `show()`,
 * começa a sumir (fadeOut) perto do fim e é removido depois de `durationMs`.
 * `onHide` (opcional) roda quando o aviso some — ex.: redirecionar após o sucesso.
 *
 * const erro = useTimedFlash(5000);
 * erro.show();
 * {erro.visible && <ModalWarning fadeOut={erro.fadeOut} ... />}
 */
export function useTimedFlash(durationMs: number, onHide?: () => void) {
  const [visible, setVisible] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  // guarda o callback mais recente sem reiniciar os timers a cada render
  const onHideRef = useRef(onHide);
  useEffect(() => {
    onHideRef.current = onHide;
  }, [onHide]);

  useEffect(() => {
    if (!visible) return;
    const fadeTimer = setTimeout(() => setFadeOut(true), Math.max(0, durationMs - FADE_MS));
    const hideTimer = setTimeout(() => {
      setVisible(false);
      setFadeOut(false);
      onHideRef.current?.();
    }, durationMs);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [visible, durationMs]);

  const show = useCallback(() => {
    setFadeOut(false);
    setVisible(true);
  }, []);

  return { visible, fadeOut, show };
}
