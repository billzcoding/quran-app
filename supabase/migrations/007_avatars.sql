-- ============================================================================
-- Migration 007 — profile pictures
-- Adds an avatar_url column to profiles. Images are uploaded to the existing
-- public 'media' storage bucket (same as post media) and the public URL is
-- stored here. Safe to run more than once.
-- ============================================================================

alter table profiles add column if not exists avatar_url text;
