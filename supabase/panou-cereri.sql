-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului.
-- Panoul de administrare, partea a treia: mesajele din formularul de contact și cererile
-- pentru personal din afara UE, cu starea și notițele administratorului.
begin;

create table if not exists public.site_requests (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('contact', 'non_eu')),
  status text not null default 'new' check (status in ('new', 'progress', 'done')),
  name text not null default '' check (char_length(name) <= 200),
  email text not null default '' check (char_length(email) <= 320),
  phone text not null default '' check (char_length(phone) <= 40),
  who text not null default '' check (who in ('', 'firma', 'personal')),
  language text not null default '' check (char_length(language) <= 5),
  message text not null default '' check (char_length(message) <= 5000),
  -- Dacă firma își șterge contul, pleacă și cererile ei; la fel dacă se șterge muncitorul cerut.
  company_id uuid references public.companies (company_id) on delete cascade,
  worker_id uuid references public.workers (id) on delete cascade,
  note text not null default '' check (char_length(note) <= 2000), -- o vede doar administratorul
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists site_requests_status on public.site_requests (status, created_at desc);
-- Aceeași cerere, trimisă de mai multe ori cât este încă deschisă, apare o singură dată.
create unique index if not exists site_requests_open on public.site_requests (company_id, worker_id)
  where kind = 'non_eu' and status <> 'done';

-- Doar serverul site-ului scrie aici; administratorul trece prin funcțiile de mai jos.
alter table public.site_requests enable row level security;
revoke all on public.site_requests from anon, authenticated, service_role;
grant insert on public.site_requests to service_role;

-- Se păstrează cel mult 12 luni, cum scrie în politica de confidențialitate.
create or replace function public.forget_old_requests()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.site_requests r where r.created_at < now() - interval '12 months';
  return null;
end;
$$;
drop trigger if exists forget_old_requests on public.site_requests;
create trigger forget_old_requests after insert on public.site_requests
  for each statement execute function public.forget_old_requests();

-- Câte 20, cele mai noi primele; null pentru oricine altcineva.
create or replace function public.admin_requests(p_status text, p_offset integer)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  with kept as (
    select * from public.site_requests r where r.created_at >= now() - interval '12 months'
  )
  select case when public.is_site_admin() then jsonb_build_object(
    'counts', jsonb_build_object(
      'new', (select count(*) from kept where status = 'new'),
      'progress', (select count(*) from kept where status = 'progress'),
      'done', (select count(*) from kept where status = 'done')),
    'rows', (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', r.id, 'kind', r.kind, 'status', r.status, 'name', r.name, 'email', r.email,
          'phone', r.phone, 'who', r.who, 'language', r.language, 'message', r.message, 'note', r.note,
          'created_at', r.created_at, 'company_id', r.company_id,
          'worker', case when w.id is not null then jsonb_build_object(
            'id', w.id, 'name', w.full_name, 'phone', w.phone, 'field', w.field, 'city', w.city) end
        ) order by r.created_at desc, r.id), '[]'::jsonb)
      from (select * from kept where status = p_status order by created_at desc, id
            limit 20 offset greatest(coalesce(p_offset, 0), 0)) r
      left join public.workers w on w.id = r.worker_id
    )
  ) end;
$$;

-- Schimbă starea și notița: 'ok', 'invalid', 'gone', 'already' sau 'forbidden'.
create or replace function public.admin_request_save(p_id uuid, p_status text, p_note text)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_site_admin() then return 'forbidden'; end if;
  update public.site_requests r set status = p_status, note = btrim(p_note), updated_at = now()
  where r.id = p_id;
  return case when found then 'ok' else 'gone' end;
exception
  when check_violation or not_null_violation then return 'invalid';
  -- Firma a cerut din nou aceeași persoană, deci există deja o cerere deschisă.
  when unique_violation then return 'already';
end;
$$;

-- Ștergere definitivă, de exemplu când cineva cere să îi fie șterse datele.
create or replace function public.admin_request_delete(p_id uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_site_admin() then return 'forbidden'; end if;
  delete from public.site_requests r where r.id = p_id;
  return case when found then 'ok' else 'gone' end;
end;
$$;

revoke all on function public.forget_old_requests() from public, anon, authenticated;
do $$
declare f text;
begin
  foreach f in array array[
    'admin_requests(text, integer)', 'admin_request_save(uuid, text, text)', 'admin_request_delete(uuid)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end;
$$;

commit;

notify pgrst, 'reload schema';
