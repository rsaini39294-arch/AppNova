-- Run this entire script in Supabase: SQL Editor -> New query -> Run.
create table if not exists public.app_settings (
  id integer primary key check (id = 1),
  app_name text not null default 'Your App Name',
  tagline text default '',
  developer_name text default '',
  contact_email text default '',
  version text default '1.0.0',
  updated_date date,
  description text default '',
  features text[] not null default '{}',
  release_title text default 'Latest update',
  release_notes text default '',
  apk_url text default '',
  apk_size text default '',
  screenshots text[] not null default '{}'
);

insert into public.app_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.app_settings enable row level security;
alter table public.app_admins enable row level security;

drop policy if exists "Public can read app settings" on public.app_settings;
create policy "Public can read app settings" on public.app_settings for select using (true);

drop policy if exists "Admins can update app settings" on public.app_settings;
create policy "Admins can update app settings" on public.app_settings for update
using (exists (select 1 from public.app_admins where user_id = auth.uid()))
with check (exists (select 1 from public.app_admins where user_id = auth.uid()));

-- Create a PUBLIC bucket so visitors can download the APK and view screenshots.
insert into storage.buckets (id, name, public, file_size_limit)
values ('app-assets', 'app-assets', true, 52428800)
on conflict (id) do update set public = true, file_size_limit = 52428800;

drop policy if exists "Admins can upload app assets" on storage.objects;
create policy "Admins can upload app assets" on storage.objects for insert
with check (bucket_id = 'app-assets' and exists (select 1 from public.app_admins where user_id = auth.uid()));

drop policy if exists "Admins can delete app assets" on storage.objects;
create policy "Admins can delete app assets" on storage.objects for delete
using (bucket_id = 'app-assets' and exists (select 1 from public.app_admins where user_id = auth.uid()));

drop policy if exists "Admins can update app assets" on storage.objects;
create policy "Admins can update app assets" on storage.objects for update
using (bucket_id = 'app-assets' and exists (select 1 from public.app_admins where user_id = auth.uid()))
with check (bucket_id = 'app-assets' and exists (select 1 from public.app_admins where user_id = auth.uid()));

-- After creating your user in Supabase Authentication -> Users, make that account admin:
-- Replace the email below with your exact admin email, then run separately:
-- insert into public.app_admins (user_id)
-- select id from auth.users where email = 'YOUR-ADMIN-EMAIL@example.com'
-- on conflict (user_id) do nothing;
