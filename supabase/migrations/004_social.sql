-- ============================================================================
-- Migration 004 — Social layer: posts, likes, follows/connections, notifications
-- Plus DM edit/delete and a public 'media' storage bucket for post images.
-- Run in the Supabase SQL editor after 003.
-- ============================================================================

-- Public vs private accounts -------------------------------------------------
alter table profiles add column if not exists is_private boolean not null default false;

-- Posts ----------------------------------------------------------------------
create table if not exists posts (
  id          uuid primary key default gen_random_uuid(),
  author_id   uuid not null references auth.users(id) on delete cascade,
  content     text,
  media_url   text,
  media_type  text check (media_type in ('image', 'video')),
  verse_ref   text,   -- e.g. "Al-Baqarah 2:255"
  verse_text  text,
  created_at  timestamptz not null default now()
);
create index if not exists posts_author_idx on posts(author_id, created_at desc);

create table if not exists post_likes (
  post_id   uuid not null references posts(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  primary key (post_id, user_id)
);

-- Follows / connections (status: accepted for public, pending for private) ----
create table if not exists follows (
  id            uuid primary key default gen_random_uuid(),
  follower_id   uuid not null references auth.users(id) on delete cascade,
  following_id  uuid not null references auth.users(id) on delete cascade,
  status        text not null default 'accepted' check (status in ('accepted', 'pending')),
  created_at    timestamptz not null default now(),
  unique (follower_id, following_id)
);

-- Notifications --------------------------------------------------------------
create table if not exists notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,  -- recipient
  actor_id    uuid references auth.users(id) on delete cascade,           -- who did it
  type        text not null,  -- follow | request | accept | like | message | post
  post_id     uuid references posts(id) on delete cascade,
  read        boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists notif_user_idx on notifications(user_id, created_at desc);

-- ============================================================================
-- RLS
-- ============================================================================
alter table posts          enable row level security;
alter table post_likes     enable row level security;
alter table follows        enable row level security;
alter table notifications  enable row level security;

-- Posts: visible if mine, author is public, or I follow (accepted) the author.
drop policy if exists "read visible posts" on posts;
create policy "read visible posts" on posts for select using (
  author_id = auth.uid()
  or exists (select 1 from profiles p where p.id = author_id and p.is_private = false)
  or exists (select 1 from follows f where f.follower_id = auth.uid() and f.following_id = author_id and f.status = 'accepted')
);
drop policy if exists "write own posts" on posts;
create policy "write own posts" on posts for all
  using (author_id = auth.uid()) with check (author_id = auth.uid());

-- Likes
drop policy if exists "read likes" on post_likes;
create policy "read likes" on post_likes for select using (true);
drop policy if exists "like as self" on post_likes;
create policy "like as self" on post_likes for insert with check (user_id = auth.uid());
drop policy if exists "unlike own" on post_likes;
create policy "unlike own" on post_likes for delete using (user_id = auth.uid());

-- Follows
drop policy if exists "read my follows" on follows;
create policy "read my follows" on follows for select
  using (follower_id = auth.uid() or following_id = auth.uid());
drop policy if exists "create follow" on follows;
create policy "create follow" on follows for insert with check (follower_id = auth.uid());
drop policy if exists "update follow" on follows;
create policy "update follow" on follows for update
  using (following_id = auth.uid() or follower_id = auth.uid());
drop policy if exists "delete follow" on follows;
create policy "delete follow" on follows for delete
  using (follower_id = auth.uid() or following_id = auth.uid());

-- Notifications
drop policy if exists "read my notifs" on notifications;
create policy "read my notifs" on notifications for select using (user_id = auth.uid());
drop policy if exists "create notif" on notifications;
create policy "create notif" on notifications for insert with check (actor_id = auth.uid());
drop policy if exists "update my notifs" on notifications;
create policy "update my notifs" on notifications for update using (user_id = auth.uid());

-- DM edit / delete (sender only) ---------------------------------------------
drop policy if exists "edit own dm" on dm_messages;
create policy "edit own dm" on dm_messages for update using (auth.uid() = sender_id);
drop policy if exists "delete own dm" on dm_messages;
create policy "delete own dm" on dm_messages for delete using (auth.uid() = sender_id);
alter table dm_messages add column if not exists edited boolean not null default false;

-- ============================================================================
-- Storage bucket for post media (public read, authenticated upload)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media auth upload" on storage.objects;
create policy "media auth upload" on storage.objects for insert
  with check (bucket_id = 'media' and auth.role() = 'authenticated');

-- Realtime for live notifications
do $$
begin
  alter publication supabase_realtime add table notifications;
exception when others then null;
end $$;

-- Done.
