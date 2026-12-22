-- De rulat dupa profiluri-publice.sql si migratiile pentru abonamente/contacte.
-- Cererile de contact sunt vizibile doar prin functiile securizate de mai jos.
begin;

create table if not exists public.profile_contact_requests (
  id uuid primary key default gen_random_uuid(),
  requester_company_id uuid references public.companies (company_id) on delete cascade,
  requester_worker_id uuid references public.workers (id) on delete cascade,
  target_company_id uuid references public.companies (company_id) on delete cascade,
  target_worker_id uuid references public.workers (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  check (
    (requester_company_id is not null and requester_worker_id is null
      and target_company_id is null and target_worker_id is not null)
    or
    (requester_worker_id is not null and requester_company_id is null
      and target_company_id is not null and target_worker_id is null)
  )
);

create index if not exists profile_contact_requests_company
  on public.profile_contact_requests (requester_company_id, created_at desc);
create index if not exists profile_contact_requests_worker
  on public.profile_contact_requests (requester_worker_id, created_at desc);
create index if not exists profile_contact_requests_target_company
  on public.profile_contact_requests (target_company_id, created_at desc);
create index if not exists profile_contact_requests_target_worker
  on public.profile_contact_requests (target_worker_id, created_at desc);
create unique index if not exists profile_contact_requests_active_company_worker
  on public.profile_contact_requests (requester_company_id, target_worker_id)
  where status in ('pending', 'accepted');
create unique index if not exists profile_contact_requests_active_worker_company
  on public.profile_contact_requests (requester_worker_id, target_company_id)
  where status in ('pending', 'accepted');

alter table public.profile_contact_requests enable row level security;
revoke all on public.profile_contact_requests from anon, authenticated, service_role;

create or replace function public.profile_contact_request(p_kind text, p_profile uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  me_company uuid := (select public.my_company());
  me_worker uuid := (select public.my_worker_id());
begin
  if auth.uid() is null then return 'no_auth'; end if;
  if p_profile is null or p_kind is null or p_kind not in ('worker', 'company') then return 'invalid'; end if;

  if p_kind = 'worker' then
    if me_company is null then return 'wrong_role'; end if;
    if exists (
      select 1 from public.blocked_accounts b
      where b.id = me_company or b.user_id = auth.uid()
    ) then return 'blocked'; end if;
    if not exists (
      select 1 from public.workers w
      where w.id = p_profile and w.public_profile
        and not exists (
          select 1 from public.blocked_accounts b where b.id = w.id or b.user_id = w.user_id
        )
    ) then return 'gone'; end if;
    if not exists (
      select 1 from public.workers w where w.id = p_profile and nullif(btrim(w.phone), '') is not null
    ) then return 'no_contact'; end if;
    if exists (
      select 1 from public.profile_contact_requests r
      where r.requester_company_id = me_company and r.target_worker_id = p_profile
        and r.status in ('pending', 'accepted')
    ) then return 'already'; end if;
    if exists (
      select 1 from public.profile_contact_requests r
      where r.requester_company_id = me_company and r.target_worker_id = p_profile
        and r.status = 'declined' and r.created_at > now() - interval '7 days'
    ) then return 'recently_declined'; end if;
  else
    if me_worker is null then return 'wrong_role'; end if;
    if exists (
      select 1 from public.blocked_accounts b where b.id = me_worker or b.user_id = auth.uid()
    ) then return 'blocked'; end if;
    if not exists (
      select 1 from public.companies c
      where c.company_id = p_profile and c.public_profile and c.verified_at is not null
        and not exists (select 1 from public.blocked_accounts b where b.id = c.company_id)
    ) then return 'gone'; end if;
    if not exists (
      select 1 from public.companies c where c.company_id = p_profile and nullif(btrim(c.phone), '') is not null
    ) then return 'no_contact'; end if;
    if exists (
      select 1 from public.profile_contact_requests r
      where r.requester_worker_id = me_worker and r.target_company_id = p_profile
        and r.status in ('pending', 'accepted')
    ) then return 'already'; end if;
    if exists (
      select 1 from public.profile_contact_requests r
      where r.requester_worker_id = me_worker and r.target_company_id = p_profile
        and r.status = 'declined' and r.created_at > now() - interval '7 days'
    ) then return 'recently_declined'; end if;
  end if;

  perform pg_advisory_xact_lock(hashtextextended(
    'profile-contact:' || coalesce(me_company, me_worker)::text, 0
  ));
  if (
    select count(*) from public.profile_contact_requests r
    where r.created_at > now() - interval '1 day'
      and (
        (r.requester_company_id is not null and r.requester_company_id = me_company)
        or (r.requester_worker_id is not null and r.requester_worker_id = me_worker)
      )
  ) >= 20 then return 'too_many'; end if;

  if p_kind = 'worker' then
    insert into public.profile_contact_requests (requester_company_id, target_worker_id)
    values (me_company, p_profile)
    on conflict (requester_company_id, target_worker_id)
      where status in ('pending', 'accepted') do nothing;
  else
    insert into public.profile_contact_requests (requester_worker_id, target_company_id)
    values (me_worker, p_profile)
    on conflict (requester_worker_id, target_company_id)
      where status in ('pending', 'accepted') do nothing;
  end if;

  return case when found then 'ok' else 'already' end;
end;
$$;

create or replace function public.profile_contact_answer(p_request uuid, p_accept boolean)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  me_company uuid := (select public.my_company());
  me_worker uuid := (select public.my_worker_id());
begin
  if auth.uid() is null then return 'no_auth'; end if;
  if p_request is null or p_accept is null then return 'invalid'; end if;

  update public.profile_contact_requests r
  set status = case when p_accept then 'accepted' else 'declined' end,
      answered_at = now()
  where r.id = p_request and r.status = 'pending'
    and (
      (r.target_company_id is not null and r.target_company_id = me_company and r.requester_worker_id is not null)
      or (r.target_worker_id is not null and r.target_worker_id = me_worker and r.requester_company_id is not null)
    )
    and not exists (
      select 1 from public.blocked_accounts b
      where b.id in (r.requester_company_id, r.requester_worker_id, r.target_company_id, r.target_worker_id)
        or b.user_id = auth.uid()
    );

  return case when found then 'ok' else 'gone' end;
end;
$$;

create or replace function public.my_profile_contact_requests(p_kind text default null, p_profile uuid default null)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  with me as (
    select public.my_company() as company_id, public.my_worker_id() as worker_id
  ),
  relevant as (
    select r.*
    from public.profile_contact_requests r
    cross join me
    where auth.uid() is not null
      and (
        (r.requester_company_id is not null and r.requester_company_id = me.company_id)
        or (r.target_company_id is not null and r.target_company_id = me.company_id)
        or (r.requester_worker_id is not null and r.requester_worker_id = me.worker_id)
        or (r.target_worker_id is not null and r.target_worker_id = me.worker_id)
      )
      and not exists (
        select 1 from public.blocked_accounts b
        where b.id in (r.requester_company_id, r.requester_worker_id, r.target_company_id, r.target_worker_id)
          or b.user_id = auth.uid()
          or exists (
            select 1 from public.workers w
            where w.id in (r.requester_worker_id, r.target_worker_id) and b.user_id = w.user_id
          )
      )
  ),
  latest as (
    select distinct on (r.requester_company_id, r.requester_worker_id, r.target_company_id, r.target_worker_id)
      r.*
    from relevant r
    order by r.requester_company_id, r.requester_worker_id, r.target_company_id, r.target_worker_id, r.created_at desc
  ),
  details as (
    select r.*,
      case
        when (r.requester_company_id is not null and r.requester_company_id = me.company_id)
          or (r.requester_worker_id is not null and r.requester_worker_id = me.worker_id) then 'outgoing'
        else 'incoming'
      end as direction,
      case
        when r.requester_company_id is not null and r.requester_company_id = me.company_id then 'worker'
        when r.requester_worker_id is not null and r.requester_worker_id = me.worker_id then 'company'
        when r.requester_worker_id is not null then 'worker'
        else 'company'
      end as other_kind,
      case
        when r.requester_company_id is not null and r.requester_company_id = me.company_id then r.target_worker_id
        when r.requester_worker_id is not null and r.requester_worker_id = me.worker_id then r.target_company_id
        when r.requester_worker_id is not null then r.requester_worker_id
        else r.requester_company_id
      end as other_id,
      case
        when r.requester_company_id is not null and r.requester_company_id = me.company_id then coalesce(tw.full_name, '')
        when r.requester_worker_id is not null and r.requester_worker_id = me.worker_id then coalesce(tc.name, '')
        when r.requester_worker_id is not null then coalesce(rw.full_name, '')
        else coalesce(rc.name, '')
      end as other_name,
      case
        when r.requester_company_id is not null and r.requester_company_id = me.company_id then coalesce(tw.field, '')
        when r.requester_worker_id is not null and r.requester_worker_id = me.worker_id then ''
        when r.requester_worker_id is not null then coalesce(rw.field, '')
        else ''
      end as other_field,
      case
        when r.requester_company_id is not null and r.requester_company_id = me.company_id then coalesce(tw.city, '')
        when r.requester_worker_id is not null and r.requester_worker_id = me.worker_id then coalesce(tc.city, '')
        when r.requester_worker_id is not null then coalesce(rw.city, '')
        else coalesce(rc.city, '')
      end as other_city,
      case
        when r.status <> 'accepted'
          or not (
            (r.requester_company_id is not null and r.requester_company_id = me.company_id)
            or (r.requester_worker_id is not null and r.requester_worker_id = me.worker_id)
          ) then null
        when r.requester_worker_id is not null and r.requester_worker_id = me.worker_id then nullif(tc.phone, '')
        when r.requester_company_id is not null and r.requester_company_id = me.company_id then nullif(unlocked.phone, '')
      end as contact_phone
    from latest r
    cross join me
    left join public.workers tw on tw.id = r.target_worker_id
    left join public.companies tc on tc.company_id = r.target_company_id
    left join public.workers rw on rw.id = r.requester_worker_id
    left join public.companies rc on rc.company_id = r.requester_company_id
    left join lateral (
      select c.phone
      from public.list_contacts() c
      where c.worker_id = r.target_worker_id::text
      limit 1
    ) unlocked on true
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', d.id,
    'direction', d.direction,
    'status', d.status,
    'profile_kind', d.other_kind,
    'profile_id', d.other_id,
    'name', d.other_name,
    'field', d.other_field,
    'city', d.other_city,
    'phone', d.contact_phone,
    'created_at', d.created_at
  ) order by d.created_at desc), '[]'::jsonb)
  from details d
  cross join me
  where
    (p_kind is null and p_profile is null)
    or (p_kind = 'worker' and p_profile is not null and d.direction = 'outgoing'
        and d.requester_company_id is not null and d.requester_company_id = me.company_id
        and d.target_worker_id = p_profile)
    or (p_kind = 'company' and p_profile is not null and d.direction = 'outgoing'
        and d.requester_worker_id is not null and d.requester_worker_id = me.worker_id
        and d.target_company_id = p_profile);
$$;

revoke all on function public.profile_contact_request(text, uuid) from public, anon;
revoke all on function public.profile_contact_answer(uuid, boolean) from public, anon;
revoke all on function public.my_profile_contact_requests(text, uuid) from public, anon;
grant execute on function public.profile_contact_request(text, uuid) to authenticated;
grant execute on function public.profile_contact_answer(uuid, boolean) to authenticated;
grant execute on function public.my_profile_contact_requests(text, uuid) to authenticated;

commit;

notify pgrst, 'reload schema';
