-- De rulat o singură dată în Supabase → SQL Editor, înainte de publicarea site-ului.
-- Muncitorii extracomunitari se plătesc prin comision: contactul lor nu se vede
-- nici cu abonament, nici cu deblocare individuală.
begin;

alter table public.workers
  add column if not exists non_eu boolean not null default false;

create or replace function public.list_contacts()
returns table (worker_id text, full_name text, phone text)
language sql stable security definer set search_path = ''
as $$
  select w.id::text, w.full_name::text, w.phone::text
  from public.workers w
  where auth.uid() is not null
    and not w.non_eu
    and (
      exists (
        select 1 from public.unlocks u
        where u.worker_id = w.id and u.company_id::text = auth.uid()::text
      )
      or (w.available is not false and public.my_subscription_status() in ('active', 'trialing'))
    );
$$;

-- Public: numărul pe categorii, fără extracomunitari (au numărul lor separat).
create or replace function public.worker_counts()
returns table (category text, total bigint)
language sql stable security definer set search_path = ''
as $$
  select w.category, count(*)
  from public.workers w
  where w.available is not false and not w.non_eu
  group by w.category;
$$;

create or replace function public.non_eu_count()
returns bigint
language sql stable security definer set search_path = ''
as $$
  select count(*) from public.workers w
  where w.available is not false and w.non_eu;
$$;

-- Pentru firmele conectate: care muncitori sunt extracomunitari.
create or replace function public.non_eu_workers()
returns table (worker_id text)
language sql stable security definer set search_path = ''
as $$
  select w.id::text from public.workers w where w.non_eu;
$$;

revoke all on function public.non_eu_count() from public;
revoke all on function public.non_eu_workers() from public, anon;
grant execute on function public.non_eu_count() to anon, authenticated;
grant execute on function public.non_eu_workers() to authenticated;

commit;

notify pgrst, 'reload schema';
