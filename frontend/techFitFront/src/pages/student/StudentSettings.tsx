// Aluno — "Configurações": dados pessoais e foto, troca de senha e exclusão da conta.
// Já integrada com a API (rotas /api/profile do backend).
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import SettingsCard from "../../components/settings/SettingsCard";
import SettingsField from "../../components/settings/SettingsField";
import { useAuthUser, useSetAuthUser } from "../../hooks/useAuthUser";
import { apiDelete, apiPost, apiPut, clearToken } from "../../services/api";
import { initials, maskCellPhone } from "../../utils/format";
import type { ApiErrorResponse } from "../../types/Api";
import type { AuthUser } from "../../types/AuthUser";
import "../../styles/Settings.css";

import { FaRegUser, FaRegEnvelope, FaPhoneAlt, FaLock, FaKey, FaTrashAlt, FaRegCheckCircle, FaExclamationTriangle } from "react-icons/fa";

/** Resposta das rotas /profile (Laravel Resource: { data: {...} }) */
interface ProfileResponse {
  data: AuthUser;
}

type Erros = Record<string, string[]>;

/** Primeira mensagem de erro de um campo */
const erroDe = (erros: Erros, campo: string) => erros[campo]?.[0];

export default function StudentSettings() {
  const user = useAuthUser();
  const setUser = useSetAuthUser();
  const navigate = useNavigate();

  // ---------- dados pessoais ----------
  // o PrivateRoute só renderiza a página depois de carregar o /me, então o usuário já está aqui
  const [nome, setNome] = useState(() => user?.name ?? "");
  const [email, setEmail] = useState(() => user?.email ?? "");
  const [telefone, setTelefone] = useState(() => maskCellPhone(user?.cell_phone ?? ""));
  const [errosDados, setErrosDados] = useState<Erros>({});
  const [salvando, setSalvando] = useState(false);
  const [salvo, setSalvo] = useState(false);

  // ---------- foto ----------
  const fileInput = useRef<HTMLInputElement>(null);
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [erroFoto, setErroFoto] = useState("");

  // ---------- senha ----------
  const [senhaAberta, setSenhaAberta] = useState(false);
  const [senha, setSenha] = useState({ current_password: "", password: "", password_confirmation: "" });
  const [errosSenha, setErrosSenha] = useState<Erros>({});
  const [senhaOk, setSenhaOk] = useState(false);

  // ---------- excluir conta ----------
  const [excluirAberto, setExcluirAberto] = useState(false);
  const [senhaExclusao, setSenhaExclusao] = useState("");
  const [erroExclusao, setErroExclusao] = useState("");

  // esconde os avisos de sucesso depois de alguns segundos
  useEffect(() => {
    if (!salvo && !senhaOk) return;
    const t = setTimeout(() => {
      setSalvo(false);
      setSenhaOk(false);
    }, 4000);
    return () => clearTimeout(t);
  }, [salvo, senhaOk]);

  /** atualiza o usuário em memória (Topbar mostra o novo nome/foto na hora) */
  function aplicarPerfil(perfil: AuthUser) {
    if (user) setUser({ ...user, ...perfil });
  }

  async function salvarDados(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErrosDados({});
    try {
      const res = await apiPut<ProfileResponse>("/profile", { name: nome, email, cell_phone: telefone });
      aplicarPerfil(res.data);
      setSalvo(true);
    } catch (err) {
      setErrosDados((err as ApiErrorResponse).errors ?? { geral: [(err as ApiErrorResponse).message ?? "Erro ao salvar."] });
    } finally {
      setSalvando(false);
    }
  }

  async function enviarFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = ""; // permite escolher o mesmo arquivo de novo
    if (!arquivo) return;

    const form = new FormData();
    form.append("photo", arquivo);
    setEnviandoFoto(true);
    setErroFoto("");
    try {
      aplicarPerfil((await apiPost<ProfileResponse>("/profile/photo", form)).data);
    } catch (err) {
      setErroFoto(erroDe((err as ApiErrorResponse).errors ?? {}, "photo") ?? "Não foi possível enviar a foto.");
    } finally {
      setEnviandoFoto(false);
    }
  }

  async function removerFoto() {
    setEnviandoFoto(true);
    try {
      aplicarPerfil((await apiDelete<ProfileResponse>("/profile/photo")).data);
    } finally {
      setEnviandoFoto(false);
    }
  }

  async function trocarSenha(e: React.FormEvent) {
    e.preventDefault();
    setErrosSenha({});
    try {
      await apiPut("/profile/password", senha);
      setSenha({ current_password: "", password: "", password_confirmation: "" });
      setSenhaAberta(false);
      setSenhaOk(true);
    } catch (err) {
      setErrosSenha((err as ApiErrorResponse).errors ?? {});
    }
  }

  async function excluirConta(e: React.FormEvent) {
    e.preventDefault();
    setErroExclusao("");
    try {
      await apiDelete("/profile", { password: senhaExclusao });
      clearToken();
      navigate("/", { replace: true });
    } catch (err) {
      setErroExclusao(erroDe((err as ApiErrorResponse).errors ?? {}, "password") ?? "Não foi possível excluir a conta.");
    }
  }

  /** campo de senha do formulário inline */
  function campoSenha(campo: keyof typeof senha, label: string, autoComplete: string) {
    const erro = erroDe(errosSenha, campo);
    return (
      <div className="col-12 col-md-4">
        <label htmlFor={`senha-${campo}`} className="form-label small text-secondary mb-1">{label}</label>
        <input
          id={`senha-${campo}`}
          type="password"
          autoComplete={autoComplete}
          className={`form-control${erro ? " is-invalid" : ""}`}
          value={senha[campo]}
          onChange={(e) => setSenha((s) => ({ ...s, [campo]: e.target.value }))}
        />
        {erro && <div className="invalid-feedback">{erro}</div>}
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Configurações" subtitle="Gerencie seus dados e a segurança da sua conta" />

      <div className="row g-3">
        {/* Dados pessoais + foto */}
        <div className="col-12">
          <SettingsCard icon={<FaRegUser />} title="Dados Pessoais">
            <form onSubmit={salvarDados} noValidate>
              <div className="cfg-personal">
                <div className="cfg-photo">
                  {user?.avatar_url ? (
                    <img src={user.avatar_url} alt="Foto de perfil" className="cfg-photo__img" />
                  ) : (
                    <span className="cfg-photo__img cfg-photo__initials">{initials(nome || "?")}</span>
                  )}
                  <div className="cfg-photo__actions">
                    <button type="button" className="cfg-outline-btn" onClick={() => fileInput.current?.click()} disabled={enviandoFoto}>
                      {enviandoFoto ? "Enviando..." : "Alterar Foto"}
                    </button>
                  </div>
                  {user?.avatar_url && (
                    <button type="button" className="cfg-link-btn" onClick={removerFoto} disabled={enviandoFoto}>
                      Remover foto
                    </button>
                  )}
                  {erroFoto && <span className="cfg-field__error text-center">{erroFoto}</span>}
                  <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={enviarFoto} />
                </div>

                <div className="cfg-fields">
                  <SettingsField id="cfg-nome" icon={<FaRegUser />} label="Nome" value={nome} onChange={setNome} error={erroDe(errosDados, "name")} autoComplete="name" />
                  <SettingsField id="cfg-email" icon={<FaRegEnvelope />} label="E-mail" type="email" value={email} onChange={setEmail} error={erroDe(errosDados, "email")} autoComplete="email" />
                  <SettingsField
                    id="cfg-telefone"
                    icon={<FaPhoneAlt />}
                    label="Celular"
                    type="tel"
                    placeholder="(00)00000-0000"
                    value={telefone}
                    onChange={(v) => setTelefone(maskCellPhone(v))}
                    error={erroDe(errosDados, "cell_phone")}
                    autoComplete="tel"
                  />
                </div>
              </div>

              <div className="cfg-actions">
                {salvo && (
                  <span className="cfg-saved" role="status">
                    <FaRegCheckCircle /> Alterações salvas
                  </span>
                )}
                {errosDados.geral && <span className="cfg-field__error">{errosDados.geral[0]}</span>}
                <button type="submit" className="st-new cfg-save" disabled={salvando}>
                  {salvando ? "Salvando..." : "Salvar Alterações"}
                </button>
              </div>
            </form>
          </SettingsCard>
        </div>

        {/* Segurança */}
        <div className="col-12">
          <SettingsCard icon={<FaLock />} title="Segurança">
            <div className="cfg-row">
              <span className="cfg-row__icon"><FaKey /></span>
              <div className="cfg-row__text">
                <span className="cfg-row__title">Alterar senha</span>
                <span className="cfg-row__desc">
                  {senhaOk ? "Senha alterada com sucesso." : "Ao trocar a senha, os outros dispositivos conectados são desconectados."}
                </span>
              </div>
              {!senhaAberta && (
                <button type="button" className="cfg-outline-btn cfg-row__btn" onClick={() => setSenhaAberta(true)}>Alterar</button>
              )}
            </div>
            {senhaAberta && (
              <form className="cfg-inline-form" onSubmit={trocarSenha} noValidate>
                <div className="row g-3">
                  {campoSenha("current_password", "Senha atual", "current-password")}
                  {campoSenha("password", "Nova senha", "new-password")}
                  {campoSenha("password_confirmation", "Confirmar nova senha", "new-password")}
                </div>
                <div className="d-flex flex-column flex-sm-row justify-content-end gap-2 mt-3">
                  <button type="button" className="cfg-outline-btn" onClick={() => { setSenhaAberta(false); setErrosSenha({}); }}>Cancelar</button>
                  <button type="submit" className="st-new">Salvar senha</button>
                </div>
              </form>
            )}

            <div className="cfg-row">
              <span className="cfg-row__icon text-danger"><FaTrashAlt /></span>
              <div className="cfg-row__text">
                <span className="cfg-row__title">Excluir conta</span>
                <span className="cfg-row__desc">Apaga sua conta, seus treinos e sua ficha. Essa ação não pode ser desfeita.</span>
              </div>
              {!excluirAberto && (
                <button type="button" className="cfg-danger-btn cfg-row__btn" onClick={() => setExcluirAberto(true)}>Excluir</button>
              )}
            </div>
            {excluirAberto && (
              <form className="cfg-inline-form" onSubmit={excluirConta} noValidate>
                <p className="small mb-2 d-flex align-items-center gap-2 text-danger">
                  <FaExclamationTriangle /> Para confirmar, digite sua senha.
                </p>
                <input
                  type="password"
                  autoComplete="current-password"
                  aria-label="Senha para confirmar a exclusão"
                  className={`form-control${erroExclusao ? " is-invalid" : ""}`}
                  value={senhaExclusao}
                  onChange={(e) => setSenhaExclusao(e.target.value)}
                />
                {erroExclusao && <div className="invalid-feedback">{erroExclusao}</div>}
                <div className="d-flex flex-column flex-sm-row justify-content-end gap-2 mt-3">
                  <button type="button" className="cfg-outline-btn" onClick={() => { setExcluirAberto(false); setSenhaExclusao(""); setErroExclusao(""); }}>Cancelar</button>
                  <button type="submit" className="cfg-danger-btn cfg-danger-btn--solid" disabled={!senhaExclusao}>Excluir minha conta</button>
                </div>
              </form>
            )}
          </SettingsCard>
        </div>
      </div>
    </>
  );
}
