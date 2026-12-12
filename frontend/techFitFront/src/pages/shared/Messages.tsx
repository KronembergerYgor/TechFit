// "Mensagens" — chat em tempo real entre aluno e personal (mesma tela para os dois perfis).
// REST para histórico/envio (services/chatApi.ts) + WebSocket para receber na hora (hooks/useChannel.ts).
// URL: ?c=<conversa> abre uma conversa; ?com=<usuário> abre/cria a conversa com essa pessoa.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import Panel from "../../components/ui/Panel";
import Avatar from "../../components/ui/Avatar";
import LoadState from "../../components/ui/LoadState";
import { useAuthUser } from "../../hooks/useAuthUser";
import { useApiData } from "../../hooks/useApiData";
import { useChannel } from "../../hooks/useChannel";
import { useConnectionState } from "../../hooks/useConnectionState";
import { getContacts, getConversations, getMessages, markAsRead, openConversation, sendMessage } from "../../services/chatApi";
import type { ChatMessage, Conversation } from "../../types/chat";
import type { ApiErrorResponse } from "../../types/Api";
import "../../styles/Chat.css";

import { FaArrowLeft, FaPaperPlane, FaCheckDouble, FaCheck, FaRegComments } from "react-icons/fa";

/** avisa o contador de não lidas do menu para recarregar (ver hooks/useUnreadMessages.ts) */
const CHAT_READ_EVENT = "techfit:chat-read";

const hora = (iso: string) => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

/** "Hoje", "Ontem" ou "12/12/2026" (separador de dias no chat) */
function rotuloDia(iso: string) {
  const d = new Date(iso);
  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);
  if (d.toDateString() === hoje.toDateString()) return "Hoje";
  if (d.toDateString() === ontem.toDateString()) return "Ontem";
  return d.toLocaleDateString("pt-BR");
}

/** horário curto na lista de conversas: hora se for hoje, senão a data */
function quando(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toDateString() === new Date().toDateString() ? hora(iso) : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

// ---------------------------------------------------------------------------------------------
// Conversa aberta
// ---------------------------------------------------------------------------------------------
interface ThreadProps {
  conversa: Conversation;
  meuId: number;
  onBack: () => void;
  /** avisa a lista de conversas sobre a última mensagem (enviada ou recebida) */
  onLastMessage: (m: ChatMessage) => void;
  /** a conversa foi lida (zera o contador dela) */
  onRead: () => void;
}

function Thread({ conversa, meuId, onBack, onLastMessage, onRead }: ThreadProps) {
  const [mensagens, setMensagens] = useState<ChatMessage[]>([]);
  const [temMais, setTemMais] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState("");

  const lista = useRef<HTMLDivElement>(null);
  const rolarParaFim = useRef(true); // depois de carregar/enviar/receber, desce até a última mensagem
  const alturaAntes = useRef<number | null>(null); // para manter a posição ao carregar mensagens antigas

  function marcarLida() {
    markAsRead(conversa.id)
      .then(() => {
        onRead();
        window.dispatchEvent(new Event(CHAT_READ_EVENT));
      })
      .catch(() => {});
  }

  // carrega as últimas mensagens (o componente é recriado a cada conversa — ver key no pai)
  useEffect(() => {
    getMessages(conversa.id)
      .then((r) => {
        setMensagens(r.data);
        setTemMais(r.has_more);
        rolarParaFim.current = true;
      })
      .catch((e: ApiErrorResponse) => setErro(e?.message || "Não foi possível carregar as mensagens."))
      .finally(() => setCarregando(false));
    marcarLida();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao abrir a conversa
  }, []);

  // posição da rolagem depois que a lista muda
  useLayoutEffect(() => {
    const el = lista.current;
    if (!el) return;
    if (alturaAntes.current !== null) {
      el.scrollTop = el.scrollHeight - alturaAntes.current; // carregou antigas: mantém onde estava
      alturaAntes.current = null;
    } else if (rolarParaFim.current) {
      el.scrollTop = el.scrollHeight;
      rolarParaFim.current = false;
    }
  }, [mensagens]);

  /** adiciona sem duplicar (a mensagem pode chegar pela resposta do POST e pelo WebSocket) */
  function adicionar(m: ChatMessage) {
    setMensagens((atual) => (atual.some((x) => x.id === m.id) ? atual : [...atual, m]));
    rolarParaFim.current = true;
    onLastMessage(m);
  }

  // tempo real: mensagens novas e confirmação de leitura nesta conversa
  useChannel(`conversation.${conversa.id}`, {
    "message.sent": (m: ChatMessage) => {
      adicionar(m);
      if (m.sender_id !== meuId) marcarLida();
    },
    "messages.read": (e: { reader_id: number; read_at: string }) => {
      if (e.reader_id === meuId) return;
      setMensagens((atual) => atual.map((m) => (m.sender_id === meuId && !m.read_at ? { ...m, read_at: e.read_at } : m)));
    },
  });

  async function carregarAnteriores() {
    if (!mensagens.length) return;
    alturaAntes.current = lista.current?.scrollHeight ?? null;
    try {
      const r = await getMessages(conversa.id, mensagens[0].id);
      setMensagens((atual) => [...r.data, ...atual]);
      setTemMais(r.has_more);
    } catch {
      alturaAntes.current = null;
    }
  }

  async function enviar(e?: React.FormEvent) {
    e?.preventDefault();
    const corpo = texto.trim();
    if (!corpo || enviando) return;
    setEnviando(true);
    setErroEnvio("");
    try {
      adicionar(await sendMessage(conversa.id, corpo));
      setTexto("");
    } catch (err) {
      const api = err as ApiErrorResponse;
      setErroEnvio(api.errors?.body?.[0] || api.message || "Não foi possível enviar.");
    } finally {
      setEnviando(false);
    }
  }

  const ultimaMinhaId = [...mensagens].reverse().find((m) => m.sender_id === meuId)?.id;

  return (
    <div className="ch-thread">
      <div className="ch-thread__head">
        <button type="button" className="st-more ch-back" onClick={onBack} aria-label="Voltar para as conversas">
          <FaArrowLeft />
        </button>
        <Avatar name={conversa.participant.name} />
        <div className="d-flex flex-column min-w-0">
          <span className="fw-semibold text-truncate">{conversa.participant.name}</span>
          <span className="text-secondary small">{conversa.participant.profile === "personal" ? "Personal trainer" : "Aluno"}</span>
        </div>
      </div>

      <div className="ch-messages" ref={lista} aria-live="polite">
        {carregando ? (
          <p className="text-secondary text-center small my-auto">Carregando mensagens...</p>
        ) : erro ? (
          <p className="text-danger text-center small my-auto">{erro}</p>
        ) : mensagens.length === 0 ? (
          <p className="text-secondary text-center small my-auto">Nenhuma mensagem ainda. Diga um oi!</p>
        ) : (
          <>
            {temMais && (
              <button type="button" className="ch-older" onClick={carregarAnteriores}>
                Carregar mensagens anteriores
              </button>
            )}
            {mensagens.map((m, i) => {
              const minha = m.sender_id === meuId;
              const novoDia = i === 0 || rotuloDia(mensagens[i - 1].created_at) !== rotuloDia(m.created_at);
              return (
                <div key={m.id} className="d-contents">
                  {novoDia && <div className="ch-day"><span>{rotuloDia(m.created_at)}</span></div>}
                  <div className={`ch-bubble${minha ? " ch-bubble--mine" : ""}`}>
                    <span className="ch-bubble__text">{m.body}</span>
                    <span className="ch-bubble__meta">
                      {hora(m.created_at)}
                      {minha && m.id === ultimaMinhaId && (
                        <span className="ms-1" title={m.read_at ? "Lida" : "Enviada"}>
                          {m.read_at ? <FaCheckDouble className="ch-read" /> : <FaCheck />}
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      <form className="ch-compose" onSubmit={enviar}>
        {erroEnvio && <span className="ch-compose__error" role="alert">{erroEnvio}</span>}
        <textarea
          className="form-control ch-compose__input"
          placeholder="Escreva uma mensagem..."
          rows={1}
          maxLength={2000}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            // Enter envia; Shift+Enter quebra a linha
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void enviar();
            }
          }}
          aria-label="Mensagem"
        />
        <button type="submit" className="st-new ch-compose__send" disabled={!texto.trim() || enviando} aria-label="Enviar">
          <FaPaperPlane />
        </button>
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Página
// ---------------------------------------------------------------------------------------------
export default function Messages() {
  const user = useAuthUser();
  const meuId = user?.id ?? 0;
  const conexao = useConnectionState();
  const [params, setParams] = useSearchParams();
  const selecionadaId = Number(params.get("c")) || null;
  const comUsuario = Number(params.get("com")) || null;

  const conversas = useApiData(getConversations);
  const contatos = useApiData(getContacts);
  const [abrindo, setAbrindo] = useState(false);

  const lista = conversas.data ?? [];
  const selecionada = lista.find((c) => c.id === selecionadaId) ?? null;
  const semConversa = (contatos.data ?? []).filter((c) => !lista.some((conv) => conv.participant.id === c.id));

  /** abre (criando se preciso) a conversa com um contato */
  async function iniciar(participanteId: number) {
    setAbrindo(true);
    try {
      const conversa = await openConversation(participanteId);
      conversas.setData((atual) => (atual?.some((c) => c.id === conversa.id) ? atual : [conversa, ...(atual ?? [])]));
      setParams({ c: String(conversa.id) }, { replace: true });
    } finally {
      setAbrindo(false);
    }
  }

  // ?com=<usuário>: veio de outra tela pedindo para conversar com alguém
  useEffect(() => {
    if (comUsuario) void iniciar(comUsuario);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só quando o parâmetro muda
  }, [comUsuario]);

  /** atualiza a última mensagem da conversa e a leva para o topo da lista */
  function atualizarUltima(m: ChatMessage, contarComoNaoLida: boolean) {
    conversas.setData((atual) => {
      if (!atual) return atual;
      const alvo = atual.find((c) => c.id === m.conversation_id);
      if (!alvo) {
        conversas.reload(); // conversa nova que ainda não estava na lista
        return atual;
      }
      const atualizada = {
        ...alvo,
        last_message: m,
        last_message_at: m.created_at,
        unread_count: contarComoNaoLida ? alvo.unread_count + 1 : alvo.unread_count,
      };
      return [atualizada, ...atual.filter((c) => c.id !== alvo.id)];
    });
  }

  // tempo real: mensagens novas em qualquer conversa (lista + contador)
  useChannel(meuId ? `user.${meuId}` : null, {
    "message.sent": (m: ChatMessage) => atualizarUltima(m, m.conversation_id !== selecionadaId),
  });

  return (
    <>
      <PageHeader title="Mensagens" subtitle="Converse com seus personais e alunos" />

      {conexao !== "connected" && conexao !== "connecting" && conexao !== "initialized" && (
        <div className="ch-offline" role="status">
          Sem conexão em tempo real. As mensagens continuam sendo enviadas; as novas aparecem ao recarregar a página.
        </div>
      )}

      {conversas.loading && !conversas.data ? (
        <LoadState loading error={null} label="Carregando conversas..." />
      ) : conversas.error ? (
        <LoadState loading={false} error={conversas.error} onRetry={conversas.reload} />
      ) : (
        <Panel className={`ch-layout${selecionada ? " ch-layout--open" : ""}`}>
          {/* Lista de conversas */}
          <aside className="ch-list">
            {lista.length === 0 && semConversa.length === 0 && (
              <div className="p-4 text-center text-secondary small">
                <FaRegComments size={28} className="mb-2" />
                <p className="mb-0">Você poderá conversar aqui com quem tiver vínculo ativo com você.</p>
              </div>
            )}

            {lista.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`ch-item${c.id === selecionadaId ? " ch-item--active" : ""}`}
                onClick={() => setParams({ c: String(c.id) }, { replace: true })}
              >
                <Avatar name={c.participant.name} />
                <span className="ch-item__body">
                  <span className="ch-item__top">
                    <span className="fw-semibold text-truncate">{c.participant.name}</span>
                    <span className="ch-item__time">{quando(c.last_message_at)}</span>
                  </span>
                  <span className="ch-item__bottom">
                    <span className="text-secondary small text-truncate">
                      {c.last_message ? `${c.last_message.sender_id === meuId ? "Você: " : ""}${c.last_message.body}` : "Nenhuma mensagem ainda"}
                    </span>
                    {c.unread_count > 0 && <span className="ch-badge">{c.unread_count > 99 ? "99+" : c.unread_count}</span>}
                  </span>
                </span>
              </button>
            ))}

            {semConversa.length > 0 && (
              <>
                <p className="ch-list__title">Iniciar conversa</p>
                {semConversa.map((c) => (
                  <button key={c.id} type="button" className="ch-item" onClick={() => iniciar(c.id)} disabled={abrindo}>
                    <Avatar name={c.name} />
                    <span className="ch-item__body">
                      <span className="fw-semibold text-truncate">{c.name}</span>
                      <span className="text-secondary small">{c.profile === "personal" ? "Personal trainer" : "Aluno"}</span>
                    </span>
                  </button>
                ))}
              </>
            )}
          </aside>

          {/* Conversa aberta */}
          <section className="ch-main">
            {selecionada ? (
              <Thread
                key={selecionada.id}
                conversa={selecionada}
                meuId={meuId}
                onBack={() => setParams({}, { replace: true })}
                onLastMessage={(m) => atualizarUltima(m, false)}
                onRead={() =>
                  conversas.setData((atual) => atual?.map((c) => (c.id === selecionada.id ? { ...c, unread_count: 0 } : c)) ?? atual)
                }
              />
            ) : (
              <div className="ch-empty">
                <FaRegComments size={40} />
                <p className="mb-0">Escolha uma conversa para começar.</p>
              </div>
            )}
          </section>
        </Panel>
      )}
    </>
  );
}
