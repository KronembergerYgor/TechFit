// Aluno — "Profissionais": busca de personal trainers por nome/especialidade, com contato por e-mail ou WhatsApp.
// A busca, o filtro e a paginação são feitos no backend (GET /student/professionals).
import { useEffect, useState } from "react";
import PageHeader from "../../components/ui/PageHeader";
import Panel from "../../components/ui/Panel";
import Pagination from "../../components/ui/Pagination";
import Avatar from "../../components/ui/Avatar";
import LoadState from "../../components/ui/LoadState";
import SearchInput from "../../components/ui/SearchInput";
import FilterPills from "../../components/ui/FilterPills";
import type { FilterOption } from "../../components/ui/FilterPills";
import WhatsAppButton from "../../components/ui/WhatsAppButton";
import { useApiData } from "../../hooks/useApiData";
import { getSpecialties, searchProfessionals } from "../../services/studentApi";
import type { Professional } from "../../types/student";
import "../../styles/StudentArea.css";

import { FaRegEnvelope, FaMapMarkerAlt } from "react-icons/fa";

const PAGE_SIZE = 6;

/** Card de um profissional */
function ProfessionalCard({ p }: { p: Professional }) {
  const primeiroNome = p.nome.split(" ")[0];
  return (
    <Panel className="h-100 al-pro">
      <div className="d-flex align-items-center gap-3 mb-3">
        <Avatar name={p.nome} size="lg" />
        <div className="d-flex flex-column min-w-0">
          <span className="fw-bold text-truncate">{p.nome}</span>
          {p.cidade && (
            <span className="text-secondary small d-flex align-items-center gap-1">
              <FaMapMarkerAlt /> {p.cidade}
            </span>
          )}
        </div>
      </div>
      <div className="d-flex flex-wrap gap-2 mb-3">
        {p.especialidades.map((e) => (
          <span key={e} className="al-tag">{e}</span>
        ))}
      </div>
      <p className="text-secondary small flex-grow-1">{p.bio || "Este profissional ainda não escreveu uma apresentação."}</p>
      <div className="d-flex gap-2">
        <a className="al-contact" href={`mailto:${p.email}`}>
          <FaRegEnvelope /> E-mail
        </a>
        {/* o WhatsApp só vem da API se o profissional permitiu */}
        {p.whatsapp && (
          <WhatsAppButton
            phone={p.whatsapp}
            message={`Olá, ${primeiroNome}! Encontrei seu perfil no TechFit e gostaria de saber mais sobre seus treinos.`}
            className="flex-fill justify-content-center"
          />
        )}
      </div>
    </Panel>
  );
}

export default function Professionals() {
  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState(""); // busca "assentada" (espera o usuário parar de digitar)
  const [especialidade, setEspecialidade] = useState<string | null>(null);
  const [pagina, setPagina] = useState(1);

  // espera 400ms sem digitar para buscar (evita uma chamada por tecla)
  useEffect(() => {
    const t = setTimeout(() => setBuscaAplicada(busca), 400);
    return () => clearTimeout(t);
  }, [busca]);

  const especialidades = useApiData(getSpecialties);
  const resultado = useApiData(
    () => searchProfessionals({ busca: buscaAplicada, especialidade, pagina, porPagina: PAGE_SIZE }),
    [buscaAplicada, especialidade, pagina],
  );

  const filtros: FilterOption<string | null>[] = [
    { value: null, label: "Todas" },
    ...(especialidades.data ?? []).map((e) => ({ value: e, label: e })),
  ];

  const pageData = resultado.data;

  return (
    <>
      <PageHeader title="Profissionais" subtitle="Encontre personal trainers por nome ou especialidade" />

      {/* Busca + filtros */}
      <Panel className="mb-4">
        <div className="al-search-bar">
          <SearchInput
            label="Buscar profissional"
            placeholder="Buscar por nome ou especialidade..."
            className="al-search"
            value={busca}
            onChange={(v) => {
              setBusca(v);
              setPagina(1);
            }}
          />
          {filtros.length > 1 && (
            <FilterPills
              label="Filtrar por especialidade"
              options={filtros}
              value={especialidade}
              onChange={(e) => {
                // clicar de novo na pílula ativa volta para "Todas"
                setEspecialidade(e === especialidade ? null : e);
                setPagina(1);
              }}
            />
          )}
        </div>
      </Panel>

      {resultado.error || (resultado.loading && !pageData) ? (
        <LoadState loading={resultado.loading} error={resultado.error} onRetry={resultado.reload} label="Buscando profissionais..." />
      ) : pageData && pageData.itens.length === 0 ? (
        <Panel className="p-5 text-center text-secondary">Nenhum profissional encontrado com esses filtros.</Panel>
      ) : (
        pageData && (
          // enquanto carrega a próxima página, mantém a atual levemente apagada
          <div className="row g-3" style={{ opacity: resultado.loading ? 0.5 : 1 }}>
            {pageData.itens.map((p) => (
              <div key={p.id} className="col-12 col-md-6 col-xxl-4">
                <ProfessionalCard p={p} />
              </div>
            ))}
          </div>
        )
      )}

      {pageData && pageData.totalPaginas > 1 && (
        <Panel className="mt-3">
          <Pagination
            pagina={pageData.pagina}
            totalPaginas={pageData.totalPaginas}
            onChange={setPagina}
            resumo={`Mostrando ${pageData.de} a ${pageData.ate} de ${pageData.total} profissionais`}
          />
        </Panel>
      )}
    </>
  );
}
