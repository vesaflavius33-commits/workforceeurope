-- Date demonstrative pentru cele 4 conturi din test-conturi-login.sql.
-- Ruleaza NUMAI intr-un proiect Supabase izolat de test, dupa schema si migratiile
-- site-companii-logo.sql si profiluri-publice.sql. Nu crea, sterge, bloca sau dezactiva conturi.
-- Nu modifica abonamentele: Premium ramane Premium, iar firma gratuita ramane gratuita.
-- Poate fi rerulat fara sa dubleze anunturile, joburile sau interesul demonstrativ.
begin;

do $$
declare
  missing text;
begin
  select string_agg(t.name, ', ')
    into missing
  from (values
    ('auth.users'),
    ('public.workers'),
    ('public.companies'),
    ('public.subscriptions'),
    ('public.blocked_accounts'),
    ('public.partner_ads'),
    ('public.jobs'),
    ('public.job_interests')
  ) as t(name)
  where to_regclass(t.name) is null;

  if missing is not null then
    raise exception 'Lipsesc tabelele necesare: %. Aplica schema de test inaintea acestui script.', missing;
  end if;

  select string_agg(format('%s.%s', e.table_name, e.column_name), ', ' order by e.table_name, e.column_name)
    into missing
  from (values
    ('workers', 'public_profile'),
    ('companies', 'public_profile'),
    ('companies', 'website')
  ) as e(table_name, column_name)
  where not exists (
    select 1
    from information_schema.columns c
    where c.table_schema = 'public'
      and c.table_name = e.table_name
      and c.column_name = e.column_name
  );

  if missing is not null then
    raise exception 'Lipsesc coloanele: %. Ruleaza site-companii-logo.sql pentru companies.website si profiluri-publice.sql pentru public_profile, dupa schema de baza; apoi reruleaza scriptul.',
      missing;
  end if;

  if (
    select count(*)
    from auth.users u
    where u.email in (
      'worker-test-1@fidelis-test.invalid',
      'worker-test-2@fidelis-test.invalid',
      'company-premium-test@fidelis-test.invalid',
      'company-free-test@fidelis-test.invalid'
    )
      and u.raw_app_meta_data ->> 'fidelis_login_test' = 'true'
      and u.email_confirmed_at is not null
  ) <> 4 then
    raise exception 'Nu gasesc toate cele 4 conturi active de test. Ruleaza mai intai test-conturi-login.sql.';
  end if;

  if exists (
    select 1
    from public.blocked_accounts b
    where b.id in (
      md5('fidelis-login-test-worker-row-1')::uuid,
      md5('fidelis-login-test-worker-row-2')::uuid,
      md5('fidelis-login-test-company-premium')::uuid,
      md5('fidelis-login-test-company-free')::uuid
    )
      or b.user_id in (
        md5('fidelis-login-test-worker-1')::uuid,
        md5('fidelis-login-test-worker-2')::uuid,
        md5('fidelis-login-test-company-premium')::uuid,
        md5('fidelis-login-test-company-free')::uuid
      )
  ) then
    raise exception 'Unul dintre conturile de test este blocat. Scriptul nu deblocheaza automat conturi.';
  end if;

  if not exists (
    select 1
    from public.subscriptions s
    where s.company_id = md5('fidelis-login-test-company-premium')::uuid
      and s.plan = 'premium'
      and s.status in ('active', 'trialing')
      and s.period_end > now()
  ) then
    raise exception 'Contul firmei Premium de test nu are un abonament activ.';
  end if;

  if exists (
    select 1
    from public.subscriptions s
    where s.company_id = md5('fidelis-login-test-company-free')::uuid
  ) then
    raise exception 'Firma de test gratuita are un abonament; pastreaza setul de test cu 1 Premium si 1 gratuit.';
  end if;

  if exists (
    select 1
    from public.companies c
    where c.company_id in (
      md5('fidelis-login-test-company-premium')::uuid,
      md5('fidelis-login-test-company-free')::uuid
    )
      and c.verified_at is null
  ) then
    raise exception 'Ambele firme de test trebuie sa fie verificate pentru a afisa profilurile.';
  end if;
end
$$;

-- Activeaza numai profilurile celor doua conturi muncitor create pentru test.
update public.workers w
set public_profile = true,
    available = true,
    employed = false,
    category = 'civile',
    start_type = 'now',
    notice_days = null,
    available_from = null,
    certificates = 'Demo: calificare profesionala in constructii.'
from auth.users u
where w.user_id = u.id
  and u.email = 'worker-test-1@fidelis-test.invalid'
  and u.raw_app_meta_data ->> 'fidelis_login_test' = 'true';

update public.workers w
set public_profile = true,
    available = true,
    employed = true,
    category = 'electrice',
    start_type = 'notice',
    notice_days = 14,
    available_from = null,
    certificates = 'Demo: autorizatie electrician.'
from auth.users u
where w.user_id = u.id
  and u.email = 'worker-test-2@fidelis-test.invalid'
  and u.raw_app_meta_data ->> 'fidelis_login_test' = 'true';

-- Logo-urile folosesc favicon-urile unor domenii demonstrative rezervate.
update public.companies c
set public_profile = true,
    website = case c.company_id
      when md5('fidelis-login-test-company-premium')::uuid then 'https://example.com'
      else 'https://example.org'
    end
from auth.users u
where c.company_id = u.id
  and u.email in (
    'company-premium-test@fidelis-test.invalid',
    'company-free-test@fidelis-test.invalid'
  )
  and u.raw_app_meta_data ->> 'fidelis_login_test' = 'true'
  and c.verified_at is not null;

-- Anunturi reciproce: fiecare firma poate vedea anuntul celeilalte in Noutati.
insert into public.partner_ads (
  id, company_id, kind, title, industry, city, period, details, phone, email, language, created_at, removed_at
)
values
  (
    md5('fidelis-profile-test-ad-premium')::uuid,
    md5('fidelis-login-test-company-premium')::uuid,
    'caut',
    'Cautam echipa pentru renovare [TEST]',
    'civile',
    'Bucuresti',
    'Proiect demonstrativ',
    'Anunt fictiv pentru verificarea cardului si a profilului public al firmei Premium.',
    '+0000000000',
    'company-premium-test@fidelis-test.invalid',
    'ro',
    now() - interval '2 hours',
    null
  ),
  (
    md5('fidelis-profile-test-ad-free')::uuid,
    md5('fidelis-login-test-company-free')::uuid,
    'ofer',
    'Oferim echipa de instalatii [TEST]',
    'electrice',
    'Cluj-Napoca',
    'Disponibil luna aceasta',
    'Anunt fictiv pentru verificarea cardului si a profilului public al firmei gratuite.',
    '+0000000000',
    'company-free-test@fidelis-test.invalid',
    'ro',
    now() - interval '1 hour',
    null
  )
on conflict (id) do update
set kind = excluded.kind,
    title = excluded.title,
    industry = excluded.industry,
    city = excluded.city,
    period = excluded.period,
    details = excluded.details,
    phone = excluded.phone,
    email = excluded.email,
    language = excluded.language,
    created_at = excluded.created_at,
    removed_at = null
where public.partner_ads.company_id = excluded.company_id;

-- Jobul Premium apare in feed-ul muncitorilor; cel gratuit ramane nelistat public.
insert into public.jobs (
  id, company_id, title, industry, city, people, starts, salary, housing, transport, details, created_at, closed_at
)
values
  (
    md5('fidelis-profile-test-job-premium')::uuid,
    md5('fidelis-login-test-company-premium')::uuid,
    'Zidar pentru proiect demonstrativ [TEST]',
    'civile',
    'Bucuresti',
    2,
    'Imediat',
    '1.800-2.300 EUR net/luna',
    'free',
    'refunded',
    'Job fictiv Premium pentru verificarea feed-ului, logo-ului si linkului catre profilul firmei.',
    now(),
    null
  ),
  (
    md5('fidelis-profile-test-job-electrician')::uuid,
    md5('fidelis-login-test-company-premium')::uuid,
    'Electrician pentru proiect demonstrativ [TEST]',
    'electrice',
    'Bucuresti',
    2,
    'Dupa preaviz',
    '1.800-2.300 EUR net/luna',
    'free',
    'refunded',
    'Al doilea job fictiv pentru verificarea potrivirii pe domeniul electrician.',
    now() - interval '30 minutes',
    null
  ),
  (
    md5('fidelis-profile-test-job-free')::uuid,
    md5('fidelis-login-test-company-free')::uuid,
    'Ajutor instalator pentru demo [TEST]',
    'electrice',
    'Cluj-Napoca',
    1,
    'Imediat',
    '1.500 EUR net/luna',
    'none',
    'none',
    'Job fictiv pastrat nelistat public pentru verificarea diferentei de abonament.',
    now(),
    null
  )
on conflict (id) do update
set title = excluded.title,
    industry = excluded.industry,
    city = excluded.city,
    people = excluded.people,
    starts = excluded.starts,
    salary = excluded.salary,
    housing = excluded.housing,
    transport = excluded.transport,
    details = excluded.details,
    created_at = excluded.created_at,
    closed_at = null
where public.jobs.company_id = excluded.company_id;

-- Interes demonstrativ de la primul muncitor; poate fi retras sau creat din interfata.
insert into public.job_interests (job_id, worker_id)
values (
  md5('fidelis-profile-test-job-premium')::uuid,
  md5('fidelis-login-test-worker-row-1')::uuid
)
on conflict (job_id, worker_id) do nothing;

commit;

select
  u.email,
  u.raw_app_meta_data ->> 'seed_type' as tip_cont,
  coalesce(s.plan, 'fara abonament') as abonament,
  coalesce(w.public_profile, c.public_profile, false) as profil_public_activ,
  (u.email_confirmed_at is not null) as cont_activ
from auth.users u
left join public.workers w on w.user_id = u.id
left join public.companies c on c.company_id = u.id
left join public.subscriptions s on s.company_id = u.id
where u.email in (
  'worker-test-1@fidelis-test.invalid',
  'worker-test-2@fidelis-test.invalid',
  'company-premium-test@fidelis-test.invalid',
  'company-free-test@fidelis-test.invalid'
)
  and u.raw_app_meta_data ->> 'fidelis_login_test' = 'true'
order by u.email;