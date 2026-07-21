-- ============================================================================
-- Migration 003 — Community: scholars & students directory + direct messages
-- Run in the Supabase SQL editor after the base schema.
-- ============================================================================

-- 1) Extend profiles for the community ---------------------------------------
alter table profiles add column if not exists role text default 'learner'
  check (role in ('learner', 'student', 'scholar'));
alter table profiles add column if not exists country text;
alter table profiles add column if not exists city text;
alter table profiles add column if not exists headline text;   -- e.g. "Student of Tafsir"
alter table profiles add column if not exists bio text;
alter table profiles add column if not exists specialties text[];  -- for scholars
alter table profiles add column if not exists is_public boolean not null default false;

-- 2) Let signed-in users read PUBLIC profiles (for the directory) -------------
-- (own-profile policy already exists; this ADDS read access to opted-in profiles)
drop policy if exists "read public profiles" on profiles;
create policy "read public profiles" on profiles
  for select using (is_public = true or auth.uid() = id);

-- 3) Direct messages (1:1 chat) ----------------------------------------------
create table if not exists dm_messages (
  id            uuid primary key default gen_random_uuid(),
  sender_id     uuid not null references auth.users(id) on delete cascade,
  recipient_id  uuid not null references auth.users(id) on delete cascade,
  content       text not null,
  read          boolean not null default false,
  created_at    timestamptz not null default now()
);
create index if not exists dm_pair_idx on dm_messages(sender_id, recipient_id, created_at);
create index if not exists dm_recipient_idx on dm_messages(recipient_id, created_at);

alter table dm_messages enable row level security;

drop policy if exists "read own dms" on dm_messages;
create policy "read own dms" on dm_messages
  for select using (auth.uid() = sender_id or auth.uid() = recipient_id);

drop policy if exists "send dms" on dm_messages;
create policy "send dms" on dm_messages
  for insert with check (auth.uid() = sender_id);

drop policy if exists "mark read" on dm_messages;
create policy "mark read" on dm_messages
  for update using (auth.uid() = recipient_id);

-- 4) Realtime — stream new messages to the app -------------------------------
-- (safe to run repeatedly; ignore error if already added)
do $$
begin
  alter publication supabase_realtime add table dm_messages;
exception when others then null;
end $$;

-- ============================================================================
-- Done. The app can now: set role/country/public on profiles, browse the
-- public directory, and exchange realtime direct messages.
-- ============================================================================
