-- =====================================================================
-- Butter & Banana: editable About page
-- Run this in the Supabase SQL Editor AFTER schema.sql and admin.sql.
-- Safe to run more than once: it never overwrites Adriana's saved text.
-- =====================================================================

-- There's only one About page, so this table can only ever hold one row (id 1).
create table if not exists public.about (
  id smallint primary key default 1 check (id = 1),
  name text not null check (btrim(name) <> ''),
  title text not null check (btrim(title) <> ''),
  quote text not null check (btrim(quote) <> ''),
  story text not null check (btrim(story) <> ''),  -- a blank line starts a new paragraph
  photo_path text                                  -- file in the treat-images bucket; null = the original photo
);

-- Everyone can read it, only admins can change it.
-- Nobody gets insert or delete, so the row can't be duplicated or removed from the app.
alter table public.about enable row level security;
grant select on public.about to anon, authenticated;
grant update on public.about to authenticated;  -- admins only (policy)

drop policy if exists "Anyone can read about" on public.about;
create policy "Anyone can read about" on public.about
  for select to anon, authenticated
  using (true);

drop policy if exists "Admins update about" on public.about;
create policy "Admins update about" on public.about
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Start with the text that's on the site today
insert into public.about (id, name, title, quote, story)
values (
  1,
  'Adriana Flores',
  'Founder & Baker',
  'From my heart to your tummy with love',
  'Hello friends, I''m Adri your local spicy latina baker.

I have always loved baking but also treating my friends and loved ones to a warm baked delight so I decided why not start my own company.'
)
on conflict (id) do nothing;