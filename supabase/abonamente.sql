-- De rulat o singură dată în Supabase → SQL Editor, înainte de publicarea site-ului.
begin;

create table if not exists public.subscriptions (
  company_id uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id text not null,
  stripe_subscription_id text not null unique,
  status text not null,
  updated_at timestamptz not null default now()
);

-- Doar serverul (webhook-ul Stripe) citește și scrie în tabel.
alter table public.subscriptions enable row level security;
revoke all on public.subscriptions from anon, authenticated;
grant select, insert, update on public.subscriptions to service_role;

-- Starea abonamentului firmei conectate (null dacă nu a avut niciodată).
create or replace function public.my_subscription_status()
returns text
language sql stable security definer set search_path = ''
as $$
  select s.status from public.subscriptions s where s.company_id = auth.uid();
$$;

-- Contactele pe care firma conectată le poate vedea: cele deblocate
-- și, cu abonament activ, toți muncitorii disponibili.
create or replace function public.list_contacts()
returns table (worker_id text, full_name text, phone text)
language sql stable security definer set search_path = ''
as $$
  select w.id::text, w.full_name::text, w.phone::text
  from public.workers w
  where auth.uid() is not null
    and (
      exists (
        select 1 from public.unlocks u
        where u.worker_id = w.id and u.company_id::text = auth.uid()::text
      )
      or (w.available is not false and public.my_subscription_status() in ('active', 'trialing'))
    );
$$;

revoke all on function public.my_subscription_status() from public, anon;
revoke all on function public.list_contacts() from public, anon;
grant execute on function public.my_subscription_status() to authenticated;
grant execute on function public.list_contacts() to authenticated;

commit;

notify pgrst, 'reload schema';
