-- De rulat o singură dată în Supabase → SQL Editor, chiar înainte de publicarea site-ului.
-- Muncitorul poate alege până la 10 domenii. Se păstrează în aceeași coloană, despărțite prin
-- virgulă („zidarie,tencuieli”), ca funcțiile care citesc și scriu categoria să rămână la fel.
begin;

alter table public.workers
  drop constraint if exists workers_category_check,
  add constraint workers_category_check check (category ~ '^[a-z0-9-]{2,40}(,[a-z0-9-]{2,40}){0,9}$');

commit;

notify pgrst, 'reload schema';
