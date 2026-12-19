-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului.
-- Panoul de administrare: cifrele site-ului, doar pentru administratorul care a scris
-- și codul de pe telefon.
begin;

-- De când există abonamentul (până acum se ținea doar ultima schimbare).
alter table public.subscriptions add column if not exists created_at timestamptz;
update public.subscriptions set created_at = updated_at where created_at is null;
alter table public.subscriptions
  alter column created_at set default now(),
  alter column created_at set not null;

-- Parola nu mai ajunge: „aal2” înseamnă parolă și codul de pe telefon.
-- Regula apără și verificarea firmelor și anunțurile raportate.
create or replace function public.is_site_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2' and coalesce((
    select (u.raw_app_meta_data ->> 'admin') = 'true' from auth.users u where u.id = auth.uid()
  ), false);
$$;

-- Toate cifrele dintr-o dată; null pentru oricine altcineva. Conturile TEST nu se socotesc.
create or replace function public.admin_overview()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  with test as (
    select u.id from auth.users u where u.email ~ '^test-[0-9]+@example\.com$'
  ), w as (
    select k.created_at, btrim(k.field) as field, k.city
    from public.workers k
    where k.user_id is null or k.user_id not in (select id from test)
  ), c as (
    select u.created_at, f.name, f.fields, f.field, f.city
    from public.companies f join auth.users u on u.id = f.company_id
    where f.company_id not in (select id from test)
  ), s as (
    select b.status, b.created_at, b.updated_at, coalesce(f.name, u.email::text) as name
    from public.subscriptions b
    join auth.users u on u.id = b.company_id
    left join public.companies f on f.company_id = b.company_id
  )
  select case when public.is_site_admin() then jsonb_build_object(
    'workers', (select count(*) from w),
    'companies', (select count(*) from c),
    'subscriptions', (select count(*) from s where s.status in ('active', 'trialing')),
    'paying', (select count(*) from s where s.status = 'active'),
    'test', (select count(*) from test),
    'added', (
      select jsonb_object_agg(d.days, jsonb_build_object(
        'workers', (select count(*) from w where w.created_at > now() - make_interval(days => d.days)),
        'companies', (select count(*) from c where c.created_at > now() - make_interval(days => d.days)),
        'subscriptions', (select count(*) from s where s.status in ('active', 'trialing')
                          and s.created_at > now() - make_interval(days => d.days))))
      from (values (7), (30), (365)) as d(days)
    ),
    'unpaid', (
      select coalesce(jsonb_agg(jsonb_build_object('name', s.name, 'since', s.updated_at) order by s.updated_at), '[]'::jsonb)
      from s where s.status in ('past_due', 'unpaid')
    ),
    -- Meseria este scrisă liber de muncitor: „zidar” și „Zidar” sunt aceeași.
    'jobs', (
      select coalesce(jsonb_agg(jsonb_build_array(j.name, j.n) order by j.n desc, j.name), '[]'::jsonb)
      from (select min(w.field) as name, count(*) as n from w group by lower(w.field)
            order by count(*) desc, min(w.field) limit 5) j
    ),
    'fields', (
      select coalesce(jsonb_agg(jsonb_build_array(x.code, x.n) order by x.n desc, x.code), '[]'::jsonb)
      from (select i.code, count(*) as n from c cross join lateral unnest(c.fields) as i(code)
            group by i.code order by count(*) desc, i.code limit 5) x
    ),
    'recent', (
      select coalesce(jsonb_agg(jsonb_build_object('kind', r.kind, 'text', r.text, 'at', r.at) order by r.at desc), '[]'::jsonb)
      from (
        select 'worker' as kind, concat_ws(', ', w.field, w.city) as text, w.created_at as at from w
        union all select 'company', concat_ws(', ', c.name, c.city), c.created_at from c
        union all select 'subscription', s.name, s.created_at from s
        union all select 'ad', a.title, a.created_at from public.partner_ads a
        order by at desc limit 8
      ) r
    )
  ) end;
$$;

revoke all on function public.admin_overview() from public, anon;
grant execute on function public.admin_overview() to authenticated;

commit;

notify pgrst, 'reload schema';
