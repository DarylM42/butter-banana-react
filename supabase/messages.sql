-- =====================================================================
-- Butter & Banana: marking contact messages as answered
-- Run this in the Supabase SQL Editor AFTER schema.sql.
-- Safe to run more than once.
-- =====================================================================

alter table public.contact_messages
  add column if not exists is_answered boolean not null default false;

-- Admins may change ONLY this column, so nobody can rewrite what a customer said.
-- Nobody can delete from the app.
grant update (is_answered) on public.contact_messages to authenticated;

drop policy if exists "Admins update messages" on public.contact_messages;
create policy "Admins update messages" on public.contact_messages
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));