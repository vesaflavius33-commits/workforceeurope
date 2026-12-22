-- Conturi demo pentru autentificare.
-- Rulează NUMAI într-un proiect Supabase izolat de test, conectat la site-ul de test.
-- Creează 2 muncitori și 2 firme; firma Premium are abonament de test activ,
-- iar firma gratuită nu are rând în public.subscriptions.
--
-- Parola tuturor conturilor: TestFidelis!2026
-- Muncitori:
--   worker-test-1@fidelis-test.invalid
--   worker-test-2@fidelis-test.invalid
-- Firme:
--   company-premium-test@fidelis-test.invalid
--   company-free-test@fidelis-test.invalid
--
-- Pentru ștergere, rulează supabase/test-conturi-login-stergere.sql.

begin;

do $$
declare
  missing text;
begin
  select string_agg(t.table_name, ', ')
    into missing
    from (values
      ('auth.users'),
      ('public.workers'),
      ('public.companies'),
      ('public.subscriptions')
    ) as t(table_name)
    where to_regclass(t.table_name) is null;

  if missing is not null then
    raise exception 'Lipsesc tabelele necesare: %. Aplică mai întâi schema completă a site-ului.', missing;
  end if;
end
$$;

with accounts(email, user_id, seed_type, user_meta) as (
  values
    (
      'worker-test-1@fidelis-test.invalid',
      md5('fidelis-login-test-worker-1')::uuid,
      'worker',
      jsonb_build_object(
        'worker', jsonb_build_object(
          'full_name', 'Muncitor Test Construcții',
          'phone', '+0000000000',
          'city', 'București',
          'non_eu', false,
          'category', 'constructii',
          'field', 'Zidar test',
          'experience_years', 5,
          'certificates', '',
          'certificate_paths', '[]'::jsonb
        ),
        'language', 'ro'
      )
    ),
    (
      'worker-test-2@fidelis-test.invalid',
      md5('fidelis-login-test-worker-2')::uuid,
      'worker',
      jsonb_build_object(
        'worker', jsonb_build_object(
          'full_name', 'Muncitor Test Electrician',
          'phone', '+0000000000',
          'city', 'Cluj-Napoca',
          'non_eu', true,
          'category', 'constructii',
          'field', 'Electrician test',
          'experience_years', 8,
          'certificates', '',
          'certificate_paths', '[]'::jsonb
        ),
        'language', 'ro'
      )
    ),
    (
      'company-premium-test@fidelis-test.invalid',
      md5('fidelis-login-test-company-premium')::uuid,
      'company',
      jsonb_build_object('language', 'ro')
    ),
    (
      'company-free-test@fidelis-test.invalid',
      md5('fidelis-login-test-company-free')::uuid,
      'company',
      jsonb_build_object('language', 'ro')
    )
)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
select
  '00000000-0000-0000-0000-000000000000'::uuid,
  a.user_id,
  'authenticated',
  'authenticated',
  a.email,
  extensions.crypt('TestFidelis!2026', extensions.gen_salt('bf')),
  now(),
  '', '', '', '',
  jsonb_build_object(
    'provider', 'email',
    'providers', jsonb_build_array('email'),
    'fidelis_login_test', true,
    'seed_type', a.seed_type
  ),
  a.user_meta,
  now(),
  now()
from accounts a
on conflict (id) do update
set encrypted_password = excluded.encrypted_password,
    email_confirmed_at = excluded.email_confirmed_at,
    raw_app_meta_data = excluded.raw_app_meta_data,
    raw_user_meta_data = excluded.raw_user_meta_data,
    updated_at = now()
where auth.users.email = excluded.email
  and (auth.users.raw_app_meta_data ->> 'fidelis_login_test') = 'true';

insert into public.workers (
  id, user_id, full_name, phone, city, non_eu, category, field,
  experience_years, certificates, certificate_paths, consent_at, birth_date,
  available, employed, start_type, notice_days, available_from
)
values
  (
    md5('fidelis-login-test-worker-row-1')::uuid,
    md5('fidelis-login-test-worker-1')::uuid,
    'Muncitor Test Construcții', '+0000000000', 'București', false,
    'constructii', 'Zidar test', 5, '', '{}'::text[], now(),
    date '1990-05-10', true, false, 'now', null, null
  ),
  (
    md5('fidelis-login-test-worker-row-2')::uuid,
    md5('fidelis-login-test-worker-2')::uuid,
    'Muncitor Test Electrician', '+0000000000', 'Cluj-Napoca', true,
    'constructii', 'Electrician test', 8, '', '{}'::text[], now(),
    date '1988-09-15', true, false, 'now', null, null
  )
on conflict (id) do nothing;

insert into public.companies (
  company_id, name, country, vat, address, postal_code, city, contact_person, phone,
  fields, field, hiring_categories, hiring_details, visible, verified_at, updated_at
)
values
  (
    md5('fidelis-login-test-company-premium')::uuid,
    'Firmă Test Premium', 'RO', 'ROTEST000001',
    'Strada Testului 1', '010101', 'București', 'Contact Test Premium', '+0000000000',
    array['civile'], 'civile', array['constructii'],
    'Profil fictiv pentru testarea contului Premium.', true, now(), now()
  ),
  (
    md5('fidelis-login-test-company-free')::uuid,
    'Firmă Test Fără Abonament', 'RO', 'ROTEST000002',
    'Strada Testului 2', '400001', 'Cluj-Napoca', 'Contact Test Gratuit', '+0000000000',
    array['electrice'], 'electrice', array['constructii'],
    'Profil fictiv pentru testarea contului fără abonament.', true, now(), now()
  )
on conflict (company_id) do nothing;

-- Reexecutarea scriptului păstrează firma gratuită fără abonament.
delete from public.subscriptions s
using auth.users u
where s.company_id = u.id
  and u.email = 'company-free-test@fidelis-test.invalid'
  and (u.raw_app_meta_data ->> 'fidelis_login_test') = 'true';

insert into public.subscriptions (
  company_id, stripe_customer_id, stripe_subscription_id, status, plan,
  period_start, period_end, created_at, updated_at
)
values (
  md5('fidelis-login-test-company-premium')::uuid,
  'cus_fidelis_login_test_premium',
  'sub_fidelis_login_test_premium',
  'active',
  'premium',
  now() - interval '1 day',
  now() + interval '29 days',
  now(),
  now()
)
on conflict (company_id) do update
set stripe_customer_id = excluded.stripe_customer_id,
    stripe_subscription_id = excluded.stripe_subscription_id,
    status = excluded.status,
    plan = excluded.plan,
    period_start = excluded.period_start,
    period_end = excluded.period_end,
    updated_at = now();

commit;

notify pgrst, 'reload schema';

select
  u.email,
  case when u.raw_user_meta_data ? 'worker' then 'muncitor' else 'firmă' end as tip_cont,
  coalesce(s.plan, 'fără abonament') as abonament,
  coalesce(s.status, '—') as stare
from auth.users u
left join public.subscriptions s on s.company_id = u.id
where (u.raw_app_meta_data ->> 'fidelis_login_test') = 'true'
order by u.email;
