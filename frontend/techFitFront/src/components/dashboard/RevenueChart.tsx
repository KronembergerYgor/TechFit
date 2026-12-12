import type { Mensalidade } from "../../data/dashboardMock";
import "../../styles/Dashboard.css";

interface RevenueChartProps {
  dados: Mensalidade[];
}

const TOPO_EIXO = 12000;
const EIXO_Y = ["R$ 12k", "R$ 9k", "R$ 6k", "R$ 3k", "R$ 0"];

export default function RevenueChart({ dados }: RevenueChartProps) {
  return (
    <div className="card border-0 shadow-sm rounded-4 h-100">
      <div className="card-body d-flex flex-column p-3 p-md-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <h2 className="dash-title">Mensalidades - Últimos 6 meses</h2>
          <select className="form-select form-select-sm w-auto" aria-label="Período" defaultValue="6">
            <option value="6">Últimos 6 meses</option>
          </select>
        </div>

        <div className="revenue-chart">
          <div className="revenue-chart__y">
            {EIXO_Y.map((rotulo) => (
              <span key={rotulo}>{rotulo}</span>
            ))}
          </div>

          <div className="revenue-chart__plot">
            {dados.map((item) => (
              <div className="revenue-chart__col" key={item.mes}>
                <span className="revenue-chart__value">
                  {/* no celular some o "R$" para o valor caber em cima da barra */}
                  <span className="d-none d-sm-inline">R$ </span>
                  {item.valor.toLocaleString("pt-BR")}
                </span>
                <div
                  className="revenue-chart__bar"
                  style={{ height: `${(item.valor / TOPO_EIXO) * 100}%` }}
                />
                <span className="revenue-chart__label">{item.mes}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center text-secondary small mt-4">
          <span className="revenue-chart__legend-dot" /> Receita (R$)
        </div>
      </div>
    </div>
  );
}
