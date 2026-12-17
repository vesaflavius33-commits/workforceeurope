-- De rulat o singură dată în Supabase → SQL Editor, după extracomunitari.sql.
-- Muncitorii extracomunitari se văd doar cu abonament activ, fără nume și telefon.
begin;

drop function if exists public.list_workers();

create function public.list_workers()
returns table (
  id text, field text, city text, experience_years integer, available boolean
)
language sql stable security definer set search_path = ''
as $$
  select w.id::text, w.field::text, w.city::text, w.experience_years::integer,
         w.available::boolean
  from public.workers w
  where w.available is not false
    and (not w.non_eu or public.my_subscription_status() in ('active', 'trialing'));
$$;

create or replace function public.worker_categories()
returns table (worker_id text, category text)
language sql stable security definer set search_path = ''
as $$
  select w.id::text, w.category
  from public.workers w
  where w.available is not false
    and (not w.non_eu or public.my_subscription_status() in ('active', 'trialing'));
$$;

create or replace function public.worker_certificates()
returns table (worker_id text, certificates text, files integer)
language sql stable security definer set search_path = ''
as $$
  select w.id::text, w.certificates, cardinality(w.certificate_paths)
  from public.workers w
  where w.available is not false
    and (not w.non_eu or public.my_subscription_status() in ('active', 'trialing'))
    and (w.certificates <> '' or cardinality(w.certificate_paths) > 0);
$$;

revoke all on function public.list_workers() from public, anon;
grant execute on function public.list_workers() to authenticated;

commit;

notify pgrst, 'reload schema';
