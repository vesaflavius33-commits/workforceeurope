-- De rulat o singură dată în Supabase → SQL Editor, chiar înainte de publicarea site-ului.
-- Muncitorii au cont propriu și își pot schimba profilul și disponibilitatea.
begin;

alter table public.workers
  add column if not exists user_id uuid unique
    references auth.users (id) on delete cascade,
  add column if not exists employed boolean not null default false,
  -- când poate începe: imediat, după preaviz sau de la o dată; null = nu a ales încă
  add column if not exists start_type text
    check (start_type in ('now', 'notice', 'date')),
  add column if not exists notice_days integer
    check (notice_days between 1 and 180),
  add column if not exists available_from date;

-- Profilul muncitorului conectat. La prima deschidere îl creează din datele
-- trimise la înregistrare. Întoarce null dacă este un cont de firmă.
create or replace function public.open_my_worker()
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  account record;
  form jsonb;
  result jsonb;
begin
  select u.id, u.created_at, u.raw_user_meta_data -> 'worker' as worker
    into account
    from auth.users u where u.id = auth.uid();
  form := account.worker;

  if not exists (select 1 from public.workers w where w.user_id = auth.uid()) then
    if form is null or jsonb_typeof(form) <> 'object' then
      return null;
    end if;
    insert into public.workers (
      user_id, full_name, phone, city, non_eu, category, field,
      experience_years, certificates, certificate_paths, consent_at
    ) values (
      account.id,
      left(btrim(form ->> 'full_name'), 100),
      left(btrim(form ->> 'phone'), 40),
      left(btrim(form ->> 'city'), 100),
      coalesce((form ->> 'non_eu')::boolean, false),
      form ->> 'category',
      left(btrim(form ->> 'field'), 100),
      least(greatest(coalesce((form ->> 'experience_years')::integer, 0), 0), 70),
      left(coalesce(form ->> 'certificates', ''), 200),
      array(select jsonb_array_elements_text(coalesce(form -> 'certificate_paths', '[]'::jsonb))),
      account.created_at
    )
    on conflict (user_id) do nothing;
  end if;

  select jsonb_build_object(
      'full_name', w.full_name, 'phone', w.phone, 'city', w.city,
      'category', w.category, 'field', w.field,
      'experience_years', w.experience_years, 'certificates', w.certificates,
      'available', w.available is not false, 'employed', w.employed,
      'start_type', w.start_type, 'notice_days', w.notice_days,
      'available_from', w.available_from
    ) into result
    from public.workers w where w.user_id = auth.uid();
  return result;
end;
$$;

-- Muncitorul conectat își schimbă doar propriul profil.
create or replace function public.save_my_worker(
  p_full_name text, p_phone text, p_city text, p_category text, p_field text,
  p_experience_years integer, p_certificates text, p_available boolean,
  p_employed boolean, p_start_type text, p_notice_days integer,
  p_available_from date
)
returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if char_length(btrim(p_full_name)) < 2 or char_length(btrim(p_phone)) < 2
     or char_length(btrim(p_city)) < 2 or char_length(btrim(p_field)) < 2
     or (p_start_type = 'notice' and p_notice_days is null)
     or (p_start_type = 'date' and p_available_from is null) then
    return false;
  end if;
  update public.workers w set
    full_name = left(btrim(p_full_name), 100),
    phone = left(btrim(p_phone), 40),
    city = left(btrim(p_city), 100),
    category = p_category,
    field = left(btrim(p_field), 100),
    experience_years = least(greatest(coalesce(p_experience_years, 0), 0), 70),
    certificates = left(btrim(coalesce(p_certificates, '')), 200),
    available = coalesce(p_available, true),
    employed = coalesce(p_employed, false),
    start_type = p_start_type,
    notice_days = case when p_start_type = 'notice' then p_notice_days end,
    available_from = case when p_start_type = 'date' then p_available_from end
  where w.user_id = auth.uid();
  return found;
end;
$$;

-- Lista pentru firme arată și disponibilitatea.
drop function if exists public.list_workers();
create function public.list_workers()
returns table (
  id text, field text, city text, experience_years integer, available boolean,
  employed boolean, start_type text, notice_days integer, available_from date
)
language sql stable security definer set search_path = ''
as $$
  select w.id::text, w.field::text, w.city::text, w.experience_years::integer,
         w.available::boolean, w.employed, w.start_type, w.notice_days,
         w.available_from
  from public.workers w
  where w.available is not false
    and (not w.non_eu or public.my_subscription_status() in ('active', 'trialing'));
$$;

revoke all on function public.open_my_worker() from public, anon;
revoke all on function public.save_my_worker(
  text, text, text, text, text, integer, text, boolean, boolean, text, integer, date
) from public, anon;
revoke all on function public.list_workers() from public, anon;
grant execute on function public.open_my_worker() to authenticated;
grant execute on function public.save_my_worker(
  text, text, text, text, text, integer, text, boolean, boolean, text, integer, date
) to authenticated;
grant execute on function public.list_workers() to authenticated;

-- Profilurile se scriu doar prin funcțiile de mai sus, deci doar cu cont.
revoke all on public.workers from anon, authenticated;

-- Probă cu un cont inventat, anulată automat la final. Dacă ceva nu merge,
-- apare o eroare și nimic din acest fișier nu se aplică.
do $$
declare
  test_id uuid := gen_random_uuid();
  profile jsonb;
begin
  insert into auth.users (id, email, created_at, raw_user_meta_data)
  values (test_id, test_id || '@example.test', now(), jsonb_build_object('worker', jsonb_build_object(
    'full_name', 'Proba', 'phone', '000', 'city', 'Proba', 'non_eu', false,
    'category', 'altele', 'field', 'Proba', 'experience_years', 2,
    'certificates', '', 'certificate_paths', '[]'::jsonb)));
  perform set_config('request.jwt.claim.sub', test_id::text, true);
  perform set_config('request.jwt.claims', jsonb_build_object('sub', test_id)::text, true);

  profile := public.open_my_worker();
  if profile ->> 'full_name' is distinct from 'Proba' then
    raise exception 'Proba: profilul nu s-a creat';
  end if;
  if not public.save_my_worker('Proba 2', '000', 'Proba', 'transport', 'Proba',
      3, '', true, true, 'notice', 30, null) then
    raise exception 'Proba: profilul nu s-a salvat';
  end if;
  if not exists (
    select 1 from public.list_workers() l
    join public.workers w on w.id::text = l.id
    where w.user_id = test_id and l.notice_days = 30 and l.employed
  ) then
    raise exception 'Proba: disponibilitatea nu apare în listă';
  end if;
  raise exception 'proba_reusita';
exception
  when others then
    if sqlerrm <> 'proba_reusita' then raise; end if;
end;
$$;

commit;

notify pgrst, 'reload schema';
