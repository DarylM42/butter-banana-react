-- =====================================================================
-- Butter & Banana: editable contact info (footer and Contact page)
-- Runs in the Supabase SQL Editor, after schema.sql and admin.sql.
-- Safe to run more than once: it never overwrites Adriana's saved details.
-- =====================================================================

-- One set of contact details, so this table can only ever hold one row (id 1).
create table if not exists public.contact_info (
  id smallint primary key default 1 check (id = 1),
  phone text not null check (btrim(phone) <> ''),
  email text not null check (btrim(email) <> ''),
  reply_time text not null check (btrim(reply_time) <> ''),  -- "1–2 business days"
  delivery_area text,                                        -- null = not shown
  hours jsonb not null                                       -- [{ "days": ..., "time": ... }]
    check (jsonb_typeof(hours) = 'array' and jsonb_array_length(hours) > 0),
  socials jsonb not null default '[]'                        -- [{ "name": ..., "url": ... }], can be empty
    check (jsonb_typeof(socials) = 'array')
);

-- Everyone can read it, only admins can change it.
-- Nobody gets insert or delete, so the row can't be duplicated or removed from the app.
alter table public.contact_info enable row level security;
grant select on public.contact_info to anon, authenticated;
grant update on public.contact_info to authenticated;  -- admins only (policy)

drop policy if exists "Anyone can read contact info" on public.contact_info;
create policy "Anyone can read contact info" on public.contact_info
  for select to anon, authenticated
  using (true);

drop policy if exists "Admins update contact info" on public.contact_info;
create policy "Admins update contact info" on public.contact_info
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- The starting details (the old placeholders, until Adriana changes them)
insert into public.contact_info (id, phone, email, reply_time, delivery_area, hours, socials)
values (
  1,
  '(555) 234-8901',
  'hello@butterandbanana.example',
  '1–2 business days',
  'We deliver within 10 miles of downtown.',
  '[
    { "days": "Tuesday – Friday", "time": "8:00 AM – 6:00 PM" },
    { "days": "Saturday", "time": "9:00 AM – 3:00 PM" },
    { "days": "Sunday – Monday", "time": "Closed" }
  ]',
  '[{ "name": "Instagram", "url": "https://www.instagram.com/butterandbanana" }]'
)
on conflict (id) do nothing;