-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului, după echipa-activitate.sql.
-- Parteneriate: fără abonament, o firmă publică un singur anunț, în total. Numele celorlalte firme și cine
-- a contactat-o le vede doar cu abonament; tot atunci poate răspunde.
begin;

-- Câte anunțuri poate publica: 5 pe lună cu Basic, unul singur fără abonament (cu Premium nu se socotesc).
create or replace function public.partner_publish_max()
returns integer
language sql stable security definer set search_path = ''
as $$
  select case when public.my_plan() = 'basic' then 5 else 1 end;
$$;

-- Câte anunțuri a deschis în luna plătită. Cele la care cererea stă fără răspuns de 7 zile nu se socotesc.
create or replace function public.partner_opened()
returns bigint
language sql stable security definer set search_path = ''
as $$
  select count(*) from public.partner_views v
  where v.company_id = (select public.my_partner_company())
    and v.created_at >= (select public.partner_since())
    and not exists (
      select 1 from public.partner_requests r
      where r.ad_id = v.ad_id and r.company_id = v.company_id
        and r.status = 'pending' and r.created_at < now() - interval '7 days');
$$;

create or replace function public.partner_overview()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'verified', c.verified_at is not null,
    'unlimited', public.partner_unlimited(),
    'monthly', coalesce(public.my_plan() = 'basic', false),
    'max', public.partner_max(),
    'publish_max', public.partner_publish_max(),
    'published', (select count(*) from public.partner_ads a
      where a.company_id = c.company_id and a.created_at >= public.partner_since()),
    'opened', public.partner_opened(),
    'phone', c.phone)
  from public.companies c where c.company_id = (select public.my_partner_company());
$$;

-- Numele firmei se vede doar când amândouă au abonament; altfel, abia după acceptare (la „Cererile mele”).
create or replace function public.partner_list()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(x.ad order by x.created_at desc), '[]'::jsonb)
  from (
    select a.created_at,
      jsonb_build_object('id', a.id, 'kind', a.kind, 'industry', a.industry, 'city', a.city,
        'opened', s.seen, 'request', r.status)
      || case when s.seen then
           jsonb_build_object('title', a.title, 'period', a.period, 'details', a.details)
         else '{}'::jsonb end
      || case when s.seen and (select public.my_plan()) is not null then
           jsonb_build_object(
             'company', case when public.company_plan(a.company_id) is not null then c.name end,
             'slow', public.company_plan(a.company_id) is null)
         else '{}'::jsonb end as ad
    from public.partner_ads a
    join public.companies c on c.company_id = a.company_id and c.verified_at is not null
    cross join lateral (
      select public.partner_unlimited() or exists (
        select 1 from public.partner_views v
        where v.ad_id = a.id and v.company_id = (select public.my_partner_company())
      ) as seen
    ) s
    left join public.partner_requests r on r.ad_id = a.id and r.company_id = (select public.my_partner_company())
    where a.removed_at is null
      and a.company_id <> (select public.my_partner_company())
      and exists (select 1 from public.companies me where me.company_id = (select public.my_partner_company()))
    order by a.created_at desc
    limit 500
  ) x;
$$;

create or replace function public.partner_open(p_ad uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare me uuid := (select public.my_partner_company());
begin
  if not exists (select 1 from public.companies c where c.company_id = me) then return 'no_company'; end if;
  -- Două apăsări în același timp nu pot trece amândouă de limită.
  perform pg_advisory_xact_lock(hashtextextended('partner:' || me::text, 0));
  if not exists (
    select 1 from public.partner_ads a join public.companies c on c.company_id = a.company_id
    where a.id = p_ad and a.removed_at is null and c.verified_at is not null and a.company_id <> me
  ) then return 'gone'; end if;
  if exists (select 1 from public.partner_views v where v.ad_id = p_ad and v.company_id = me) then return 'ok'; end if;
  -- Cu Premium anunțul se vede oricum; nu se socotește.
  if public.partner_unlimited() then return 'ok'; end if;
  if public.partner_opened() >= public.partner_max() then return 'limit'; end if;
  insert into public.partner_views (company_id, ad_id) values (me, p_ad);
  return 'ok';
end;
$$;

create or replace function public.partner_publish(
  p_kind text, p_title text, p_industry text, p_city text, p_period text, p_details text,
  p_phone text, p_email text, p_language text
)
returns text
language plpgsql security definer set search_path = ''
as $$
declare me uuid := (select public.my_partner_company());
begin
  if not exists (select 1 from public.companies c where c.company_id = me) then return 'no_company'; end if;
  perform pg_advisory_xact_lock(hashtextextended('partner:' || me::text, 0));
  -- Fără abonament se socotesc toate anunțurile puse vreodată, și cele scoase.
  if not public.partner_unlimited()
     and (select count(*) from public.partner_ads a
         where a.company_id = me and a.created_at >= public.partner_since()) >= public.partner_publish_max()
  then return 'limit'; end if;
  -- Și cu abonament, cel mult 20 pe zi, ca lista să nu fie umplută de un singur cont.
  if (select count(*) from public.partner_ads a
      where a.company_id = me and a.created_at > now() - interval '1 day') >= 20 then return 'too_many'; end if;
  insert into public.partner_ads (company_id, kind, title, industry, city, period, details, phone, email, language)
  values (me, p_kind, btrim(p_title), p_industry, btrim(p_city), btrim(coalesce(p_period, '')),
          btrim(coalesce(p_details, '')), btrim(p_phone), btrim(p_email), p_language);
  return 'ok';
exception when check_violation or not_null_violation then
  return 'invalid';
end;
$$;

create or replace function public.partner_request(p_ad uuid, p_language text)
returns text
language plpgsql security definer set search_path = ''
as $$
declare me uuid := (select public.my_partner_company());
begin
  if not exists (select 1 from public.companies c where c.company_id = me) then return 'no_company'; end if;
  if public.my_plan() is null then return 'no_plan'; end if;
  perform pg_advisory_xact_lock(hashtextextended('partner:' || me::text, 0));
  if not exists (
    select 1 from public.partner_ads a join public.companies c on c.company_id = a.company_id
    where a.id = p_ad and a.removed_at is null and c.verified_at is not null and a.company_id <> me
  ) then return 'gone'; end if;
  if not public.partner_unlimited() and not exists (
    select 1 from public.partner_views v where v.ad_id = p_ad and v.company_id = me
  ) then return 'limit'; end if;
  if exists (select 1 from public.partner_requests r where r.ad_id = p_ad and r.company_id = me) then
    return 'already';
  end if;
  if (select count(*) from public.partner_requests r
      where r.company_id = me and r.created_at > now() - interval '1 day') >= 20 then return 'too_many'; end if;
  insert into public.partner_requests (ad_id, company_id, language) values (p_ad, me, p_language);
  return 'ok';
exception when check_violation or not_null_violation then
  return 'invalid';
end;
$$;

create or replace function public.partner_answer(p_request uuid, p_accept boolean)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  if public.my_plan() is null then return 'no_plan'; end if;
  -- Răspunsul se dă o singură dată.
  update public.partner_requests r
  set status = case when p_accept then 'accepted' else 'refused' end, answered_at = now()
  from public.partner_ads a
  where r.id = p_request and a.id = r.ad_id and a.company_id = (select public.my_partner_company())
    and a.removed_at is null and r.status = 'pending' and p_accept is not null;
  return case when found then 'ok' else 'gone' end;
end;
$$;

-- Fără abonament, o cerere fără răspuns arată doar că există: nimic despre firma care a trimis-o.
-- Legăturile acceptate cât a avut abonament rămân.
create or replace function public.partner_mine()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', a.id, 'kind', a.kind, 'title', a.title, 'industry', a.industry, 'city', a.city,
      'period', a.period, 'details', a.details, 'phone', a.phone, 'email', a.email,
      'by', (select m.name from public.company_members m where m.id = a.member_id),
      'removed', a.removed_at is not null, 'requests', q.list
    ) order by a.removed_at is not null, a.created_at desc), '[]'::jsonb)
  from public.partner_ads a
  cross join lateral (
    select coalesce(jsonb_agg(
        case when r.status = 'pending' and (select public.my_plan()) is null then
          jsonb_build_object('id', r.id, 'status', r.status, 'locked', true,
            'city', '', 'fields', '[]'::jsonb, 'field', '', 'verified', false, 'contact', null)
        else jsonb_build_object(
          'id', r.id, 'status', r.status, 'city', c.city, 'fields', c.fields, 'field', c.field,
          'verified', c.verified_at is not null,
          'contact', case when r.status = 'accepted'
            then public.partner_contact(c.company_id, c.phone, coalesce(m.email, u.email::text), r.member_id) end)
        end order by r.created_at desc), '[]'::jsonb) as list,
      count(*) filter (where r.status = 'accepted') as accepted
    from public.partner_requests r
    join public.companies c on c.company_id = r.company_id
    join auth.users u on u.id = r.company_id
    left join public.company_members m on m.id = r.member_id
    where r.ad_id = a.id and (a.removed_at is null or r.status = 'accepted')
  ) q
  where a.company_id = (select public.my_partner_company()) and (a.removed_at is null or q.accepted > 0);
$$;

create or replace function public.partner_sent()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', r.id, 'status', r.status, 'title', a.title, 'industry', a.industry, 'city', a.city,
      'kind', a.kind, 'removed', a.removed_at is not null,
      'by', (select m.name from public.company_members m where m.id = r.member_id),
      'slow', r.status = 'pending' and public.company_plan(a.company_id) is null,
      'late', r.status = 'pending' and r.created_at < now() - interval '7 days',
      'contact', case when r.status = 'accepted'
        then public.partner_contact(a.company_id, a.phone, a.email, a.member_id) end
    ) order by r.created_at desc), '[]'::jsonb)
  from public.partner_requests r
  join public.partner_ads a on a.id = r.ad_id
  where r.company_id = (select public.my_partner_company());
$$;

-- Ajutătoare: nu se cheamă din afară.
revoke all on function public.partner_publish_max() from public, anon, authenticated;
revoke all on function public.partner_opened() from public, anon, authenticated;

commit;

notify pgrst, 'reload schema';
