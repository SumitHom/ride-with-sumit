-- Ride With Sumit: run this in Supabase → SQL Editor.
-- Before running: replace YOUR_ADMIN_EMAIL with the email you will use to sign in.
-- First create the owner user in Supabase Authentication → Users.
-- Disable public sign-ups in Authentication settings.

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  ride_date date,
  location text,
  image_url text,
  published boolean not null default true,
  author_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.posts enable row level security;

drop policy if exists "Public can read published posts" on public.posts;
create policy "Public can read published posts"
on public.posts for select
using (published = true or (auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');

drop policy if exists "Owner can insert posts" on public.posts;
create policy "Owner can insert posts"
on public.posts for insert to authenticated
with check ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL' and author_id = auth.uid());

drop policy if exists "Owner can update posts" on public.posts;
create policy "Owner can update posts"
on public.posts for update to authenticated
using ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL')
with check ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL' and author_id = auth.uid());

drop policy if exists "Owner can delete posts" on public.posts;
create policy "Owner can delete posts"
on public.posts for delete to authenticated
using ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');

-- Create a public bucket for blog images. Public means visitors can view images;
-- upload, update and delete remain restricted to the configured owner email.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('blog-images', 'blog-images', true, 8388608, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];

drop policy if exists "Public can view blog images" on storage.objects;
create policy "Public can view blog images"
on storage.objects for select
using (bucket_id = 'blog-images');

drop policy if exists "Owner can upload blog images" on storage.objects;
create policy "Owner can upload blog images"
on storage.objects for insert to authenticated
with check (bucket_id = 'blog-images' and (auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');

drop policy if exists "Owner can update blog images" on storage.objects;
create policy "Owner can update blog images"
on storage.objects for update to authenticated
using (bucket_id = 'blog-images' and (auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL')
with check (bucket_id = 'blog-images' and (auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');

drop policy if exists "Owner can delete blog images" on storage.objects;
create policy "Owner can delete blog images"
on storage.objects for delete to authenticated
using (bucket_id = 'blog-images' and (auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');
