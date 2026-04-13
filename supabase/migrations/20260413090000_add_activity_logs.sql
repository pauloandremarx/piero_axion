create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  request_kind text not null check (request_kind in ('GET', 'POST')),
  category text not null check (category in ('navigation', 'checkout', 'admin', 'profile', 'newsletter', 'system')),
  action_name text not null,
  status text not null check (status in ('success', 'error')),
  path text,
  referrer_path text,
  resource text,
  message text,
  duration_ms integer check (duration_ms is null or duration_ms >= 0),
  session_id text not null,
  visitor_id text not null,
  user_id uuid references auth.users (id) on delete set null,
  customer_email text,
  customer_name text,
  order_id uuid references public.orders (id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  occurred_at timestamp with time zone not null default timezone('utc'::text, now()),
  created_at timestamp with time zone not null default timezone('utc'::text, now())
);

create index if not exists activity_logs_occurred_at_idx on public.activity_logs (occurred_at desc);
create index if not exists activity_logs_user_id_idx on public.activity_logs (user_id);
create index if not exists activity_logs_session_id_idx on public.activity_logs (session_id);
create index if not exists activity_logs_customer_email_idx on public.activity_logs (customer_email);
create index if not exists activity_logs_request_kind_idx on public.activity_logs (request_kind, status);
create index if not exists activity_logs_order_id_idx on public.activity_logs (order_id);

alter table public.activity_logs enable row level security;

drop policy if exists "activity_logs_select_admin_only" on public.activity_logs;
create policy "activity_logs_select_admin_only"
on public.activity_logs
for select
using (public.is_admin(auth.uid()));

drop policy if exists "activity_logs_insert_public" on public.activity_logs;
create policy "activity_logs_insert_public"
on public.activity_logs
for insert
to anon, authenticated
with check (
  user_id is null
  or user_id = auth.uid()
  or public.is_admin(auth.uid())
);
