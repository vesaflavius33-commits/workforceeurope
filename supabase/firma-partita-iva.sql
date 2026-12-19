-- De rulat o singură dată în Supabase → SQL Editor, ÎNAINTE de publicarea site-ului.
-- Firma dă la înscriere țara, Partita IVA, adresa și persoana de contact
-- și unul sau mai multe domenii (codurile din app/industries.ts).
-- După înscriere nu mai poate schimba nimic din cont; corectăm noi, la cerere prin e-mail.
-- Datele existente nu se șterg și nu se schimbă.
begin;

alter table public.companies
  add column if not exists country text not null default ''
    check (country = '' or country ~ '^[A-Z]{2}$'),
  add column if not exists vat text not null default ''
    check (vat = '' or vat ~ '^[A-Z0-9]{2,14}$'),
  add column if not exists address text not null default ''
    check (char_length(address) <= 150),
  add column if not exists postal_code text not null default ''
    check (char_length(postal_code) <= 12),
  add column if not exists contact_person text not null default ''
    check (char_length(contact_person) <= 100),
  add column if not exists fields text[] not null default '{}'
    check (cardinality(fields) <= 200);

revoke update on public.companies from authenticated;
-- Drepturile date pe coloane se scot separat.
revoke update (field, hiring_categories, hiring_details, visible, updated_at)
  on public.companies from authenticated;

commit;

notify pgrst, 'reload schema';
