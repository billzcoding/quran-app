-- ============================================================================
-- Migration 006 — comments on posts. Run after 005.
-- ============================================================================
create table if not exists post_comments (
  id          uuid primary key default gen_random_uuid(),
  post_id     uuid not null references posts(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  content     text not null,
  created_at  timestamptz not null default now()
);
create index if not exists comments_post_idx on post_comments(post_id, created_at);

alter table post_comments enable row level security;

drop policy if exists "read comments" on post_comments;
create policy "read comments" on post_comments for select using (true);
drop policy if exists "add comment" on post_comments;
create policy "add comment" on post_comments for insert with check (user_id = auth.uid());
drop policy if exists "delete own comment" on post_comments;
create policy "delete own comment" on post_comments for delete using (user_id = auth.uid());
