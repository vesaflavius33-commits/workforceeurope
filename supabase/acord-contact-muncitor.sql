-- De rulat DUPA cereri-contact-profil.sql, impreuna cu publicarea codului actualizat.
-- Contactele si platile existente se pastreaza, dar necesita acceptarea muncitorului.
begin;

create or replace function public.worker_contact_consent(p_company uuid, p_worker uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.profile_contact_requests r
    join public.workers w on w.id = r.target_worker_id
    join public.companies c on c.company_id = r.requester_company_id
    where r.requester_company_id = p_company and r.target_worker_id = p_worker
      and r.status = 'accepted'
      and not exists (
        select 1 from public.blocked_accounts b
        where b.id in (c.company_id, w.id) or b.user_id in (c.company_id, w.user_id)
      )
  );
$$;

create or replace function public.my_worker_contact_consent(p_worker uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null
    and not exists (select 1 from public.blocked_accounts b where b.user_id = auth.uid())
    and public.worker_contact_consent(public.my_company(), p_worker);
$$;

create or replace function public.staff_contact_request(p_worker uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare me uuid := public.my_company();
begin
  if auth.uid() is null then return 'no_auth'; end if;
  if p_worker is null then return 'invalid'; end if;
  if not exists (select 1 from public.companies c where c.company_id = me) then return 'wrong_role'; end if;
  if exists (select 1 from public.blocked_accounts b where b.id = me or b.user_id = auth.uid()) then
    return 'blocked';
  end if;
  if not exists (
    select 1 from public.workers w
    where w.id = p_worker and w.user_id is not null and not w.non_eu
      and (w.public_profile or w.available is not false)
      and not exists (select 1 from public.blocked_accounts b where b.id = w.id or b.user_id = w.user_id)
  ) then return 'gone'; end if;
  if not exists (select 1 from public.workers w where w.id = p_worker and nullif(btrim(w.phone), '') is not null) then
    return 'no_contact';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('profile-contact:' || me::text, 0));
  if exists (
    select 1 from public.profile_contact_requests r
    where r.requester_company_id = me and r.target_worker_id = p_worker
      and r.status in ('pending', 'accepted')
  ) then return 'already'; end if;
  if exists (
    select 1 from public.profile_contact_requests r
    where r.requester_company_id = me and r.target_worker_id = p_worker
      and r.status = 'declined' and r.created_at > now() - interval '7 days'
  ) then return 'recently_declined'; end if;
  if (select count(*) from public.profile_contact_requests r
      where r.requester_company_id = me and r.created_at > now() - interval '1 day') >= 20 then
    return 'too_many';
  end if;

  insert into public.profile_contact_requests (requester_company_id, target_worker_id)
  values (me, p_worker)
  on conflict (requester_company_id, target_worker_id) where status in ('pending', 'accepted') do nothing;
  return case when found then 'ok' else 'already' end;
end;
$$;

create or replace function public.list_contacts()
returns table (worker_id text, full_name text, phone text)
language sql stable security definer set search_path = ''
as $$
  select w.id::text, w.full_name::text, w.phone::text
  from public.workers w
  where auth.uid() is not null and not w.non_eu
    and not exists (select 1 from public.blocked_accounts b where b.user_id = auth.uid())
    and public.worker_contact_consent(public.my_company(), w.id)
    and (
      exists (select 1 from public.unlocks u
        where u.worker_id = w.id and u.company_id::text = public.my_company()::text)
      or exists (select 1 from public.plan_contacts k
        where k.worker_id = w.id and k.company_id = public.my_company())
      or (w.available is not false and public.my_plan() = 'premium')
    );
$$;

create or replace function public.open_contact(p_worker uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare me uuid := public.my_company();
begin
  if me is null or (public.my_plan() is null and public.my_contact_max() = 0) then return 'no_plan'; end if;
  if not public.my_worker_contact_consent(p_worker) then return 'consent'; end if;
  perform pg_advisory_xact_lock(hashtextextended('contact:' || me::text, 0));
  if exists (select 1 from public.list_contacts() l where l.worker_id = p_worker::text) then return 'ok'; end if;
  if not exists (
    select 1 from public.workers w
    where w.id = p_worker and w.available is not false and not w.non_eu
      and not exists (select 1 from public.blocked_accounts b where b.id = w.id or b.user_id = w.user_id)
  ) then return 'gone'; end if;
  if public.plan_contacts_used() >= public.my_contact_max() then return 'limit'; end if;
  insert into public.plan_contacts (company_id, worker_id) values (me, p_worker)
    on conflict (company_id, worker_id) do nothing;
  return 'ok';
end;
$$;

create or replace function public.company_sees_worker(p_company uuid, p_worker uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.worker_contact_consent(p_company, p_worker)
    and (
      coalesce(public.company_plan(p_company) = 'premium', false)
      or exists (select 1 from public.unlocks u
        where u.worker_id = p_worker and u.company_id::text = p_company::text)
      or exists (select 1 from public.plan_contacts k
        where k.worker_id = p_worker and k.company_id = p_company)
    );
$$;

create or replace function public.chat_locked(p_chat uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.chats c
    where c.id = p_chat and c.worker_id is not null
      and (
        not public.worker_contact_consent(c.company_id, c.worker_id)
        or (
          not exists (select 1 from public.chat_messages m where m.chat_id = c.id and m.side = 'a')
          and not public.company_sees_worker(c.company_id, c.worker_id)
        )
      )
  );
$$;

-- Acordul pentru telefon nu include fisierele certificatelor.
create or replace function public.worker_certificate_paths(w_id text)
returns text[]
language sql stable security definer set search_path = ''
as $$
  select w.certificate_paths from public.workers w
  where w.id::text = w_id and public.is_site_admin();
$$;

revoke all on function public.worker_contact_consent(uuid, uuid) from public, anon, authenticated;
revoke all on function public.my_worker_contact_consent(uuid) from public, anon;
revoke all on function public.staff_contact_request(uuid) from public, anon;
grant execute on function public.my_worker_contact_consent(uuid) to authenticated;
grant execute on function public.staff_contact_request(uuid) to authenticated;

commit;
notify pgrst, 'reload schema';
