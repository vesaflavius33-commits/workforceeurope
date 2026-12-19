-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului.
-- Panoul de administrare, partea a doua: căutarea firmelor și a muncitorilor, corectarea
-- datelor, blocarea conturilor și jurnalul schimbărilor. Totul cere is_site_admin():
-- contul de administrator, parola și codul de pe telefon.
begin;

-- Blocarea oprește și conectarea, deci scrie în tabelele de conturi. Dacă nu se poate, oprim aici.
do $$
begin
  if not has_table_privilege('auth.users', 'UPDATE') or not has_table_privilege('auth.sessions', 'DELETE') then
    raise exception 'Lipsește dreptul de a opri conectarea conturilor';
  end if;
end;
$$;

create table if not exists public.blocked_accounts (
  id uuid primary key, -- companies.company_id sau workers.id
  kind text not null check (kind in ('company', 'worker')),
  user_id uuid references auth.users (id) on delete cascade, -- lipsește la muncitorii vechi, fără cont
  reason text not null default '' check (char_length(reason) <= 300),
  before jsonb not null default '{}', -- ce punem la loc la deblocare
  created_at timestamptz not null default now()
);
create index if not exists blocked_accounts_user on public.blocked_accounts (user_id);

create table if not exists public.admin_log (
  id bigint generated always as identity primary key,
  admin_id uuid not null,
  action text not null,
  kind text not null,
  target_id uuid not null,
  name text not null default '',
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists admin_log_target on public.admin_log (target_id, id desc);

alter table public.blocked_accounts enable row level security;
alter table public.admin_log enable row level security;
revoke all on public.blocked_accounts, public.admin_log from anon, authenticated;

-- Un muncitor blocat rămâne ascuns din toate listele, orice ar salva.
create or replace function public.keep_blocked_hidden()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if exists (select 1 from public.blocked_accounts b where b.id = new.id) then
    new.available := false;
  end if;
  return new;
end;
$$;
drop trigger if exists keep_blocked_hidden on public.workers;
create trigger keep_blocked_hidden before update on public.workers
  for each row execute function public.keep_blocked_hidden();

-- O firmă blocată nu mai are drepturile abonamentului.
create or replace function public.my_subscription_status()
returns text
language sql stable security definer set search_path = ''
as $$
  select s.status from public.subscriptions s
  where s.company_id = auth.uid()
    and not exists (select 1 from public.blocked_accounts b where b.user_id = auth.uid());
$$;

-- Ca înainte, dar un muncitor blocat nu se mai vede nici la firmele care l-au deblocat.
create or replace function public.list_contacts()
returns table (worker_id text, full_name text, phone text)
language sql stable security definer set search_path = ''
as $$
  select w.id::text, w.full_name::text, w.phone::text
  from public.workers w
  where auth.uid() is not null
    and not w.non_eu
    and not exists (select 1 from public.blocked_accounts b where b.id = w.id or b.user_id = auth.uid())
    and (
      exists (
        select 1 from public.unlocks u
        where u.worker_id = w.id and u.company_id::text = auth.uid()::text
      )
      or (w.available is not false and public.my_subscription_status() in ('active', 'trialing'))
    );
$$;

-- Fișierele: firma cu acces la contact, ca înainte, sau administratorul.
create or replace function public.worker_certificate_paths(w_id text)
returns text[]
language sql stable security definer set search_path = ''
as $$
  select w.certificate_paths
  from public.workers w
  where w.id::text = w_id
    and (public.is_site_admin() or exists (select 1 from public.list_contacts() c where c.worker_id = w_id));
$$;

-- Fără diacritice și litere mari: „stefan” găsește „Ștefan”.
create or replace function public.admin_plain(t text)
returns text
language sql immutable set search_path = ''
as $$
  select translate(lower(coalesce(t, '')), 'ăâîșşțţáàäéèêëíìïóòôöúùûüçñ', 'aaissttaaaeeeeiiioooouuuucn');
$$;

-- Câte 20 de rezultate; toate cuvintele căutate trebuie să apară undeva în date.
create or replace function public.admin_people(
  p_kind text, p_search text, p_filter text, p_test boolean, p_offset integer
)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  with people as (
    select c.company_id as id, c.name, c.city, c.fields, c.field, u.created_at,
      u.email ~ '^test-[0-9]+@example\.com$' as test,
      c.verified_at is not null as verified,
      s.status as subscription, null::boolean as non_eu, null::text as start_type,
      concat_ws(' ', c.name, c.city, c.phone, regexp_replace(c.phone, '\D', '', 'g'), u.email, c.vat,
                c.contact_person, c.field, array_to_string(c.fields, ' ')) as haystack
    from public.companies c
    join auth.users u on u.id = c.company_id
    left join public.subscriptions s on s.company_id = c.company_id
    where p_kind = 'company'
    union all
    select w.id, w.full_name, w.city, null, w.field, w.created_at,
      coalesce(u.email ~ '^test-[0-9]+@example\.com$', false),
      null, null, w.non_eu, w.start_type,
      concat_ws(' ', w.full_name, w.city, w.phone, regexp_replace(w.phone, '\D', '', 'g'), u.email, w.field, w.category)
    from public.workers w
    left join auth.users u on u.id = w.user_id
    where p_kind = 'worker'
  ), found as (
    select p.*, b.id is not null as blocked
    from people p
    left join public.blocked_accounts b on b.id = p.id
    where (p_test or not p.test)
      and not exists (
        select 1 from regexp_split_to_table(public.admin_plain(p_search), '\s+') as word
        where strpos(public.admin_plain(p.haystack), word) = 0
      )
      and case p_filter
        when 'blocked' then b.id is not null
        when 'verified' then p.verified
        when 'unverified' then not p.verified and b.id is null
        when 'subscribed' then p.subscription in ('active', 'trialing')
        when 'non_eu' then p.non_eu
        when 'unavailable' then p.start_type = 'unavailable'
        else true
      end
  )
  select case when public.is_site_admin() then jsonb_build_object(
    'total', (select count(*) from found),
    'rows', (
      select coalesce(jsonb_agg(to_jsonb(r) - 'haystack' order by r.created_at desc, r.id), '[]'::jsonb)
      from (select * from found order by created_at desc, id
            limit 20 offset greatest(coalesce(p_offset, 0), 0)) r
    )
  ) end;
$$;

-- Fișa unei firme sau a unui muncitor, cu ultimele schimbări făcute din panou.
create or replace function public.admin_card(p_kind text, p_id uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when public.is_site_admin() then (
    select x.card || jsonb_build_object(
      'id', p_id,
      'email', u.email,
      'last_sign_in', u.last_sign_in_at,
      'admin', coalesce(u.raw_app_meta_data ->> 'admin' = 'true', false),
      'block', (select jsonb_build_object('reason', b.reason, 'at', b.created_at)
                from public.blocked_accounts b where b.id = p_id),
      'history', (
        select coalesce(jsonb_agg(jsonb_build_object('action', l.action, 'kind', l.kind, 'name', l.name,
                 'details', l.details, 'at', l.created_at) order by l.id desc), '[]'::jsonb)
        from (select * from public.admin_log g where g.target_id = p_id order by g.id desc limit 10) l
      ))
    from (
      select c.company_id as user_id, jsonb_build_object(
        'name', c.name, 'country', c.country, 'vat', c.vat, 'address', c.address,
        'postal_code', c.postal_code, 'city', c.city, 'contact_person', c.contact_person,
        'phone', c.phone, 'fields', c.fields, 'field', c.field,
        'verified', c.verified_at is not null,
        'subscription', (select s.status from public.subscriptions s where s.company_id = c.company_id),
        'ads', (select coalesce(jsonb_agg(a.title order by a.created_at desc), '[]'::jsonb)
                from public.partner_ads a where a.company_id = c.company_id and a.removed_at is null),
        'created_at', (select k.created_at from auth.users k where k.id = c.company_id)) as card
      from public.companies c where p_kind = 'company' and c.company_id = p_id
      union all
      select w.user_id, jsonb_build_object(
        'full_name', w.full_name, 'phone', w.phone, 'city', w.city, 'birth_date', w.birth_date,
        'non_eu', w.non_eu, 'category', w.category, 'field', w.field,
        'experience_years', w.experience_years, 'certificates', w.certificates,
        'files', cardinality(w.certificate_paths), 'employed', w.employed, 'start_type', w.start_type,
        'notice_days', w.notice_days, 'available_from', w.available_from, 'created_at', w.created_at)
      from public.workers w where p_kind = 'worker' and w.id = p_id
    ) x
    left join auth.users u on u.id = x.user_id
  ) end;
$$;

-- Scrie în jurnal ce s-a schimbat: {"city": ["vechi", "nou"]}.
create or replace function public.admin_write_log(
  p_action text, p_kind text, p_id uuid, p_name text, p_details jsonb
)
returns void
language sql security definer set search_path = ''
as $$
  insert into public.admin_log (admin_id, action, kind, target_id, name, details)
  values (auth.uid(), p_action, p_kind, p_id, coalesce(p_name, ''), coalesce(p_details, '{}'::jsonb));
$$;

-- Corectează datele: 'ok', 'invalid', 'gone' sau 'forbidden'. Toate câmpurile vin deodată.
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
       or exists (select 1 from jsonb_array_elements_text(p_data -> 'fields') f where f !~ '^[a-z0-9-]{2,40}$') then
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
      field = btrim(p_data ->> 'field')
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

-- Blocarea ascunde datele și anunțurile și oprește conectarea; deblocarea pune totul la loc.
create or replace function public.admin_block(p_kind text, p_id uuid, p_block boolean, p_reason text)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  target record;
  saved jsonb;
begin
  if not public.is_site_admin() then return 'forbidden'; end if;
  if p_block is null or char_length(coalesce(p_reason, '')) > 300 then return 'invalid'; end if;

  select x.* into target from (
    select c.company_id as user_id, c.name, jsonb_build_object(
      'verified_at', c.verified_at, 'visible', c.visible,
      'requests', (select coalesce(jsonb_agg(r.id), '[]'::jsonb) from public.partner_requests r
                   where r.company_id = c.company_id and r.status = 'pending')) as state
    from public.companies c where p_kind = 'company' and c.company_id = p_id
    union all
    select w.user_id, w.full_name, jsonb_build_object('available', w.available)
    from public.workers w where p_kind = 'worker' and w.id = p_id
  ) x;
  if not found then return 'gone'; end if;

  if p_block then
    -- Un administrator nu se poate bloca singur.
    if exists (select 1 from auth.users u where u.id = target.user_id and u.raw_app_meta_data ->> 'admin' = 'true') then
      return 'admin';
    end if;
    insert into public.blocked_accounts (id, kind, user_id, reason, before)
    values (p_id, p_kind, target.user_id, btrim(coalesce(p_reason, '')), target.state)
    on conflict (id) do nothing;
    if not found then return 'gone'; end if;
    if p_kind = 'company' then
      -- Anunțurile se văd doar la firmele verificate.
      update public.companies c set verified_at = null, visible = false where c.company_id = p_id;
      update public.partner_requests r set status = 'refused', answered_at = now()
      where r.company_id = p_id and r.status = 'pending';
    else
      update public.workers w set available = false where w.id = p_id;
    end if;
    update auth.users u set banned_until = now() + interval '100 years' where u.id = target.user_id;
    delete from auth.sessions s where s.user_id = target.user_id;
  else
    delete from public.blocked_accounts b where b.id = p_id returning b.before into saved;
    if not found then return 'gone'; end if;
    if p_kind = 'company' then
      update public.companies c set
        verified_at = (saved ->> 'verified_at')::timestamptz, visible = (saved ->> 'visible')::boolean
      where c.company_id = p_id;
      update public.partner_requests r set status = 'pending', answered_at = null
      where r.company_id = p_id and r.status = 'refused'
        and r.id::text in (select jsonb_array_elements_text(saved -> 'requests'));
    else
      update public.workers w set available = (saved ->> 'available')::boolean where w.id = p_id;
    end if;
    update auth.users u set banned_until = null
    where u.id = target.user_id
      and not exists (select 1 from public.blocked_accounts b where b.user_id = u.id);
  end if;

  perform public.admin_write_log(case when p_block then 'block' else 'unblock' end, p_kind, p_id, target.name,
    case when p_block and btrim(coalesce(p_reason, '')) <> '' then jsonb_build_object('reason', btrim(p_reason)) end);
  return 'ok';
end;
$$;

-- Jurnalul, câte 30, cele mai noi primele.
create or replace function public.admin_log_list(p_offset integer)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select case when public.is_site_admin() then jsonb_build_object(
    'total', (select count(*) from public.admin_log),
    'rows', (
      select coalesce(jsonb_agg(jsonb_build_object('action', l.action, 'kind', l.kind, 'name', l.name,
               'details', l.details, 'at', l.created_at) order by l.id desc), '[]'::jsonb)
      from (select * from public.admin_log g order by g.id desc
            limit 30 offset greatest(coalesce(p_offset, 0), 0)) l
    )
  ) end;
$$;

-- Ca înainte, fără firmele blocate.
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
        ) order by c.name), '[]'::jsonb)
      from public.companies c join auth.users u on u.id = c.company_id
      where c.verified_at is null
        and not exists (select 1 from public.blocked_accounts b where b.id = c.company_id)
        and (
          exists (select 1 from public.partner_ads a where a.company_id = c.company_id and a.removed_at is null)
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
    )
  ) end;
$$;

-- Aprobarea și raportările, ca înainte, dar se scriu și în jurnal.
create or replace function public.partner_admin_verify(p_company uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare company_name text;
begin
  if not public.is_site_admin() then return 'forbidden'; end if;
  update public.companies c set verified_at = now()
  where c.company_id = p_company and c.verified_at is null
    and not exists (select 1 from public.blocked_accounts b where b.id = c.company_id)
  returning c.name into company_name;
  if not found then return 'gone'; end if;
  perform public.admin_write_log('verify', 'company', p_company, company_name, null);
  return 'ok';
end;
$$;

create or replace function public.partner_admin_report(p_ad uuid, p_remove boolean)
returns text
language plpgsql security definer set search_path = ''
as $$
declare ad record;
begin
  if not public.is_site_admin() then return 'forbidden'; end if;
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

-- Ajutoarele nu se cheamă din browser; celelalte, doar de conturile conectate.
revoke all on function public.admin_write_log(text, text, uuid, text, jsonb) from public, anon, authenticated;
revoke all on function public.admin_plain(text) from public, anon, authenticated;
revoke all on function public.keep_blocked_hidden() from public, anon, authenticated;
do $$
declare f text;
begin
  foreach f in array array[
    'admin_people(text, text, text, boolean, integer)', 'admin_card(text, uuid)', 'admin_save(text, uuid, jsonb)',
    'admin_block(text, uuid, boolean, text)', 'admin_log_list(integer)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end;
$$;

commit;

notify pgrst, 'reload schema';
