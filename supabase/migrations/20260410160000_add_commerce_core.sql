create extension if not exists pgcrypto;

update products
set category = case
  when coalesce(category, gender) in ('Homem', 'Mulher') then coalesce(category, gender)
  when gender in ('Homem', 'Mulher') then gender
  else 'Homem'
end;

update products
set subcategory = case
  when subcategory in ('Camisa', 'Camisas') then 'Camisa'
  when subcategory in ('Vestido', 'Vestidos') then 'Vestido'
  else 'Chapéu'
end;

alter table products
  add column if not exists image_url text,
  add column if not exists sku text,
  add column if not exists active boolean not null default true,
  add column if not exists featured boolean not null default false,
  add column if not exists exclusive boolean not null default false,
  add column if not exists updated_at timestamp with time zone not null default timezone('utc'::text, now());

update products
set image_url = coalesce(image_url, images[1]);

update products
set sku = coalesce(sku, upper(replace(slug, '-', '_')));

alter table products
  alter column name set not null,
  alter column slug set not null,
  alter column description set default '',
  alter column price type numeric(10, 2) using price::numeric(10, 2),
  alter column category set default 'Homem',
  alter column category set not null,
  alter column subcategory set not null,
  alter column stock set default 0;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'products_category_check'
  ) then
    alter table products
      add constraint products_category_check
      check (category in ('Homem', 'Mulher'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'products_subcategory_check'
  ) then
    alter table products
      add constraint products_subcategory_check
      check (subcategory in ('Camisa', 'Vestido', 'Chapéu'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'products_sku_key'
  ) then
    alter table products
      add constraint products_sku_key unique (sku);
  end if;
end $$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

drop trigger if exists set_products_updated_at on products;
create trigger set_products_updated_at
before update on products
for each row
execute function public.touch_updated_at();

create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  phone text,
  cpf text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamp with time zone not null default timezone('utc'::text, now()),
  updated_at timestamp with time zone not null default timezone('utc'::text, now())
);

insert into profiles (id, email, full_name)
select
  users.id,
  coalesce(users.email, ''),
  coalesce(users.raw_user_meta_data ->> 'full_name', split_part(coalesce(users.email, ''), '@', 1))
from auth.users as users
on conflict (id) do nothing;

drop trigger if exists set_profiles_updated_at on profiles;
create trigger set_profiles_updated_at
before update on profiles
for each row
execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1))
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = case
      when profiles.full_name = '' then excluded.full_name
      else profiles.full_name
    end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

create or replace function public.is_admin(check_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = check_user_id
      and role = 'admin'
  );
$$;

create sequence if not exists order_number_seq start 1000;

create or replace function public.generate_order_number()
returns text
language sql
as $$
  select 'PA' || to_char(timezone('utc'::text, now()), 'YYYYMM') || '-' || lpad(nextval('order_number_seq')::text, 6, '0');
$$;

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default public.generate_order_number(),
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'draft' check (status in ('draft', 'pending_payment', 'paid', 'cancelled', 'refunded')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  currency text not null default 'brl',
  subtotal numeric(10, 2) not null default 0,
  shipping_amount numeric(10, 2) not null default 0,
  total_amount numeric(10, 2) not null default 0,
  stripe_checkout_session_id text,
  stripe_payment_intent_id text,
  customer_snapshot jsonb not null default '{}'::jsonb,
  shipping_address jsonb not null default '{}'::jsonb,
  paid_at timestamp with time zone,
  created_at timestamp with time zone not null default timezone('utc'::text, now()),
  updated_at timestamp with time zone not null default timezone('utc'::text, now())
);

create index if not exists orders_user_id_idx on orders (user_id);
create index if not exists orders_created_at_idx on orders (created_at desc);
create index if not exists orders_stripe_checkout_session_id_idx on orders (stripe_checkout_session_id);

drop trigger if exists set_orders_updated_at on orders;
create trigger set_orders_updated_at
before update on orders
for each row
execute function public.touch_updated_at();

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  product_id uuid references products (id) on delete set null,
  product_name text not null,
  product_slug text not null,
  product_image_url text not null,
  sku text not null,
  size text not null,
  unit_price numeric(10, 2) not null,
  quantity integer not null check (quantity > 0),
  created_at timestamp with time zone not null default timezone('utc'::text, now())
);

create index if not exists order_items_order_id_idx on order_items (order_id);
create index if not exists order_items_product_id_idx on order_items (product_id);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  provider text not null default 'stripe',
  status text not null check (status in ('pending', 'paid', 'failed', 'refunded')),
  amount numeric(10, 2) not null,
  currency text not null default 'brl',
  transaction_id text,
  payload jsonb not null default '{}'::jsonb,
  paid_at timestamp with time zone,
  created_at timestamp with time zone not null default timezone('utc'::text, now()),
  updated_at timestamp with time zone not null default timezone('utc'::text, now())
);

create index if not exists payments_order_id_idx on payments (order_id);

do $$
begin
  if exists (
    select 1
    from pg_indexes
    where schemaname = 'public'
      and indexname = 'payments_transaction_id_idx'
  ) then
    drop index payments_transaction_id_idx;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'payments_transaction_id_key'
  ) then
    alter table payments
      add constraint payments_transaction_id_key unique (transaction_id);
  end if;
end $$;

drop trigger if exists set_payments_updated_at on payments;
create trigger set_payments_updated_at
before update on payments
for each row
execute function public.touch_updated_at();

create or replace function public.mark_order_paid(
  order_id uuid,
  checkout_session_id text,
  payment_intent_id text,
  payment_payload jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_status text;
  current_total numeric(10, 2);
begin
  select status, total_amount
  into current_status, current_total
  from public.orders
  where id = order_id
  for update;

  if current_status is null then
    raise exception 'Pedido % não encontrado', order_id;
  end if;

  if current_status = 'paid' then
    return;
  end if;

  update public.orders
  set
    status = 'paid',
    payment_status = 'paid',
    stripe_checkout_session_id = coalesce(checkout_session_id, stripe_checkout_session_id),
    stripe_payment_intent_id = coalesce(payment_intent_id, stripe_payment_intent_id),
    paid_at = timezone('utc'::text, now())
  where id = order_id;

  insert into public.payments (
    order_id,
    provider,
    status,
    amount,
    currency,
    transaction_id,
    payload,
    paid_at
  )
  values (
    order_id,
    'stripe',
    'paid',
    current_total,
    'brl',
    coalesce(payment_intent_id, checkout_session_id),
    payment_payload,
    timezone('utc'::text, now())
  )
  on conflict (transaction_id)
  do update set
    status = excluded.status,
    payload = excluded.payload,
    paid_at = excluded.paid_at;

  update public.products as p
  set stock = greatest(p.stock - oi.quantity, 0)
  from public.order_items as oi
  where oi.order_id = order_id
    and oi.product_id = p.id;
end;
$$;

create or replace function public.mark_order_payment_failed(
  order_id uuid,
  checkout_session_id text,
  payment_payload jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_total numeric(10, 2);
begin
  select total_amount
  into current_total
  from public.orders
  where id = order_id
  for update;

  if current_total is null then
    raise exception 'Pedido % não encontrado', order_id;
  end if;

  update public.orders
  set
    status = 'cancelled',
    payment_status = 'failed',
    stripe_checkout_session_id = coalesce(checkout_session_id, stripe_checkout_session_id)
  where id = order_id
    and status <> 'paid';

  insert into public.payments (
    order_id,
    provider,
    status,
    amount,
    currency,
    transaction_id,
    payload
  )
  values (
    order_id,
    'stripe',
    'failed',
    current_total,
    'brl',
    checkout_session_id,
    payment_payload
  )
  on conflict (transaction_id)
  do update set
    status = excluded.status,
    payload = excluded.payload;
end;
$$;

create or replace function public.admin_dashboard_summary()
returns table (
  total_sales numeric,
  total_orders bigint,
  average_ticket numeric,
  registered_users bigint,
  total_products bigint,
  low_stock_products bigint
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
    (select count(*) from public.products where stock <= 5) as low_stock_products
  from public.orders o;
end;
$$;

create or replace function public.admin_sales_by_period(period_days integer default 30)
returns table (
  period date,
  sales numeric,
  orders bigint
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
  with days as (
    select generate_series(
      current_date - greatest(period_days - 1, 0),
      current_date,
      interval '1 day'
    )::date as day
  )
  select
    days.day as period,
    coalesce(sum(o.total_amount), 0) as sales,
    count(o.id) as orders
  from days
  left join public.orders o
    on o.status = 'paid'
   and o.created_at::date = days.day
  group by days.day
  order by days.day;
end;
$$;

create or replace function public.admin_top_products(limit_count integer default 10)
returns table (
  product_id uuid,
  product_name text,
  quantity_sold bigint,
  revenue numeric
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
    oi.product_id,
    oi.product_name,
    sum(oi.quantity)::bigint as quantity_sold,
    sum(oi.unit_price * oi.quantity) as revenue
  from public.order_items oi
  join public.orders o on o.id = oi.order_id
  where o.status = 'paid'
  group by oi.product_id, oi.product_name
  order by quantity_sold desc, revenue desc
  limit greatest(limit_count, 1);
end;
$$;

alter table products enable row level security;
alter table profiles enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table payments enable row level security;

drop policy if exists "Produtos visíveis para todos" on products;
drop policy if exists "products_select_active_or_admin" on products;
create policy "products_select_active_or_admin"
on products
for select
using (active = true or public.is_admin(auth.uid()));

drop policy if exists "products_admin_manage" on products;
create policy "products_admin_manage"
on products
for all
to authenticated
using (public.is_admin(auth.uid()))
with check (public.is_admin(auth.uid()));

drop policy if exists "profiles_select_self_or_admin" on profiles;
create policy "profiles_select_self_or_admin"
on profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "profiles_update_self_or_admin" on profiles;
create policy "profiles_update_self_or_admin"
on profiles
for update
to authenticated
using (id = auth.uid() or public.is_admin(auth.uid()))
with check (id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "orders_select_self_or_admin" on orders;
create policy "orders_select_self_or_admin"
on orders
for select
to authenticated
using (user_id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "orders_insert_self_or_admin" on orders;
create policy "orders_insert_self_or_admin"
on orders
for insert
to authenticated
with check (user_id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "orders_update_admin_only" on orders;
create policy "orders_update_admin_only"
on orders
for update
to authenticated
using (public.is_admin(auth.uid()))
with check (public.is_admin(auth.uid()));

drop policy if exists "order_items_select_owner_or_admin" on order_items;
create policy "order_items_select_owner_or_admin"
on order_items
for select
to authenticated
using (
  exists (
    select 1
    from public.orders o
    where o.id = order_items.order_id
      and (o.user_id = auth.uid() or public.is_admin(auth.uid()))
  )
);

drop policy if exists "order_items_insert_admin_only" on order_items;
create policy "order_items_insert_admin_only"
on order_items
for insert
to authenticated
with check (public.is_admin(auth.uid()));

drop policy if exists "payments_select_owner_or_admin" on payments;
create policy "payments_select_owner_or_admin"
on payments
for select
to authenticated
using (
  exists (
    select 1
    from public.orders o
    where o.id = payments.order_id
      and (o.user_id = auth.uid() or public.is_admin(auth.uid()))
  )
);

drop policy if exists "payments_insert_admin_only" on payments;
create policy "payments_insert_admin_only"
on payments
for insert
to authenticated
with check (public.is_admin(auth.uid()));
