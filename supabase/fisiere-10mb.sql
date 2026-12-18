-- De rulat o singură dată în Supabase → SQL Editor, înainte de publicare.
-- Atestatele pot avea acum până la 10 MB fiecare (înainte 5 MB).
update storage.buckets
set file_size_limit = 10485760
where id = 'certificates';

select id, file_size_limit / 1024 / 1024 as mb from storage.buckets where id = 'certificates';
