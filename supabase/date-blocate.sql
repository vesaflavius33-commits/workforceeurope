-- De rulat o singură dată în Supabase → SQL Editor, după publicarea site-ului.
-- Muncitorul își mai poate schimba doar datele despre muncă și disponibilitatea.
-- Firma își mai poate schimba doar ce personal caută.
begin;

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
  -- p_full_name, p_phone și p_city rămân doar ca site-ul să meargă; nu se mai folosesc.
  if char_length(btrim(p_field)) < 2
     or (p_start_type = 'notice' and p_notice_days is null)
     or (p_start_type = 'date' and p_available_from is null) then
    return false;
  end if;
  update public.workers w set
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

revoke update on public.companies from authenticated;
grant update (hiring_categories, hiring_details, visible, updated_at)
  on public.companies to authenticated;

commit;

notify pgrst, 'reload schema';
