import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

interface PaginationProps {
  pagina: number;
  totalPaginas: number;
  onChange: (pagina: number) => void;
  /** Texto do "Mostrando 1 a 6 de 42 ..." */
  resumo?: string;
}

/** Lista de páginas com reticências: 1 2 3 … 7 */
function pageList(atual: number, total: number): (number | "...")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, atual - 1, atual, atual + 1].filter((p) => p >= 1 && p <= total));
  if (atual <= 3) [2, 3].forEach((p) => set.add(p));
  if (atual >= total - 2) [total - 1, total - 2].forEach((p) => set.add(p));
  const ordenadas = [...set].sort((a, b) => a - b);
  const out: (number | "...")[] = [];
  ordenadas.forEach((p, i) => {
    if (i > 0 && p - ordenadas[i - 1] > 1) out.push("...");
    out.push(p);
  });
  return out;
}

/** Rodapé com resumo + paginação (estilos em InternalPages.css) */
export default function Pagination({ pagina, totalPaginas, onChange, resumo }: PaginationProps) {
  return (
    <div className="st-footer">
      <span className="text-secondary small">{resumo}</span>
      <nav aria-label="Paginação">
        <ul className="st-pages">
          <li>
            <button type="button" className="st-page" disabled={pagina <= 1} onClick={() => onChange(pagina - 1)} aria-label="Página anterior">
              <FaChevronLeft />
            </button>
          </li>
          {pageList(pagina, totalPaginas).map((p, i) =>
            p === "..." ? (
              <li key={`e${i}`} className="st-page st-page--ellipsis">…</li>
            ) : (
              <li key={p}>
                <button
                  type="button"
                  className={`st-page${p === pagina ? " st-page--active" : ""}`}
                  aria-current={p === pagina ? "page" : undefined}
                  onClick={() => onChange(p)}
                >
                  {p}
                </button>
              </li>
            )
          )}
          <li>
            <button type="button" className="st-page" disabled={pagina >= totalPaginas} onClick={() => onChange(pagina + 1)} aria-label="Próxima página">
              <FaChevronRight />
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
