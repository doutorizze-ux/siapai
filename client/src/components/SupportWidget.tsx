import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, MessageCircle, SendHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

type PublicConversationAccess = { conversationId: number; clientToken: string };
const STORAGE_KEY = "siapai.support.conversation.v1";

const QUICK_QUESTIONS = [
  "Como funciona a instalação no PC?",
  "Qual a diferença entre Semestral e Anual?",
  "Preciso liberar minha licença em outro PC",
];

function readAccess(): PublicConversationAccess | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PublicConversationAccess;
    return Number.isInteger(parsed.conversationId) && typeof parsed.clientToken === "string" ? parsed : null;
  } catch {
    return null;
  }
}

function persistAccess(access: PublicConversationAccess) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(access));
}

export function SupportWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [access, setAccess] = useState<PublicConversationAccess | null>(() => (typeof window === "undefined" ? null : readAccess()));
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const messageInputRef = useRef<HTMLTextAreaElement | null>(null);

  const utils = trpc.useUtils();
  const conversation = trpc.support.getPublicConversation.useQuery(access as PublicConversationAccess, {
    enabled: Boolean(access),
    refetchInterval: isOpen ? 7_000 : false,
    refetchOnWindowFocus: true,
  });
  const createConversation = trpc.support.createConversation.useMutation();
  const sendMessage = trpc.support.sendPublicMessage.useMutation();

  const messages = useMemo(() => conversation.data?.messages ?? [], [conversation.data?.messages]);

  useEffect(() => {
    if (conversation.error) {
      window.localStorage.removeItem(STORAGE_KEY);
      setAccess(null);
    }
  }, [conversation.error]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, messages.length]);

  const submit = async (event?: React.FormEvent) => {
    event?.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage) return;

    try {
      if (!access) {
        const trimmedName = name.trim();
        if (trimmedName.length < 2) {
          toast.error("Digite seu nome para iniciarmos o atendimento.");
          nameInputRef.current?.focus();
          return;
        }
        const created = await createConversation.mutateAsync({
          clientName: trimmedName,
          clientEmail: "",
          body: trimmedMessage,
        });
        const nextAccess = { conversationId: created.conversationId, clientToken: created.clientToken };
        persistAccess(nextAccess);
        setAccess(nextAccess);
      } else {
        await sendMessage.mutateAsync({ ...access, body: trimmedMessage });
      }
      setMessage("");
      await utils.support.getPublicConversation.invalidate();
    } catch (error) {
      toast.error((error as Error).message || "Não foi possível enviar sua mensagem.");
    }
  };

  const handleQuickQuestion = (text: string) => {
    setMessage(text);
    if (!access && name.trim().length < 2) {
      nameInputRef.current?.focus();
    } else {
      messageInputRef.current?.focus();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!sending && message.trim()) {
        void submit();
      }
    }
  };

  const sending = createConversation.isPending || sendMessage.isPending;
  const isClosed = conversation.data?.status === "closed";

  const startNewConversation = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setAccess(null);
    setMessage("");
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end sm:bottom-6 sm:right-6">
      {isOpen && (
        <section
          id="support-widget"
          aria-label="Atendimento Educa-IA"
          className="mb-3 flex h-[min(540px,calc(100vh-6.5rem))] w-[calc(100vw-2rem)] max-w-[372px] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_60px_rgba(7,13,25,0.28)]"
        >
          <header className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#070d19] via-[#0c182c] to-[#0f2538] px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <img
                  src="/images/educaia-logo.png"
                  alt="Educa-IA"
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-xl ring-1 ring-emerald-400/40"
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0c182c] bg-emerald-400"
                />
              </div>
              <div>
                <p className="font-display text-sm font-bold leading-tight text-white">
                  Atendimento Educa-IA
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Online · Respondemos por aqui
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Fechar atendimento"
              className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-slate-50/90 p-3.5">
            {!access ? (
              <div className="space-y-3">
                <div className="max-w-[92%] rounded-2xl rounded-tl-md border border-slate-200/80 bg-white px-3.5 py-3 text-sm leading-relaxed text-slate-700 shadow-xs">
                  <p className="font-semibold text-slate-900">Olá! Como podemos ajudar?</p>
                  <p className="mt-1 text-[13px] text-slate-600">
                    Informe apenas seu nome abaixo e envie sua dúvida — nossa equipe responde direto nesta janela.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="px-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Dúvidas frequentes
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleQuickQuestion(q)}
                        className="rounded-full border border-emerald-600/25 bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-900"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : conversation.isLoading ? (
              <div className="flex items-center justify-center py-12 text-sm text-slate-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-emerald-600" />
                Carregando conversa…
              </div>
            ) : (
              messages.map((item) => (
                <div
                  key={item.id}
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-sm shadow-xs ${
                    item.sender === "customer"
                      ? "ml-auto rounded-br-md bg-[#0b1729] text-white"
                      : "rounded-bl-md border border-slate-200/90 bg-white text-slate-800"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words leading-relaxed">{item.body}</p>
                  <p
                    className={`mt-1 text-[10px] ${
                      item.sender === "customer" ? "text-slate-300" : "text-slate-400"
                    }`}
                  >
                    {item.sender === "customer" ? "Você" : "Equipe Educa-IA"} ·{" "}
                    {new Date(item.createdAt).toLocaleTimeString("pt-BR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {isClosed ? (
            <div className="space-y-2.5 border-t border-slate-200 bg-slate-50 p-3.5 text-center">
              <p className="text-xs font-medium text-slate-600">
                Este atendimento foi finalizado pela equipe. Precisa de mais alguma ajuda?
              </p>
              <Button
                type="button"
                size="sm"
                onClick={startNewConversation}
                className="w-full rounded-xl bg-[#0b1729] text-white hover:bg-[#132542]"
              >
                Iniciar nova conversa
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-2 border-t border-slate-200 bg-white p-3">
              {!access && (
                <Input
                  ref={nameInputRef}
                  id="support-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={120}
                  placeholder="Seu nome"
                  aria-label="Seu nome"
                  className="h-9 rounded-xl border-slate-200 bg-slate-50/70 text-sm focus-visible:bg-white"
                />
              )}

              <div className="flex items-end gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-1.5 focus-within:border-emerald-500/60 focus-within:bg-white">
                <textarea
                  ref={messageInputRef}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  onKeyDown={handleKeyDown}
                  maxLength={2_000}
                  rows={2}
                  placeholder={access ? "Escreva sua mensagem…" : "Digite sua dúvida aqui…"}
                  aria-label="Mensagem de suporte"
                  className="min-h-[42px] max-h-28 flex-1 resize-none bg-transparent px-2 py-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
                <Button
                  type="submit"
                  size="icon"
                  aria-label="Enviar mensagem"
                  className="h-9 w-9 shrink-0 rounded-lg bg-emerald-500 text-[#05131b] hover:bg-emerald-400 disabled:opacity-45"
                  disabled={sending || !message.trim()}
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <SendHorizontal className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </form>
          )}
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-expanded={isOpen}
        aria-controls="support-widget"
        aria-label={isOpen ? "Fechar atendimento" : "Abrir chat de atendimento Educa-IA"}
        className="group relative inline-flex h-14 items-center gap-2.5 rounded-full border border-emerald-300/40 bg-gradient-to-r from-[#0b1729] to-[#0f293d] pl-4 pr-5 text-sm font-bold text-white shadow-[0_14px_34px_rgba(7,13,25,0.42)] transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300/75 hover:shadow-[0_18px_40px_rgba(16,212,142,0.28)]"
      >
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 text-[#05131b] shadow-inner">
          {isOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <MessageCircle className="h-5 w-5 fill-current" />
          )}
          {!isOpen && (
            <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-[#0b1729] bg-emerald-400" />
            </span>
          )}
        </span>
        <span className="hidden sm:inline tracking-tight">
          {isOpen ? "Fechar" : "Atendimento"}
        </span>
      </button>
    </div>
  );
}
