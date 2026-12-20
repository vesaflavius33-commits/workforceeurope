-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului, după echipa.sql.
-- Un coleg lucrează pentru firmă, dar cu numele lui: la parteneriate apare el ca persoană de contact,
-- iar contul principal vede cine ce a făcut.
begin;

-- Cine a publicat anunțul sau a trimis cererea; gol = contul principal (sau un coleg scos între timp).
alter table public.partner_ads
  add column if not exists member_id uuid references public.company_members (id) on delete set null;
alter table public.partner_requests
  add column if not exists member_id uuid references public.company_members (id) on delete set null;

create table if not exists public.company_activity (
  id bigint generated always as identity primary key,
  company_id uuid not null references public.companies (company_id) on delete cascade,
  name text not null, -- rămâne și după ce colegul este scos din echipă
  action text not null check (action in ('contact', 'staff_request', 'ad_opened', 'ad_published', 'ad_edited',
    'ad_removed', 'ad_reported', 'request_sent', 'request_accepted', 'request_refused')),
  worker_id uuid references public.workers (id) on delete cascade,
  ad_id uuid references public.partner_ads (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists company_activity_company on public.company_activity (company_id, id desc);
create index if not exists company_activity_age on public.company_activity (created_at);
alter table public.company_activity enable row level security;
revoke all on public.company_activity from anon, authenticated, service_role;

-- Locul în echipă al contului conectat; gol la contul principal.
create or replace function public.my_member(p_company uuid)
returns uuid
language sql stable security definer set search_path = ''
as $$
  select m.id from public.company_members m where m.user_id = auth.uid() and m.company_id = p_company;
$$;

create or replace function public.write_activity(p_user uuid, p_company uuid, p_action text, p_worker uuid, p_ad uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.company_activity (company_id, name, action, worker_id, ad_id)
  select p_company, coalesce(m.name, nullif(btrim(c.contact_person), ''), c.name), p_action, p_worker, p_ad
  from public.companies c
  left join public.company_members m on m.company_id = c.company_id and m.user_id = p_user
  -- Doar ce face firma însăși; nu și ce schimbă administratorul sau serverul.
  where c.company_id = p_company and (p_user = c.company_id or m.id is not null);
  -- Se păstrează cel mult 12 luni, cum scrie în politica de confidențialitate.
  delete from public.company_activity a where a.created_at < now() - interval '12 months';
end;
$$;

-- Se scrie singur, din tabele: nicio acțiune nu poate trece fără nume.
create or replace function public.log_company_activity()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_table_name = 'plan_contacts' then
    perform public.write_activity(auth.uid(), new.company_id, 'contact', new.worker_id, null);
  elsif tg_table_name = 'partner_views' then
    perform public.write_activity(auth.uid(), new.company_id, 'ad_opened', null, new.ad_id);
  elsif tg_table_name = 'partner_reports' then
    perform public.write_activity(auth.uid(), new.company_id, 'ad_reported', null, new.ad_id);
  elsif tg_table_name = 'partner_ads' then
    if tg_op = 'INSERT' then
      perform public.write_activity(auth.uid(), new.company_id, 'ad_published', null, new.id);
    elsif old.removed_at is null and new.removed_at is not null then
      perform public.write_activity(auth.uid(), new.company_id, 'ad_removed', null, new.id);
    elsif (old.phone, old.email) is distinct from (new.phone, new.email) then
      perform public.write_activity(auth.uid(), new.company_id, 'ad_edited', null, new.id);
    end if;
  elsif tg_table_name = 'partner_requests' then
    if tg_op = 'INSERT' then
      perform public.write_activity(auth.uid(), new.company_id, 'request_sent', null, new.ad_id);
    elsif old.status = 'pending' and new.status <> 'pending' then
      perform public.write_activity(auth.uid(), a.company_id, 'request_' || new.status, null, a.id)
      from public.partner_ads a where a.id = new.ad_id;
    end if;
  end if;
  return null;
end;
$$;

drop trigger if exists log_activity on public.plan_contacts;
create trigger log_activity after insert on public.plan_contacts
  for each row execute function public.log_company_activity();
drop trigger if exists log_activity on public.partner_views;
create trigger log_activity after insert on public.partner_views
  for each row execute function public.log_company_activity();
drop trigger if exists log_activity on public.partner_reports;
create trigger log_activity after insert on public.partner_reports
  for each row execute function public.log_company_activity();
drop trigger if exists log_activity on public.partner_ads;
create trigger log_activity after insert or update on public.partner_ads
  for each row execute function public.log_company_activity();
drop trigger if exists log_activity on public.partner_requests;
create trigger log_activity after insert or update on public.partner_requests
  for each row execute function public.log_company_activity();

-- Persoana de contact: cine a publicat sau a trimis; la anunț, cine a schimbat ultimul datele de contact.
create or replace function public.set_partner_member()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  new.member_id := public.my_member(new.company_id);
  return new;
end;
$$;
drop trigger if exists set_member on public.partner_ads;
create trigger set_member before insert on public.partner_ads
  for each row execute function public.set_partner_member();
drop trigger if exists set_member_edit on public.partner_ads;
create trigger set_member_edit before update of phone, email on public.partner_ads
  for each row when ((old.phone, old.email) is distinct from (new.phone, new.email))
  execute function public.set_partner_member();
drop trigger if exists set_member on public.partner_requests;
create trigger set_member before insert on public.partner_requests
  for each row execute function public.set_partner_member();

-- Datele unei firme, pentru cealaltă firmă, după acceptare: cu numele colegului care se ocupă.
create or replace function public.partner_contact(p_company uuid, p_phone text, p_email text, p_member uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('name', c.name, 'person', coalesce(m.name, c.contact_person), 'phone', p_phone,
    'email', p_email)
  from public.companies c
  left join public.company_members m on m.id = p_member and m.company_id = c.company_id
  where c.company_id = p_company;
$$;

create or replace function public.partner_mine()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', a.id, 'kind', a.kind, 'title', a.title, 'industry', a.industry, 'city', a.city,
      'period', a.period, 'details', a.details, 'phone', a.phone, 'email', a.email,
      'by', (select m.name from public.company_members m where m.id = a.member_id),
      'removed', a.removed_at is not null, 'requests', q.list
    ) order by a.removed_at is not null, a.created_at desc), '[]'::jsonb)
  from public.partner_ads a
  cross join lateral (
    select coalesce(jsonb_agg(jsonb_build_object(
        'id', r.id, 'status', r.status, 'city', c.city, 'fields', c.fields, 'field', c.field,
        'verified', c.verified_at is not null,
        'contact', case when r.status = 'accepted'
          then public.partner_contact(c.company_id, c.phone, coalesce(m.email, u.email::text), r.member_id) end
      ) order by r.created_at desc), '[]'::jsonb) as list,
      count(*) filter (where r.status = 'accepted') as accepted
    from public.partner_requests r
    join public.companies c on c.company_id = r.company_id
    join auth.users u on u.id = r.company_id
    left join public.company_members m on m.id = r.member_id
    where r.ad_id = a.id and (a.removed_at is null or r.status = 'accepted')
  ) q
  where a.company_id = (select public.my_partner_company()) and (a.removed_at is null or q.accepted > 0);
$$;

create or replace function public.partner_sent()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', r.id, 'status', r.status, 'title', a.title, 'industry', a.industry, 'city', a.city,
      'kind', a.kind, 'removed', a.removed_at is not null,
      'by', (select m.name from public.company_members m where m.id = r.member_id),
      'contact', case when r.status = 'accepted'
        then public.partner_contact(a.company_id, a.phone, a.email, a.member_id) end
    ) order by r.created_at desc), '[]'::jsonb)
  from public.partner_requests r
  join public.partner_ads a on a.id = r.ad_id
  where r.company_id = (select public.my_partner_company());
$$;
drop function if exists public.partner_contact(uuid, text, text);

-- Cererea pentru personal din afara UE pleacă de pe server, care spune cine a trimis-o.
create or replace function public.team_log_request(p_user uuid, p_company uuid, p_worker uuid)
returns void
language sql security definer set search_path = ''
as $$
  select public.write_activity(p_user, p_company, 'staff_request', p_worker, null);
$$;

-- „Activitate”, doar pentru contul principal; câte 20, cele mai noi primele.
create or replace function public.my_activity(p_offset integer)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'total', (select count(*) from public.company_activity a where a.company_id = auth.uid()),
    'rows', (
      select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'action', x.action, 'at', x.created_at,
        -- Numele unei persoane din afara UE nu se vede nici aici, doar meseria.
        'subject', case x.action when 'contact' then w.full_name when 'staff_request' then w.field else d.title end
      ) order by x.id desc), '[]'::jsonb)
      from (
        select * from public.company_activity a where a.company_id = auth.uid()
        order by a.id desc limit 20 offset greatest(coalesce(p_offset, 0), 0)
      ) x
      left join public.workers w on w.id = x.worker_id
      left join public.partner_ads d on d.id = x.ad_id));
$$;

revoke all on function public.my_member(uuid) from public, anon, authenticated;
revoke all on function public.write_activity(uuid, uuid, text, uuid, uuid) from public, anon, authenticated;
revoke all on function public.log_company_activity() from public, anon, authenticated;
revoke all on function public.set_partner_member() from public, anon, authenticated;
revoke all on function public.partner_contact(uuid, text, text, uuid) from public, anon, authenticated;
revoke all on function public.team_log_request(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.team_log_request(uuid, uuid, uuid) to service_role;
revoke all on function public.my_activity(integer) from public, anon;
grant execute on function public.my_activity(integer) to authenticated;

commit;

notify pgrst, 'reload schema';
