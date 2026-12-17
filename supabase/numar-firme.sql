-- De rulat o singură dată în Supabase → SQL Editor, înainte de publicarea site-ului.
-- Public se vede doar numărul firmelor înregistrate, fără niciun detaliu.
begin;

drop function if exists public.list_companies();

create or replace function public.company_count()
returns bigint
language sql stable security definer set search_path = ''
as $$
  select count(*) from public.companies;
$$;

revoke all on function public.company_count() from public;
grant execute on function public.company_count() to anon, authenticated;

commit;

notify pgrst, 'reload schema';
