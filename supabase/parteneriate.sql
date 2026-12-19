-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului.
-- Parteneriate între firme: anunțuri, cereri și verificarea firmelor.
-- Gratuit, o firmă publică în total 3 anunțuri și deschide în total 3 anunțuri ale altora;
-- cu abonament activ, nelimitat. Un anunț scos rămâne socotit.
-- Tabelele nu se pot citi direct: totul trece prin funcțiile de mai jos.
begin;

alter table public.companies add column if not exists verified_at timestamptz;

create table if not exists public.partner_ads (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (company_id) on delete cascade,
  kind text not null check (kind in ('caut', 'ofer')),
  title text not null check (char_length(btrim(title)) between 2 and 80),
  industry text not null check (industry ~ '^[a-z0-9-]{2,40}$'),
  city text not null check (char_length(btrim(city)) between 2 and 60),
  period text not null default '' check (char_length(period) <= 60),
  details text not null default '' check (char_length(details) <= 300),
  phone text not null check (phone ~ '^[0-9+ .()/-]{6,40}$'),
  email text not null check (char_length(email) <= 120 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  language text not null default 'ro' check (language in ('ro', 'it', 'en', 'de')),
  created_at timestamptz not null default now(),
  removed_at timestamptz
);
create index if not exists partner_ads_company on public.partner_ads (company_id);
create index if not exists partner_ads_live on public.partner_ads (created_at desc) where removed_at is null;

create table if not exists public.partner_views (
  company_id uuid not null references public.companies (company_id) on delete cascade,
  ad_id uuid not null references public.partner_ads (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (company_id, ad_id)
);

create table if not exists public.partner_requests (
  id uuid primary key default gen_random_uuid(),
  ad_id uuid not null references public.partner_ads (id) on delete cascade,
  company_id uuid not null references public.companies (company_id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'refused')),
  language text not null default 'ro' check (language in ('ro', 'it', 'en', 'de')),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  unique (ad_id, company_id)
);

create table if not exists public.partner_reports (
  ad_id uuid not null references public.partner_ads (id) on delete cascade,
  company_id uuid not null references public.companies (company_id) on delete cascade,
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  primary key (ad_id, company_id)
);

alter table public.partner_ads enable row level security;
alter table public.partner_views enable row level security;
alter table public.partner_requests enable row level security;
alter table public.partner_reports enable row level security;
revoke all on public.partner_ads, public.partner_views, public.partner_requests, public.partner_reports
  from anon, authenticated;
-- Serverul site-ului află de aici cui trimite e-mailul.
grant select on public.partner_ads, public.partner_requests, public.companies to service_role;

-- Firma își scrie singură doar datele de la înscriere, nu și că este verificată.
revoke insert on public.companies from authenticated;
grant insert (company_id, name, country, vat, address, postal_code, city, contact_person, phone,
              fields, field, hiring_categories, hiring_details, visible, updated_at)
  on public.companies to authenticated;

create or replace function public.is_site_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((
    select (u.raw_app_meta_data ->> 'admin') = 'true' from auth.users u where u.id = auth.uid()
  ), false);
$$;

create or replace function public.partner_unlimited()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.my_subscription_status() in ('active', 'trialing'), false);
$$;

-- Datele unei firme, pentru cealaltă firmă, după acceptare.
create or replace function public.partner_contact(p_company uuid, p_phone text, p_email text)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('name', c.name, 'person', c.contact_person, 'phone', p_phone, 'email', p_email)
  from public.companies c where c.company_id = p_company;
$$;

-- Câte a folosit firma din cele gratuite.
create or replace function public.partner_overview()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'verified', c.verified_at is not null,
    'unlimited', public.partner_unlimited(),
    'published', (select count(*) from public.partner_ads a where a.company_id = c.company_id),
    'opened', (select count(*) from public.partner_views v where v.company_id = c.company_id),
    'phone', c.phone)
  from public.companies c where c.company_id = auth.uid();
$$;

-- Anunțurile celorlalte firme. Cele nedeschise arată doar domeniul și orașul.
create or replace function public.partner_list()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(x.ad order by x.created_at desc), '[]'::jsonb)
  from (
    select a.created_at,
      jsonb_build_object('id', a.id, 'kind', a.kind, 'industry', a.industry, 'city', a.city,
        'opened', s.seen, 'request', r.status)
      || case when s.seen then
           jsonb_build_object('title', a.title, 'period', a.period, 'details', a.details)
         else '{}'::jsonb end as ad
    from public.partner_ads a
    join public.companies c on c.company_id = a.company_id and c.verified_at is not null
    cross join lateral (
      select public.partner_unlimited() or exists (
        select 1 from public.partner_views v where v.ad_id = a.id and v.company_id = auth.uid()
      ) as seen
    ) s
    left join public.partner_requests r on r.ad_id = a.id and r.company_id = auth.uid()
    where a.removed_at is null
      and a.company_id <> auth.uid()
      and exists (select 1 from public.companies me where me.company_id = auth.uid())
    order by a.created_at desc
    limit 500
  ) x;
$$;

-- Deschide un anunț: 'ok', 'limit' (cele 3 gratuite sunt folosite) sau 'gone'.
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
  -- Cu abonament anunțul se vede oricum; nu se socotește la cele gratuite.
  if public.partner_unlimited() then return 'ok'; end if;
  if (select count(*) from public.partner_views v where v.company_id = me) >= 3 then return 'limit'; end if;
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
     and (select count(*) from public.partner_ads a where a.company_id = me) >= 3 then return 'limit'; end if;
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

-- După publicare se pot schimba doar telefonul și e-mailul.
create or replace function public.partner_edit_contact(p_ad uuid, p_phone text, p_email text)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  update public.partner_ads a set phone = btrim(p_phone), email = btrim(p_email)
  where a.id = p_ad and a.company_id = auth.uid() and a.removed_at is null;
  return case when found then 'ok' else 'gone' end;
exception when check_violation or not_null_violation then
  return 'invalid';
end;
$$;

create or replace function public.partner_remove(p_ad uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  update public.partner_ads a set removed_at = now()
  where a.id = p_ad and a.company_id = auth.uid() and a.removed_at is null;
  return case when found then 'ok' else 'gone' end;
end;
$$;

-- Anunțurile mele și cererile primite. Un anunț scos rămâne la vedere doar dacă are parteneri acceptați.
create or replace function public.partner_mine()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', a.id, 'kind', a.kind, 'title', a.title, 'industry', a.industry, 'city', a.city,
      'period', a.period, 'details', a.details, 'phone', a.phone, 'email', a.email,
      'removed', a.removed_at is not null, 'requests', q.list
    ) order by a.removed_at is not null, a.created_at desc), '[]'::jsonb)
  from public.partner_ads a
  cross join lateral (
    select coalesce(jsonb_agg(jsonb_build_object(
        'id', r.id, 'status', r.status, 'city', c.city, 'fields', c.fields, 'field', c.field,
        'verified', c.verified_at is not null,
        'contact', case when r.status = 'accepted'
          then public.partner_contact(c.company_id, c.phone, u.email::text) end
      ) order by r.created_at desc), '[]'::jsonb) as list,
      count(*) filter (where r.status = 'accepted') as accepted
    from public.partner_requests r
    join public.companies c on c.company_id = r.company_id
    join auth.users u on u.id = r.company_id
    where r.ad_id = a.id and (a.removed_at is null or r.status = 'accepted')
  ) q
  where a.company_id = auth.uid() and (a.removed_at is null or q.accepted > 0);
$$;

-- „Vreau să colaborez”: doar pentru un anunț pe care firma îl poate vedea.
create or replace function public.partner_request(p_ad uuid, p_language text)
returns text
language plpgsql security definer set search_path = ''
as $$
declare me uuid := auth.uid();
begin
  if not exists (select 1 from public.companies c where c.company_id = me) then return 'no_company'; end if;
  perform pg_advisory_xact_lock(hashtextextended('partner:' || me::text, 0));
  if not exists (
    select 1 from public.partner_ads a join public.companies c on c.company_id = a.company_id
    where a.id = p_ad and a.removed_at is null and c.verified_at is not null and a.company_id <> me
  ) then return 'gone'; end if;
  if not public.partner_unlimited() and not exists (
    select 1 from public.partner_views v where v.ad_id = p_ad and v.company_id = me
  ) then return 'limit'; end if;
  if exists (select 1 from public.partner_requests r where r.ad_id = p_ad and r.company_id = me) then
    return 'already';
  end if;
  if (select count(*) from public.partner_requests r
      where r.company_id = me and r.created_at > now() - interval '1 day') >= 20 then return 'too_many'; end if;
  insert into public.partner_requests (ad_id, company_id, language) values (p_ad, me, p_language);
  return 'ok';
exception when check_violation or not_null_violation then
  return 'invalid';
end;
$$;

-- Cererile trimise de mine; datele celeilalte firme apar doar după acceptare.
create or replace function public.partner_sent()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', r.id, 'status', r.status, 'title', a.title, 'industry', a.industry, 'city', a.city,
      'kind', a.kind, 'removed', a.removed_at is not null,
      'contact', case when r.status = 'accepted'
        then public.partner_contact(a.company_id, a.phone, a.email) end
    ) order by r.created_at desc), '[]'::jsonb)
  from public.partner_requests r
  join public.partner_ads a on a.id = r.ad_id
  where r.company_id = auth.uid();
$$;

create or replace function public.partner_answer(p_request uuid, p_accept boolean)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  -- Răspunsul se dă o singură dată.
  update public.partner_requests r
  set status = case when p_accept then 'accepted' else 'refused' end, answered_at = now()
  from public.partner_ads a
  where r.id = p_request and a.id = r.ad_id and a.company_id = auth.uid()
    and a.removed_at is null and r.status = 'pending' and p_accept is not null;
  return case when found then 'ok' else 'gone' end;
end;
$$;

create or replace function public.partner_report(p_ad uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  -- Doar un anunț pe care firma l-a putut citi.
  insert into public.partner_reports (ad_id, company_id)
  select a.id, auth.uid() from public.partner_ads a
  where a.id = p_ad and a.removed_at is null and a.company_id <> auth.uid()
    and exists (select 1 from public.companies me where me.company_id = auth.uid())
    and (public.partner_unlimited() or exists (
      select 1 from public.partner_views v where v.ad_id = a.id and v.company_id = auth.uid()))
  on conflict do nothing;
  return case when found then 'ok' else 'already' end;
end;
$$;

-- Doar pentru administrator: firmele cu anunțuri sau cereri de verificat și anunțurile raportate.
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
      where c.verified_at is null and (
        exists (select 1 from public.partner_ads a where a.company_id = c.company_id and a.removed_at is null)
        or exists (select 1 from public.partner_requests r where r.company_id = c.company_id and r.status = 'pending'))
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

create or replace function public.partner_admin_verify(p_company uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_site_admin() then return 'forbidden'; end if;
  update public.companies c set verified_at = now() where c.company_id = p_company and c.verified_at is null;
  return case when found then 'ok' else 'gone' end;
end;
$$;

-- Un anunț raportat: se scoate (p_remove) sau rămâne, iar raportarea se închide.
create or replace function public.partner_admin_report(p_ad uuid, p_remove boolean)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_site_admin() then return 'forbidden'; end if;
  if p_remove then
    update public.partner_ads a set removed_at = now() where a.id = p_ad and a.removed_at is null;
  end if;
  update public.partner_reports p set closed_at = now() where p.ad_id = p_ad and p.closed_at is null;
  return 'ok';
end;
$$;

-- Ajutoarele nu se cheamă din browser; celelalte, doar de conturile conectate.
revoke all on function public.partner_contact(uuid, text, text) from public, anon, authenticated;
do $$
declare f text;
begin
  foreach f in array array[
    'is_site_admin()', 'partner_unlimited()', 'partner_overview()', 'partner_list()', 'partner_open(uuid)',
    'partner_publish(text, text, text, text, text, text, text, text, text)',
    'partner_edit_contact(uuid, text, text)', 'partner_remove(uuid)', 'partner_mine()',
    'partner_request(uuid, text)', 'partner_sent()', 'partner_answer(uuid, boolean)', 'partner_report(uuid)',
    'partner_admin_list()', 'partner_admin_verify(uuid)', 'partner_admin_report(uuid, boolean)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end;
$$;

commit;

notify pgrst, 'reload schema';
