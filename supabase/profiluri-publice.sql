-- De rulat in Supabase dupa schema conturilor, certificate, disponibilitate,
-- blocarea conturilor, locuri-de-munca.sql si site-companii-logo.sql.
-- Profilurile necesita autentificare si raman ascunse pana la acordul titularului.
begin;

alter table public.workers
  add column if not exists public_profile boolean not null default false;

alter table public.companies
  add column if not exists public_profile boolean not null default false;

create or replace function public.my_worker_public_profile()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((
    select w.public_profile
    from public.workers w
    where w.user_id = auth.uid()
      and not exists (
        select 1 from public.blocked_accounts b
        where b.id = w.id or b.user_id = auth.uid()
      )
    limit 1
  ), false);
$$;

create or replace function public.set_worker_public_profile(p_visible boolean)
returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or p_visible is null then return false; end if;

  update public.workers w
  set public_profile = p_visible
  where w.user_id = auth.uid()
    and not exists (
      select 1 from public.blocked_accounts b
      where b.id = w.id or b.user_id = auth.uid()
    );
  return found;
end;
$$;

create or replace function public.my_company_public_profile()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((
    select c.public_profile
    from public.companies c
    where c.company_id = (select public.my_company())
      and not exists (
        select 1 from public.blocked_accounts b where b.id = c.company_id
      )
  ), false);
$$;

create or replace function public.set_company_public_profile(p_visible boolean)
returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or p_visible is null then return false; end if;

  update public.companies c
  set public_profile = p_visible
  where c.company_id = (select public.my_company())
    and not exists (
      select 1 from public.blocked_accounts b where b.id = c.company_id
    )
    and (p_visible is false or c.verified_at is not null);
  return found;
end;
$$;

create or replace function public.public_worker_profile(p_worker uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'full_name', w.full_name,
    'field', w.field,
    'city', w.city,
    'experience_years', w.experience_years,
    'age', case
      when w.birth_date is null then null
      else extract(year from age(current_date, w.birth_date))::integer
    end,
    'certificates', w.certificates,
    'available', w.available is not false,
    'employed', w.employed,
    'start_type', w.start_type,
    'notice_days', w.notice_days,
    'available_from', w.available_from
  )
  from public.workers w
  where auth.uid() is not null
    and w.id = p_worker
    and w.public_profile
    and not exists (
      select 1 from public.blocked_accounts b
      where b.id = w.id or b.user_id = w.user_id
    );
$$;

create or replace function public.public_company_profile(p_company uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'name', c.name,
    'website', c.website,
    'city', c.city,
    'fields', c.fields
  )
  from public.companies c
  where auth.uid() is not null
    and c.company_id = p_company
    and c.public_profile
    and c.verified_at is not null
    and not exists (
      select 1 from public.blocked_accounts b where b.id = c.company_id
    );
$$;

create or replace function public.job_feed()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'visible', w.available is not false, 'non_eu', coalesce(w.non_eu, false),
    'jobs', (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', j.id, 'company', c.name, 'website', c.website,
          'company_profile_id', case
            when c.public_profile and not exists (
              select 1 from public.blocked_accounts b where b.id = c.company_id
            ) then c.company_id
          end,
          'title', j.title, 'industry', j.industry, 'city', j.city,
          'people', j.people, 'starts', j.starts, 'salary', j.salary, 'housing', j.housing,
          'transport', j.transport, 'details', j.details, 'at', j.created_at,
          'fits', coalesce(j.industry = any (string_to_array(w.category::text, ',')), false),
          'interested', exists (
            select 1 from public.job_interests i where i.job_id = j.id and i.worker_id = w.id
          ),
          'reported', exists (
            select 1 from public.job_reports r where r.job_id = j.id and r.worker_id = w.id
          ),
          'chat', (select h.id from public.chats h where h.company_id = j.company_id and h.worker_id = w.id)
        ) order by j.created_at desc), '[]'::jsonb)
      from (
        select * from public.jobs x
        where x.closed_at is null and public.job_live(x.id)
        order by x.created_at desc limit 200
      ) j
      join public.companies c on c.company_id = j.company_id
    )
  )
  from (select public.my_worker_id() as id) me
  left join public.workers w on w.id = me.id
  where me.id is not null or public.is_site_admin();
$$;

create or replace function public.company_feed()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(x.post order by x.at desc), '[]'::jsonb)
  from (
    (
      select a.created_at as at,
        e || jsonb_build_object(
          'type', 'work',
          'at', a.created_at,
          'fits', a.industry = any (me.fields),
          'company_profile_id', case
            when c.public_profile and not exists (
              select 1 from public.blocked_accounts b where b.id = c.company_id
            ) then c.company_id
          end
        ) as post
      from public.companies me
      cross join lateral jsonb_array_elements(public.partner_list()) e
      join public.partner_ads a on a.id = (e ->> 'id')::uuid
      join public.companies c on c.company_id = a.company_id
      where me.company_id = (select public.my_partner_company())
      order by a.created_at desc
      limit 40
    )
    union all
    (
      select w.created_at,
        jsonb_build_object(
          'type', 'person',
          'id', w.id,
          'field', w.field,
          'city', w.city,
          'years', w.experience_years,
          'industry', split_part(w.category::text, ',', 1),
          'at', w.created_at,
          'non_eu', w.non_eu,
          'fits', string_to_array(w.category::text, ',') && me.fields,
          'public_profile', w.public_profile and not exists (
            select 1 from public.blocked_accounts b
            where b.id = w.id or b.user_id = w.user_id
          )
        )
      from public.workers w
      join public.companies me on me.company_id = (select public.my_company())
      where w.available is not false
        and w.start_type is distinct from 'unavailable'
        and (not w.non_eu or (select public.my_plan()) is not null)
      order by w.created_at desc
      limit 40
    )
  ) x;
$$;

revoke all on function public.my_worker_public_profile() from public, anon;
revoke all on function public.set_worker_public_profile(boolean) from public, anon;
revoke all on function public.my_company_public_profile() from public, anon;
revoke all on function public.set_company_public_profile(boolean) from public, anon;
revoke all on function public.public_worker_profile(uuid) from public, anon;
revoke all on function public.public_company_profile(uuid) from public, anon;
grant execute on function public.my_worker_public_profile() to authenticated;
grant execute on function public.set_worker_public_profile(boolean) to authenticated;
grant execute on function public.my_company_public_profile() to authenticated;
grant execute on function public.set_company_public_profile(boolean) to authenticated;
grant execute on function public.public_worker_profile(uuid) to authenticated;
grant execute on function public.public_company_profile(uuid) to authenticated;

commit;

notify pgrst, 'reload schema';
