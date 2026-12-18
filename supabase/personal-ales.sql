-- De rulat o singură dată în Supabase → SQL Editor, înainte de publicarea site-ului.
-- Personalul ales de o firmă din listă („☆ Alege”). Fiecare firmă își vede doar alegerile ei.
begin;

create table if not exists public.saved_workers (
  company_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  worker_id text not null,
  created_at timestamptz not null default now(),
  primary key (company_id, worker_id)
);

alter table public.saved_workers enable row level security;

drop policy if exists "firma își vede alegerile" on public.saved_workers;
create policy "firma își vede alegerile" on public.saved_workers
  for select to authenticated using (company_id = auth.uid());

drop policy if exists "firma alege" on public.saved_workers;
create policy "firma alege" on public.saved_workers
  for insert to authenticated with check (company_id = auth.uid());

drop policy if exists "firma scoate" on public.saved_workers;
create policy "firma scoate" on public.saved_workers
  for delete to authenticated using (company_id = auth.uid());

revoke all on public.saved_workers from anon;
grant select, insert, delete on public.saved_workers to authenticated;

commit;
