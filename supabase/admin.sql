-- =====================================================================
-- Butter & Banana: admin page support
-- Run this in the Supabase SQL Editor AFTER schema.sql.
-- Safe to run more than once.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Only ONE Baker's Pick: picking a new one un-picks the old one.
--    Runs inside the same save, so there's never a moment with two.
-- ---------------------------------------------------------------------
create or replace function public.keep_one_featured()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.treats set is_featured = false
   where is_featured and id <> new.id;
  return new;
end;
$$;

drop trigger if exists keep_one_featured on public.treats;
create trigger keep_one_featured
  before insert or update of is_featured on public.treats
  for each row when (new.is_featured)
  execute function public.keep_one_featured();

-- ---------------------------------------------------------------------
-- 2. Treat photos: everyone can see them (public bucket),
--    but only admins can upload or delete them.
-- ---------------------------------------------------------------------
drop policy if exists "Admins see treat photo files" on storage.objects;
create policy "Admins see treat photo files" on storage.objects
  for select to authenticated
  using (bucket_id = 'treat-images' and (select public.is_admin()));

drop policy if exists "Admins upload treat photos" on storage.objects;
create policy "Admins upload treat photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'treat-images' and (select public.is_admin()));

drop policy if exists "Admins delete treat photos" on storage.objects;
create policy "Admins delete treat photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'treat-images' and (select public.is_admin()));

-- Real photos only, 5 MB at most (the app shrinks them first anyway)
update storage.buckets
   set file_size_limit = 5242880,
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
 where id = 'treat-images';