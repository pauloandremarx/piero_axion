-- Tabela de Produtos
create table if not exists products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slug text unique not null,
  description text,
  price numeric not null,
  category text default 'Vestuário',
  subcategory text,
  gender text,
  images text[] default '{}',
  sizes text[] default '{}',
  details text[] default '{}',
  stock int default 10,
  marca text default 'Piero Axiom',
  condicao text default 'Excelente',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS (Row Level Security)
alter table products enable row level security;
create policy "Produtos visíveis para todos" on products for select using (true);
