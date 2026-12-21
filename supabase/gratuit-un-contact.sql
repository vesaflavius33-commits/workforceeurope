-- De rulat o singură dată în Supabase → SQL Editor, după preturi-lansare.sql.
-- Contul gratuit: 1 contact pe lună (după aprobarea firmei) și 1 loc de muncă activ.
begin;

create or replace function public.my_contact_max()
returns integer
language sql stable security definer set search_path = ''
as $$
  select case
    when public.my_plan() = 'premium' then 0
    when public.my_plan() = 'basic' then 10
    when exists (select 1 from public.companies c
                 where c.company_id = (select public.my_company()) and c.verified_at is not null) then 1
    else 0 end;
$$;

create or replace function public.job_max(p_plan text)
returns integer
language sql immutable set search_path = ''
as $$
  select case p_plan when 'premium' then 100000 when 'basic' then 5 else 1 end;
$$;

commit;

-- Trebuie să apară: 1, 5, 100000.
select public.job_max(null) as gratuit, public.job_max('basic') as basic, public.job_max('premium') as premium;
