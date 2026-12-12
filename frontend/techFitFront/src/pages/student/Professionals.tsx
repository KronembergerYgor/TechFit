// Aluno — "Profissionais": busca de personal trainers por nome/especialidade, com contato por e-mail ou WhatsApp.
import { useMemo, useState } from "react";
import PageHeader from "../../components/ui/PageHeader";
import Panel from "../../components/ui/Panel";
import Pagination from "../../components/ui/Pagination";
import Avatar from "../../components/ui/Avatar";
import SearchInput from "../../components/ui/SearchInput";
import FilterPills from "../../components/ui/FilterPills";
import type { FilterOption } from "../../components/ui/FilterPills";
import WhatsAppButton from "../../components/ui/WhatsAppButton";
import { usePagination } from "../../hooks/usePagination";
import { normalizeText } from "../../utils/format";
import "../../styles/StudentArea.css";

import { FaRegEnvelope, FaMapMarkerAlt } from "react-icons/fa";
import { professionals, especialidades } from "../../data/studentAreaMock";
import type { Professional } from "../../data/studentAreaMock";

const PAGE_SIZE = 6;

/** "Todas" + uma pílula por especialidade */
const FILTROS: FilterOption<string | null>[] = [
  { value: null, label: "Todas" },
  ...especialidades.map((e) => ({ value: e, label: e })),
];

/** Card de um profissional */
function ProfessionalCard({ p }: { p: Professional }) {
  const primeiroNome = p.nome.split(" ")[0];
  return (
    <Panel className="h-100 al-pro">
      <div className="d-flex align-items-center gap-3 mb-3">
        <Avatar name={p.nome} size="lg" />
        <div className="d-flex flex-column min-w-0">
          <span className="fw-bold text-truncate">{p.nome}</span>
          <span className="text-secondary small d-flex align-items-center gap-1">
            <FaMapMarkerAlt /> {p.cidade}
          </span>
        </div>
      </div>
      <div className="d-flex flex-wrap gap-2 mb-3">
        {p.especialidades.map((e) => (
          <span key={e} className="al-tag">{e}</span>
        ))}
      </div>
      <p className="text-secondary small flex-grow-1">{p.bio}</p>
      <div className="d-flex gap-2">
        <a className="al-contact" href={`mailto:${p.email}`}>
          <FaRegEnvelope /> E-mail
        </a>
        {/* o WhatsApp só aparece se o profissional disponibilizou */}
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
  const [especialidade, setEspecialidade] = useState<string | null>(null);

  // a busca casa com o nome OU com uma especialidade; o filtro restringe a uma especialidade
  const filtrados = useMemo(() => {
    const termo = normalizeText(busca.trim());
    return professionals.filter((p) => {
      const casaTexto =
        !termo ||
        normalizeText(p.nome).includes(termo) ||
        p.especialidades.some((e) => normalizeText(e).includes(termo));
      const casaEspecialidade = !especialidade || p.especialidades.includes(especialidade);
      return casaTexto && casaEspecialidade;
    });
  }, [busca, especialidade]);

  const { visiveis, pagina, totalPaginas, setPagina, reset, resumo } = usePagination(filtrados, PAGE_SIZE);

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
              reset();
            }}
          />
          <FilterPills
            label="Filtrar por especialidade"
            options={FILTROS}
            value={especialidade}
            onChange={(e) => {
              // clicar de novo na pílula ativa volta para "Todas"
              setEspecialidade(e === especialidade ? null : e);
              reset();
            }}
          />
        </div>
      </Panel>

      {visiveis.length === 0 ? (
        <Panel className="p-5 text-center text-secondary">Nenhum profissional encontrado com esses filtros.</Panel>
      ) : (
        <div className="row g-3">
          {visiveis.map((p) => (
            <div key={p.id} className="col-12 col-md-6 col-xxl-4">
              <ProfessionalCard p={p} />
            </div>
          ))}
        </div>
      )}

      {filtrados.length > PAGE_SIZE && (
        <Panel className="mt-3">
          <Pagination pagina={pagina} totalPaginas={totalPaginas} onChange={setPagina} resumo={resumo("profissionais")} />
        </Panel>
      )}
    </>
  );
}
