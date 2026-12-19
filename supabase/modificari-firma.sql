-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului.
-- Firma cere din cont o modificare a datelor ei; administratorul o acceptă sau o refuză din panou.
-- Datele se schimbă abia la acceptare, prin admin_save, deci rămân scrise și în jurnal.
begin;

create table if not exists public.company_changes (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (company_id) on delete cascade,
  changes jsonb not null, -- doar ce se schimbă: {"phone": "..."}
  status text not null default 'pending' check (status in ('pending', 'accepted', 'refused')),
  reason text not null default '' check (char_length(reason) <= 300), -- îl vede și firma
  language text not null default '' check (char_length(language) <= 5),
  created_at timestamptz not null default now(),
  answered_at timestamptz
);
create index if not exists company_changes_company on public.company_changes (company_id, created_at desc);
-- O singură cerere deschisă pentru fiecare firmă.
create unique index if not exists company_changes_open on public.company_changes (company_id)
  where status = 'pending';

alter table public.company_changes enable row level security;
revoke all on public.company_changes from anon, authenticated, service_role;
-- Serverul site-ului află de aici cui și în ce limbă trimite răspunsul.
grant select on public.company_changes to service_role;

-- Se păstrează cel mult 12 luni, cum scrie în politica de confidențialitate.
create or replace function public.forget_old_changes()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.company_changes c where c.created_at < now() - interval '12 months';
  return null;
end;
$$;
drop trigger if exists forget_old_changes on public.company_changes;
create trigger forget_old_changes after insert on public.company_changes
  for each statement execute function public.forget_old_changes();

-- Cererea firmei: 'ok', 'same' (nimic schimbat), 'already', 'too_many', 'invalid' sau 'no_company'.
create or replace function public.company_change_request(p_data jsonb, p_language text)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  old_row jsonb;
  wanted jsonb;
  diff jsonb;
begin
  select to_jsonb(c) into old_row from public.companies c
  where c.company_id = me and not exists (select 1 from public.blocked_accounts b where b.id = me);
  if old_row is null then return 'no_company'; end if;
  perform pg_advisory_xact_lock(hashtextextended('change:' || me::text, 0));

  if jsonb_typeof(p_data -> 'fields') is distinct from 'array' then return 'invalid'; end if;
  select jsonb_object_agg(k, btrim(coalesce(p_data ->> k, ''))) into wanted
  from unnest(array['name', 'country', 'vat', 'address', 'postal_code', 'city', 'contact_person', 'phone']) k;

  if char_length(wanted ->> 'name') not between 2 and 100
     or char_length(wanted ->> 'city') not between 2 and 100
     or wanted ->> 'phone' !~ '^[0-9+ .()/-]{6,40}$'
     or wanted ->> 'country' !~ '^([A-Z]{2})?$'
     or wanted ->> 'vat' !~ '^([A-Z0-9]{2,14})?$'
     or char_length(wanted ->> 'address') > 150
     or char_length(wanted ->> 'postal_code') > 12
     or char_length(wanted ->> 'contact_person') > 100
     or jsonb_array_length(p_data -> 'fields') > 200
     or exists (select 1 from jsonb_array_elements_text(p_data -> 'fields') f where f !~ '^[a-z0-9-]{2,40}$')
     -- Ce era completat nu se poate goli.
     or exists (select 1 from jsonb_each_text(wanted) w where w.value = '' and old_row ->> w.key <> '') then
    return 'invalid';
  end if;

  if p_data -> 'fields' is distinct from old_row -> 'fields' then
    if jsonb_array_length(p_data -> 'fields') = 0
       or char_length(btrim(coalesce(p_data ->> 'field', ''))) not between 2 and 100 then return 'invalid'; end if;
    wanted := wanted || jsonb_build_object('fields', p_data -> 'fields', 'field', btrim(p_data ->> 'field'));
  end if;

  select jsonb_object_agg(w.key, w.value) into diff
  from jsonb_each(wanted) w where w.value is distinct from old_row -> w.key;
  if diff is null then return 'same'; end if;

  if (select count(*) from public.company_changes c
      where c.company_id = me and c.created_at > now() - interval '1 day') >= 5 then return 'too_many'; end if;
  insert into public.company_changes (company_id, changes, language)
  values (me, diff, left(coalesce(p_language, ''), 5));
  return 'ok';
exception when unique_violation then
  return 'already';
end;
$$;

-- Ultima cerere a firmei. Un răspuns se arată 30 de zile.
create or replace function public.company_change_mine()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('id', c.id, 'status', c.status, 'changes', c.changes, 'reason', c.reason,
    'at', coalesce(c.answered_at, c.created_at))
  from public.company_changes c
  where c.company_id = auth.uid()
    and (c.status = 'pending' or c.answered_at > now() - interval '30 days')
  order by c.created_at desc limit 1;
$$;

-- Firma se răzgândește, cât nu a primit răspuns. Rămâne numărată la limita pe zi.
create or replace function public.company_change_cancel()
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  update public.company_changes c set status = 'refused', answered_at = '-infinity'
  where c.company_id = auth.uid() and c.status = 'pending';
  return case when found then 'ok' else 'gone' end;
end;
$$;

-- Pentru panou: cererile deschise, cu datele de acum ale firmei; null pentru oricine altcineva.
create or replace function public.admin_changes()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when public.is_site_admin() then (
    select coalesce(jsonb_agg(jsonb_build_object(
        'id', h.id, 'company_id', h.company_id, 'name', c.name, 'email', u.email, 'at', h.created_at,
        'changes', h.changes,
        'now', (select jsonb_object_agg(k.key, to_jsonb(c) -> k.key) from jsonb_object_keys(h.changes) k (key)),
        'country', coalesce(h.changes ->> 'country', c.country), 'vat', coalesce(h.changes ->> 'vat', c.vat)
      ) order by h.created_at), '[]'::jsonb)
    from public.company_changes h
    join public.companies c on c.company_id = h.company_id
    join auth.users u on u.id = h.company_id
    where h.status = 'pending'
      and not exists (select 1 from public.blocked_accounts b where b.id = h.company_id)
  ) end;
$$;

-- Răspunsul administratorului: 'ok', 'gone', 'invalid' sau 'forbidden'.
create or replace function public.admin_change_answer(p_id uuid, p_accept boolean, p_reason text)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  ask public.company_changes;
  current_row jsonb;
  result text;
begin
  if not public.is_site_admin() then return 'forbidden'; end if;
  if p_accept is null or char_length(coalesce(p_reason, '')) > 300 then return 'invalid'; end if;
  select * into ask from public.company_changes c where c.id = p_id and c.status = 'pending' for update;
  if not found then return 'gone'; end if;

  select to_jsonb(c) into current_row from public.companies c where c.company_id = ask.company_id;
  if p_accept then
    -- Peste datele de acum, ca o corectură făcută între timp din panou să nu se piardă.
    result := public.admin_save('company', ask.company_id, current_row || ask.changes);
    if result <> 'ok' then return result; end if;
  else
    perform public.admin_write_log('change_refused', 'company', ask.company_id, current_row ->> 'name',
      jsonb_build_object('reason', btrim(coalesce(p_reason, ''))));
  end if;
  update public.company_changes c set status = case when p_accept then 'accepted' else 'refused' end,
    reason = case when p_accept then '' else btrim(coalesce(p_reason, '')) end, answered_at = now()
  where c.id = p_id;
  return 'ok';
end;
$$;

revoke all on function public.forget_old_changes() from public, anon, authenticated;
do $$
declare f text;
begin
  foreach f in array array[
    'company_change_request(jsonb, text)', 'company_change_mine()', 'company_change_cancel()',
    'admin_changes()', 'admin_change_answer(uuid, boolean, text)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end;
$$;

commit;

notify pgrst, 'reload schema';
