-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului, după locuri-de-munca.sql.
-- „Activitate” se vede la fiecare membru al echipei în parte, nu într-o singură listă.
begin;

-- Cine a făcut acțiunea: locul în echipă al colegului sau firma, pentru contul principal.
-- Fără legătură către company_members: rămâne și după ce colegul este scos din echipă.
alter table public.company_activity add column if not exists author uuid;
create index if not exists company_activity_author on public.company_activity (company_id, author, id desc);

-- Ce s-a scris până acum are doar numele. Îl legăm de un cont numai când se potrivește unul singur.
update public.company_activity a
set author = (
  select x.id from (
    select m.id from public.company_members m
    where m.company_id = a.company_id and m.name = a.name and m.joined_at <= a.created_at
    union all
    select c.company_id from public.companies c
    where c.company_id = a.company_id and coalesce(nullif(btrim(c.contact_person), ''), c.name) = a.name
  ) x)
where a.author is null and 1 = (
  select count(*) from (
    select m.id from public.company_members m
    where m.company_id = a.company_id and m.name = a.name and m.joined_at <= a.created_at
    union all
    select c.company_id from public.companies c
    where c.company_id = a.company_id and coalesce(nullif(btrim(c.contact_person), ''), c.name) = a.name
  ) y);

create or replace function public.write_activity(p_user uuid, p_company uuid, p_action text, p_worker uuid, p_ad uuid, p_job uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.company_activity (company_id, author, name, action, worker_id, ad_id, job_id)
  select p_company, coalesce(m.id, c.company_id), coalesce(m.name, nullif(btrim(c.contact_person), ''), c.name),
    p_action, p_worker, p_ad, p_job
  from public.companies c
  left join public.company_members m on m.company_id = c.company_id and m.user_id = p_user
  -- Doar ce face firma însăși; nu și ce schimbă administratorul sau serverul.
  where c.company_id = p_company and (p_user = c.company_id or m.id is not null);
  -- Se păstrează cel mult 12 luni, cum scrie în politica de confidențialitate.
  delete from public.company_activity a where a.created_at < now() - interval '12 months';
end;
$$;

-- Doar contul principal: ce a făcut un coleg (p_member), el însuși (p_member gol)
-- sau cei care nu mai sunt în echipă (p_others).
create or replace function public.my_member_activity(p_member uuid, p_others boolean, p_offset integer)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  with mine as (
    select a.* from public.company_activity a
    where a.company_id = auth.uid()
      and case when p_others then
        a.author is null or (a.author <> a.company_id and not exists (
          select 1 from public.company_members m where m.id = a.author and m.company_id = a.company_id))
      else a.author = coalesce(p_member, a.company_id) end
  )
  select jsonb_build_object(
    'total', (select count(*) from mine),
    'rows', (
      select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'action', x.action, 'at', x.created_at,
        -- Numele unei persoane din afara UE nu se vede nici aici, doar meseria.
        'subject', case x.action when 'contact' then w.full_name when 'staff_request' then w.field else coalesce(d.title, j.title) end
      ) order by x.id desc), '[]'::jsonb)
      from (select * from mine order by id desc limit 20 offset greatest(coalesce(p_offset, 0), 0)) x
      left join public.workers w on w.id = x.worker_id
      left join public.partner_ads d on d.id = x.ad_id
      left join public.jobs j on j.id = x.job_id));
$$;
revoke all on function public.my_member_activity(uuid, boolean, integer) from public, anon;
grant execute on function public.my_member_activity(uuid, boolean, integer) to authenticated;

commit;

notify pgrst, 'reload schema';
