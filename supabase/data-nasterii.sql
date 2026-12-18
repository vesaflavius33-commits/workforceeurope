-- De rulat o singură dată în Supabase → SQL Editor, chiar înainte de publicarea site-ului.
-- Data nașterii: obligatorie la înregistrare. Firmele văd doar vârsta, nu și data.
begin;

alter table public.workers
  add column if not exists birth_date date check (birth_date >= date '1900-01-01');

-- Doar vârste între 16 și 80 de ani; altfel data nu se păstrează.
create or replace function public.valid_birth_date(d date)
returns date
language sql stable set search_path = ''
as $$
  select case
    when d between (current_date - interval '80 years')::date
               and (current_date - interval '16 years')::date then d
  end;
$$;

-- Ca înainte, plus data nașterii din formularul de înregistrare.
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
      experience_years, certificates, certificate_paths, consent_at, birth_date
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
      account.created_at,
      public.valid_birth_date(
        case when form ->> 'birth_date' ~ '^\d{4}-\d{2}-\d{2}$'
             then (form ->> 'birth_date')::date end)
    )
    on conflict (user_id) do nothing;
  end if;

  select jsonb_build_object(
      'full_name', w.full_name, 'phone', w.phone, 'city', w.city,
      'category', w.category, 'field', w.field,
      'experience_years', w.experience_years, 'certificates', w.certificates,
      'available', w.available is not false, 'employed', w.employed,
      'start_type', w.start_type, 'notice_days', w.notice_days,
      'available_from', w.available_from, 'birth_date', w.birth_date
    ) into result
    from public.workers w where w.user_id = auth.uid();
  return result;
end;
$$;

-- Cine s-a înscris înainte o completează o singură dată din cont; apoi nu se mai schimbă.
create or replace function public.set_my_birth_date(p_birth_date date)
returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if public.valid_birth_date(p_birth_date) is null then
    return false;
  end if;
  update public.workers w set birth_date = p_birth_date
  where w.user_id = auth.uid() and w.birth_date is null;
  return found;
end;
$$;

-- Lista pentru firme: ca înainte, plus vârsta (fără data nașterii).
drop function if exists public.list_workers();
create function public.list_workers()
returns table (
  id text, field text, city text, experience_years integer, available boolean,
  employed boolean, start_type text, notice_days integer, available_from date,
  age integer
)
language sql stable security definer set search_path = ''
as $$
  select w.id::text, w.field::text, w.city::text, w.experience_years::integer,
         w.available::boolean, w.employed, w.start_type, w.notice_days,
         w.available_from,
         extract(year from age(current_date, w.birth_date))::integer
  from public.workers w
  where w.available is not false
    and (not w.non_eu or public.my_subscription_status() in ('active', 'trialing'));
$$;

revoke all on function public.valid_birth_date(date) from public, anon, authenticated;
revoke all on function public.open_my_worker() from public, anon;
revoke all on function public.set_my_birth_date(date) from public, anon;
revoke all on function public.list_workers() from public, anon;
grant execute on function public.open_my_worker() to authenticated;
grant execute on function public.set_my_birth_date(date) to authenticated;
grant execute on function public.list_workers() to authenticated;

-- Probă cu un cont inventat, anulată automat la final. Dacă ceva nu merge,
-- apare o eroare și nimic din acest fișier nu se aplică.
do $$
declare
  test_id uuid := gen_random_uuid();
  born date := (current_date - interval '30 years')::date;
  profile jsonb;
begin
  insert into auth.users (id, email, created_at, raw_user_meta_data)
  values (test_id, test_id || '@example.test', now(), jsonb_build_object('worker', jsonb_build_object(
    'full_name', 'Proba', 'phone', '000', 'city', 'Proba', 'non_eu', false,
    'category', 'altele', 'field', 'Proba', 'experience_years', 2,
    'certificates', '', 'certificate_paths', '[]'::jsonb, 'birth_date', born::text)));
  perform set_config('request.jwt.claim.sub', test_id::text, true);
  perform set_config('request.jwt.claims', jsonb_build_object('sub', test_id)::text, true);

  profile := public.open_my_worker();
  if (profile ->> 'birth_date')::date is distinct from born then
    raise exception 'Proba: data nașterii nu s-a salvat';
  end if;
  if public.set_my_birth_date(date '1990-01-01') then
    raise exception 'Proba: data nașterii s-a putut schimba';
  end if;
  if not exists (
    select 1 from public.list_workers() l
    join public.workers w on w.id::text = l.id
    where w.user_id = test_id and l.age = 30
  ) then
    raise exception 'Proba: vârsta nu apare în listă';
  end if;
  raise exception 'proba_reusita';
exception
  when others then
    if sqlerrm <> 'proba_reusita' then raise; end if;
end;
$$;

commit;

notify pgrst, 'reload schema';
