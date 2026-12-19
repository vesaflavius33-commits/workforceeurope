-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului.
-- Două abonamente. Basic, pe lună: 10 contacte de personal din UE, 5 anunțuri de parteneriat
-- deschise și 5 publicate. Premium: nelimitat.
-- Promoția de lansare: 2 luni de Premium gratuite, după ce firma este aprobată.
begin;

-- Abonamentele de până acum dădeau acces la tot, deci rămân Premium.
alter table public.subscriptions
  add column if not exists plan text not null default 'premium'
    check (plan in ('basic', 'premium')),
  add column if not exists period_start timestamptz, -- luna plătită acum; de aici se numără limitele
  add column if not exists period_end timestamptz,
  add column if not exists trial_end timestamptz,   -- sfârșitul perioadei gratuite
  add column if not exists cancel_at timestamptz,   -- când se oprește, dacă a fost anulat
  add column if not exists trial_used boolean not null default false;

-- Promoția: ended_at gol înseamnă pornită. Cine s-a înscris cât era pornită o păstrează.
create table if not exists public.launch_offer (
  id boolean primary key default true check (id),
  ended_at timestamptz
);
insert into public.launch_offer (id) values (true) on conflict do nothing;
alter table public.launch_offer enable row level security;
revoke all on public.launch_offer from anon, authenticated;

-- Abonamentul care dă drepturi acum; null dacă nu este activ sau contul este blocat.
create or replace function public.my_plan()
returns text
language sql stable security definer set search_path = ''
as $$
  select s.plan from public.subscriptions s
  where s.company_id = auth.uid() and s.status in ('active', 'trialing')
    and not exists (select 1 from public.blocked_accounts b where b.user_id = auth.uid());
$$;

-- Basic: de când se numără limitele lunii plătite.
create or replace function public.my_period_start()
returns timestamptz
language sql stable security definer set search_path = ''
as $$
  select coalesce(s.period_start, s.created_at) from public.subscriptions s where s.company_id = auth.uid();
$$;

-- Contactele deschise cu Basic. Rămân vizibile și după ce luna se încheie.
create table if not exists public.plan_contacts (
  company_id uuid not null references public.companies (company_id) on delete cascade,
  worker_id uuid not null references public.workers (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (company_id, worker_id)
);
alter table public.plan_contacts enable row level security;
revoke all on public.plan_contacts from anon, authenticated;

create or replace function public.plan_contacts_used()
returns integer
language sql stable security definer set search_path = ''
as $$
  select count(*)::integer from public.plan_contacts k
  where k.company_id = auth.uid() and k.created_at >= public.my_period_start();
$$;

-- Contactele: cele deblocate cu plată, cele deschise cu Basic sau toate, cu Premium.
create or replace function public.list_contacts()
returns table (worker_id text, full_name text, phone text)
language sql stable security definer set search_path = ''
as $$
  select w.id::text, w.full_name::text, w.phone::text
  from public.workers w
  where auth.uid() is not null
    and not w.non_eu
    and not exists (select 1 from public.blocked_accounts b where b.id = w.id or b.user_id = auth.uid())
    and (
      exists (
        select 1 from public.unlocks u
        where u.worker_id = w.id and u.company_id::text = auth.uid()::text
      )
      or exists (
        select 1 from public.plan_contacts k
        where k.worker_id = w.id and k.company_id = auth.uid()
      )
      or (w.available is not false and public.my_plan() = 'premium')
    );
$$;

-- Lista din afara UE: cu orice abonament.
create or replace function public.list_workers()
returns table (
  id text, field text, city text, experience_years integer, available boolean,
  employed boolean, start_type text, notice_days integer, available_from date,
  age integer
)
language sql stable security definer set search_path = ''
as $$
  select w.id::text, w.field::text, w.city::text, w.experience_years::integer,
         w.available::boolean, w.employed, w.start_type, w.notice_days,
         w.available_from,
         extract(year from age(current_date, w.birth_date))::integer
  from public.workers w
  where w.available is not false
    and (not w.non_eu or public.my_plan() is not null);
$$;

-- Deschide un contact cu Basic: 'ok', 'limit', 'gone' sau 'no_plan'.
create or replace function public.open_contact(p_worker uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare me uuid := auth.uid();
begin
  if public.my_plan() is null then return 'no_plan'; end if;
  -- Două apăsări în același timp nu pot trece amândouă de limită.
  perform pg_advisory_xact_lock(hashtextextended('contact:' || me::text, 0));
  if exists (select 1 from public.list_contacts() l where l.worker_id = p_worker::text) then return 'ok'; end if;
  if not exists (
    select 1 from public.workers w
    where w.id = p_worker and w.available is not false and not w.non_eu
      and not exists (select 1 from public.blocked_accounts b where b.id = w.id)
  ) then return 'gone'; end if;
  if public.plan_contacts_used() >= 10 then return 'limit'; end if;
  insert into public.plan_contacts (company_id, worker_id) values (me, p_worker);
  return 'ok';
end;
$$;

-- Parteneriate: nelimitat doar cu Premium.
create or replace function public.partner_unlimited()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.my_plan() = 'premium', false);
$$;

-- Basic: 5 pe lună. Fără abonament: 3 în total.
create or replace function public.partner_max()
returns integer
language sql stable security definer set search_path = ''
as $$
  select case when public.my_plan() = 'basic' then 5 else 3 end;
$$;

create or replace function public.partner_since()
returns timestamptz
language sql stable security definer set search_path = ''
as $$
  select case when public.my_plan() = 'basic' then public.my_period_start() else '-infinity'::timestamptz end;
$$;

create or replace function public.partner_overview()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'verified', c.verified_at is not null,
    'unlimited', public.partner_unlimited(),
    'monthly', coalesce(public.my_plan() = 'basic', false),
    'max', public.partner_max(),
    'published', (select count(*) from public.partner_ads a where a.company_id = c.company_id and a.created_at >= public.partner_since()),
    'opened', (select count(*) from public.partner_views v where v.company_id = c.company_id and v.created_at >= public.partner_since()),
    'phone', c.phone)
  from public.companies c where c.company_id = auth.uid();
$$;

create or replace function public.partner_open(p_ad uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare me uuid := auth.uid();
begin
  if not exists (select 1 from public.companies c where c.company_id = me) then return 'no_company'; end if;
  -- Două apăsări în același timp nu pot trece amândouă de limită.
  perform pg_advisory_xact_lock(hashtextextended('partner:' || me::text, 0));
  if not exists (
    select 1 from public.partner_ads a join public.companies c on c.company_id = a.company_id
    where a.id = p_ad and a.removed_at is null and c.verified_at is not null and a.company_id <> me
  ) then return 'gone'; end if;
  if exists (select 1 from public.partner_views v where v.ad_id = p_ad and v.company_id = me) then return 'ok'; end if;
  -- Cu Premium anunțul se vede oricum; nu se socotește.
  if public.partner_unlimited() then return 'ok'; end if;
  if (select count(*) from public.partner_views v 
      where v.company_id = me and v.created_at >= public.partner_since()) >= public.partner_max() then return 'limit'; end if;
  insert into public.partner_views (company_id, ad_id) values (me, p_ad);
  return 'ok';
end;
$$;

create or replace function public.partner_publish(
  p_kind text, p_title text, p_industry text, p_city text, p_period text, p_details text,
  p_phone text, p_email text, p_language text
)
returns text
language plpgsql security definer set search_path = ''
as $$
declare me uuid := auth.uid();
begin
  if not exists (select 1 from public.companies c where c.company_id = me) then return 'no_company'; end if;
  perform pg_advisory_xact_lock(hashtextextended('partner:' || me::text, 0));
  if not public.partner_unlimited()
     and (select count(*) from public.partner_ads a 
         where a.company_id = me and a.created_at >= public.partner_since()) >= public.partner_max() then return 'limit'; end if;
  -- Și cu abonament, cel mult 20 pe zi, ca lista să nu fie umplută de un singur cont.
  if (select count(*) from public.partner_ads a
      where a.company_id = me and a.created_at > now() - interval '1 day') >= 20 then return 'too_many'; end if;
  insert into public.partner_ads (company_id, kind, title, industry, city, period, details, phone, email, language)
  values (me, p_kind, btrim(p_title), p_industry, btrim(p_city), btrim(coalesce(p_period, '')),
          btrim(coalesce(p_details, '')), btrim(p_phone), btrim(p_email), p_language);
  return 'ok';
exception when check_violation or not_null_violation then
  return 'invalid';
end;
$$;

-- Lunile gratuite: 'ready' (le poate activa), 'approval' (așteaptă aprobarea) sau null.
-- O singură dată pentru fiecare firmă și pentru fiecare cod fiscal.
create or replace function public.company_offer(p_company uuid)
returns text
language sql stable security definer set search_path = ''
as $$
  select case when c.verified_at is null then 'approval' else 'ready' end
  from public.companies c
  join auth.users u on u.id = c.company_id
  where c.company_id = p_company
    and exists (select 1 from public.launch_offer o where o.ended_at is null or u.created_at < o.ended_at)
    and not exists (select 1 from public.subscriptions s where s.company_id = p_company)
    and not exists (select 1 from public.blocked_accounts b where b.user_id = p_company)
    and not exists (
      select 1 from public.companies x join public.subscriptions s on s.company_id = x.company_id
      where s.trial_used and c.vat <> '' and x.vat = c.vat and x.country = c.country
    );
$$;

-- Tot ce arată contul firmei despre abonament.
create or replace function public.my_subscription()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'status', s.status, 'plan', s.plan, 'trial_end', s.trial_end, 'cancel_at', s.cancel_at,
    'period_end', s.period_end, 'contacts_used', public.plan_contacts_used(),
    'offer', public.company_offer(auth.uid()))
  from (select auth.uid() as id) me
  left join public.subscriptions s on s.company_id = me.id
    and not exists (select 1 from public.blocked_accounts b where b.user_id = me.id);
$$;

-- Public: doar dacă promoția este pornită.
create or replace function public.launch_offer_open()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.launch_offer o where o.ended_at is null);
$$;

-- Pentru panou: câte abonamente plătite sunt din fiecare, câte sunt în perioada gratuită.
create or replace function public.admin_plans()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when public.is_site_admin() then (
    select jsonb_build_object(
      'basic', count(*) filter (where s.status = 'active' and s.plan = 'basic'),
      'premium', count(*) filter (where s.status = 'active' and s.plan = 'premium'),
      'trial', count(*) filter (where s.status = 'trialing'),
      'offer', public.launch_offer_open())
    from public.subscriptions s
  ) end;
$$;

create or replace function public.admin_set_offer(p_open boolean)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_site_admin() then return 'forbidden'; end if;
  if p_open is null then return 'invalid'; end if;
  update public.launch_offer o set ended_at = case when p_open then null else now() end
  where (o.ended_at is null) <> p_open;
  if found then
    perform public.admin_write_log(case when p_open then 'offer_on' else 'offer_off' end, 'company', auth.uid(), '', null);
  end if;
  return 'ok';
end;
$$;

-- Fișa firmei, ca înainte, plus ce abonament are.
create or replace function public.admin_card(p_kind text, p_id uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when public.is_site_admin() then (
    select x.card || jsonb_build_object(
      'id', p_id,
      'email', u.email,
      'last_sign_in', u.last_sign_in_at,
      'admin', coalesce(u.raw_app_meta_data ->> 'admin' = 'true', false),
      'block', (select jsonb_build_object('reason', b.reason, 'at', b.created_at)
                from public.blocked_accounts b where b.id = p_id),
      'history', (
        select coalesce(jsonb_agg(jsonb_build_object('action', l.action, 'kind', l.kind, 'name', l.name,
                 'details', l.details, 'at', l.created_at) order by l.id desc), '[]'::jsonb)
        from (select * from public.admin_log g where g.target_id = p_id order by g.id desc limit 10) l
      ))
    from (
      select c.company_id as user_id, jsonb_build_object(
        'name', c.name, 'country', c.country, 'vat', c.vat, 'address', c.address,
        'postal_code', c.postal_code, 'city', c.city, 'contact_person', c.contact_person,
        'phone', c.phone, 'fields', c.fields, 'field', c.field,
        'verified', c.verified_at is not null,
        'subscription', (select s.status from public.subscriptions s where s.company_id = c.company_id),
        'plan', (select s.plan from public.subscriptions s where s.company_id = c.company_id),
        'trial_end', (select s.trial_end from public.subscriptions s where s.company_id = c.company_id),
        'cancel_at', (select s.cancel_at from public.subscriptions s where s.company_id = c.company_id),
        'ads', (select coalesce(jsonb_agg(a.title order by a.created_at desc), '[]'::jsonb)
                from public.partner_ads a where a.company_id = c.company_id and a.removed_at is null),
        'created_at', (select k.created_at from auth.users k where k.id = c.company_id)) as card
      from public.companies c where p_kind = 'company' and c.company_id = p_id
      union all
      select w.user_id, jsonb_build_object(
        'full_name', w.full_name, 'phone', w.phone, 'city', w.city, 'birth_date', w.birth_date,
        'non_eu', w.non_eu, 'category', w.category, 'field', w.field,
        'experience_years', w.experience_years, 'certificates', w.certificates,
        'files', cardinality(w.certificate_paths), 'employed', w.employed, 'start_type', w.start_type,
        'notice_days', w.notice_days, 'available_from', w.available_from, 'created_at', w.created_at)
      from public.workers w where p_kind = 'worker' and w.id = p_id
    ) x
    left join auth.users u on u.id = x.user_id
  ) end;
$$;

-- Firmele de verificat, ca înainte, plus cele care așteaptă aprobarea pentru lunile gratuite.
create or replace function public.partner_admin_list()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when public.is_site_admin() then jsonb_build_object(
    'companies', (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', c.company_id, 'name', c.name, 'country', c.country, 'vat', c.vat, 'address', c.address,
          'postal_code', c.postal_code, 'city', c.city, 'person', c.contact_person, 'phone', c.phone,
          'email', u.email, 'fields', c.fields, 'field', c.field,
          'ads', (select coalesce(jsonb_agg(a.title), '[]'::jsonb) from public.partner_ads a
                  where a.company_id = c.company_id and a.removed_at is null)
        ) order by c.name), '[]'::jsonb)
      from public.companies c join auth.users u on u.id = c.company_id
      where c.verified_at is null
        and not exists (select 1 from public.blocked_accounts b where b.id = c.company_id)
        and (
          exists (select 1 from public.partner_ads a where a.company_id = c.company_id and a.removed_at is null)
          or exists (select 1 from public.partner_requests r where r.company_id = c.company_id and r.status = 'pending')
          or (u.email !~ '^test-[0-9]+@example\.com$' and public.company_offer(c.company_id) = 'approval'))
    ),
    'reports', (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id, 'title', a.title, 'details', a.details, 'city', a.city, 'industry', a.industry,
          'company', c.name, 'email', u.email,
          'count', (select count(*) from public.partner_reports p where p.ad_id = a.id and p.closed_at is null)
        ) order by a.created_at), '[]'::jsonb)
      from public.partner_ads a
      join public.companies c on c.company_id = a.company_id
      join auth.users u on u.id = a.company_id
      where a.removed_at is null
        and exists (select 1 from public.partner_reports p where p.ad_id = a.id and p.closed_at is null)
    )
  ) end;
$$;

revoke all on function public.company_offer(uuid) from public, anon, authenticated;
grant execute on function public.company_offer(uuid) to service_role;
revoke all on function public.my_period_start(), public.plan_contacts_used(), public.partner_max(), public.partner_since()
  from public, anon, authenticated;
revoke all on function public.launch_offer_open() from public;
grant execute on function public.launch_offer_open() to anon, authenticated;
do $$
declare f text;
begin
  foreach f in array array[
    'my_plan()', 'my_subscription()', 'open_contact(uuid)', 'admin_plans()', 'admin_set_offer(boolean)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end;
$$;

commit;

notify pgrst, 'reload schema';
