-- Șterge doar cele 4 conturi create de supabase/test-conturi-login.sql.
-- Profilele și abonamentul se șterg prin ON DELETE CASCADE.
begin;

delete from auth.users
where email in (
    'worker-test-1@fidelis-test.invalid',
    'worker-test-2@fidelis-test.invalid',
    'company-premium-test@fidelis-test.invalid',
    'company-free-test@fidelis-test.invalid'
  )
  and (raw_app_meta_data ->> 'fidelis_login_test') = 'true';

commit;

notify pgrst, 'reload schema';

select count(*) as conturi_test_ramase
from auth.users
where (raw_app_meta_data ->> 'fidelis_login_test') = 'true'
  and email in (
    'worker-test-1@fidelis-test.invalid',
    'worker-test-2@fidelis-test.invalid',
    'company-premium-test@fidelis-test.invalid',
    'company-free-test@fidelis-test.invalid'
  );
