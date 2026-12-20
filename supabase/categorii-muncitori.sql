-- De rulat o singură dată în Supabase → SQL Editor, chiar înainte de publicarea site-ului.
-- Categoria muncitorului se alege din aceeași listă de domenii ca la firme și parteneriate
-- (app/industries.ts), nu din cele cinci categorii mari de până acum.
begin;

do $$
declare c text;
begin
  for c in
    select k.conname from pg_catalog.pg_constraint k
    where k.conrelid = 'public.workers'::regclass and k.contype = 'c'
      and (k.conname = 'workers_category_check' or pg_catalog.pg_get_constraintdef(k.oid) like '%constructii%')
  loop
    execute format('alter table public.workers drop constraint %I', c);
  end loop;
end;
$$;

alter table public.workers
  alter column category set default 'alt',
  add constraint workers_category_check check (category ~ '^[a-z0-9-]{2,40}$');

-- Categoriile vechi sunt prea largi ca să știm domeniul exact.
update public.workers set category = 'alt'
where category in ('constructii', 'transport', 'productie', 'servicii', 'altele');

commit;

notify pgrst, 'reload schema';
