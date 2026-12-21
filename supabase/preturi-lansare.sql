-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului.
-- Prețurile de lansare: cont gratuit cu 3 contacte pe lună (după aprobarea firmei) și 2 locuri de
-- muncă active, prețul plătit de fiecare abonament și garanția de 12 luni pentru primele 100 de firme.
begin;

-- Prețul lunar al fiecărui abonament, scris de server după Stripe. Cele de până acum au prețul vechi.
alter table public.subscriptions add column if not exists price_eur numeric(8, 2);
update public.subscriptions s set price_eur = case s.plan when 'basic' then 199 else 299 end
where s.price_eur is null and s.stripe_subscription_id like 'sub\_%';

-- Primele 100 de firme aprobate: prețul abonamentelor nu crește pentru ele până la „until”.
create table if not exists public.founders (
  company_id uuid primary key references public.companies (company_id) on delete cascade,
  until timestamptz not null,
  created_at timestamptz not null default now()
);
alter table public.founders enable row level security;
revoke all on public.founders from anon, authenticated;
grant select on public.founders to service_role;

create or replace function public.add_founder()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- Două aprobări în același timp nu pot trece amândouă de 100.
  perform pg_advisory_xact_lock(hashtextextended('founders', 0));
  if (select count(*) from public.founders) < 100
     and exists (select 1 from auth.users u where u.id = new.company_id
                 and u.raw_app_meta_data ->> 'admin' is distinct from 'true') then
    insert into public.founders (company_id, until) values (new.company_id, now() + interval '12 months')
    on conflict (company_id) do nothing;
  end if;
  return null;
end;
$$;
revoke all on function public.add_founder() from public, anon, authenticated;
drop trigger if exists add_founder on public.companies;
create trigger add_founder after update of verified_at on public.companies
  for each row when (old.verified_at is null and new.verified_at is not null)
  execute function public.add_founder();

-- Firmele deja aprobate intră primele, tot cu 12 luni de acum.
insert into public.founders (company_id, until)
select c.company_id, now() + interval '12 months'
from public.companies c join auth.users u on u.id = c.company_id
where c.verified_at is not null and u.raw_app_meta_data ->> 'admin' is distinct from 'true'
order by c.verified_at limit 100
on conflict (company_id) do nothing;

-- De când se numără contactele: cu Basic, luna plătită; fără abonament, luna din calendar.
create or replace function public.my_period_start()
returns timestamptz
language sql stable security definer set search_path = ''
as $$
  select coalesce(
    (select coalesce(s.period_start, s.created_at) from public.subscriptions s
     where s.company_id = (select public.my_company()) and public.my_plan() = 'basic'),
    date_trunc('month', now()));
$$;

-- Câte contacte pe lună se pot deschide unul câte unul. Aceleași numere ca în app/prices.ts.
-- Cu Premium se văd toate, deci nu se numără.
create or replace function public.my_contact_max()
returns integer
language sql stable security definer set search_path = ''
as $$
  select case
    when public.my_plan() = 'premium' then 0
    when public.my_plan() = 'basic' then 10
    when exists (select 1 from public.companies c
                 where c.company_id = (select public.my_company()) and c.verified_at is not null) then 3
    else 0 end;
$$;
revoke all on function public.my_contact_max() from public, anon, authenticated;

-- Deschide un contact inclus: 'ok', 'limit', 'gone' sau 'no_plan' (firmă neaprobată, fără abonament).
create or replace function public.open_contact(p_worker uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare me uuid := (select public.my_company());
begin
  if me is null or (public.my_plan() is null and public.my_contact_max() = 0) then return 'no_plan'; end if;
  -- Două apăsări în același timp nu pot trece amândouă de limită.
  perform pg_advisory_xact_lock(hashtextextended('contact:' || me::text, 0));
  if exists (select 1 from public.list_contacts() l where l.worker_id = p_worker::text) then return 'ok'; end if;
  if not exists (
    select 1 from public.workers w
    where w.id = p_worker and w.available is not false and not w.non_eu
      and not exists (select 1 from public.blocked_accounts b where b.id = w.id)
  ) then return 'gone'; end if;
  if public.plan_contacts_used() >= public.my_contact_max() then return 'limit'; end if;
  insert into public.plan_contacts (company_id, worker_id) values (me, p_worker);
  return 'ok';
end;
$$;

-- Tot ce arată contul firmei despre abonament.
create or replace function public.my_subscription()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'status', s.status, 'plan', s.plan, 'price', s.price_eur, 'trial_end', s.trial_end, 'cancel_at', s.cancel_at,
    'period_end', s.period_end, 'contacts_used', public.plan_contacts_used(),
    'contacts_max', public.my_contact_max(),
    'verified', exists (select 1 from public.companies c where c.company_id = me.id and c.verified_at is not null),
    'founder_until', (select f.until from public.founders f where f.company_id = me.id and f.until > now()),
    'offer', public.company_offer(me.id))
  from (select public.my_company() as id) me
  left join public.subscriptions s on s.company_id = me.id
    and not exists (select 1 from public.blocked_accounts b where b.user_id = me.id);
$$;

-- Locuri de muncă active deodată: 2 fără abonament, 5 cu Basic, oricâte cu Premium.
create or replace function public.job_max(p_plan text)
returns integer
language sql immutable set search_path = ''
as $$
  select case p_plan when 'premium' then 100000 when 'basic' then 5 else 2 end;
$$;

-- Și fără abonament firma vede meseria și orașul celor interesați, ca să aleagă pe cine deschide.
create or replace function public.my_jobs()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'verified', c.verified_at is not null, 'plan', public.my_plan(),
    'max', public.job_max(public.my_plan()),
    'active', (select count(*) from public.jobs j where j.company_id = c.company_id and j.closed_at is null),
    'jobs', (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', j.id, 'title', j.title, 'industry', j.industry, 'city', j.city, 'people', j.people,
          'starts', j.starts, 'salary', j.salary, 'housing', j.housing, 'transport', j.transport,
          'details', j.details, 'at', j.created_at, 'live', public.job_live(j.id),
          'by', (select m.name from public.company_members m where m.id = j.member_id),
          'count', q.total, 'workers', q.list) order by j.created_at desc), '[]'::jsonb)
      from public.jobs j
      cross join lateral (
        select count(*) as total,
          coalesce(jsonb_agg(jsonb_build_object(
            'id', w.id, 'field', w.field, 'city', w.city, 'years', w.experience_years, 'at', i.created_at,
            'name', case when s.seen then w.full_name end, 'phone', case when s.seen then w.phone end
          ) order by i.created_at desc), '[]'::jsonb) as list
        from public.job_interests i
        join public.workers w on w.id = i.worker_id and w.available is not false and not w.non_eu
          and not exists (select 1 from public.blocked_accounts b where b.id = w.id)
        cross join lateral (select public.company_sees_worker(c.company_id, w.id) as seen) s
        where i.job_id = j.id
      ) q
      where j.company_id = c.company_id and j.closed_at is null))
  from public.companies c where c.company_id = (select public.my_company());
$$;

create or replace function public.job_publish(
  p_title text, p_industry text, p_city text, p_people integer, p_starts text, p_salary text,
  p_housing text, p_transport text, p_details text
)
returns text
language plpgsql security definer set search_path = ''
as $$
declare me uuid := (select public.my_company());
begin
  if not exists (select 1 from public.companies c where c.company_id = me) then return 'no_company'; end if;
  if exists (select 1 from public.blocked_accounts b where b.user_id = me) then return 'no_plan'; end if;
  perform pg_advisory_xact_lock(hashtextextended('job:' || me::text, 0));
  if (select count(*) from public.jobs j where j.company_id = me and j.closed_at is null)
     >= public.job_max(public.my_plan()) then return 'limit'; end if;
  -- Cel mult 20 pe zi, ca lista să nu fie umplută de un singur cont.
  if (select count(*) from public.jobs j
      where j.company_id = me and j.created_at > now() - interval '1 day') >= 20 then return 'too_many'; end if;
  insert into public.jobs (company_id, member_id, title, industry, city, people, starts, salary, housing, transport, details)
  values (me, public.my_member(me), btrim(p_title), p_industry, btrim(p_city), p_people, btrim(coalesce(p_starts, '')),
          btrim(p_salary), p_housing, p_transport, btrim(coalesce(p_details, '')));
  -- Anunțurile închise se păstrează cel mult 12 luni, cum scrie în politica de confidențialitate.
  delete from public.jobs j where j.closed_at < now() - interval '12 months';
  return 'ok';
exception when check_violation or not_null_violation then
  return 'invalid';
end;
$$;

-- Pentru panou: și cât aduc abonamentele pe lună, și câte firme au prețul garantat.
create or replace function public.admin_plans()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when public.is_site_admin() then (
    select jsonb_build_object(
      'basic', count(*) filter (where s.status = 'active' and s.plan = 'basic'),
      'premium', count(*) filter (where s.status = 'active' and s.plan = 'premium'),
      'trial', count(*) filter (where s.status = 'trialing'),
      'income', coalesce(sum(s.price_eur) filter (where s.status = 'active'), 0),
      'founders', (select count(*) from public.founders),
      'offer', public.launch_offer_open())
    from public.subscriptions s
  ) end;
$$;

-- „Firme de verificat”: din nou toate firmele neaprobate, nu doar cele cu anunțuri, fiindcă
-- de aprobare depind contactele gratuite și lunile gratuite.
do $$
declare
  def text := pg_get_functiondef('public.partner_admin_list()'::regprocedure);
  old_part text := 'or exists (select 1 from public.partner_requests r where r.company_id = c.company_id and r.status = ''pending'')';
  new_part text := ' or (u.email !~ ''^test-[0-9]+@example\.com$'' and u.raw_app_meta_data ->> ''admin'' is distinct from ''true'')';
begin
  if strpos(def, new_part) > 0 then return; end if;
  if strpos(def, old_part) = 0 then raise exception 'partner_admin_list nu arată cum ne așteptam'; end if;
  execute replace(def, old_part, old_part || new_part);
end;
$$;

commit;

notify pgrst, 'reload schema';

-- Ce abonamente există acum și cu ce preț. Dacă lista este goală, nimeni nu plătește prețul vechi.
select s.plan as abonament, s.status as stare, s.price_eur as pret, count(*) as firme
from public.subscriptions s group by 1, 2, 3 order by 1, 2;
