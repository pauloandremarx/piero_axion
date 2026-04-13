import type { ContactFaqEntry } from '@/types/domain';
import { supabase } from './apiClient';

const fallbackFaqEntries: ContactFaqEntry[] = [
  {
    id: 'faq-entrega',
    title: 'Entrega',
    keywords: ['entrega', 'prazo', 'envio', 'pedido', 'receber'],
    response:
      'Nossos pedidos passam por confirmação e preparação antes do envio. Se quiser, posso orientar sobre prazo estimado e acompanhamento do pedido.',
    sortOrder: 1,
  },
  {
    id: 'faq-trocas',
    title: 'Trocas e devoluções',
    keywords: ['troca', 'devolução', 'devolver', 'tamanho', 'ajuste'],
    response:
      'Posso ajudar com orientações sobre troca de tamanho ou devolução. Se me disser o que precisa, sigo com a melhor instrução para o seu caso.',
    sortOrder: 2,
  },
  {
    id: 'faq-pagamentos',
    title: 'Pagamentos',
    keywords: ['pagamento', 'cartão', 'pix', 'boleto', 'checkout'],
    response:
      'O pagamento é processado em ambiente seguro. Se houve dúvida no checkout ou recusa do cartão, eu posso orientar o próximo passo.',
    sortOrder: 3,
  },
  {
    id: 'faq-tamanhos',
    title: 'Tamanhos',
    keywords: ['medida', 'tamanho', 'caimento', 'servir', 'numeração'],
    response:
      'Se quiser ajuda com tamanho, me diga a peça desejada e a forma como prefere vestir. Posso orientar de forma mais precisa.',
    sortOrder: 4,
  },
  {
    id: 'faq-atendimento',
    title: 'Atendimento',
    keywords: ['atendimento', 'ajuda', 'suporte', 'falar', 'contato'],
    response:
      'Estou aqui para ajudar com produtos, pedidos, tamanhos e pagamento. Se preferir, você pode escrever sua dúvida de forma direta.',
    sortOrder: 5,
  },
];

interface DbContactFaqEntry {
  id: string;
  title: string;
  keywords: string[] | null;
  response: string;
  sort_order: number | null;
}

function normalizeFaqEntry(entry: DbContactFaqEntry): ContactFaqEntry {
  return {
    id: entry.id,
    title: entry.title,
    keywords: entry.keywords ?? [],
    response: entry.response,
    sortOrder: entry.sort_order ?? 0,
  };
}

export const chatService = {
  async getFaqEntries(): Promise<ContactFaqEntry[]> {
    const { data, error } = await supabase
      .from('contact_faq_entries')
      .select('id, title, keywords, response, sort_order')
      .eq('active', true)
      .order('sort_order', { ascending: true });

    if (error) {
      console.error('Erro ao buscar respostas do chat:', error);
      return fallbackFaqEntries;
    }

    if (!data?.length) {
      return fallbackFaqEntries;
    }

    return (data as DbContactFaqEntry[]).map(normalizeFaqEntry);
  },
};
