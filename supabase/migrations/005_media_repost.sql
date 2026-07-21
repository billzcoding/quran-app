-- ============================================================================
-- Migration 005 — reposts + media messages (voice notes / attachments)
-- Run in the Supabase SQL editor after 004.
-- ============================================================================

-- Reposts: a post can reference another post it shares.
alter table posts add column if not exists repost_of uuid references posts(id) on delete set null;

-- DM message types (text | audio | image) + media url for voice notes etc.
alter table dm_messages add column if not exists type text not null default 'text';
alter table dm_messages add column if not exists media_url text;

-- Done. (Post images/videos and voice notes both use the public 'media' bucket
-- created in migration 004.)
