-- ============================================================================
-- ȘTERGERE COMPLETĂ A DATELOR FICTIVE DE TEST (PORTIȚA DE SIGURANȚĂ)
-- Rulează în Supabase -> SQL Editor când vrei să cureți baza de date.
--
-- Șterge STRICT conturile și datele create de supabase/test-seed-populare.sql:
--   • email care se termină în '@fidelis-test.invalid'
--   • raw_app_meta_data ->> 'fidelis_seed' = 'true'
--
-- Toate tabelele legate (workers, companies, subscriptions, jobs, job_interests,
-- partner_ads, partner_requests, chats, chat_messages, chat_reads etc.)
-- se șterg automat prin ON DELETE CASCADE.
-- Conturile și datele reale NU sunt atinse.
-- ============================================================================

begin;

-- 1. Ștergem întâi mesajele/conversațiile/anunțurile create de conturile de test
--    (inclusiv eventuale date adăugate manual către un cont real în timpul testelor).
delete from public.chat_messages
where user_id in (
  select id from auth.users
  where email like '%@fidelis-test.invalid'
    and (raw_app_meta_data ->> 'fidelis_seed') = 'true'
);

delete from public.chats
where company_id in (
  select id from auth.users
  where email like '%@fidelis-test.invalid'
    and (raw_app_meta_data ->> 'fidelis_seed') = 'true'
)
or partner_id in (
  select id from auth.users
  where email like '%@fidelis-test.invalid'
    and (raw_app_meta_data ->> 'fidelis_seed') = 'true'
)
or worker_id in (
  select w.id from public.workers w
  join auth.users u on u.id = w.user_id
  where u.email like '%@fidelis-test.invalid'
    and (u.raw_app_meta_data ->> 'fidelis_seed') = 'true'
);

-- 2. Ștergem conturile fictive din auth.users -> restul se curăță automat prin CASCADE
delete from auth.users
where email like '%@fidelis-test.invalid'
  and (raw_app_meta_data ->> 'fidelis_seed') = 'true';

commit;

notify pgrst, 'reload schema';

-- Verificare finală: toate valorile trebuie să fie 0
select 'conturi_test_ramase' as verificare, count(*) as total
from auth.users
where email like '%@fidelis-test.invalid'
  and (raw_app_meta_data ->> 'fidelis_seed') = 'true'
union all
select 'muncitori_test_ramasi', count(*)
from public.workers
where full_name like '%[TEST %]'
union all
select 'firme_test_ramase', count(*)
from public.companies
where hiring_details like '%[TEST]%'
union all
select 'locuri_de_munca_test_ramase', count(*)
from public.jobs
where title like '%[TEST %]'
union all
select 'parteneriate_test_ramase', count(*)
from public.partner_ads
where email like '%@fidelis-test.invalid';
