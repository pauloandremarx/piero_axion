alter table public.activity_logs
add column if not exists ip_address text;

create index if not exists activity_logs_ip_address_idx on public.activity_logs (ip_address);
