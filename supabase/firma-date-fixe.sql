-- De rulat o singură dată în Supabase → SQL Editor, înainte de publicare.
-- Firma își dă telefonul la înscriere (îl vedem doar noi). Numele, orașul și
-- telefonul nu se mai pot schimba din cont; le corectăm noi, din Supabase.
begin;

alter table public.companies
  add column if not exists phone text not null default ''
    check (phone = '' or char_length(btrim(phone)) between 6 and 40);

-- Din cont se pot schimba doar domeniul, categoriile căutate și detaliile.
revoke update on public.companies from authenticated;
grant update (field, hiring_categories, hiring_details, visible, updated_at)
  on public.companies to authenticated;

commit;

notify pgrst, 'reload schema';
