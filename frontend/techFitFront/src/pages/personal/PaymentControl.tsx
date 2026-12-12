// Personal — "Controle de Pagamento": indicadores financeiros + lista de alunos em dia/inadimplentes.
import { useMemo, useState } from "react";
import CardStatus from "../../components/ui/CardStatus";
import Pagination from "../../components/ui/Pagination";
import PageHeader from "../../components/ui/PageHeader";
import Panel from "../../components/ui/Panel";
import Avatar from "../../components/ui/Avatar";
import ActionsMenu from "../../components/ui/ActionsMenu";
import EmptyState from "../../components/ui/EmptyState";
import SearchInput from "../../components/ui/SearchInput";
import FilterPills from "../../components/ui/FilterPills";
import type { FilterOption } from "../../components/ui/FilterPills";
import { PaymentBadge } from "../../components/ui/Badge";
import { usePagination } from "../../hooks/usePagination";
import { formatBRL, normalizeText } from "../../utils/format";
import "../../styles/PaymentControl.css";

import { FaDollarSign, FaRegCheckCircle, FaExclamationCircle, FaWallet } from "react-icons/fa";
import { payments, paymentsSummary } from "../../data/paymentsMock";
import type { StudentPayment, PaymentStatus } from "../../data/paymentsMock";

const PAGE_SIZE = 7;

type Filtro = "todos" | PaymentStatus;

const FILTROS: FilterOption<Filtro>[] = [
  { value: "todos", label: "Todos" },
  { value: "em_dia", label: "Em dia", icon: <FaRegCheckCircle className="text-success" /> },
  { value: "atrasado", label: "Inadimplentes", icon: <FaExclamationCircle className="text-danger" /> },
];

/** Botão principal (Registrar Pagamento / Cobrar) + menu "⋮" */
function PaymentActions({ item }: { item: StudentPayment }) {
  // TODO: ligar ao registro de pagamento / envio de cobrança (WhatsApp) quando a API existir
  return (
    <div className="st-actions">
      <button type="button" className="st-btn pay-btn">
        {item.status === "em_dia" ? "Registrar Pagamento" : "Cobrar"}
      </button>
      <ActionsMenu
        label={`Mais opções para ${item.nome}`}
        items={[{ label: "Histórico de pagamentos" }, { label: "Editar valor" }]}
      />
    </div>
  );
}

export default function PaymentControl() {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [busca, setBusca] = useState("");

  // Indicadores: sempre sobre todos os alunos (não dependem do filtro)
  const total = payments.length;
  const emDia = payments.filter((p) => p.status === "em_dia");
  const atrasados = payments.filter((p) => p.status === "atrasado");
  const receita = emDia.reduce((soma, p) => soma + p.valorMensal, 0);
  const aReceber = atrasados.reduce((soma, p) => soma + p.valorMensal, 0);
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  const filtrados = useMemo(() => {
    const termo = normalizeText(busca.trim());
    return payments.filter(
      (p) => (filtro === "todos" || p.status === filtro) && (!termo || normalizeText(p.nome).includes(termo))
    );
  }, [filtro, busca]);

  const { visiveis, pagina, totalPaginas, setPagina, reset, resumo } = usePagination(filtrados, PAGE_SIZE);

  return (
    <>
      <PageHeader title="Controle de Pagamento" subtitle="Gerencie alunos em dia e inadimplentes" />

      {/* Indicadores */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <CardStatus icon={<FaDollarSign />} title="Receita do Mês" value={formatBRL(receita)} deltaText={`+${paymentsSummary.variacaoReceita}% em relação ao mês anterior`} />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <CardStatus icon={<FaRegCheckCircle />} iconVariant="success" title="Pagamentos em Dia" value={emDia.length} deltaText={`${pct(emDia.length)}% do total de alunos`} />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <CardStatus icon={<FaExclamationCircle />} iconVariant="danger" title="Inadimplentes" value={atrasados.length} deltaText={`${pct(atrasados.length)}% do total de alunos`} deltaPositive={false} />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <CardStatus icon={<FaWallet />} title="Total a Receber" value={formatBRL(aReceber)} deltaText={`${atrasados.length} ${atrasados.length === 1 ? "aluno inadimplente" : "alunos inadimplentes"}`} deltaPositive={false} />
        </div>
      </div>

      <Panel>
        {/* Filtros + busca */}
        <div className="pay-toolbar">
          <FilterPills
            label="Filtrar por status"
            options={FILTROS}
            value={filtro}
            onChange={(f) => {
              setFiltro(f);
              reset();
            }}
          />
          <SearchInput
            label="Buscar aluno"
            placeholder="Buscar aluno..."
            value={busca}
            onChange={(v) => {
              setBusca(v);
              reset();
            }}
          />
        </div>

        {visiveis.length === 0 ? (
          <EmptyState>Nenhum aluno encontrado.</EmptyState>
        ) : (
          <>
            {/* Desktop: tabela */}
            <div className="table-responsive d-none d-lg-block">
              <table className="table st-table pay-table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Valor Mensal</th>
                    <th>Vencimento</th>
                    <th>Status de Pagamento</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {visiveis.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          <Avatar name={p.nome} />
                          <span>{p.nome}</span>
                        </div>
                      </td>
                      <td>{formatBRL(p.valorMensal)}</td>
                      <td className={p.status === "atrasado" ? "text-danger" : ""}>{p.vencimento}</td>
                      <td><PaymentBadge late={p.status === "atrasado"} /></td>
                      <td><PaymentActions item={p} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile/tablet: cards */}
            <ul className="st-list d-lg-none">
              {visiveis.map((p) => (
                <li key={p.id} className="st-item">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <Avatar name={p.nome} />
                    <span className="fw-semibold flex-grow-1 text-truncate min-w-0">{p.nome}</span>
                    <PaymentBadge late={p.status === "atrasado"} />
                  </div>
                  <div className="row g-2 small mb-3">
                    <div className="col-6">
                      <span className="d-block text-secondary">Valor mensal</span>
                      <span className="d-block">{formatBRL(p.valorMensal)}</span>
                    </div>
                    <div className="col-6">
                      <span className="d-block text-secondary">Vencimento</span>
                      <span className={`d-block${p.status === "atrasado" ? " text-danger" : ""}`}>{p.vencimento}</span>
                    </div>
                  </div>
                  <PaymentActions item={p} />
                </li>
              ))}
            </ul>
          </>
        )}

        <Pagination pagina={pagina} totalPaginas={totalPaginas} onChange={setPagina} resumo={resumo("alunos")} />
      </Panel>
    </>
  );
}
