-- De rulat o singură dată în Supabase → SQL Editor, înainte de publicarea site-ului.
begin;

-- Categoriile trebuie să fie aceleași ca în app/categories.ts.
alter table public.workers
  add column if not exists category text not null default 'altele'
  check (category in ('constructii', 'transport', 'productie', 'servicii', 'altele'));

-- Profilul firmei. Apare public doar dacă firma bifează „visible”.
create table if not exists public.companies (
  company_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 100),
  city text not null check (char_length(city) between 2 and 100),
  field text not null check (char_length(field) between 2 and 100),
  hiring_categories text[] not null default '{}'
    check (hiring_categories <@ array['constructii', 'transport', 'productie', 'servicii', 'altele']),
  hiring_details text not null default '' check (char_length(hiring_details) <= 200),
  visible boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.companies enable row level security;
revoke all on public.companies from anon, authenticated;
grant select, insert, update on public.companies to authenticated;

-- Fiecare firmă își vede și își modifică doar propriul profil.
drop policy if exists "companies_select_own" on public.companies;
create policy "companies_select_own" on public.companies
  for select to authenticated using (company_id = (select auth.uid()));
drop policy if exists "companies_insert_own" on public.companies;
create policy "companies_insert_own" on public.companies
  for insert to authenticated with check (company_id = (select auth.uid()));
drop policy if exists "companies_update_own" on public.companies;
create policy "companies_update_own" on public.companies
  for update to authenticated
  using (company_id = (select auth.uid()))
  with check (company_id = (select auth.uid()));

-- Public: firmele care au acceptat să apară, fără e-mail și fără id.
create or replace function public.list_companies()
returns table (
  name text, city text, field text, hiring_categories text[], hiring_details text
)
language sql stable security definer set search_path = ''
as $$
  select c.name, c.city, c.field, c.hiring_categories, c.hiring_details
  from public.companies c
  where c.visible
  order by c.name;
$$;

-- Public: doar numărul muncitorilor disponibili din fiecare categorie.
create or replace function public.worker_counts()
returns table (category text, total bigint)
language sql stable security definer set search_path = ''
as $$
  select w.category, count(*)
  from public.workers w
  where w.available is not false
  group by w.category;
$$;

-- Pentru firmele conectate: categoria fiecărui muncitor disponibil.
create or replace function public.worker_categories()
returns table (worker_id text, category text)
language sql stable security definer set search_path = ''
as $$
  select w.id::text, w.category
  from public.workers w
  where w.available is not false;
$$;

revoke all on function public.list_companies() from public;
revoke all on function public.worker_counts() from public;
revoke all on function public.worker_categories() from public, anon;
grant execute on function public.list_companies() to anon, authenticated;
grant execute on function public.worker_counts() to anon, authenticated;
grant execute on function public.worker_categories() to authenticated;

commit;

notify pgrst, 'reload schema';
