-- ══════════════════════════════════════════════════════════════
-- LUCY STUDIO — Supabase Database Schema
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor)
-- ══════════════════════════════════════════════════════════════

-- ── 1. Enable UUID extension ──────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── 2. USER PROFILES table ────────────────────────────────────
create table if not exists public.user_profiles (
  id                  uuid primary key default uuid_generate_v4(),
  user_id             uuid references auth.users(id) on delete cascade not null unique,
  display_name        text,
  recordings_count    int  not null default 0,
  avatars_used_count  int  not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- Auto-create profile on user signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.user_profiles (user_id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── 3. RECORDINGS table ───────────────────────────────────────
create table if not exists public.recordings (
  id                uuid primary key default uuid_generate_v4(),
  user_id           uuid references auth.users(id) on delete cascade not null,
  filename          text not null,
  storage_path      text not null,
  public_url        text,
  avatar_name       text,
  duration_secs     int  default 0,
  file_size_bytes   bigint default 0,
  mime_type         text default 'video/webm',
  created_at        timestamptz not null default now()
);

-- Auto-update recordings_count in user_profiles
create or replace function public.update_recordings_count()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if TG_OP = 'INSERT' then
    update public.user_profiles
    set recordings_count = recordings_count + 1, updated_at = now()
    where user_id = new.user_id;
  elsif TG_OP = 'DELETE' then
    update public.user_profiles
    set recordings_count = greatest(0, recordings_count - 1), updated_at = now()
    where user_id = old.user_id;
  end if;
  return null;
end;
$$;

drop trigger if exists on_recording_change on public.recordings;
create trigger on_recording_change
  after insert or delete on public.recordings
  for each row execute procedure public.update_recordings_count();

-- ── 4. RPC: increment avatar count ───────────────────────────
create or replace function public.increment_avatar_count(uid uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  update public.user_profiles
  set avatars_used_count = avatars_used_count + 1, updated_at = now()
  where user_id = uid;
end;
$$;

-- ── 5. ROW LEVEL SECURITY ─────────────────────────────────────

-- user_profiles: users can only see/edit their own profile
alter table public.user_profiles enable row level security;

drop policy if exists "Users view own profile" on public.user_profiles;
create policy "Users view own profile"
  on public.user_profiles for select
  using (auth.uid() = user_id);

drop policy if exists "Users update own profile" on public.user_profiles;
create policy "Users update own profile"
  on public.user_profiles for update
  using (auth.uid() = user_id);

-- recordings: users can only CRUD their own recordings
alter table public.recordings enable row level security;

drop policy if exists "Users view own recordings" on public.recordings;
create policy "Users view own recordings"
  on public.recordings for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own recordings" on public.recordings;
create policy "Users insert own recordings"
  on public.recordings for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own recordings" on public.recordings;
create policy "Users delete own recordings"
  on public.recordings for delete
  using (auth.uid() = user_id);

-- ── 6. STORAGE BUCKET ─────────────────────────────────────────
-- Run this SEPARATELY in Supabase Dashboard > Storage > Create bucket
-- OR use the Storage API:

-- Bucket name: recordings
-- Public: YES (so videos can be linked/played publicly)
-- Max file size: 500MB
-- Allowed MIME types: video/mp4, video/webm, video/*

-- Storage RLS policies (run after creating the bucket):

-- Allow authenticated users to upload to their own folder
-- In Supabase Dashboard > Storage > recordings > Policies, add:
--
-- INSERT policy:
--   Name: "Allow auth users to upload"
--   Target roles: authenticated
--   Policy: bucket_id = 'recordings' AND (storage.foldername(name))[1] = auth.uid()::text
--
-- SELECT policy (public read):
--   Name: "Public read access"
--   Target roles: anon, authenticated
--   Policy: bucket_id = 'recordings'
--
-- DELETE policy:
--   Name: "Allow users to delete own files"
--   Target roles: authenticated
--   Policy: bucket_id = 'recordings' AND (storage.foldername(name))[1] = auth.uid()::text

-- ══════════════════════════════════════════════════════════════
-- DONE! Your database is ready for Lucy Studio.
-- Next: Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local
-- ══════════════════════════════════════════════════════════════
