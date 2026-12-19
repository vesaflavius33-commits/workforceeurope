-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului.
-- Parteneriatele sunt doar cu abonament (sau în cele 2 luni gratuite): nu mai sunt 3 anunțuri fără.
create or replace function public.partner_max()
returns integer
language sql stable security definer set search_path = ''
as $$
  select case when public.my_plan() = 'basic' then 5 else 0 end;
$$;
