-- De rulat în Supabase → SQL Editor. Firma contului de admin, vizibilă doar pentru admin:
-- rămâne neaprobată (anunțurile ei nu apar la alte firme) și nu intră în numărul public.
begin;

do $$
declare eu uuid;
begin
  select u.id into eu from auth.users u
  where lower(u.email) = 'admin@fidelisworkforce.com'
    and u.raw_app_meta_data ->> 'admin' = 'true';
  if eu is null then
    raise exception 'Nu am găsit contul de admin. Nu s-a schimbat nimic.';
  end if;

  insert into public.companies (company_id, name, city, field, fields, visible)
  values (eu, 'Fidelis WorkForce', 'De completat', 'Alt domeniu', array['alt'], false)
  on conflict (company_id) do nothing;

  -- Premium gratuit, fără plată și fără dată de sfârșit; nu are legătură cu Stripe.
  insert into public.subscriptions (company_id, stripe_customer_id, stripe_subscription_id, status, plan)
  values (eu, 'admin-gratuit', 'admin-gratuit', 'active', 'premium')
  on conflict (company_id) do nothing;
end;
$$;

create or replace function public.company_count()
returns bigint
language sql stable security definer set search_path = ''
as $$
  select count(*) from public.companies c
  where not exists (
    select 1 from auth.users u
    where u.id = c.company_id and u.raw_app_meta_data ->> 'admin' = 'true'
  );
$$;

commit;

select c.name as firma, u.email as cont, s.plan as abonament, s.status as stare, public.company_count() as firme_numarate_public
from public.companies c join auth.users u on u.id = c.company_id
left join public.subscriptions s on s.company_id = c.company_id
where lower(u.email) = 'admin@fidelisworkforce.com';
