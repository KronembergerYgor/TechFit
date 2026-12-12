import { useEffect, useRef, useState } from "react";
// Personal — "Configurações": dados pessoais, assinatura do TechFit e segurança.
import PageHeader from "../../components/ui/PageHeader";
import SettingsCard from "../../components/settings/SettingsCard";
import SettingsField from "../../components/settings/SettingsField";
import { ActiveBadge } from "../../components/ui/Badge";
import { useAuthUser } from "../../hooks/useAuthUser";
import { initials, formatBRL, maskCellPhone } from "../../utils/format";
import "../../styles/Settings.css";

import {
  FaRegUser,
  FaRegCreditCard,
  FaLock,
  FaRegEnvelope,
  FaPhoneAlt,
  FaIdBadge,
  FaKey,
  FaCheckCircle,
  FaRegCheckCircle,
} from "react-icons/fa";
import { subscription, defaultSettings } from "../../data/settingsMock";

export default function Settings() {
  const user = useAuthUser();

  // o PrivateRoute só renderiza a página depois de carregar o /me, então o usuário já está aqui
  const [nome, setNome] = useState(() => user?.name ?? "");
  const [email, setEmail] = useState(() => user?.email ?? "");
  const [telefone, setTelefone] = useState(() => maskCellPhone(user?.cell_phone ?? ""));
  const [cref, setCref] = useState(defaultSettings.cref);
  const [foto, setFoto] = useState<string | null>(null);

  const [salvo, setSalvo] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  // libera a URL temporária da foto quando trocar/sair da página
  useEffect(() => {
    return () => {
      if (foto) URL.revokeObjectURL(foto);
    };
  }, [foto]);

  // esconde o aviso de "salvo" depois de alguns segundos
  useEffect(() => {
    if (!salvo) return;
    const t = setTimeout(() => setSalvo(false), 4000);
    return () => clearTimeout(t);
  }, [salvo]);

  function escolherFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo || !arquivo.type.startsWith("image/")) return;
    setFoto(URL.createObjectURL(arquivo));
    e.target.value = ""; // permite escolher o mesmo arquivo de novo
  }

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    // TODO: enviar para a API quando o endpoint de atualização de perfil/preferências existir
    setSalvo(true);
  }

  return (
    <form onSubmit={salvar}>
      <PageHeader title="Configurações" subtitle="Personalize sua conta e preferências" />

      <div className="row g-3">
        {/* Dados pessoais */}
        <div className="col-12 col-xl-6">
          <SettingsCard icon={<FaRegUser />} title="Dados Pessoais">
            <div className="cfg-personal">
              <div className="cfg-photo">
                {foto ? (
                  <img src={foto} alt="Foto de perfil" className="cfg-photo__img" />
                ) : (
                  <span className="cfg-photo__img cfg-photo__initials">{initials(nome || "?")}</span>
                )}
                <button type="button" className="cfg-outline-btn" onClick={() => fileInput.current?.click()}>
                  Alterar Foto
                </button>
                <input ref={fileInput} type="file" accept="image/*" hidden onChange={escolherFoto} />
              </div>

              <div className="cfg-fields">
                <SettingsField id="cfg-nome" icon={<FaRegUser />} label="Nome" value={nome} onChange={setNome} />
                <SettingsField id="cfg-email" icon={<FaRegEnvelope />} label="E-mail" type="email" value={email} onChange={setEmail} />
                <SettingsField id="cfg-telefone" icon={<FaPhoneAlt />} label="Telefone" type="tel" placeholder="(00)00000-0000" value={telefone} onChange={(v) => setTelefone(maskCellPhone(v))} />
                <SettingsField id="cfg-cref" icon={<FaIdBadge />} label="CREF" value={cref} onChange={setCref} />
              </div>
            </div>
          </SettingsCard>
        </div>

        {/* Assinatura */}
        <div className="col-12 col-xl-6">
          <SettingsCard icon={<FaRegCreditCard />} title="Assinatura">
            <div className="cfg-sub">
              <div className="cfg-sub__plan">
                <div className="d-flex align-items-center gap-3 mb-3">
                  <FaCheckCircle className="cfg-sub__check" />
                  <div className="d-flex flex-column">
                    <span className="text-secondary small">{subscription.periodicidade}</span>
                    <span className="cfg-sub__name">{subscription.plano}</span>
                  </div>
                </div>
                <ActiveBadge active={subscription.ativo} />
                <p className="text-secondary small mt-3 mb-0">Renovação em {subscription.renovacao}</p>
              </div>

              <div className="cfg-sub__price">
                <p className="mb-1">
                  <span className="cfg-sub__value">{formatBRL(subscription.valor)}</span>
                  <span className="text-secondary">/mês</span>
                </p>
                <p className="text-secondary small mb-3">{subscription.descricao}</p>
                {/* TODO: levar para a gestão da assinatura quando existir */}
                <button type="button" className="st-new cfg-sub__btn">Gerenciar Assinatura</button>
              </div>
            </div>
          </SettingsCard>
        </div>

        {/* Segurança */}
        <div className="col-12">
          <SettingsCard icon={<FaLock />} title="Segurança">
            {/* TODO: ligar à tela de troca de senha quando existir */}
            <div className="cfg-row">
              <span className="cfg-row__icon"><FaKey /></span>
              <div className="cfg-row__text">
                <span className="cfg-row__title">Alterar senha</span>
                <span className="cfg-row__desc">Atualize sua senha regularmente para manter sua conta segura</span>
              </div>
              <button type="button" className="cfg-outline-btn cfg-row__btn">Alterar</button>
            </div>
          </SettingsCard>
        </div>
      </div>

      <div className="cfg-actions">
        {salvo && (
          <span className="cfg-saved" role="status">
            <FaRegCheckCircle /> Alterações salvas
          </span>
        )}
        <button type="submit" className="st-new cfg-save">Salvar Alterações</button>
      </div>
    </form>
  );
}
