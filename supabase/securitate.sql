-- De rulat în Supabase → SQL Editor, oricând. Nu șterge date.
-- Contactele plătite, muncitorii și abonamentele se citesc și se scriu doar prin funcții și prin server.
begin;
alter table public.unlocks enable row level security;
revoke all on public.unlocks, public.workers, public.subscriptions from anon, authenticated;
commit;

-- Verificare: trebuie să apară un singur rând, „Totul este în regulă”.
with probleme as (
  select 'Tabel fără protecție: ' || c.relname as rezultat
  from pg_class c
  where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relrowsecurity
  union all
  select 'Tabel care se poate modifica direct: ' || c.relname
  from pg_class c
  where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
    and c.relname not in ('companies', 'saved_workers')
    and (has_table_privilege('anon', c.oid, 'SELECT, INSERT, UPDATE, DELETE')
      or has_table_privilege('authenticated', c.oid, 'SELECT, INSERT, UPDATE, DELETE'))
  union all
  select 'Funcție deschisă fără cont: ' || p.proname
  from pg_proc p
  where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'
    and p.prorettype <> 'trigger'::regtype
    and p.proname not in ('list_companies', 'worker_counts', 'non_eu_count', 'company_count', 'launch_offer_open')
    and has_function_privilege('anon', p.oid, 'EXECUTE')
  union all
  select 'Fișiere publice: ' || b.id from storage.buckets b where b.public
)
select rezultat from probleme
union all
select 'Totul este în regulă' where not exists (select 1 from probleme);
