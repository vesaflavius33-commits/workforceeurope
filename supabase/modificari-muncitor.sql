-- De rulat o singură dată în Supabase → SQL Editor, chiar înainte de publicarea site-ului.
-- Muncitorul cere din cont schimbarea numelui, datei nașterii, telefonului sau orașului;
-- administratorul acceptă sau refuză din panou. La fel ca la firme (modificari-firma.sql).
begin;

create table if not exists public.worker_changes (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references public.workers (id) on delete cascade,
  changes jsonb not null, -- doar ce se schimbă: {"phone": "..."}
  status text not null default 'pending' check (status in ('pending', 'accepted', 'refused')),
  reason text not null default '' check (char_length(reason) <= 300), -- îl vede și muncitorul
  language text not null default '' check (char_length(language) <= 5),
  created_at timestamptz not null default now(),
  answered_at timestamptz
);
create index if not exists worker_changes_worker on public.worker_changes (worker_id, created_at desc);
-- O singură cerere deschisă pentru fiecare muncitor.
create unique index if not exists worker_changes_open on public.worker_changes (worker_id)
  where status = 'pending';

alter table public.worker_changes enable row level security;
revoke all on public.worker_changes from anon, authenticated, service_role;
-- Serverul site-ului află de aici cui și în ce limbă trimite răspunsul.
grant select on public.worker_changes to service_role;
-- Din profil vede doar numele și contul căruia îi scrie.
grant select (id, user_id, full_name) on public.workers to service_role;

-- Se păstrează cel mult 12 luni, cum scrie în politica de confidențialitate.
create or replace function public.forget_old_worker_changes()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.worker_changes c where c.created_at < now() - interval '12 months';
  return null;
end;
$$;
drop trigger if exists forget_old_worker_changes on public.worker_changes;
create trigger forget_old_worker_changes after insert on public.worker_changes
  for each statement execute function public.forget_old_worker_changes();

-- Cererea: 'ok', 'same' (nimic schimbat), 'already', 'too_many', 'invalid' sau 'no_worker'.
create or replace function public.worker_change_request(p_data jsonb, p_language text)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid;
  old_row jsonb;
  wanted jsonb;
  diff jsonb;
begin
  select w.id, to_jsonb(w) into me, old_row from public.workers w
  where w.user_id = auth.uid()
    and not exists (select 1 from public.blocked_accounts b where b.id = w.id);
  if me is null then return 'no_worker'; end if;
  perform pg_advisory_xact_lock(hashtextextended('change:' || me::text, 0));

  select jsonb_object_agg(k, btrim(coalesce(p_data ->> k, ''))) into wanted
  from unnest(array['full_name', 'birth_date', 'phone', 'city']) k;
  -- Cine nu are încă data nașterii o completează separat, din cont.
  if wanted ->> 'birth_date' = '' and old_row ->> 'birth_date' is null then
    wanted := wanted - 'birth_date';
  elsif wanted ->> 'birth_date' !~ '^\d{4}-\d{2}-\d{2}$'
     or (wanted ->> 'birth_date' is distinct from old_row ->> 'birth_date'
         and public.valid_birth_date((wanted ->> 'birth_date')::date) is null) then
    return 'invalid';
  end if;
  if char_length(wanted ->> 'full_name') not between 2 and 100
     or char_length(wanted ->> 'city') not between 2 and 100
     or wanted ->> 'phone' !~ '^[0-9+ .()/-]{6,40}$' then
    return 'invalid';
  end if;

  select jsonb_object_agg(w.key, w.value) into diff
  from jsonb_each(wanted) w where w.value is distinct from old_row -> w.key;
  if diff is null then return 'same'; end if;

  if (select count(*) from public.worker_changes c
      where c.worker_id = me and c.created_at > now() - interval '1 day') >= 5 then return 'too_many'; end if;
  insert into public.worker_changes (worker_id, changes, language)
  values (me, diff, left(coalesce(p_language, ''), 5));
  return 'ok';
exception
  when unique_violation then return 'already';
  when data_exception then return 'invalid'; -- o dată care nu există, ca 31 februarie
end;
$$;

-- Ultima cerere a muncitorului. Un răspuns se arată 30 de zile.
create or replace function public.worker_change_mine()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('id', c.id, 'status', c.status, 'changes', c.changes, 'reason', c.reason,
    'at', coalesce(c.answered_at, c.created_at))
  from public.worker_changes c
  join public.workers w on w.id = c.worker_id
  where w.user_id = auth.uid()
    and (c.status = 'pending' or c.answered_at > now() - interval '30 days')
  order by c.created_at desc limit 1;
$$;

-- Muncitorul se răzgândește, cât nu a primit răspuns. Rămâne numărată la limita pe zi.
create or replace function public.worker_change_cancel()
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  update public.worker_changes c set status = 'refused', answered_at = '-infinity'
  where c.status = 'pending'
    and c.worker_id in (select w.id from public.workers w where w.user_id = auth.uid());
  return case when found then 'ok' else 'gone' end;
end;
$$;

-- Pentru panou: cererile deschise, cu datele de acum; null pentru oricine altcineva.
create or replace function public.admin_worker_changes()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when public.is_site_admin() then (
    select coalesce(jsonb_agg(jsonb_build_object(
        'id', h.id, 'worker_id', h.worker_id, 'name', w.full_name, 'email', u.email, 'at', h.created_at,
        'changes', h.changes,
        'now', (select jsonb_object_agg(k.key, to_jsonb(w) -> k.key) from jsonb_object_keys(h.changes) k (key))
      ) order by h.created_at), '[]'::jsonb)
    from public.worker_changes h
    join public.workers w on w.id = h.worker_id
    join auth.users u on u.id = w.user_id
    where h.status = 'pending'
      and not exists (select 1 from public.blocked_accounts b where b.id = h.worker_id)
  ) end;
$$;

-- Răspunsul administratorului: 'ok', 'gone', 'invalid' sau 'forbidden'.
create or replace function public.admin_worker_change_answer(p_id uuid, p_accept boolean, p_reason text)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  ask public.worker_changes;
  current_row jsonb;
  result text;
begin
  if not public.is_site_admin() then return 'forbidden'; end if;
  if p_accept is null or char_length(coalesce(p_reason, '')) > 300 then return 'invalid'; end if;
  select * into ask from public.worker_changes c where c.id = p_id and c.status = 'pending' for update;
  if not found then return 'gone'; end if;

  select to_jsonb(w) into current_row from public.workers w where w.id = ask.worker_id;
  if p_accept then
    -- Peste datele de acum, ca o schimbare făcută între timp să nu se piardă.
    result := public.admin_save('worker', ask.worker_id,
      '{"experience_years": 0}'::jsonb || jsonb_strip_nulls(current_row) || ask.changes);
    if result <> 'ok' then return result; end if;
  else
    perform public.admin_write_log('change_refused', 'worker', ask.worker_id, current_row ->> 'full_name',
      jsonb_build_object('reason', btrim(coalesce(p_reason, ''))));
  end if;
  update public.worker_changes c set status = case when p_accept then 'accepted' else 'refused' end,
    reason = case when p_accept then '' else btrim(coalesce(p_reason, '')) end, answered_at = now()
  where c.id = p_id;
  return 'ok';
end;
$$;

revoke all on function public.forget_old_worker_changes() from public, anon, authenticated;
do $$
declare f text;
begin
  foreach f in array array[
    'worker_change_request(jsonb, text)', 'worker_change_mine()', 'worker_change_cancel()',
    'admin_worker_changes()', 'admin_worker_change_answer(uuid, boolean, text)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end;
$$;

commit;

notify pgrst, 'reload schema';
