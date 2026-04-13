update public.products
set marca = 'Piero Axiom'
where coalesce(marca, '') <> 'Piero Axiom';

update public.products
set sku = 'PA-' || substring(sku from 4)
where left(sku, 3) <> 'PA-';

create or replace function public.generate_order_number()
returns text
language sql
as $$
  select 'PA' || to_char(timezone('utc'::text, now()), 'YYYYMM') || '-' || lpad(nextval('order_number_seq')::text, 6, '0');
$$;
