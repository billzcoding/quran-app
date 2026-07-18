-- ============================================================================
-- Migration 002 — align RAG retrieval with the actual pipeline
--
-- Reality of what was built:
--   • Embeddings are generated with Google's `gemini-embedding-001` (3072 dims)
--   • They are stored directly on `ayahs.embedding` (vector(3072)), NOT in a
--     separate `ayah_embeddings` table.
--
-- This migration rewrites match_ayahs() to search `ayahs.embedding` and to
-- return both the Arabic text and the English translation for each hit, so the
-- chat endpoint can feed readable, cited context to the model.
--
-- NOTE on indexing: pgvector's ivfflat/hnsw indexes cap at 2000 dimensions, so
-- a 3072-dim column cannot be indexed. For an MVP (~1,000 rows) a sequential
-- scan is perfectly fast. If you later scale to all 6,236 ayat and need speed,
-- reduce dimensionality (e.g. Matryoshka truncation to 1536) and add an index.
--
-- Run this in the Supabase SQL editor after the base schema.
-- ============================================================================

-- Drop the old 1536-dim version (from schema.sql) if present.
drop function if exists match_ayahs(vector, int);
drop function if exists match_ayahs(vector(1536), int);

create or replace function match_ayahs(
  query_embedding vector(3072),
  match_count int default 6
)
returns table (
  ayah_id         integer,
  surah_id        smallint,
  number_in_surah smallint,
  arabic          text,
  translation     text,
  similarity      float
)
language sql stable
as $$
  select
    a.id,
    a.surah_id,
    a.number_in_surah,
    a.text_uthmani as arabic,
    (
      select t.text
      from translations t
      where t.ayah_id = a.id
      order by t.id
      limit 1
    ) as translation,
    1 - (a.embedding <=> query_embedding) as similarity
  from ayahs a
  where a.embedding is not null
  order by a.embedding <=> query_embedding
  limit match_count;
$$;
