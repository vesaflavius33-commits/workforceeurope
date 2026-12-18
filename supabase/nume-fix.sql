-- De rulat o singură dată în Supabase → SQL Editor.
-- Muncitorul nu își mai poate schimba numele din cont (îl corectăm noi, din Supabase).
-- Telefonul, orașul, meseria și disponibilitatea se pot schimba în continuare.
create or replace function public.save_my_worker(
  p_full_name text, p_phone text, p_city text, p_category text, p_field text,
  p_experience_years integer, p_certificates text, p_available boolean,
  p_employed boolean, p_start_type text, p_notice_days integer,
  p_available_from date
)
returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  -- p_full_name rămâne doar ca site-ul vechi să meargă; nu se mai folosește.
  if char_length(btrim(p_phone)) < 2
     or char_length(btrim(p_city)) < 2 or char_length(btrim(p_field)) < 2
     or (p_start_type = 'notice' and p_notice_days is null)
     or (p_start_type = 'date' and p_available_from is null) then
    return false;
  end if;
  update public.workers w set
    phone = left(btrim(p_phone), 40),
    city = left(btrim(p_city), 100),
    category = p_category,
    field = left(btrim(p_field), 100),
    experience_years = least(greatest(coalesce(p_experience_years, 0), 0), 70),
    certificates = left(btrim(coalesce(p_certificates, '')), 200),
    available = coalesce(p_available, true),
    employed = coalesce(p_employed, false),
    start_type = p_start_type,
    notice_days = case when p_start_type = 'notice' then p_notice_days end,
    available_from = case when p_start_type = 'date' then p_available_from end
  where w.user_id = auth.uid();
  return found;
end;
$$;

notify pgrst, 'reload schema';
