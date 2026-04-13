import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, MessageCircle, Minus, Send, X } from 'lucide-react';
import { chatService } from '@/services/chatService';
import { cn } from '@/utils/cn';
import type { ContactFaqEntry, ContactChatMessage } from '@/types/domain';

const initialMessage: ContactChatMessage = {
  id: 'intro',
  role: 'assistant',
  content:
    'Bem-vinda(o). Estou à disposição para ajudar com pedidos, pagamentos, tamanhos e entrega.',
  createdAt: new Date().toISOString(),
};

const fallbackMessage =
  'Posso ajudar com pedido, entrega, pagamentos, troca ou tamanhos. Se quiser, descreva sua dúvida com mais detalhe.';

function createMessage(role: ContactChatMessage['role'], content: string): ContactChatMessage {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    content,
    createdAt: new Date().toISOString(),
  };
}

function getBestResponse(message: string, entries: ContactFaqEntry[]): string {
  const normalizedMessage = message
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  let bestEntry: ContactFaqEntry | null = null;
  let bestScore = 0;

  for (const entry of entries) {
    const score = entry.keywords.reduce((total, keyword) => {
      const normalizedKeyword = keyword
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

      return normalizedMessage.includes(normalizedKeyword) ? total + 1 : total;
    }, 0);

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  return bestEntry?.response ?? fallbackMessage;
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ContactChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ContactChatMessage[]>([initialMessage]);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const messagesRef = useRef<HTMLDivElement | null>(null);

  const { data } = useQuery({
    queryKey: ['contact-faq-entries'],
    queryFn: () => chatService.getFaqEntries(),
  });

  const faqEntries = useMemo(() => data ?? [], [data]);
  const quickReplies = faqEntries.slice(0, 4);
  const hasStartedConversation = messages.length > 1;
  const showQuickReplies = !hasStartedConversation && quickReplies.length > 0;

  useEffect(() => {
    const container = messagesRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: isOpen ? 'smooth' : 'auto',
    });
  }, [messages, isBotTyping, isOpen]);

  const handleSend = () => {
    const trimmed = inputValue.trim();

    if (!trimmed) {
      return;
    }

    setMessages((current) => [...current, createMessage('user', trimmed)]);
    setInputValue('');
    setIsBotTyping(true);

    window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        createMessage('assistant', getBestResponse(trimmed, faqEntries)),
      ]);
      setIsBotTyping(false);
    }, 320);
  };

  const handleQuickReply = (entry: ContactFaqEntry) => {
    setMessages((current) => [...current, createMessage('user', entry.title)]);
    setIsOpen(true);
    setIsHidden(false);
    setIsBotTyping(true);

    window.setTimeout(() => {
      setMessages((current) => [...current, createMessage('assistant', entry.response)]);
      setIsBotTyping(false);
    }, 280);
  };

  if (isHidden) {
    return (
      <button
        type="button"
        onClick={() => {
          setIsHidden(false);
          setIsOpen(true);
        }}
        className="fixed bottom-3 right-3 z-[115] inline-flex h-9 items-center gap-1.5 border border-noir bg-white px-2.5 text-[8px] uppercase tracking-[0.14em] text-noir shadow-[0_14px_30px_rgba(0,0,0,0.12)] transition hover:bg-noir hover:text-ivory min-[600px]:bottom-5 min-[600px]:right-5 min-[600px]:h-11 min-[600px]:gap-2 min-[600px]:px-4 min-[600px]:text-[10px] min-[600px]:tracking-[0.22em]"
      >
        <MessageCircle className="h-4 w-4" />
        <span>Fale conosco</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-3 right-3 z-[115] flex flex-col items-end min-[600px]:bottom-5 min-[600px]:right-5">
      {!isOpen ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 border border-noir bg-white px-2.5 text-[8px] uppercase tracking-[0.14em] text-noir shadow-[0_14px_30px_rgba(0,0,0,0.12)] transition hover:bg-noir hover:text-ivory min-[600px]:h-11 min-[600px]:gap-2 min-[600px]:px-4 min-[600px]:text-[10px] min-[600px]:tracking-[0.22em]"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Fale conosco</span>
        </button>
      ) : (
        <div className="flex h-[26rem] w-[min(19.5rem,calc(100vw-1.5rem))] flex-col border border-noir bg-[#f4f5f7] shadow-[0_24px_60px_rgba(0,0,0,0.18)] min-[600px]:h-[32rem] min-[600px]:w-[22rem]">
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#363636] bg-noir px-3 text-ivory min-[600px]:h-14 min-[600px]:px-4">
            <div className="flex items-center gap-3">
              <div className="flex h-7 w-7 items-center justify-center border border-white/18 text-[8px] uppercase tracking-[0.18em] min-[600px]:h-8 min-[600px]:w-8 min-[600px]:text-[9px] min-[600px]:tracking-[0.2em]">
                PA
              </div>
              <span className="text-[9px] uppercase tracking-[0.18em] min-[600px]:text-[10px] min-[600px]:tracking-[0.24em]">Fale conosco</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-white/80 transition hover:text-white"
                aria-label="Minimizar chat"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsHidden(true)}
                className="text-white/80 transition hover:text-white"
                aria-label="Fechar chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col">
            <div ref={messagesRef} className="min-h-0 flex-1 overflow-y-auto px-3 py-3 min-[600px]:py-4">
              <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    'flex flex-col',
                    message.role === 'assistant' ? 'items-start' : 'items-end',
                  )}
                >
                  <div
                    className={cn(
                      'max-w-[88%] border px-3 py-2.5 text-[11px] leading-5 min-[600px]:max-w-[85%] min-[600px]:px-4 min-[600px]:py-3 min-[600px]:text-[12px]',
                      message.role === 'assistant'
                        ? 'border-noir bg-noir text-ivory'
                        : 'border-noir/10 bg-white text-noir',
                    )}
                  >
                    {message.content}
                  </div>
                  <span className="mt-2 px-1 text-[9px] uppercase tracking-[0.12em] text-noir/40">
                    {formatTime(message.createdAt)}
                  </span>
                </div>
              ))}
              {isBotTyping ? (
                <div className="flex flex-col items-start">
                    <div className="max-w-[88%] border border-noir bg-noir px-3 py-2.5 text-ivory min-[600px]:max-w-[85%] min-[600px]:px-4 min-[600px]:py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 animate-bounce bg-ivory [animation-delay:-0.2s]" />
                      <span className="h-1.5 w-1.5 animate-bounce bg-ivory [animation-delay:-0.1s]" />
                      <span className="h-1.5 w-1.5 animate-bounce bg-ivory" />
                    </div>
                  </div>
                </div>
              ) : null}
              </div>
            </div>

            {showQuickReplies ? (
              <div className="shrink-0 border-t border-noir/8 bg-[#f4f5f7] px-3 py-3 min-[600px]:py-4">
                <p className="mb-3 text-[9px] uppercase tracking-[0.2em] text-noir/46">
                  Respostas rápidas
                </p>
                <div className="grid gap-2">
                  {quickReplies.map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => handleQuickReply(entry)}
                      className="flex min-h-10 items-center justify-between border border-noir/12 bg-white px-3 py-2 text-left text-[10px] text-noir transition hover:border-noir hover:bg-[#f0f1f3] min-[600px]:min-h-0 min-[600px]:py-3 min-[600px]:text-[12px]"
                    >
                      <span>{entry.title}</span>
                      <ChevronDown className="h-3.5 w-3.5 -rotate-90 text-noir/40" />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="shrink-0 px-3 pb-3 text-[10px] leading-4 text-noir/55 min-[600px]:text-[11px]">
              Ao usar este chat, você concorda com o uso dos dados enviados para retorno do
              atendimento.
            </div>
          </div>

          <div className="shrink-0 border-t border-[#e8eaed] bg-white p-2.5 min-[600px]:p-3">
            <div className="flex items-end gap-2">
              <textarea
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Digite sua mensagem"
                className="h-10 min-h-10 flex-1 resize-none border border-noir/8 bg-[#f4f5f7] px-3 py-3 text-[11px] leading-4 text-noir outline-none transition placeholder:text-noir/32 focus:border-noir min-[600px]:h-[42px] min-[600px]:min-h-[42px] min-[600px]:text-[12px]"
              />
              <button
                type="button"
                onClick={handleSend}
                disabled={!inputValue.trim()}
                className={cn(
                  'flex h-10 w-10 items-center justify-center border transition min-[600px]:h-[42px] min-[600px]:w-[42px]',
                  inputValue.trim()
                    ? 'border-noir bg-noir text-ivory'
                    : 'border-noir/10 bg-noir/10 text-noir/30',
                )}
                aria-label="Enviar mensagem"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
