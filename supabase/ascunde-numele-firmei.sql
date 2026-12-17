-- De rulat o singură dată în Supabase → SQL Editor.
-- Lista publică nu mai trimite numele firmei.
begin;

drop function if exists public.list_companies();

create function public.list_companies()
returns table (
  city text, field text, hiring_categories text[], hiring_details text
)
language sql stable security definer set search_path = ''
as $$
  select c.city, c.field, c.hiring_categories, c.hiring_details
  from public.companies c
  where c.visible
  order by c.updated_at desc;
$$;

revoke all on function public.list_companies() from public;
grant execute on function public.list_companies() to anon, authenticated;

commit;

notify pgrst, 'reload schema';
