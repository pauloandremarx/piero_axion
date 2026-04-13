create table if not exists public.contact_faq_entries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  keywords text[] not null default '{}'::text[],
  response text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamp with time zone not null default timezone('utc'::text, now()),
  updated_at timestamp with time zone not null default timezone('utc'::text, now())
);

drop trigger if exists set_contact_faq_entries_updated_at on public.contact_faq_entries;
create trigger set_contact_faq_entries_updated_at
before update on public.contact_faq_entries
for each row
execute function public.touch_updated_at();

alter table public.contact_faq_entries enable row level security;

drop policy if exists "contact_faq_entries_select_active" on public.contact_faq_entries;
create policy "contact_faq_entries_select_active"
on public.contact_faq_entries
for select
using (active = true);

drop policy if exists "contact_faq_entries_admin_manage" on public.contact_faq_entries;
create policy "contact_faq_entries_admin_manage"
on public.contact_faq_entries
for all
to authenticated
using (public.is_admin(auth.uid()))
with check (public.is_admin(auth.uid()));

insert into public.contact_faq_entries (title, keywords, response, sort_order)
values
  (
    'Entrega',
    array['entrega', 'prazo', 'envio', 'pedido', 'receber'],
    'Nossos pedidos passam por confirmação e preparação antes do envio. Se quiser, posso orientar sobre prazo estimado e acompanhamento do pedido.',
    1
  ),
  (
    'Trocas e devoluções',
    array['troca', 'devolução', 'devolver', 'tamanho', 'ajuste'],
    'Posso ajudar com orientações sobre troca de tamanho ou devolução. Se me disser o que precisa, sigo com a melhor instrução para o seu caso.',
    2
  ),
  (
    'Pagamentos',
    array['pagamento', 'cartão', 'pix', 'boleto', 'checkout'],
    'O pagamento é processado em ambiente seguro. Se houve dúvida no checkout ou recusa do cartão, eu posso orientar o próximo passo.',
    3
  ),
  (
    'Tamanhos',
    array['medida', 'tamanho', 'caimento', 'servir', 'numeração'],
    'Se quiser ajuda com tamanho, me diga a peça desejada e a forma como prefere vestir. Posso orientar de forma mais precisa.',
    4
  ),
  (
    'Atendimento',
    array['atendimento', 'ajuda', 'suporte', 'falar', 'contato'],
    'Estou aqui para ajudar com produtos, pedidos, tamanhos e pagamento. Se preferir, você pode escrever sua dúvida de forma direta.',
    5
  )
on conflict do nothing;
