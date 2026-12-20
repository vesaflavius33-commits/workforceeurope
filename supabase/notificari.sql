-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului, după mesaje.sql.
-- Notificările pe telefon: ce dispozitive le-au activat, pentru ce cont și cui scrie serverul.
begin;

create table if not exists public.push_devices (
  endpoint text primary key check (char_length(endpoint) <= 1000),
  user_id uuid not null references auth.users (id) on delete cascade,
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{80,100}={0,2}$'),
  auth text not null check (auth ~ '^[A-Za-z0-9_-]{16,40}={0,2}$'),
  language text not null default 'ro' check (language in ('ro', 'it', 'en', 'de')),
  created_at timestamptz not null default now()
);
create index if not exists push_devices_user on public.push_devices (user_id, created_at);

-- Cheia cu care serverul semnează notificările. O face serverul singur, o singură dată.
create table if not exists public.push_keys (
  id boolean primary key default true check (id),
  public_key text not null,
  private_key text not null
);

alter table public.push_devices enable row level security;
alter table public.push_keys enable row level security;
revoke all on public.push_devices, public.push_keys from anon, authenticated, service_role;

-- Activează notificările pe acest dispozitiv. Dacă pe el a intrat alt cont, dispozitivul trece la acela.
create or replace function public.push_save(p_endpoint text, p_p256dh text, p_auth text, p_language text)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then return 'invalid'; end if;
  -- Serverul scrie la această adresă, deci primim doar serviciile browserelor cunoscute.
  if coalesce(p_endpoint, '') !~
     '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com)/' then
    return 'invalid';
  end if;
  insert into public.push_devices as d (endpoint, user_id, p256dh, auth, language)
  values (p_endpoint, auth.uid(), p_p256dh, p_auth, p_language)
  on conflict (endpoint) do update
    set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, language = excluded.language,
        created_at = case when d.user_id = excluded.user_id then d.created_at else now() end;
  -- Cel mult 10 dispozitive de cont; cel mai vechi iese.
  delete from public.push_devices d where d.user_id = auth.uid() and d.endpoint <> p_endpoint and d.endpoint in (
    select x.endpoint from public.push_devices x where x.user_id = auth.uid() and x.endpoint <> p_endpoint
    order by x.created_at desc offset 9);
  return 'ok';
exception when check_violation or not_null_violation then
  return 'invalid';
end;
$$;

create or replace function public.push_remove(p_endpoint text)
returns text
language sql security definer set search_path = ''
as $$
  delete from public.push_devices d where d.endpoint = p_endpoint and d.user_id = auth.uid();
  select 'ok'::text;
$$;

-- De aici, doar pentru server.
-- Dispozitivele unor conturi (p_users), ale celor care se ocupă de parteneriatele unei firme
-- (p_partners) sau ale administratorilor (p_admins). Fără conturile blocate.
create or replace function public.push_targets(p_users uuid[], p_partners uuid, p_admins boolean)
returns table (endpoint text, p256dh text, auth text, language text)
language sql stable security definer set search_path = ''
as $$
  select d.endpoint, d.p256dh, d.auth, d.language
  from public.push_devices d join auth.users u on u.id = d.user_id
  where (d.user_id = any (coalesce(p_users, '{}'::uuid[]))
      or d.user_id = p_partners
      or (p_partners is not null and d.user_id in (
        select a.user_id from public.active_members(p_partners) a where a.partners))
      or (p_admins and u.raw_app_meta_data ->> 'admin' = 'true'))
    and not exists (select 1 from public.blocked_accounts b where b.user_id = d.user_id);
$$;

-- Dispozitive care nu mai primesc: aplicație ștearsă sau notificări oprite din telefon.
create or replace function public.push_forget(p_endpoints text[])
returns void
language sql security definer set search_path = ''
as $$
  delete from public.push_devices d where d.endpoint = any (p_endpoints);
$$;

-- Cheia păstrată; dacă nu există încă, o păstrează pe cea primită.
create or replace function public.push_key(p_public text, p_private text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
begin
  if p_public is not null and p_private is not null then
    insert into public.push_keys (public_key, private_key) values (p_public, p_private) on conflict do nothing;
  end if;
  return (select jsonb_build_object('public', k.public_key, 'private', k.private_key) from public.push_keys k);
end;
$$;

-- Ca înainte, plus 'push': cine primește notificare pe telefon. Notificarea vine la fiecare mesaj
-- (pe ecran rămâne una singură de discuție), dar nu cui are discuția deschisă.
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

do $$
declare f text;
begin
  foreach f in array array['push_save(text, text, text, text)', 'push_remove(text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  foreach f in array array['push_targets(uuid[], uuid, boolean)', 'push_forget(text[])', 'push_key(text, text)',
                           'chat_notify(bigint)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end;
$$;

commit;

notify pgrst, 'reload schema';
