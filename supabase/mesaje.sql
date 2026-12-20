-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului, după echipa-activitate.sql.
-- „Mesaje”: discuții între firme și între firme și muncitori.
--   firmă–muncitor: începe doar firma, cu un muncitor al cărui contact îl vede; nu și cu cei din afara UE.
--   firmă–firmă: după ce cererea de colaborare a fost acceptată.
-- Tabelele nu se pot citi direct: totul trece prin funcțiile de mai jos.
begin;

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  -- Partea „a”: firma care scrie muncitorului sau firma care a trimis cererea de colaborare.
  company_id uuid not null references public.companies (company_id) on delete cascade,
  -- Partea „b”: muncitorul sau firma cu anunțul.
  worker_id uuid references public.workers (id) on delete cascade,
  partner_id uuid references public.companies (company_id) on delete cascade,
  request_id uuid references public.partner_requests (id) on delete cascade,
  blocked_a boolean not null default false, -- partea „a” a blocat discuția
  blocked_b boolean not null default false,
  locked boolean not null default false,    -- închisă de administrator
  created_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  check ((worker_id is null) <> (partner_id is null) and (partner_id is null) = (request_id is null)),
  unique (company_id, worker_id),
  unique (request_id)
);
create index if not exists chats_worker on public.chats (worker_id);
create index if not exists chats_partner on public.chats (partner_id);

create table if not exists public.chat_messages (
  id bigint generated always as identity primary key,
  chat_id uuid not null references public.chats (id) on delete cascade,
  side text not null check (side in ('a', 'b')),
  user_id uuid references auth.users (id) on delete set null,
  name text not null, -- cine a scris; rămâne și după ce un coleg este scos din echipă
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_chat on public.chat_messages (chat_id, id desc);
create index if not exists chat_messages_user on public.chat_messages (user_id, created_at);
create index if not exists chat_messages_age on public.chat_messages (created_at);

-- Ce a citit fiecare cont și când i-am scris ultima dată pe e-mail.
create table if not exists public.chat_reads (
  chat_id uuid not null references public.chats (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  last_read bigint not null default 0,
  read_at timestamptz,
  open_until timestamptz, -- are discuția deschisă pe ecran
  notified_at timestamptz,
  primary key (chat_id, user_id)
);

create table if not exists public.chat_reports (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats (id) on delete cascade,
  side text not null check (side in ('a', 'b')),
  name text not null,
  reason text not null default '' check (char_length(reason) <= 500),
  created_at timestamptz not null default now(),
  closed_at timestamptz
);
create unique index if not exists chat_reports_open on public.chat_reports (chat_id, side) where closed_at is null;

alter table public.chats enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_reads enable row level security;
alter table public.chat_reports enable row level security;
revoke all on public.chats, public.chat_messages, public.chat_reads, public.chat_reports
  from anon, authenticated, service_role;

-- De ce parte a discuției este contul conectat; gol dacă nu are ce căuta în ea.
-- Colegii văd discuțiile firmei cu muncitorii; pe cele cu alte firme, doar cu acces la Parteneriate.
create or replace function public.chat_side(p_chat uuid)
returns text
language sql stable security definer set search_path = ''
as $$
  select case
    when c.worker_id is not null and c.company_id = (select public.my_company()) then 'a'
    when c.worker_id is not null and exists (
      select 1 from public.workers w where w.id = c.worker_id and w.user_id = auth.uid()) then 'b'
    when c.partner_id is not null and c.company_id = (select public.my_partner_company()) then 'a'
    when c.partner_id is not null and c.partner_id = (select public.my_partner_company()) then 'b'
  end
  from public.chats c
  where c.id = p_chat
    and not exists (select 1 from public.blocked_accounts b where b.user_id in (auth.uid(), (select public.my_company())));
$$;

-- 'ok' sau de ce nu se poate scrie: 'blocked' (am blocat eu), 'closed' sau 'plan'.
create or replace function public.chat_state(p_chat uuid, p_side text)
returns text
language sql stable security definer set search_path = ''
as $$
  select case
    when (p_side = 'a' and c.blocked_a) or (p_side = 'b' and c.blocked_b) then 'blocked'
    when c.locked or c.blocked_a or c.blocked_b
      or exists (select 1 from public.blocked_accounts b where b.id in (c.company_id, c.partner_id, c.worker_id))
      or exists (select 1 from public.workers w where w.id = c.worker_id and w.non_eu) then 'closed'
    -- O discuție începută merge mai departe cu orice abonament sau cu un contact deblocat.
    when p_side = 'a' and c.worker_id is not null and public.my_plan() is null
      and not exists (select 1 from public.list_contacts() l where l.worker_id = c.worker_id::text) then 'plan'
    else 'ok'
  end
  from public.chats c where c.id = p_chat;
$$;

-- Numele cu care scrie contul conectat.
create or replace function public.chat_my_name(p_chat uuid, p_side text)
returns text
language sql stable security definer set search_path = ''
as $$
  select case when p_side = 'b' and c.worker_id is not null
    then (select w.full_name from public.workers w where w.id = c.worker_id)
    else (select coalesce(m.name, nullif(btrim(f.contact_person), ''), f.name)
          from public.companies f
          left join public.company_members m on m.company_id = f.company_id and m.user_id = auth.uid()
          where f.company_id = case when p_side = 'a' then c.company_id else c.partner_id end) end
  from public.chats c where c.id = p_chat;
$$;

-- Cealaltă parte: numele și, dedesubt, meseria sau titlul anunțului.
create or replace function public.chat_other(p_chat uuid, p_side text)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case
    when c.worker_id is not null and p_side = 'a' then
      (select jsonb_build_object('name', w.full_name, 'about', w.field) from public.workers w where w.id = c.worker_id)
    else jsonb_build_object(
      'name', (select f.name from public.companies f
               where f.company_id = case when p_side = 'a' then c.partner_id else c.company_id end),
      'about', coalesce((select a.title from public.partner_requests r join public.partner_ads a on a.id = r.ad_id
                         where r.id = c.request_id), ''))
  end
  from public.chats c where c.id = p_chat;
$$;

-- Lista discuțiilor, cele mai noi primele.
create or replace function public.my_chats()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(public.chat_other(x.id, x.side) || jsonb_build_object(
      'id', x.id, 'worker', x.worker_id, 'request', x.request_id,
      'text', left(l.body, 120), 'mine', l.side = x.side, 'by', l.name, 'at', l.created_at,
      'unread', (select count(*) from public.chat_messages m
                 where m.chat_id = x.id and m.side <> x.side and m.id > coalesce(r.last_read, 0))
    ) order by l.id desc), '[]'::jsonb)
  from (
    select c.*, public.chat_side(c.id) as side from public.chats c
    where c.company_id = (select public.my_company()) or c.partner_id = (select public.my_company())
      or c.worker_id in (select w.id from public.workers w where w.user_id = auth.uid())
    order by c.last_at desc limit 300
  ) x
  join lateral (
    select * from public.chat_messages m
    where m.chat_id = x.id and m.created_at >= now() - interval '12 months'
    order by m.id desc limit 1
  ) l on true
  left join public.chat_reads r on r.chat_id = x.id and r.user_id = auth.uid()
  where x.side is not null;
$$;

-- În câte discuții sunt mesaje necitite.
create or replace function public.chat_unread()
returns integer
language sql stable security definer set search_path = ''
as $$
  select count(*)::integer
  from (
    select c.id, public.chat_side(c.id) as side from public.chats c
    where c.last_at >= now() - interval '12 months'
      and (c.company_id = (select public.my_company()) or c.partner_id = (select public.my_company())
        or c.worker_id in (select w.id from public.workers w where w.user_id = auth.uid()))
  ) x
  where exists (
    select 1 from public.chat_messages m
    where m.chat_id = x.id and m.side <> x.side and m.id > coalesce(
      (select r.last_read from public.chat_reads r where r.chat_id = x.id and r.user_id = auth.uid()), 0));
$$;

-- Deschide o discuție: ultimele 50 de mesaje sau cele dinaintea lui p_before. Ce se vede se socotește citit.
create or replace function public.chat_open(p_chat uuid, p_before bigint)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  my_side text := public.chat_side(p_chat);
  list jsonb;
begin
  if my_side is null then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'mine', x.side = my_side, 'name', x.name,
           'text', x.body, 'at', x.created_at) order by x.id), '[]'::jsonb) into list
  from (
    select * from public.chat_messages m
    where m.chat_id = p_chat and m.created_at >= now() - interval '12 months'
      and (p_before is null or m.id < p_before)
    order by m.id desc limit 50
  ) x;
  if p_before is null then
    insert into public.chat_reads as r (chat_id, user_id, last_read, read_at, open_until)
    values (p_chat, auth.uid(), coalesce((list -> -1 ->> 'id')::bigint, 0), now(), now() + interval '30 seconds')
    on conflict (chat_id, user_id) do update
      set last_read = greatest(r.last_read, excluded.last_read), read_at = now(), open_until = excluded.open_until;
  end if;
  return public.chat_other(p_chat, my_side) || jsonb_build_object(
    'messages', list,
    'more', exists (select 1 from public.chat_messages m
                    where m.chat_id = p_chat and m.created_at >= now() - interval '12 months'
                      and m.id < (list -> 0 ->> 'id')::bigint),
    'state', public.chat_state(p_chat, my_side),
    'reported', exists (select 1 from public.chat_reports r
                        where r.chat_id = p_chat and r.side = my_side and r.closed_at is null));
end;
$$;

-- A închis discuția de pe ecran: de acum primește din nou e-mail.
create or replace function public.chat_leave(p_chat uuid)
returns void
language sql security definer set search_path = ''
as $$
  update public.chat_reads r set open_until = null where r.chat_id = p_chat and r.user_id = auth.uid();
$$;

-- Trimite un mesaj într-o discuție (p_chat) sau începe una: cu un muncitor (p_worker) ori cu firma
-- dintr-o cerere acceptată (p_request). result: 'ok', 'blocked', 'closed', 'plan', 'gone', 'too_many' sau 'invalid'.
create or replace function public.chat_send(p_chat uuid, p_worker uuid, p_request uuid, p_body text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  target uuid := p_chat;
  me uuid;
  my_side text;
  state text;
  message bigint;
  said text := btrim(coalesce(p_body, ''), E' \t\r\n');
begin
  if auth.uid() is null then return jsonb_build_object('result', 'gone'); end if;
  if char_length(said) not between 1 and 2000 then return jsonb_build_object('result', 'invalid'); end if;
  perform pg_advisory_xact_lock(hashtextextended('chat:' || auth.uid()::text, 0));
  if (select count(*) from public.chat_messages m
      where m.user_id = auth.uid() and m.created_at > now() - interval '1 hour') >= 120 then
    return jsonb_build_object('result', 'too_many');
  end if;

  if target is null and p_worker is not null then
    me := public.my_company();
    if me is null or not exists (select 1 from public.companies c where c.company_id = me)
       or exists (select 1 from public.blocked_accounts b where b.user_id = me) then
      return jsonb_build_object('result', 'gone');
    end if;
    select c.id into target from public.chats c where c.company_id = me and c.worker_id = p_worker;
    if target is null then
      if not exists (select 1 from public.list_contacts() l where l.worker_id = p_worker::text)
         or not exists (select 1 from public.workers w where w.id = p_worker and w.user_id is not null) then
        return jsonb_build_object('result', 'gone');
      end if;
      -- Nimeni nu trimite același mesaj la toată lista.
      perform pg_advisory_xact_lock(hashtextextended('chat-new:' || me::text, 0));
      if (select count(*) from public.chats c
          where c.company_id = me and c.worker_id is not null and c.created_at > now() - interval '1 day') >= 30 then
        return jsonb_build_object('result', 'too_many');
      end if;
      insert into public.chats (company_id, worker_id) values (me, p_worker)
      on conflict (company_id, worker_id) do nothing;
      select c.id into target from public.chats c where c.company_id = me and c.worker_id = p_worker;
    end if;
  elsif target is null and p_request is not null then
    me := public.my_partner_company();
    insert into public.chats (company_id, partner_id, request_id)
    select r.company_id, a.company_id, r.id
    from public.partner_requests r join public.partner_ads a on a.id = r.ad_id
    where r.id = p_request and r.status = 'accepted' and me in (r.company_id, a.company_id)
      and not exists (select 1 from public.blocked_accounts b where b.id in (r.company_id, a.company_id))
    on conflict (request_id) do nothing;
    select c.id into target from public.chats c where c.request_id = p_request;
  end if;

  my_side := public.chat_side(target);
  if my_side is null then return jsonb_build_object('result', 'gone'); end if;
  state := public.chat_state(target, my_side);
  if state <> 'ok' then return jsonb_build_object('result', state, 'chat', target); end if;

  insert into public.chat_messages (chat_id, side, user_id, name, body)
  values (target, my_side, auth.uid(), public.chat_my_name(target, my_side), said)
  returning id into message;
  update public.chats c set last_at = now() where c.id = target;
  insert into public.chat_reads as r (chat_id, user_id, last_read, read_at)
  values (target, auth.uid(), message, now())
  on conflict (chat_id, user_id) do update set last_read = message, read_at = now();
  -- Se păstrează cel mult 12 luni, cum scrie în politica de confidențialitate.
  delete from public.chats c where c.last_at < now() - interval '12 months';
  delete from public.chat_messages m where m.created_at < now() - interval '12 months';
  return jsonb_build_object('result', 'ok', 'chat', target, 'message', message);
end;
$$;

-- Blocat, niciuna dintre părți nu mai poate scrie; deblochează doar cine a blocat.
create or replace function public.chat_block(p_chat uuid, p_on boolean)
returns text
language plpgsql security definer set search_path = ''
as $$
declare my_side text := public.chat_side(p_chat);
begin
  if my_side is null or p_on is null then return 'gone'; end if;
  update public.chats c set
    blocked_a = case when my_side = 'a' then p_on else c.blocked_a end,
    blocked_b = case when my_side = 'b' then p_on else c.blocked_b end
  where c.id = p_chat;
  return 'ok';
end;
$$;

create or replace function public.chat_report(p_chat uuid, p_reason text)
returns text
language plpgsql security definer set search_path = ''
as $$
declare my_side text := public.chat_side(p_chat);
begin
  if my_side is null then return 'gone'; end if;
  insert into public.chat_reports (chat_id, side, name, reason)
  values (p_chat, my_side, public.chat_my_name(p_chat, my_side), left(btrim(coalesce(p_reason, '')), 500))
  on conflict do nothing;
  return case when found then 'ok' else 'already' end;
end;
$$;

-- Doar pentru server: cui scriem pe e-mail despre mesajul p_message. Un singur e-mail până când
-- omul intră și citește, apoi cel mult unul pe zi; niciunul cât are discuția deschisă.
create or replace function public.chat_notify(p_message bigint)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  sent public.chat_messages;
  talk public.chats;
  other_side text;
  firm uuid;
  people uuid[];
  result jsonb;
begin
  select * into sent from public.chat_messages m where m.id = p_message;
  if not found then return null; end if;
  select * into talk from public.chats c where c.id = sent.chat_id;
  other_side := case when sent.side = 'a' then 'b' else 'a' end;

  if other_side = 'b' and talk.worker_id is not null then
    select array[w.user_id] into people from public.workers w where w.id = talk.worker_id;
  else
    firm := case when other_side = 'a' then talk.company_id else talk.partner_id end;
    -- Cine a scris deja din partea firmei și mai are acces.
    select array_agg(distinct m.user_id) into people from public.chat_messages m
    where m.chat_id = talk.id and m.side = other_side
      and (m.user_id = firm or exists (
        select 1 from public.active_members(firm) a
        where a.user_id = m.user_id and (talk.worker_id is not null or a.partners)));
    -- Încă nimeni: colegul care se ocupă de cerere sau de anunț.
    if people is null then
      select array[a.user_id] into people
      from public.partner_requests r join public.partner_ads d on d.id = r.ad_id
      join public.active_members(firm) a
        on a.partners and a.member_id = case when other_side = 'a' then r.member_id else d.member_id end
      where r.id = talk.request_id;
    end if;
    people := coalesce(people, array[firm]);
  end if;

  with told as (
    insert into public.chat_reads as r (chat_id, user_id, notified_at)
    select talk.id, x, now() from unnest(people) x where x is not null
    on conflict (chat_id, user_id) do update set notified_at = now()
      where (r.open_until is null or r.open_until < now())
        and (r.notified_at is null or r.notified_at < r.read_at or r.notified_at < now() - interval '1 day')
    returning r.user_id
  )
  select coalesce(jsonb_agg(jsonb_build_object('email', u.email, 'language', u.raw_user_meta_data ->> 'language')), '[]'::jsonb)
  into result from told join auth.users u on u.id = told.user_id where u.email is not null;

  return jsonb_build_object('to', result, 'worker', other_side = 'b' and talk.worker_id is not null,
    'from', public.chat_other(talk.id, other_side) ->> 'name');
end;
$$;

-- Administratorul vede doar discuțiile raportate, cât raportarea este deschisă.
create or replace function public.admin_chats()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when public.is_site_admin() then (
    select coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id, 'company', jsonb_build_object('id', f.company_id, 'name', f.name),
        'worker', case when w.id is not null then jsonb_build_object('id', w.id, 'name', w.full_name) end,
        'partner', case when p.company_id is not null then jsonb_build_object('id', p.company_id, 'name', p.name) end,
        'locked', c.locked, 'reports', q.list,
        'messages', (
          select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'side', m.side, 'name', m.name, 'text', m.body,
                   'at', m.created_at) order by m.id), '[]'::jsonb)
          from (select * from public.chat_messages k where k.chat_id = c.id order by k.id desc limit 200) m)
      ) order by q.first_at), '[]'::jsonb)
    from public.chats c
    join lateral (
      select jsonb_agg(jsonb_build_object('name', r.name, 'side', r.side, 'reason', r.reason, 'at', r.created_at)
               order by r.created_at) as list, min(r.created_at) as first_at
      from public.chat_reports r where r.chat_id = c.id and r.closed_at is null
    ) q on q.list is not null
    join public.companies f on f.company_id = c.company_id
    left join public.workers w on w.id = c.worker_id
    left join public.companies p on p.company_id = c.partner_id
  ) end;
$$;

-- Încheie raportarea; cu p_lock, nimeni nu mai poate scrie în discuție.
create or replace function public.admin_chat_close(p_chat uuid, p_lock boolean)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_site_admin() then return 'forbidden'; end if;
  update public.chat_reports r set closed_at = now() where r.chat_id = p_chat and r.closed_at is null;
  if not found then return 'gone'; end if;
  if p_lock then update public.chats c set locked = true where c.id = p_chat; end if;
  return 'ok';
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['chat_side(uuid)', 'chat_state(uuid, text)', 'chat_my_name(uuid, text)',
                           'chat_other(uuid, text)', 'chat_notify(bigint)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  grant execute on function public.chat_notify(bigint) to service_role;
  foreach f in array array['my_chats()', 'chat_unread()', 'chat_open(uuid, bigint)', 'chat_leave(uuid)',
                           'chat_send(uuid, uuid, uuid, text)', 'chat_block(uuid, boolean)', 'chat_report(uuid, text)',
                           'admin_chats()', 'admin_chat_close(uuid, boolean)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end;
$$;

commit;

notify pgrst, 'reload schema';
