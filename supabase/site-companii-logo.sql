-- De rulat în Supabase SQL Editor după schema de bază și înainte de publicarea codului.
-- Adaugă adresa site-ului firmei și o include în anunțuri doar pentru afișarea favicon-ului.
begin;

alter table public.companies
  add column if not exists website text not null default '';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.companies'::regclass
      and conname = 'companies_website_format'
  ) then
    alter table public.companies
      add constraint companies_website_format
      check (
        website = ''
        or (
          char_length(website) <= 300
          and website ~* '^https?://([a-z0-9-]+\.)+[a-z0-9-]+(:[0-9]{1,5})?$'
        )
      );
  end if;
end
$$;

grant insert (website) on public.companies to authenticated;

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
  from unnest(array['name', 'country', 'vat', 'address', 'postal_code', 'city', 'contact_person', 'phone', 'website']) k;

  if char_length(wanted ->> 'name') not between 2 and 100
     or char_length(wanted ->> 'city') not between 2 and 100
     or wanted ->> 'phone' !~ '^[0-9+ .()/-]{6,40}$'
     or wanted ->> 'country' !~ '^([A-Z]{2})?$'
     or wanted ->> 'vat' !~ '^([A-Z0-9]{2,14})?$'
     or char_length(wanted ->> 'address') > 150
     or char_length(wanted ->> 'postal_code') > 12
     or char_length(wanted ->> 'contact_person') > 100
     or char_length(wanted ->> 'website') > 300
     or (wanted ->> 'website' <> '' and wanted ->> 'website' !~* '^https?://([a-z0-9-]+\.)+[a-z0-9-]+(:[0-9]{1,5})?$')
     or jsonb_array_length(p_data -> 'fields') > 200
     or exists (select 1 from jsonb_array_elements_text(p_data -> 'fields') f where f !~ '^[a-z0-9-]{2,40}$')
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

create or replace function public.admin_save(p_kind text, p_id uuid, p_data jsonb)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  old_row jsonb;
  new_row jsonb;
  changes jsonb;
  born date;
begin
  if not public.is_site_admin() then return 'forbidden'; end if;

  if p_kind = 'company' then
    select to_jsonb(c) into old_row from public.companies c where c.company_id = p_id for update;
    if old_row is null then return 'gone'; end if;
    if char_length(btrim(p_data ->> 'name')) < 2 or char_length(btrim(p_data ->> 'city')) < 2
       or p_data ->> 'phone' !~ '^[0-9+ .()/-]{6,40}$'
       or jsonb_typeof(p_data -> 'fields') is distinct from 'array'
       or exists (select 1 from jsonb_array_elements_text(p_data -> 'fields') f where f !~ '^[a-z0-9-]{2,40}$')
       or char_length(coalesce(p_data ->> 'website', old_row ->> 'website', '')) > 300
       or (
         coalesce(p_data ->> 'website', old_row ->> 'website', '') <> ''
         and coalesce(p_data ->> 'website', old_row ->> 'website', '') !~* '^https?://([a-z0-9-]+\.)+[a-z0-9-]+(:[0-9]{1,5})?$'
       ) then
      return 'invalid';
    end if;
    update public.companies c set
      name = btrim(p_data ->> 'name'),
      country = p_data ->> 'country',
      vat = p_data ->> 'vat',
      address = btrim(p_data ->> 'address'),
      postal_code = btrim(p_data ->> 'postal_code'),
      city = btrim(p_data ->> 'city'),
      contact_person = btrim(p_data ->> 'contact_person'),
      phone = btrim(p_data ->> 'phone'),
      fields = array(select jsonb_array_elements_text(p_data -> 'fields')),
      field = btrim(p_data ->> 'field'),
      website = btrim(coalesce(p_data ->> 'website', old_row ->> 'website', ''))
    where c.company_id = p_id returning to_jsonb(c) into new_row;

  elsif p_kind = 'worker' then
    select to_jsonb(w) into old_row from public.workers w where w.id = p_id for update;
    if old_row is null then return 'gone'; end if;
    born := nullif(p_data ->> 'birth_date', '')::date;
    if char_length(btrim(p_data ->> 'full_name')) not between 2 and 100
       or char_length(btrim(p_data ->> 'city')) not between 2 and 100
       or char_length(btrim(p_data ->> 'field')) not between 2 and 100
       or p_data ->> 'phone' !~ '^[0-9+ .()/-]{6,40}$'
       or coalesce((p_data ->> 'experience_years')::integer, -1) not between 0 and 70
       or (born is not null and public.valid_birth_date(born) is null) then
      return 'invalid';
    end if;
    update public.workers w set
      full_name = btrim(p_data ->> 'full_name'),
      phone = btrim(p_data ->> 'phone'),
      city = btrim(p_data ->> 'city'),
      birth_date = born,
      non_eu = (p_data ->> 'non_eu')::boolean,
      category = p_data ->> 'category',
      field = btrim(p_data ->> 'field'),
      experience_years = (p_data ->> 'experience_years')::integer,
      certificates = btrim(p_data ->> 'certificates')
    where w.id = p_id returning to_jsonb(w) into new_row;
  else
    return 'invalid';
  end if;

  select jsonb_object_agg(n.key, jsonb_build_array(old_row -> n.key, n.value)) into changes
  from jsonb_each(new_row) n
  where n.key <> 'available' and n.value is distinct from old_row -> n.key;
  if changes is not null then
    perform public.admin_write_log('edit', p_kind, p_id,
      coalesce(new_row ->> 'name', new_row ->> 'full_name'), changes);
  end if;
  return 'ok';
exception when check_violation or not_null_violation or data_exception then
  return 'invalid';
end;
$$;

create or replace function public.partner_list()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(x.ad order by x.created_at desc), '[]'::jsonb)
  from (
    select a.created_at,
      jsonb_build_object('id', a.id, 'kind', a.kind, 'industry', a.industry, 'city', a.city,
        'opened', s.seen, 'request', r.status, 'website', c.website)
      || case when s.seen then
           jsonb_build_object('title', a.title, 'period', a.period, 'details', a.details)
         else '{}'::jsonb end as ad
    from public.partner_ads a
    join public.companies c on c.company_id = a.company_id and c.verified_at is not null
    cross join lateral (
      select public.partner_unlimited() or exists (
        select 1 from public.partner_views v where v.ad_id = a.id and v.company_id = auth.uid()
      ) as seen
    ) s
    left join public.partner_requests r on r.ad_id = a.id and r.company_id = auth.uid()
    where a.removed_at is null
      and a.company_id <> auth.uid()
      and exists (select 1 from public.companies me where me.company_id = auth.uid())
    order by a.created_at desc
    limit 500
  ) x;
$$;

create or replace function public.job_feed()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'visible', w.available is not false, 'non_eu', coalesce(w.non_eu, false),
    'jobs', (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', j.id, 'company', c.name, 'website', c.website, 'title', j.title, 'industry', j.industry, 'city', j.city,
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
  where me.id is not null or public.is_site_admin();
$$;

commit;

notify pgrst, 'reload schema';
