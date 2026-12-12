import Panel from "./Panel";

interface LoadStateProps {
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  /** texto enquanto carrega */
  label?: string;
}

/**
 * Estado de carregamento/erro padrão das telas que buscam dados na API.
 * Uso: if (loading || error) return <LoadState loading={loading} error={error} onRetry={reload} />;
 */
export default function LoadState({ loading, error, onRetry, label = "Carregando..." }: LoadStateProps) {
  return (
    <Panel className="p-5 text-center">
      {loading ? (
        <>
          <div className="spinner-border text-warning mb-3" role="status" aria-hidden="true" />
          <p className="text-secondary mb-0">{label}</p>
        </>
      ) : (
        <>
          <p className="text-danger fw-semibold mb-1">Não foi possível carregar</p>
          <p className="text-secondary small mb-3">{error}</p>
          {onRetry && (
            <button type="button" className="st-new mx-auto" onClick={onRetry}>
              Tentar de novo
            </button>
          )}
        </>
      )}
    </Panel>
  );
}
