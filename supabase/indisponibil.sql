-- De rulat o singură dată în Supabase → SQL Editor, înainte de publicarea site-ului.
-- Muncitorul poate alege și „Indisponibil momentan”: firmele îl văd cu bulină roșie.
-- Cine a scos bifa „Caut de lucru” rămâne ascuns, ca până acum.
begin;

alter table public.workers
  drop constraint if exists workers_start_type_check;

alter table public.workers
  add constraint workers_start_type_check
  check (start_type in ('now', 'notice', 'date', 'unavailable'));

-- Verificare: dacă a rămas o regulă veche care nu acceptă noua opțiune,
-- apare o eroare și nimic din acest cod nu se aplică.
do $$
begin
  if exists (
    select 1 from pg_catalog.pg_constraint c
    where c.conrelid = 'public.workers'::regclass
      and c.contype = 'c'
      and pg_catalog.pg_get_constraintdef(c.oid) like '%start_type%'
      and pg_catalog.pg_get_constraintdef(c.oid) not like '%unavailable%'
  ) then
    raise exception 'A rămas o regulă veche pentru start_type';
  end if;
end;
$$;

commit;

notify pgrst, 'reload schema';

select 'Gata, a mers' as rezultat;
