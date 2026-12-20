-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului.
-- Conturile colegilor: firma cu abonament activ invită colegi (HR), fiecare cu parola lui.
-- Basic 1 coleg, Premium 5; administratorul poate mări numărul pentru o firmă.
-- Colegii folosesc același abonament: aceleași contacte, anunțuri și limite. Plata, datele firmei
-- și echipa rămân la contul principal.
begin;

-- Scoaterea unui coleg îi șterge și contul. Dacă nu se poate, oprim aici.
do $$
begin
  if not has_table_privilege('auth.users', 'DELETE') then
    raise exception 'Lipsește dreptul de a șterge conturile colegilor';
  end if;
end;
$$;

create table if not exists public.company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (company_id) on delete cascade,
  user_id uuid unique references auth.users (id) on delete cascade, -- gol până acceptă invitația
  email text not null check (char_length(email) between 5 and 254 and email = lower(email)),
  name text not null check (char_length(name) between 2 and 100),
  partners boolean not null default false, -- are voie și la „Parteneriate”
  token_hash text unique,                  -- codul din invitație, doar amprenta lui
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  joined_at timestamptz,
  unique (company_id, email)
);

-- Invitațiile trimise, numărate pe zi; fără nume sau adrese.
create table if not exists public.company_invites_sent (
  company_id uuid not null references public.companies (company_id) on delete cascade,
  sent_at timestamptz not null default now()
);
create index if not exists company_invites_sent_company on public.company_invites_sent (company_id, sent_at);

-- Numărul de colegi stabilit de administrator; fără rând, cel inclus în abonament.
create table if not exists public.company_seats (
  company_id uuid primary key references public.companies (company_id) on delete cascade,
  seats integer not null check (seats between 0 and 500)
);

alter table public.company_members enable row level security;
alter table public.company_invites_sent enable row level security;
alter table public.company_seats enable row level security;
revoke all on public.company_members, public.company_invites_sent, public.company_seats
  from anon, authenticated, service_role;

-- Contul colegului este făcut doar pentru firma aceasta: dispare odată cu locul lui în echipă,
-- inclusiv când se șterge firma.
create or replace function public.forget_member_account()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from auth.users u
  where u.id = old.user_id and u.raw_app_meta_data ->> 'company_member' = 'true';
  return null;
end;
$$;
revoke all on function public.forget_member_account() from public, anon, authenticated;
drop trigger if exists forget_member_account on public.company_members;
create trigger forget_member_account after delete on public.company_members
  for each row when (old.user_id is not null) execute function public.forget_member_account();

-- Abonamentul activ al unei firme; null dacă nu are sau este blocată.
create or replace function public.company_plan(p_company uuid)
returns text
language sql stable security definer set search_path = ''
as $$
  select s.plan from public.subscriptions s
  where s.company_id = p_company and s.status in ('active', 'trialing')
    and not exists (select 1 from public.blocked_accounts b where b.user_id = p_company);
$$;

-- Aceleași numere ca în app/i18n/plans.ts și în termeni.
create or replace function public.seats_included(p_plan text)
returns integer
language sql immutable set search_path = ''
as $$
  select case p_plan when 'premium' then 5 when 'basic' then 1 else 0 end;
$$;

create or replace function public.company_seat_count(p_company uuid)
returns integer
language sql stable security definer set search_path = ''
as $$
  select case when p.plan is null then 0
    else coalesce((select s.seats from public.company_seats s where s.company_id = p_company),
                  public.seats_included(p.plan)) end
  from (select public.company_plan(p_company) as plan) p;
$$;

-- Colegii care au acces acum: cei mai vechi, câți încap în abonament.
create or replace function public.active_members(p_company uuid)
returns table (member_id uuid, user_id uuid, email text, partners boolean)
language sql stable security definer set search_path = ''
as $$
  select m.id, m.user_id, m.email, m.partners from public.company_members m
  where m.company_id = p_company and m.user_id is not null
  order by m.joined_at, m.id
  limit public.company_seat_count(p_company);
$$;

-- Firma în numele căreia lucrează contul: a lui sau, la un coleg cu acces, firma care l-a invitat.
-- Null pentru un coleg fără acces.
create or replace function public.my_company()
returns uuid
language sql stable security definer set search_path = ''
as $$
  select case
    when exists (select 1 from public.company_members m where m.user_id = auth.uid()) then (
      select m.company_id from public.company_members m
      where m.user_id = auth.uid()
        and exists (select 1 from public.active_members(m.company_id) a where a.user_id = auth.uid()))
    -- Un coleg scos din echipă nu devine el însuși firmă.
    when exists (select 1 from auth.users u
                 where u.id = auth.uid()
                   and u.raw_app_meta_data ->> 'company_member' is distinct from 'true') then auth.uid()
  end;
$$;

-- La fel, pentru parteneriate: colegul are nevoie de voie de la contul principal.
create or replace function public.my_partner_company()
returns uuid
language sql stable security definer set search_path = ''
as $$
  select public.my_company()
  where not exists (
    select 1 from public.company_members m where m.user_id = auth.uid() and not m.partners);
$$;

create or replace function public.my_plan()
returns text
language sql stable security definer set search_path = ''
as $$
  select public.company_plan(public.my_company());
$$;

-- Funcțiile de până acum lucrau cu firma = contul conectat. Rămân la fel, dar întreabă
-- my_company() în loc de auth.uid(). Cele pentru datele firmei nu se schimbă: sunt ale titularului.
do $$
declare
  item record;
  old_def text;
  f regprocedure;
begin
  for item in
    select x.name, x.swap from (values
      ('my_subscription_status', 'my_company'), ('my_period_start', 'my_company'),
      ('plan_contacts_used', 'my_company'), ('list_contacts', 'my_company'),
      ('open_contact', 'my_company'), ('my_subscription', 'my_company'),
      ('partner_overview', 'my_partner_company'), ('partner_list', 'my_partner_company'),
      ('partner_open', 'my_partner_company'), ('partner_publish', 'my_partner_company'),
      ('partner_edit_contact', 'my_partner_company'), ('partner_remove', 'my_partner_company'),
      ('partner_mine', 'my_partner_company'), ('partner_request', 'my_partner_company'),
      ('partner_sent', 'my_partner_company'), ('partner_answer', 'my_partner_company'),
      ('partner_report', 'my_partner_company')) as x (name, swap)
  loop
    select p.oid::regprocedure into strict f from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname = item.name;
    old_def := pg_get_functiondef(f);
    if strpos(old_def, 'auth.uid()') > 0 then
      execute replace(old_def, 'auth.uid()', format('(select public.%s())', item.swap));
    elsif strpos(old_def, item.swap) = 0 then
      raise exception 'Funcția % nu arată cum ne așteptam', item.name;
    end if;
  end loop;
end;
$$;

-- Un coleg nu își poate face propria firmă cu același cont.
drop policy if exists "companies_insert_own" on public.companies;
create policy "companies_insert_own" on public.companies
  for insert to authenticated
  with check (company_id = (select auth.uid()) and company_id = (select public.my_company()));

-- Pagina „Echipa” (contul principal) sau ce are voie colegul conectat.
create or replace function public.my_team()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(
    (select jsonb_build_object('role', 'member', 'company', c.name, 'name', m.name, 'partners', m.partners,
              'active', public.my_company() is not null)
     from public.company_members m join public.companies c on c.company_id = m.company_id
     where m.user_id = auth.uid()),
    (select jsonb_build_object('role', 'owner', 'plan', public.company_plan(c.company_id),
              'seats', public.company_seat_count(c.company_id),
              'members', (
                select coalesce(jsonb_agg(jsonb_build_object(
                    'id', m.id, 'name', m.name, 'email', m.email, 'partners', m.partners,
                    'status', case
                      when m.user_id is null then case when m.expires_at > now() then 'invited' else 'expired' end
                      when exists (select 1 from public.active_members(c.company_id) a where a.member_id = m.id) then 'active'
                      else 'paused' end
                  ) order by m.joined_at nulls last, m.created_at), '[]'::jsonb)
                from public.company_members m where m.company_id = c.company_id))
     from public.companies c where c.company_id = auth.uid()),
    '{"role": "none"}'::jsonb);
$$;

create or replace function public.team_set_partners(p_id uuid, p_partners boolean)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  if p_partners is null then return 'invalid'; end if;
  update public.company_members m set partners = p_partners
  where m.id = p_id and m.company_id = auth.uid();
  return case when found then 'ok' else 'gone' end;
end;
$$;

-- Scoate colegul (contul lui se șterge prin forget_member_account). O invitație se retrage la fel.
create or replace function public.team_remove(p_id uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.company_members m where m.id = p_id and m.company_id = auth.uid();
  return case when found then 'ok' else 'gone' end;
end;
$$;

-- De aici, doar pentru serverul site-ului: el face codul invitației și îl trimite numai pe e-mail.
-- 'ok', 'no_plan', 'limit', 'taken' (adresa are deja cont), 'already', 'too_many' sau 'invalid'.
create or replace function public.team_invite(
  p_owner uuid, p_email text, p_name text, p_partners boolean, p_hash text
)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  mail text := lower(btrim(coalesce(p_email, '')));
  old_member public.company_members;
begin
  if not exists (select 1 from public.companies c where c.company_id = p_owner)
     or public.company_plan(p_owner) is null then return 'no_plan'; end if;
  if mail !~ '^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$' or char_length(coalesce(p_hash, '')) <> 64
     or char_length(btrim(coalesce(p_name, ''))) not between 2 and 100 then return 'invalid'; end if;
  perform pg_advisory_xact_lock(hashtextextended('team:' || p_owner::text, 0));

  select * into old_member from public.company_members m where m.company_id = p_owner and m.email = mail;
  if old_member.user_id is not null then return 'already'; end if;
  if exists (select 1 from auth.users u where lower(u.email) = mail) then return 'taken'; end if;
  if (select count(*) from public.company_members m
      where m.company_id = p_owner and m.email <> mail
        and (m.user_id is not null or m.expires_at > now())) >= public.company_seat_count(p_owner) then
    return 'limit';
  end if;
  if (select count(*) from public.company_invites_sent s
      where s.company_id = p_owner and s.sent_at > now() - interval '1 day') >= 20 then return 'too_many'; end if;
  delete from public.company_invites_sent s where s.company_id = p_owner and s.sent_at < now() - interval '1 day';
  insert into public.company_invites_sent (company_id) values (p_owner);

  -- Retrimiterea face un cod nou; cel vechi nu mai merge.
  insert into public.company_members (company_id, email, name, partners, token_hash, expires_at)
  values (p_owner, mail, btrim(p_name), coalesce(p_partners, false), p_hash, now() + interval '7 days')
  on conflict (company_id, email) do update
    set name = excluded.name, partners = excluded.partners,
        token_hash = excluded.token_hash, expires_at = excluded.expires_at;
  return 'ok';
exception when check_violation or not_null_violation then
  return 'invalid';
end;
$$;

-- Invitația din link, cât este valabilă; null altfel.
create or replace function public.team_invitation(p_hash text)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('company', c.name, 'email', m.email, 'name', m.name)
  from public.company_members m join public.companies c on c.company_id = m.company_id
  where m.token_hash = p_hash and m.user_id is null and m.expires_at > now()
    and public.company_plan(m.company_id) is not null;
$$;

-- Leagă contul nou de firmă: 'ok', 'gone' sau 'limit'.
create or replace function public.team_join(p_hash text, p_user uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare target public.company_members;
begin
  select * into target from public.company_members m where m.token_hash = p_hash and m.user_id is null;
  if not found then return 'gone'; end if;
  perform pg_advisory_xact_lock(hashtextextended('team:' || target.company_id::text, 0));
  if (select count(*) from public.company_members m
      where m.company_id = target.company_id and m.user_id is not null)
     >= public.company_seat_count(target.company_id) then return 'limit'; end if;
  update public.company_members m
  set user_id = p_user, joined_at = now(), token_hash = null, expires_at = null
  where m.id = target.id and m.token_hash = p_hash and m.user_id is null and m.expires_at > now()
    and exists (select 1 from auth.users u where u.id = p_user and lower(u.email) = m.email
                and u.raw_app_meta_data ->> 'company_member' = 'true');
  return case when found then 'ok' else 'gone' end;
end;
$$;

-- Cui scriem despre un parteneriat, pe lângă contul principal.
create or replace function public.team_partner_emails(p_company uuid)
returns setof text
language sql stable security definer set search_path = ''
as $$
  select a.email from public.active_members(p_company) a where a.partners;
$$;

-- Pentru panou: echipa unei firme și numărul de locuri.
create or replace function public.admin_team(p_company uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when public.is_site_admin() then jsonb_build_object(
    'seats', public.company_seat_count(p_company),
    'included', public.seats_included(public.company_plan(p_company)),
    'custom', (select s.seats from public.company_seats s where s.company_id = p_company),
    'members', (
      select coalesce(jsonb_agg(jsonb_build_object('name', m.name, 'email', m.email, 'joined', m.joined_at)
        order by m.joined_at nulls last, m.created_at), '[]'::jsonb)
      from public.company_members m where m.company_id = p_company)
  ) end;
$$;

-- p_seats gol: înapoi la numărul inclus în abonament.
create or replace function public.admin_set_seats(p_company uuid, p_seats integer)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  firm text;
  before integer;
begin
  if not public.is_site_admin() then return 'forbidden'; end if;
  if p_seats is not null and p_seats not between 0 and 500 then return 'invalid'; end if;
  select c.name into firm from public.companies c where c.company_id = p_company;
  if not found then return 'gone'; end if;
  select s.seats into before from public.company_seats s where s.company_id = p_company;
  if p_seats is null then
    delete from public.company_seats s where s.company_id = p_company;
  else
    insert into public.company_seats (company_id, seats) values (p_company, p_seats)
    on conflict (company_id) do update set seats = excluded.seats;
  end if;
  if p_seats is distinct from before then
    perform public.admin_write_log('edit', 'company', p_company, firm,
      jsonb_build_object('seats', jsonb_build_array(before, p_seats)));
  end if;
  return 'ok';
end;
$$;

do $$
declare f text;
begin
  -- Ajutătoare: nu se cheamă din afară.
  foreach f in array array[
    'company_plan(uuid)', 'seats_included(text)', 'company_seat_count(uuid)', 'active_members(uuid)'
  ] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  -- Doar serverul.
  foreach f in array array[
    'team_invite(uuid, text, text, boolean, text)', 'team_invitation(text)', 'team_join(text, uuid)',
    'team_partner_emails(uuid)'
  ] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
  -- Conturile conectate.
  foreach f in array array[
    'my_company()', 'my_partner_company()', 'my_plan()', 'my_team()', 'team_set_partners(uuid, boolean)',
    'team_remove(uuid)', 'admin_team(uuid)', 'admin_set_seats(uuid, integer)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end;
$$;

commit;

notify pgrst, 'reload schema';
