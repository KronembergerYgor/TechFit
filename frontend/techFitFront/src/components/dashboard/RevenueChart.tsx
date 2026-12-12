import Panel from "../ui/Panel";
import type { Mensalidade } from "../../types/trainer";
import "../../styles/Dashboard.css";

interface RevenueChartProps {
  dados: Mensalidade[];
}

/** Topo "redondo" do eixo Y, acima do maior valor (ex.: 8.450 -> 10.000; 1.300 -> 1.500) */
function topoDoEixo(maior: number) {
  if (maior <= 0) return 1000;
  const base = 10 ** Math.floor(Math.log10(maior));
  const passo = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((m) => m * base >= maior) ?? 10;
  return passo * base;
}

/** 12000 -> "R$ 12k"; 1500 -> "R$ 1,5k"; 800 -> "R$ 800" */
function rotuloEixo(valor: number) {
  if (valor >= 1000) return `R$ ${(valor / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}k`;
  return `R$ ${valor}`;
}

/** Gráfico de barras com as mensalidades recebidas nos últimos 6 meses (escala ajustada aos valores) */
export default function RevenueChart({ dados }: RevenueChartProps) {
  const topo = topoDoEixo(Math.max(0, ...dados.map((d) => d.valor)));
  const eixoY = [1, 0.75, 0.5, 0.25, 0].map((f) => rotuloEixo(Math.round(topo * f)));

  return (
    <Panel className="h-100">
      <div className="card-body d-flex flex-column p-3 p-md-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <h2 className="dash-title">Mensalidades recebidas - Últimos 6 meses</h2>
        </div>

        <div className="revenue-chart">
          <div className="revenue-chart__y">
            {eixoY.map((rotulo, i) => (
              <span key={`${rotulo}-${i}`}>{rotulo}</span>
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
                <div className="revenue-chart__bar" style={{ height: `${(item.valor / topo) * 100}%` }} />
                <span className="revenue-chart__label">{item.mes}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center text-secondary small mt-4">
          <span className="revenue-chart__legend-dot" /> Pagamentos registrados (R$)
        </div>
      </div>
    </Panel>
  );
}
