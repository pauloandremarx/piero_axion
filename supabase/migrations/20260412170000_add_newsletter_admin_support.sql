create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text,
  source text not null default 'site',
  created_at timestamp with time zone not null default timezone('utc'::text, now())
);

insert into public.newsletter_subscribers (email, full_name, source)
values
  ('atelier@pieroaxiom.com', 'Atelier Piero Axiom', 'seed'),
  ('cliente.sp@pieroaxiom.com', 'Cliente Sao Paulo', 'seed'),
  ('cliente.rj@pieroaxiom.com', 'Cliente Rio de Janeiro', 'seed'),
  ('cliente.bh@pieroaxiom.com', 'Cliente Belo Horizonte', 'seed')
on conflict (email) do nothing;

drop function if exists public.admin_dashboard_summary();
create function public.admin_dashboard_summary()
returns table (
  total_sales numeric,
  total_orders bigint,
  average_ticket numeric,
  registered_users bigint,
  total_products bigint,
  low_stock_products bigint,
  newsletter_leads bigint
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Acesso negado';
  end if;

  return query
  select
    coalesce(sum(o.total_amount) filter (where o.status = 'paid'), 0) as total_sales,
    count(*) filter (where o.status = 'paid') as total_orders,
    coalesce(avg(o.total_amount) filter (where o.status = 'paid'), 0) as average_ticket,
    (select count(*) from public.profiles) as registered_users,
    (select count(*) from public.products) as total_products,
    (select count(*) from public.products where stock <= 5) as low_stock_products,
    (select count(*) from public.newsletter_subscribers) as newsletter_leads
  from public.orders o;
end;
$$;

alter table public.newsletter_subscribers enable row level security;

drop policy if exists "newsletter_select_admin_only" on public.newsletter_subscribers;
create policy "newsletter_select_admin_only"
on public.newsletter_subscribers
for select
to authenticated
using (public.is_admin(auth.uid()));

drop policy if exists "newsletter_insert_public" on public.newsletter_subscribers;
create policy "newsletter_insert_public"
on public.newsletter_subscribers
for insert
to anon, authenticated
with check (true);
