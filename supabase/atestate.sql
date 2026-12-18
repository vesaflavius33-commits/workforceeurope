-- De rulat o singură dată în Supabase → SQL Editor, înainte de publicarea site-ului.
begin;

-- Spațiu privat pentru fișiere: maximum 10 MB, doar PDF, JPG și PNG.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('certificates', 'certificates', false, 10485760,
        array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

alter table public.workers
  add column if not exists certificates text not null default ''
    check (char_length(certificates) <= 200),
  add column if not exists certificate_paths text[] not null default '{}'
    check (
      cardinality(certificate_paths) <= 5
      and array_to_string(certificate_paths, ',', '?')
        ~ '^([0-9a-f-]{36}/[0-9][.](pdf|jpg|png)(,[0-9a-f-]{36}/[0-9][.](pdf|jpg|png))*)?$'
    );

-- Pentru firmele conectate: ce atestate declară muncitorul și câte fișiere are.
create or replace function public.worker_certificates()
returns table (worker_id text, certificates text, files integer)
language sql stable security definer set search_path = ''
as $$
  select w.id::text, w.certificates, cardinality(w.certificate_paths)
  from public.workers w
  where w.available is not false
    and (w.certificates <> '' or cardinality(w.certificate_paths) > 0);
$$;

-- Fișierele, doar dacă firma conectată are acces la contactul muncitorului.
create or replace function public.worker_certificate_paths(w_id text)
returns text[]
language sql stable security definer set search_path = ''
as $$
  select w.certificate_paths
  from public.workers w
  join public.list_contacts() c on c.worker_id = w.id::text
  where w.id::text = w_id;
$$;

revoke all on function public.worker_certificates() from public, anon;
revoke all on function public.worker_certificate_paths(text) from public, anon;
grant execute on function public.worker_certificates() to authenticated;
grant execute on function public.worker_certificate_paths(text) to authenticated;

commit;

notify pgrst, 'reload schema';
