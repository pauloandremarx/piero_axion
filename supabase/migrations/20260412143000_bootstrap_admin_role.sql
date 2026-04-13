update public.profiles
set
  role = 'admin',
  full_name = case
    when coalesce(full_name, '') = '' then 'Piero Axiom Admin'
    else full_name
  end
where lower(email) = 'admin@pieroaxiom.com';
