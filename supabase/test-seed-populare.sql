-- ============================================================================
-- POPULARE BAZA DE DATE CU DATE FICTIVE DE TEST (FIDELIS WORKFORCE)
-- Rulează NUMAI într-un proiect Supabase izolat de TEST, niciodată în producție.
-- Datele vor apărea pe site; trigger-ele de producție (de ex. fondatori) se pot activa.
-- Conturi: worker-0001@fidelis-test.invalid sau company-0001@fidelis-test.invalid
-- Parola tuturor conturilor: TestFidelis!2026
-- Numerele de telefon sunt valori neapelabile de test.
--
-- Ce adaugă:
--   • 1.200 muncitori (auth.users + public.workers)
--   • 1.050 firme (auth.users + public.companies; 900 verificate, 600 cu abonament activ)
--   • 1.200 locuri de muncă (public.jobs) + peste 1.000 interesări (public.job_interests)
--   • 1.100 anunțuri de parteneriat (public.partner_ads) + 1.050 cereri (public.partner_requests)
--   • 1.100 conversații (public.chats) + 3.300 mesaje (public.chat_messages)
--
-- Cum se recunosc și se șterg ulterior (portița de siguranță):
--   • Toate conturile de test au domeniul "@fidelis-test.invalid"
--   • Toate au raw_app_meta_data -> 'fidelis_seed' = 'true'
--   • ID-urile sunt deterministe (md5), deci dacă îl rulezi de 2 ori nu dublează datele.
--   • Pentru ștergerea completă, rulează: supabase/test-seed-stergere.sql
-- ============================================================================

begin;

-- Verifică mai întâi că schema site-ului a fost instalată. Dacă lipsește ceva,
-- tranzacția se oprește înainte să introducă date.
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
      ('public.subscriptions'),
      ('public.jobs'),
      ('public.job_interests'),
      ('public.partner_ads'),
      ('public.partner_requests'),
      ('public.chats'),
      ('public.chat_messages')
    ) as t(table_name)
    where to_regclass(t.table_name) is null;

  if missing is not null then
    raise exception 'Lipsesc tabelele necesare: %. Aplică mai întâi schema completă a site-ului.', missing;
  end if;
end
$$;

-- ----------------------------------------------------------------------------
-- 1. Conturi fictive în auth.users (1.200 muncitori + 1.050 firme)
-- ----------------------------------------------------------------------------
with worker_seed as (
  select
    i,
    md5('fidelis-seed-worker-' || i)::uuid as uid,
    format('worker-%s@fidelis-test.invalid', lpad(i::text, 4, '0')) as email,
    now() - ((i % 90) || ' days')::interval - ((i % 24) || ' hours')::interval as created_at
  from generate_series(1, 1200) as i
)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
select
  '00000000-0000-0000-0000-000000000000'::uuid,
  w.uid,
  'authenticated',
  'authenticated',
  w.email,
  extensions.crypt('TestFidelis!2026', extensions.gen_salt('bf')),
  w.created_at,
  '', '', '', '',
  jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'fidelis_seed', true, 'seed_type', 'worker'),
  jsonb_build_object(
    'worker', jsonb_build_object(
      'full_name', 'Worker [TEST ' || w.i || ']',
      'phone', '+0000000000',
      'city', 'Test',
      'non_eu', w.i % 7 = 0,
      'category', case
        when w.i % 20 in (8, 17, 19) then 'productie'
        when w.i % 20 in (9, 10, 11) then 'transport'
        when w.i % 20 in (15, 16, 18) then 'servicii'
        else 'constructii'
      end,
      'field', 'Worker test',
      'experience_years', 1 + (w.i % 24),
      'certificates', '',
      'certificate_paths', '[]'::jsonb
    ),
    'language', (array['ro','it','en','de'])[1 + (w.i % 4)],
    'fidelis_seed', true
  ),
  w.created_at,
  w.created_at
from worker_seed w
on conflict (id) do update
set raw_user_meta_data = excluded.raw_user_meta_data
where auth.users.email like '%@fidelis-test.invalid'
  and (auth.users.raw_app_meta_data ->> 'fidelis_seed') = 'true';

with company_seed as (
  select
    i,
    md5('fidelis-seed-company-' || i)::uuid as uid,
    format('company-%s@fidelis-test.invalid', lpad(i::text, 4, '0')) as email,
    now() - ((i % 90) || ' days')::interval - ((i % 24) || ' hours')::interval as created_at
  from generate_series(1, 1050) as i
)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
select
  '00000000-0000-0000-0000-000000000000'::uuid,
  c.uid,
  'authenticated',
  'authenticated',
  c.email,
  extensions.crypt('TestFidelis!2026', extensions.gen_salt('bf')),
  c.created_at,
  '', '', '', '',
  jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'fidelis_seed', true, 'seed_type', 'company'),
  jsonb_build_object('language', (array['ro','it','en','de'])[1 + (c.i % 4)], 'fidelis_seed', true),
  c.created_at,
  c.created_at
from company_seed c
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 2. 1.200 Muncitori (public.workers)
-- ----------------------------------------------------------------------------
with refs as (
  select
    array['Popescu','Ionescu','Georgescu','Dumitrescu','Munteanu','Stan','Radu','Matei','Ciobanu','Rusu','Marin','Florea','Tudor','Lupu','Barbu','Rossi','Bianchi','Ferrari','Esposito','Romano','Müller','Schmidt','Weber','Wagner'] as last_names,
    array['Andrei','Mihai','Ion','Alexandru','Cristian','Dan','Florin','Gabriel','Marian','Nicolae','Răzvan','Sergiu','Ștefan','Vlad','Bogdan','Marco','Luca','Matteo','Davide','Andrea','Lukas','Tobias','Markus','Stefan'] as first_names,
    array['București','Cluj-Napoca','Timișoara','Iași','Brașov','Constanța','Oradea','Sibiu','Craiova','Milano','Roma','Torino','Bologna','Verona','München','Berlin','Frankfurt','Wien'] as cities,
    array['civile','zidarie','electrice','sanitare','incalzire','climatizare','fotovoltaice','sudura','cnc','marfa-international','curierat','depozitare','rigips','zugraveli','gresie','restaurante','hoteluri','agricultura','service-auto','mentenanta-industriala'] as cats,
    array['Lucrător construcții','Zidar','Electrician','Instalator sanitar','Tehnician centrale','Frigotehnist','Montator panouri solare','Sudor MIG/MAG','Operator CNC','Șofer C+E','Curier','Lucrător depozit','Montator rigips','Zugrav','Faianțar','Bucătar','Recepționer hotel','Lucrător agricol','Mecanic auto','Tehnician mentenanță'] as fields
)
insert into public.workers (
  id, user_id, full_name, phone, city, non_eu, category, field,
  experience_years, certificates, certificate_paths, consent_at, birth_date,
  available, employed, start_type, notice_days, available_from
)
select
  md5('fidelis-seed-worker-row-' || i)::uuid,
  md5('fidelis-seed-worker-' || i)::uuid,
  refs.last_names[1 + ((i * 7) % array_length(refs.last_names, 1))] || ' ' ||
    refs.first_names[1 + ((i * 11) % array_length(refs.first_names, 1))] || ' [TEST ' || i || ']',
  '+0000000000',
  refs.cities[1 + ((i * 3) % array_length(refs.cities, 1))],
  (i % 7 = 0), -- ~14% extracomunitari
  case
    when i % 20 in (8, 17, 19) then 'productie'
    when i % 20 in (9, 10, 11) then 'transport'
    when i % 20 in (15, 16, 18) then 'servicii'
    else 'constructii'
  end,
  refs.fields[1 + (i % array_length(refs.fields, 1))],
  1 + (i % 24),
  case when i % 3 = 0 then 'Calificare profesională, Curs SSM' else '' end,
  '{}'::text[],
  now() - ((i % 90) || ' days')::interval,
  date '1968-01-01' + ((i * 37) % 12000),
  (i % 12 <> 0), -- ~92% disponibili
  (i % 4 = 0),
  case
    when i % 10 = 0 then null
    when i % 4 = 0 then 'notice'
    when i % 5 = 0 then 'date'
    else 'now'
  end,
  case when i % 10 <> 0 and i % 4 = 0 then (array[14, 30])[1 + (i % 2)] else null end,
  case when i % 10 <> 0 and i % 4 <> 0 and i % 5 = 0 then current_date + (7 + (i % 45)) else null end
from generate_series(1, 1200) as i
cross join refs
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 3. 1.050 Firme (public.companies)
-- ----------------------------------------------------------------------------
with refs as (
  select
    array['Nord Construct','Electro Pro','Aqua Termo','Metal Forge','Euro Trans','LogiFlow','Solar Tech','Build Masters','Alpine Service','Green Field','Apex Industry','Casa Modernă','Rapid Cargo','Thermo System','Smart Auto'] as prefixes,
    array['SRL','SA','GmbH','S.r.l.'] as suffixes,
    array['RO','IT','DE','AT'] as countries,
    array['București','Cluj-Napoca','Timișoara','Iași','Brașov','Milano','Roma','Torino','München','Berlin','Wien'] as cities,
    array['Popescu Mihai','Ionescu Elena','Rossi Giovanni','Bianchi Laura','Müller Andreas','Schmidt Anna','Stan Florin','Radu Andreea'] as persons,
    array['civile','electrice','sanitare','sudura','marfa-international','logistica','fotovoltaice','renovari','climatizare','depozitare','service-auto','restaurante','hoteluri','agricultura','mentenanta-industriala'] as cats,
    array['constructii','transport','productie','servicii','altele'] as hcats
)
insert into public.companies (
  company_id, name, country, vat, address, postal_code, city, contact_person, phone,
  fields, field, hiring_categories, hiring_details, visible, verified_at, updated_at
)
select
  md5('fidelis-seed-company-' || i)::uuid,
  refs.prefixes[1 + ((i * 5) % array_length(refs.prefixes, 1))] || ' #' || lpad(i::text, 4, '0') || ' ' ||
    refs.suffixes[1 + (i % array_length(refs.suffixes, 1))],
  refs.countries[1 + (i % 4)],
  refs.countries[1 + (i % 4)] || lpad((10000000 + i)::text, 8, '0'),
  'Str. Industriei nr. ' || (1 + (i % 150)),
  lpad((10000 + (i % 89999))::text, 5, '0'),
  refs.cities[1 + ((i * 3) % array_length(refs.cities, 1))],
  refs.persons[1 + (i % array_length(refs.persons, 1))],
  '+0000000000',
  array[lower(refs.cats[1 + (i % array_length(refs.cats, 1))])],
  lower(refs.cats[1 + (i % array_length(refs.cats, 1))]),
  array[refs.hcats[1 + (i % array_length(refs.hcats, 1))]],
  'Căutăm echipe serioase și colaboratori pe termen lung [TEST]',
  true,
  case when i <= 900 then now() - ((i % 60) || ' days')::interval else null end,
  now() - ((i % 60) || ' days')::interval
from generate_series(1, 1050) as i
cross join refs
on conflict (company_id) do nothing;

-- ----------------------------------------------------------------------------
-- 4. Abonamente active pentru primele 600 de firme verificate
--    (astfel încât locurile de muncă și parteneriatele să apară live în platformă)
-- ----------------------------------------------------------------------------
insert into public.subscriptions (
  company_id, stripe_customer_id, stripe_subscription_id, status, plan,
  period_start, period_end, created_at, updated_at
)
select
  md5('fidelis-seed-company-' || i)::uuid,
  'cus_fidelis_seed_' || lpad(i::text, 4, '0'),
  'sub_fidelis_seed_' || lpad(i::text, 4, '0'),
  'active',
  case when i % 2 = 0 then 'premium' else 'basic' end,
  now() - interval '10 days',
  now() + interval '20 days',
  now() - ((i % 30) || ' days')::interval,
  now()
from generate_series(1, 600) as i
on conflict (company_id) do nothing;

-- ----------------------------------------------------------------------------
-- 5. 1.200 Locuri de muncă (public.jobs)
-- ----------------------------------------------------------------------------
with refs as (
  select
    array['civile','zidarie','electrice','sanitare','incalzire','climatizare','fotovoltaice','sudura','cnc','marfa-international','curierat','depozitare','rigips','zugraveli','gresie','restaurante','hoteluri','agricultura','service-auto','mentenanta-industriala'] as cats,
    array['Electrician șantier','Zidar calificat','Instalator sanitar','Sudor autorizat','Șofer C+E internațional','Lucrător depozit','Montator panouri solare','Zugrav / Finisor','Operator CNC','Bucătar restaurant','Mecanic auto','Tehnician HVAC'] as titles,
    array['București','Cluj-Napoca','Timișoara','Iași','Brașov','Milano','Roma','Torino','München','Berlin','Wien'] as cities,
    array['1.400 € – 1.800 € net','1.800 € – 2.300 € net','2.200 € – 2.800 € net','2.500 € – 3.200 € net','14 € – 18 €/oră'] as salaries,
    array['Imediat','De săptămâna viitoare','În 2 săptămâni','Luna viitoare'] as starts_arr,
    array['free','paid','none'] as housings,
    array['provided','refunded','none'] as transports
)
insert into public.jobs (
  id, company_id, title, industry, city, people, starts, salary, housing, transport, details, created_at
)
select
  md5('fidelis-seed-job-' || i)::uuid,
  md5('fidelis-seed-company-' || (1 + ((i - 1) % 600)))::uuid,
  refs.titles[1 + (i % array_length(refs.titles, 1))] || ' [TEST ' || i || ']',
  refs.cats[1 + (i % array_length(refs.cats, 1))],
  refs.cities[1 + ((i * 5) % array_length(refs.cities, 1))],
  1 + (i % 15),
  refs.starts_arr[1 + (i % array_length(refs.starts_arr, 1))],
  refs.salaries[1 + (i % array_length(refs.salaries, 1))],
  refs.housings[1 + (i % 3)],
  refs.transports[1 + (i % 3)],
  'Contract legal, program stabil și plăți la timp. Anunț fictiv creat pentru testarea platformei.',
  now() - ((i % 45) || ' days')::interval - ((i % 24) || ' hours')::interval
from generate_series(1, 1200) as i
cross join refs
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 6. 1.200 Exprimări de interes (public.job_interests)
-- ----------------------------------------------------------------------------
insert into public.job_interests (job_id, worker_id, created_at)
select
  md5('fidelis-seed-job-' || i)::uuid,
  md5('fidelis-seed-worker-row-' || (1 + ((i * 3) % 1000)))::uuid, -- doar muncitori UE (evităm conflictele)
  now() - ((i % 30) || ' days')::interval
from generate_series(1, 1200) as i
where ((1 + ((i * 3) % 1000)) % 7) <> 0
on conflict (job_id, worker_id) do nothing;

-- ----------------------------------------------------------------------------
-- 7. 1.100 Anunțuri de parteneriat între firme (public.partner_ads)
-- ----------------------------------------------------------------------------
with refs as (
  select
    array['civile','electrice','sanitare','sudura','marfa-international','logistica','fotovoltaice','climatizare','rigips','gresie','demolari','acoperisuri','schele','izolatii','fatade'] as cats,
    array['Căutăm echipă subcontractoare','Oferim echipă disponibilă','Subantrepriză lucrări instalații','Parteneriat transport marfă','Colaborare montaj structuri','Executăm lucrări finisaje'] as titles,
    array['București','Cluj-Napoca','Timișoara','Milano','Roma','Torino','Bologna','München','Berlin','Wien'] as cities,
    array['3 luni','6 luni','Pe termen lung','Sezon 2026','2–4 luni'] as periods,
    array['ro','it','en','de'] as langs
)
insert into public.partner_ads (
  id, company_id, kind, title, industry, city, period, details, phone, email, language, created_at
)
select
  md5('fidelis-seed-partner-ad-' || i)::uuid,
  md5('fidelis-seed-company-' || (1 + ((i - 1) % 850)))::uuid,
  case when i % 2 = 0 then 'caut' else 'ofer' end,
  refs.titles[1 + (i % array_length(refs.titles, 1))] || ' [TEST ' || i || ']',
  refs.cats[1 + (i % array_length(refs.cats, 1))],
  refs.cities[1 + ((i * 3) % array_length(refs.cities, 1))],
  refs.periods[1 + (i % array_length(refs.periods, 1))],
  'Proiect fictiv de test pentru verificarea listei de parteneriate între firme.',
  '+0000000000',
  format('partner-%s@fidelis-test.invalid', lpad(i::text, 4, '0')),
  refs.langs[1 + (i % 4)],
  now() - ((i % 45) || ' days')::interval - ((i % 24) || ' hours')::interval
from generate_series(1, 1100) as i
cross join refs
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 8. 1.050 Cereri de parteneriat (public.partner_requests)
--    Primele 500 sunt acceptate, ca să poată avea conversații firmă–firmă.
-- ----------------------------------------------------------------------------
insert into public.partner_requests (
  id, ad_id, company_id, status, language, created_at, answered_at
)
select
  md5('fidelis-seed-partner-req-' || i)::uuid,
  md5('fidelis-seed-partner-ad-' || i)::uuid,
  -- garantăm o firmă diferită față de proprietara anunțului
  md5('fidelis-seed-company-' || (1 + ((i + 150) % 850)))::uuid,
  case when i <= 500 then 'accepted' when i <= 850 then 'pending' else 'refused' end,
  (array['ro','it','en','de'])[1 + (i % 4)],
  now() - ((i % 30) || ' days')::interval,
  case when i <= 500 or i > 850 then now() - ((i % 20) || ' days')::interval else null end
from generate_series(1, 1050) as i
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 9. 1.100 Conversații (600 firmă–muncitor + 500 firmă–firmă)
-- ----------------------------------------------------------------------------
-- 9a. Firmă <-> Muncitor
insert into public.chats (
  id, company_id, worker_id, partner_id, request_id, created_at, last_at
)
select
  md5('fidelis-seed-chat-w-' || i)::uuid,
  md5('fidelis-seed-company-' || (1 + ((i - 1) % 600)))::uuid,
  md5('fidelis-seed-worker-row-' || (1 + ((i * 2) % 1000)))::uuid,
  null,
  null,
  now() - ((i % 30) || ' days')::interval,
  now() - ((i % 15) || ' days')::interval
from generate_series(1, 600) as i
on conflict do nothing;

-- 9b. Firmă <-> Firmă (pe baza cererilor acceptate)
insert into public.chats (
  id, company_id, worker_id, partner_id, request_id, created_at, last_at
)
select
  md5('fidelis-seed-chat-p-' || i)::uuid,
  r.company_id,
  null,
  a.company_id,
  r.id,
  r.created_at,
  coalesce(r.answered_at, now() - interval '1 day')
from generate_series(1, 500) as i
join public.partner_requests r on r.id = md5('fidelis-seed-partner-req-' || i)::uuid
join public.partner_ads a on a.id = r.ad_id
where r.company_id <> a.company_id
on conflict do nothing;

-- ----------------------------------------------------------------------------
-- 10. 3.300 Mesaje (3 mesaje per conversație: a -> b -> a)
-- ----------------------------------------------------------------------------
-- Mesajul 1 (de la partea "a")
insert into public.chat_messages (chat_id, side, user_id, name, body, created_at)
select
  c.id,
  'a',
  c.company_id,
  comp.contact_person,
  case
    when c.worker_id is not null then 'Bună ziua! Suntem interesați de profilul dvs. pentru un proiect nou. Putem discuta detaliile? [TEST]'
    else 'Bună ziua! Mulțumim pentru acceptul de colaborare. Când aveți timp pentru o discuție? [TEST]'
  end,
  c.created_at + interval '10 minutes'
from public.chats c
join public.companies comp on comp.company_id = c.company_id
where c.company_id in (
  select u.id from auth.users u
  where u.email like '%@fidelis-test.invalid' and (u.raw_app_meta_data ->> 'fidelis_seed') = 'true'
)
and not exists (select 1 from public.chat_messages m where m.chat_id = c.id);

-- Mesajul 2 (răspuns de la partea "b")
insert into public.chat_messages (chat_id, side, user_id, name, body, created_at)
select
  c.id,
  'b',
  coalesce(w.user_id, c.partner_id),
  coalesce(w.full_name, pcomp.contact_person),
  case
    when c.worker_id is not null then 'Bună ziua! Da, sunt disponibil și mă interesează. Ce program și ce salariu oferiți? [TEST]'
    else 'Bună ziua! Suntem disponibili mâine dimineață între 09:00 și 12:00. [TEST]'
  end,
  c.created_at + interval '2 hours'
from public.chats c
left join public.workers w on w.id = c.worker_id
left join public.companies pcomp on pcomp.company_id = c.partner_id
where c.company_id in (
  select u.id from auth.users u
  where u.email like '%@fidelis-test.invalid' and (u.raw_app_meta_data ->> 'fidelis_seed') = 'true'
)
and (select count(*) from public.chat_messages m where m.chat_id = c.id) = 1;

-- Mesajul 3 (confirmare de la partea "a")
insert into public.chat_messages (chat_id, side, user_id, name, body, created_at)
select
  c.id,
  'a',
  c.company_id,
  comp.contact_person,
  'Perfect, vă trimitem toate detaliile și adresa de întâlnire în scurt timp. O zi bună! [TEST]',
  c.created_at + interval '4 hours'
from public.chats c
join public.companies comp on comp.company_id = c.company_id
where c.company_id in (
  select u.id from auth.users u
  where u.email like '%@fidelis-test.invalid' and (u.raw_app_meta_data ->> 'fidelis_seed') = 'true'
)
and (select count(*) from public.chat_messages m where m.chat_id = c.id) = 2;

-- Actualizăm ora ultimului mesaj în conversații
update public.chats c
set last_at = (select max(m.created_at) from public.chat_messages m where m.chat_id = c.id)
where c.company_id in (
  select u.id from auth.users u
  where u.email like '%@fidelis-test.invalid' and (u.raw_app_meta_data ->> 'fidelis_seed') = 'true'
)
and exists (select 1 from public.chat_messages m where m.chat_id = c.id);

commit;

notify pgrst, 'reload schema';

-- Rezumat rapid al datelor fictive introduse:
select 'muncitori_test' as categorie, count(*) as total
from public.workers w join auth.users u on u.id = w.user_id
where u.email like '%@fidelis-test.invalid' and (u.raw_app_meta_data ->> 'fidelis_seed') = 'true'
union all
select 'conturi_muncitor_test_cu_rol_corect', count(*)
from auth.users
where email like 'worker-%@fidelis-test.invalid'
  and (raw_app_meta_data ->> 'fidelis_seed') = 'true'
  and jsonb_typeof(raw_user_meta_data -> 'worker') = 'object'
union all
select 'firme_test', count(*)
from public.companies c join auth.users u on u.id = c.company_id
where u.email like '%@fidelis-test.invalid' and (u.raw_app_meta_data ->> 'fidelis_seed') = 'true'
union all
select 'locuri_de_munca_test', count(*)
from public.jobs j join auth.users u on u.id = j.company_id
where u.email like '%@fidelis-test.invalid' and (u.raw_app_meta_data ->> 'fidelis_seed') = 'true'
union all
select 'interesari_test', count(*)
from public.job_interests i
join public.jobs j on j.id = i.job_id
join auth.users cu on cu.id = j.company_id
join public.workers w on w.id = i.worker_id
join auth.users wu on wu.id = w.user_id
where cu.email like '%@fidelis-test.invalid'
  and (cu.raw_app_meta_data ->> 'fidelis_seed') = 'true'
  and wu.email like '%@fidelis-test.invalid'
  and (wu.raw_app_meta_data ->> 'fidelis_seed') = 'true'
union all
select 'anunturi_parteneriat_test', count(*)
from public.partner_ads a join auth.users u on u.id = a.company_id
where u.email like '%@fidelis-test.invalid' and (u.raw_app_meta_data ->> 'fidelis_seed') = 'true'
union all
select 'conversatii_test', count(*)
from public.chats c join auth.users u on u.id = c.company_id
where u.email like '%@fidelis-test.invalid' and (u.raw_app_meta_data ->> 'fidelis_seed') = 'true'
union all
select 'mesaje_test', count(*)
from public.chat_messages m
join public.chats c on c.id = m.chat_id
join auth.users u on u.id = c.company_id
where u.email like '%@fidelis-test.invalid' and (u.raw_app_meta_data ->> 'fidelis_seed') = 'true';
