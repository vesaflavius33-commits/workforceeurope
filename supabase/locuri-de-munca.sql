-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului, după parteneriate-reguli.sql.
-- „Noutăți”: locuri de muncă puse de firmele cu abonament. Muncitorii văd numele firmei, apasă
-- „Mă interesează” și îi pot scrie gratuit. Firma vede cine este omul doar dacă are acces la contact.
-- Tabelele nu se pot citi direct: totul trece prin funcțiile de mai jos.
begin;

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (company_id) on delete cascade,
  member_id uuid references public.company_members (id) on delete set null, -- colegul care l-a pus
  title text not null check (char_length(btrim(title)) between 2 and 80),
  industry text not null check (industry ~ '^[a-z0-9-]{2,40}$'),
  city text not null check (char_length(btrim(city)) between 2 and 60),
  people integer not null check (people between 1 and 500),
  starts text not null default '' check (char_length(starts) <= 60),
  salary text not null check (char_length(btrim(salary)) between 2 and 60),
  housing text not null check (housing in ('free', 'paid', 'none')),
  transport text not null check (transport in ('provided', 'refunded', 'none')),
  details text not null default '' check (char_length(details) <= 600),
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  mailed_at timestamptz -- când am scris ultima dată firmei despre cine este interesat
);
create index if not exists jobs_company on public.jobs (company_id, created_at desc);
create index if not exists jobs_live on public.jobs (created_at desc) where closed_at is null;

create table if not exists public.job_interests (
  job_id uuid not null references public.jobs (id) on delete cascade,
  worker_id uuid not null references public.workers (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (job_id, worker_id)
);
create index if not exists job_interests_worker on public.job_interests (worker_id, created_at);

create table if not exists public.job_reports (
  job_id uuid not null references public.jobs (id) on delete cascade,
  worker_id uuid not null references public.workers (id) on delete cascade,
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  primary key (job_id, worker_id)
);

alter table public.jobs enable row level security;
alter table public.job_interests enable row level security;
alter table public.job_reports enable row level security;
revoke all on public.jobs, public.job_interests, public.job_reports from anon, authenticated, service_role;
grant select on public.jobs to service_role;

-- Câte locuri de muncă pot fi active deodată: 5 cu Basic, oricâte cu Premium, niciunul fără abonament.
create or replace function public.job_max(p_plan text)
returns integer
language sql immutable set search_path = ''
as $$
  select case p_plan when 'premium' then 100000 when 'basic' then 5 else 0 end;
$$;

-- Se vede de muncitori: anunț activ, firmă verificată, cu abonament și în limita lui (cele mai noi).
create or replace function public.job_live(p_job uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.jobs j
    join public.companies c on c.company_id = j.company_id and c.verified_at is not null
    where j.id = p_job and j.closed_at is null
      and (select count(*) from public.jobs n
           where n.company_id = j.company_id and n.closed_at is null and (n.created_at, n.id) > (j.created_at, j.id))
        < public.job_max(public.company_plan(j.company_id)));
$$;

-- Muncitorul contului conectat; gol dacă nu are profil sau este blocat.
create or replace function public.my_worker_id()
returns uuid
language sql stable security definer set search_path = ''
as $$
  select w.id from public.workers w
  where w.user_id = auth.uid()
    and not exists (select 1 from public.blocked_accounts b where b.id = w.id or b.user_id = auth.uid())
  limit 1;
$$;

-- Firma are voie să știe cine este omul: contact plătit, deschis cu Basic sau Premium.
create or replace function public.company_sees_worker(p_company uuid, p_worker uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.company_plan(p_company) = 'premium', false)
    or exists (select 1 from public.unlocks u where u.worker_id = p_worker and u.company_id::text = p_company::text)
    or exists (select 1 from public.plan_contacts k where k.worker_id = p_worker and k.company_id = p_company);
$$;

-- Muncitorul a scris primul, iar firma nici nu i-a răspuns, nici nu îi vede contactul.
create or replace function public.chat_locked(p_chat uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.chats c
    where c.id = p_chat and c.worker_id is not null
      and not exists (select 1 from public.chat_messages m where m.chat_id = c.id and m.side = 'a')
      and not public.company_sees_worker(c.company_id, c.worker_id));
$$;

-- Muncitor: locurile de muncă, cele mai noi primele. 'fits': este în domeniile lui.
create or replace function public.job_feed()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'visible', w.available is not false, 'non_eu', coalesce(w.non_eu, false),
    'jobs', (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', j.id, 'company', c.name, 'title', j.title, 'industry', j.industry, 'city', j.city,
          'people', j.people, 'starts', j.starts, 'salary', j.salary, 'housing', j.housing,
          'transport', j.transport, 'details', j.details, 'at', j.created_at,
          'fits', coalesce(j.industry = any (string_to_array(w.category::text, ',')), false),
          'interested', exists (select 1 from public.job_interests i where i.job_id = j.id and i.worker_id = w.id),
          'reported', exists (select 1 from public.job_reports r where r.job_id = j.id and r.worker_id = w.id),
          'chat', (select h.id from public.chats h where h.company_id = j.company_id and h.worker_id = w.id)
        ) order by j.created_at desc), '[]'::jsonb)
      from (select * from public.jobs x where x.closed_at is null and public.job_live(x.id)
            order by x.created_at desc limit 200) j
      join public.companies c on c.company_id = j.company_id))
  from (select public.my_worker_id() as id) me
  left join public.workers w on w.id = me.id
  where me.id is not null or public.is_site_admin(); -- adminul le vede în contul de exemplu
$$;

-- „Mă interesează” sau renunță: 'ok', 'already', 'gone', 'hidden', 'non_eu' sau 'too_many'.
create or replace function public.job_interest(p_job uuid, p_on boolean)
returns text
language plpgsql security definer set search_path = ''
as $$
declare me public.workers;
begin
  select * into me from public.workers w where w.id = (select public.my_worker_id());
  if me.id is null then return 'gone'; end if;
  if p_on is not true then
    delete from public.job_interests i where i.job_id = p_job and i.worker_id = me.id;
    return 'ok';
  end if;
  if not public.job_live(p_job) then return 'gone'; end if;
  -- Pentru cei din afara UE, legătura o facem noi.
  if me.non_eu then return 'non_eu'; end if;
  if me.available is false then return 'hidden'; end if;
  perform pg_advisory_xact_lock(hashtextextended('job-interest:' || me.id::text, 0));
  if exists (select 1 from public.job_interests i where i.job_id = p_job and i.worker_id = me.id) then
    return 'already';
  end if;
  if (select count(*) from public.job_interests i
      where i.worker_id = me.id and i.created_at > now() - interval '1 day') >= 30 then return 'too_many'; end if;
  insert into public.job_interests (job_id, worker_id) values (p_job, me.id);
  return 'ok';
end;
$$;

-- Muncitorul îi scrie firmei din anunț: se trece și ca interesat. Răspunde ca chat_send.
create or replace function public.job_write(p_job uuid, p_body text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := public.my_worker_id();
  firm uuid;
  talk uuid;
  answer text;
begin
  if char_length(btrim(coalesce(p_body, ''), E' \t\r\n')) not between 1 and 2000 then
    return jsonb_build_object('result', 'invalid');
  end if;
  answer := public.job_interest(p_job, true);
  if answer not in ('ok', 'already') then
    return jsonb_build_object('result', case when answer = 'too_many' then answer else 'gone' end);
  end if;
  select j.company_id into firm from public.jobs j where j.id = p_job;
  insert into public.chats (company_id, worker_id) values (firm, me)
  on conflict (company_id, worker_id) do nothing;
  select c.id into talk from public.chats c where c.company_id = firm and c.worker_id = me;
  return public.chat_send(talk, null, null, p_body);
end;
$$;

create or replace function public.job_report(p_job uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare me uuid := public.my_worker_id();
begin
  if me is null or not public.job_live(p_job) then return 'gone'; end if;
  insert into public.job_reports (job_id, worker_id) values (p_job, me) on conflict do nothing;
  return case when found then 'ok' else 'already' end;
end;
$$;

-- Firmă: locurile ei de muncă și cine este interesat. Fără abonament vede doar câți sunt;
-- cu Basic, meseria și orașul, iar numele și telefonul după ce deschide contactul.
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
          case when (select public.my_plan()) is null then '[]'::jsonb
          else coalesce(jsonb_agg(jsonb_build_object(
            'id', w.id, 'field', w.field, 'city', w.city, 'years', w.experience_years, 'at', i.created_at,
            'name', case when s.seen then w.full_name end, 'phone', case when s.seen then w.phone end
          ) order by i.created_at desc), '[]'::jsonb) end as list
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
  if public.my_plan() is null then return 'no_plan'; end if;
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

create or replace function public.job_close(p_job uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  update public.jobs j set closed_at = now()
  where j.id = p_job and j.company_id = (select public.my_company()) and j.closed_at is null;
  return case when found then 'ok' else 'gone' end;
end;
$$;

-- Firmă: „Noutăți”. Lucrările altor firme, cu aceleași reguli ca la Parteneriate, și oamenii nou-veniți.
create or replace function public.company_feed()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(x.post order by x.at desc), '[]'::jsonb)
  from (
    (select a.created_at as at,
       e || jsonb_build_object('type', 'work', 'at', a.created_at, 'fits', a.industry = any (me.fields)) as post
     from public.companies me
     cross join lateral jsonb_array_elements(public.partner_list()) e
     join public.partner_ads a on a.id = (e ->> 'id')::uuid
     where me.company_id = (select public.my_partner_company())
     order by a.created_at desc limit 40)
    union all
    (select w.created_at,
       jsonb_build_object('type', 'person', 'id', w.id, 'field', w.field, 'city', w.city,
         'years', w.experience_years, 'industry', split_part(w.category::text, ',', 1), 'at', w.created_at,
         'non_eu', w.non_eu, 'fits', string_to_array(w.category::text, ',') && me.fields)
     from public.workers w
     join public.companies me on me.company_id = (select public.my_company())
     where w.available is not false and w.start_type is distinct from 'unavailable'
       and (not w.non_eu or (select public.my_plan()) is not null)
     order by w.created_at desc limit 40)
  ) x;
$$;

-- Doar pentru server: cui spunem că cineva este interesat. Un e-mail pe zi pentru un anunț.
create or replace function public.job_notify(p_job uuid)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  job public.jobs;
  people uuid[];
  first boolean;
begin
  select * into job from public.jobs j where j.id = p_job;
  if not found then return null; end if;
  select array_agg(a.user_id) into people from public.active_members(job.company_id) a where a.member_id = job.member_id;
  people := coalesce(people, '{}') || job.company_id;
  update public.jobs j set mailed_at = now()
  where j.id = p_job and (j.mailed_at is null or j.mailed_at < now() - interval '1 day');
  first := found;
  return jsonb_build_object('title', job.title, 'push', to_jsonb(people), 'to', case when first then (
    select coalesce(jsonb_agg(jsonb_build_object('email', u.email, 'language', u.raw_user_meta_data ->> 'language')), '[]'::jsonb)
    from auth.users u where u.id = any (people) and u.email is not null) else '[]'::jsonb end);
end;
$$;

-- „Mesaje”: cât firma nu vede contactul, în locul numelui apar meseria și orașul, iar textul este ascuns.
create or replace function public.chat_other(p_chat uuid, p_side text)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case
    when c.worker_id is not null and p_side = 'a' then
      (select case when public.chat_locked(p_chat)
         then jsonb_build_object('name', w.field, 'about', w.city)
         else jsonb_build_object('name', w.full_name, 'about', w.field) end from public.workers w where w.id = c.worker_id)
    else jsonb_build_object(
      'name', (select f.name from public.companies f
               where f.company_id = case when p_side = 'a' then c.partner_id else c.company_id end),
      'about', coalesce((select a.title from public.partner_requests r join public.partner_ads a on a.id = r.ad_id
                         where r.id = c.request_id), ''))
  end
  from public.chats c where c.id = p_chat;
$$;

create or replace function public.chat_state(p_chat uuid, p_side text)
returns text
language sql stable security definer set search_path = ''
as $$
  select case
    when (p_side = 'a' and c.blocked_a) or (p_side = 'b' and c.blocked_b) then 'blocked'
    when c.locked or c.blocked_a or c.blocked_b
      or exists (select 1 from public.blocked_accounts b where b.id in (c.company_id, c.partner_id, c.worker_id))
      or exists (select 1 from public.workers w where w.id = c.worker_id and w.non_eu) then 'closed'
    when p_side = 'a' and public.chat_locked(p_chat) then 'contact'
    -- O discuție începută merge mai departe cu orice abonament sau cu un contact deblocat.
    when p_side = 'a' and c.worker_id is not null and public.my_plan() is null
      and not exists (select 1 from public.list_contacts() l where l.worker_id = c.worker_id::text) then 'plan'
    else 'ok'
  end
  from public.chats c where c.id = p_chat;
$$;

create or replace function public.my_chats()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(public.chat_other(x.id, x.side) || jsonb_build_object(
      'id', x.id, 'worker', x.worker_id, 'request', x.request_id,
      'text', case when x.hidden then '' else left(l.body, 120) end, 'mine', l.side = x.side,
      'by', case when x.hidden then '' else l.name end, 'locked', x.hidden, 'at', l.created_at,
      'unread', (select count(*) from public.chat_messages m
                 where m.chat_id = x.id and m.side <> x.side and m.id > coalesce(r.last_read, 0))
    ) order by l.id desc), '[]'::jsonb)
  from (
    select c.*, public.chat_side(c.id) as side,
      c.worker_id is not null and c.company_id = (select public.my_company()) and public.chat_locked(c.id) as hidden
    from public.chats c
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

create or replace function public.chat_open(p_chat uuid, p_before bigint)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  my_side text := public.chat_side(p_chat);
  list jsonb;
begin
  if my_side is null then return null; end if;
  -- Firma încă nu vede contactul: știe că i s-a scris, dar mesajul rămâne necitit.
  if my_side = 'a' and public.chat_locked(p_chat) then
    return public.chat_other(p_chat, my_side) || jsonb_build_object('messages', '[]'::jsonb, 'more', false,
      'state', public.chat_state(p_chat, my_side), 'reported', false);
  end if;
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
  phones jsonb;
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
    -- Un muncitor a scris primul: contul principal și colegul care a pus anunțul.
    if people is null and talk.worker_id is not null then
      select array_agg(distinct a.user_id) || firm into people
      from public.active_members(firm) a
      where a.member_id in (select j.member_id from public.jobs j join public.job_interests i on i.job_id = j.id
                            where j.company_id = firm and i.worker_id = talk.worker_id);
    end if;
    people := coalesce(people, array[firm]);
  end if;

  select coalesce(jsonb_agg(x), '[]'::jsonb) into phones from unnest(people) x
  where x is not null and not exists (
    select 1 from public.chat_reads r where r.chat_id = talk.id and r.user_id = x and r.open_until >= now());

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

  return jsonb_build_object('to', result, 'push', phones, 'chat', talk.id,
    'worker', other_side = 'b' and talk.worker_id is not null,
    'from', public.chat_other(talk.id, other_side) ->> 'name');
end;
$$;

-- „Activitate”: și cine a publicat sau a închis un loc de muncă.
alter table public.company_activity add column if not exists job_id uuid references public.jobs (id) on delete cascade;
alter table public.company_activity drop constraint if exists company_activity_action_check;
alter table public.company_activity add constraint company_activity_action_check check (action in (
  'contact', 'staff_request', 'ad_opened', 'ad_published', 'ad_edited', 'ad_removed', 'ad_reported',
  'request_sent', 'request_accepted', 'request_refused', 'job_published', 'job_closed'));

create or replace function public.write_activity(p_user uuid, p_company uuid, p_action text, p_worker uuid, p_ad uuid, p_job uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.company_activity (company_id, name, action, worker_id, ad_id, job_id)
  select p_company, coalesce(m.name, nullif(btrim(c.contact_person), ''), c.name), p_action, p_worker, p_ad, p_job
  from public.companies c
  left join public.company_members m on m.company_id = c.company_id and m.user_id = p_user
  -- Doar ce face firma însăși; nu și ce schimbă administratorul sau serverul.
  where c.company_id = p_company and (p_user = c.company_id or m.id is not null);
  -- Se păstrează cel mult 12 luni, cum scrie în politica de confidențialitate.
  delete from public.company_activity a where a.created_at < now() - interval '12 months';
end;
$$;

-- Cum se chema până acum, fără loc de muncă.
create or replace function public.write_activity(p_user uuid, p_company uuid, p_action text, p_worker uuid, p_ad uuid)
returns void
language sql security definer set search_path = ''
as $$
  select public.write_activity(p_user, p_company, p_action, p_worker, p_ad, null);
$$;

create or replace function public.log_company_activity()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_table_name = 'plan_contacts' then
    perform public.write_activity(auth.uid(), new.company_id, 'contact', new.worker_id, null);
  elsif tg_table_name = 'partner_views' then
    perform public.write_activity(auth.uid(), new.company_id, 'ad_opened', null, new.ad_id);
  elsif tg_table_name = 'partner_reports' then
    perform public.write_activity(auth.uid(), new.company_id, 'ad_reported', null, new.ad_id);
  elsif tg_table_name = 'partner_ads' then
    if tg_op = 'INSERT' then
      perform public.write_activity(auth.uid(), new.company_id, 'ad_published', null, new.id);
    elsif old.removed_at is null and new.removed_at is not null then
      perform public.write_activity(auth.uid(), new.company_id, 'ad_removed', null, new.id);
    elsif (old.phone, old.email) is distinct from (new.phone, new.email) then
      perform public.write_activity(auth.uid(), new.company_id, 'ad_edited', null, new.id);
    end if;
  elsif tg_table_name = 'partner_requests' then
    if tg_op = 'INSERT' then
      perform public.write_activity(auth.uid(), new.company_id, 'request_sent', null, new.ad_id);
    elsif old.status = 'pending' and new.status <> 'pending' then
      perform public.write_activity(auth.uid(), a.company_id, 'request_' || new.status, null, a.id)
      from public.partner_ads a where a.id = new.ad_id;
    end if;
  elsif tg_table_name = 'jobs' then
    if tg_op = 'INSERT' then
      perform public.write_activity(auth.uid(), new.company_id, 'job_published', null, null, new.id);
    elsif old.closed_at is null and new.closed_at is not null then
      perform public.write_activity(auth.uid(), new.company_id, 'job_closed', null, null, new.id);
    end if;
  end if;
  return null;
end;
$$;

drop trigger if exists log_activity on public.jobs;
create trigger log_activity after insert or update on public.jobs
  for each row execute function public.log_company_activity();

create or replace function public.my_activity(p_offset integer)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'total', (select count(*) from public.company_activity a where a.company_id = auth.uid()),
    'rows', (
      select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'action', x.action, 'at', x.created_at,
        -- Numele unei persoane din afara UE nu se vede nici aici, doar meseria.
        'subject', case x.action when 'contact' then w.full_name when 'staff_request' then w.field else coalesce(d.title, j.title) end
      ) order by x.id desc), '[]'::jsonb)
      from (
        select * from public.company_activity a where a.company_id = auth.uid()
        order by a.id desc limit 20 offset greatest(coalesce(p_offset, 0), 0)
      ) x
      left join public.workers w on w.id = x.worker_id
      left join public.partner_ads d on d.id = x.ad_id
      left join public.jobs j on j.id = x.job_id));
$$;

-- Panoul admin: locurile de muncă apar la firmele de verificat și la anunțurile raportate.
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
            || (select coalesce(jsonb_agg('Loc de muncă: ' || j.title), '[]'::jsonb) from public.jobs j
                where j.company_id = c.company_id and j.closed_at is null)
        ) order by c.name), '[]'::jsonb)
      from public.companies c join auth.users u on u.id = c.company_id
      where c.verified_at is null
        and not exists (select 1 from public.blocked_accounts b where b.id = c.company_id)
        and (
          exists (select 1 from public.partner_ads a where a.company_id = c.company_id and a.removed_at is null)
          or exists (select 1 from public.jobs j where j.company_id = c.company_id and j.closed_at is null)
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
    ) || (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', j.id, 'title', 'Loc de muncă: ' || j.title, 'city', j.city, 'industry', j.industry,
          'details', concat_ws(E'\n', 'Salariu: ' || j.salary, nullif(j.details, '')),
          'company', c.name, 'email', u.email,
          'count', (select count(*) from public.job_reports p where p.job_id = j.id and p.closed_at is null)
        ) order by j.created_at), '[]'::jsonb)
      from public.jobs j
      join public.companies c on c.company_id = j.company_id
      join auth.users u on u.id = j.company_id
      where j.closed_at is null
        and exists (select 1 from public.job_reports p where p.job_id = j.id and p.closed_at is null)
    )
  ) end;
$$;

create or replace function public.partner_admin_report(p_ad uuid, p_remove boolean)
returns text
language plpgsql security definer set search_path = ''
as $$
declare ad record;
begin
  if not public.is_site_admin() then return 'forbidden'; end if;
  -- Același buton din panou, pentru un loc de muncă.
  if exists (select 1 from public.jobs j where j.id = p_ad) then
    if p_remove then
      update public.jobs j set closed_at = now() where j.id = p_ad and j.closed_at is null;
    end if;
    update public.job_reports p set closed_at = now() where p.job_id = p_ad and p.closed_at is null;
    if found then
      select j.company_id, j.title, c.name into ad
      from public.jobs j join public.companies c on c.company_id = j.company_id where j.id = p_ad;
      perform public.admin_write_log(case when p_remove then 'ad_removed' else 'ad_kept' end, 'company',
        ad.company_id, ad.name, jsonb_build_object('title', ad.title));
    end if;
    return 'ok';
  end if;
  if p_remove then
    update public.partner_ads a set removed_at = now() where a.id = p_ad and a.removed_at is null;
  end if;
  update public.partner_reports p set closed_at = now() where p.ad_id = p_ad and p.closed_at is null;
  if found then
    select a.company_id, a.title, c.name into ad
    from public.partner_ads a join public.companies c on c.company_id = a.company_id where a.id = p_ad;
    perform public.admin_write_log(case when p_remove then 'ad_removed' else 'ad_kept' end, 'company',
      ad.company_id, ad.name, jsonb_build_object('title', ad.title));
  end if;
  return 'ok';
end;
$$;

do $$
declare f text;
begin
  -- Ajutătoare: nu se cheamă din afară.
  foreach f in array array['job_max(text)', 'job_live(uuid)', 'my_worker_id()', 'company_sees_worker(uuid, uuid)',
                           'chat_locked(uuid)', 'write_activity(uuid, uuid, text, uuid, uuid, uuid)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  -- Conturile conectate.
  foreach f in array array['job_feed()', 'job_interest(uuid, boolean)', 'job_write(uuid, text)', 'job_report(uuid)',
                           'my_jobs()', 'job_publish(text, text, text, integer, text, text, text, text, text)',
                           'job_close(uuid)', 'company_feed()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  -- Doar serverul.
  revoke all on function public.job_notify(uuid) from public, anon, authenticated;
  grant execute on function public.job_notify(uuid) to service_role;
end;
$$;

commit;

notify pgrst, 'reload schema';
