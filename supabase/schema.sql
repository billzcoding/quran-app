-- ============================================================================
-- Qur'an Chat — Supabase schema
-- Run this in the Supabase SQL editor (or via `supabase db push`).
-- Includes: content tables, user tables, pgvector for RAG, and RLS policies.
-- ============================================================================

-- Extensions -----------------------------------------------------------------
create extension if not exists vector;      -- pgvector for embeddings / RAG
create extension if not exists pg_trgm;      -- trigram search for the ayah finder

-- ============================================================================
-- CONTENT TABLES (public read, service-role write via seed script)
-- ============================================================================

create table if not exists surahs (
  id                smallint primary key,          -- 1..114
  name_ar           text not null,                 -- السورة
  name_en           text not null,                 -- transliterated name (Al-Baqarah)
  name_translation  text,                          -- "The Cow"
  revelation_place  text,                          -- Meccan / Medinan
  ayah_count        smallint not null
);

create table if not exists ayahs (
  id               integer primary key,            -- global ayah number 1..6236
  surah_id         smallint not null references surahs(id),
  number_in_surah  smallint not null,
  text_uthmani     text not null,                  -- Arabic (Uthmani script)
  transliteration  text,
  juz              smallint,
  page             smallint,
  unique (surah_id, number_in_surah)
);
create index if not exists ayahs_surah_idx on ayahs(surah_id);

create table if not exists translations (
  id        bigint generated always as identity primary key,
  ayah_id   integer not null references ayahs(id),
  edition   text not null,                          -- e.g. 'en.sahih'
  lang      text not null,                          -- 'en'
  text      text not null,
  unique (ayah_id, edition)
);
create index if not exists translations_ayah_idx on translations(ayah_id);

create table if not exists tafsir (
  id        bigint generated always as identity primary key,
  ayah_id   integer not null references ayahs(id),
  source    text not null,                          -- 'ibn-kathir', 'muyassar'
  lang      text not null default 'en',
  text      text not null,
  unique (ayah_id, source)
);
create index if not exists tafsir_ayah_idx on tafsir(ayah_id);

create table if not exists reciters (
  id        text primary key,                       -- 'alafasy'
  name      text not null
);

create table if not exists audio (
  ayah_id     integer not null references ayahs(id),
  reciter_id  text not null references reciters(id),
  url         text not null,
  primary key (ayah_id, reciter_id)
);

-- Embeddings for RAG. Kept in its own table so content stays lean and we can
-- re-embed independently. 1536 dims = OpenAI text-embedding-3-small.
create table if not exists ayah_embeddings (
  ayah_id    integer primary key references ayahs(id),
  content    text not null,       -- the exact text that was embedded (translation)
  embedding  vector(1536) not null
);
-- Approximate nearest-neighbour index (cosine distance).
create index if not exists ayah_embeddings_ivf
  on ayah_embeddings using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- Themed content used by Explore (seeded/curated).
create table if not exists themes (
  id           bigint generated always as identity primary key,
  name         text not null,
  name_ar      text,
  description  text,
  ayah_refs    integer[]                             -- ayah ids
);

create table if not exists figures (
  id          bigint generated always as identity primary key,
  name        text not null,
  kind        text not null default 'prophet',       -- prophet | figure
  summary     text,
  ayah_refs   integer[]
);

-- ============================================================================
-- USER TABLES (row-level security, owner-only)
-- ============================================================================

create table if not exists profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  display_name    text,
  language        text not null default 'en',
  translation_id  text default 'en.sahih',
  reciter_id      text default 'alafasy',
  tradition       text,                               -- optional, neutral default
  goals           text[],
  life_moment     text,
  streak_count    integer not null default 0,
  last_active     date,
  created_at      timestamptz not null default now()
);

create table if not exists chats (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text,
  created_at  timestamptz not null default now()
);
create index if not exists chats_user_idx on chats(user_id);

create table if not exists messages (
  id          uuid primary key default gen_random_uuid(),
  chat_id     uuid not null references chats(id) on delete cascade,
  role        text not null check (role in ('user','assistant','system')),
  content     text not null,
  citations   jsonb,                                  -- [{surah, ayah, text}]
  created_at  timestamptz not null default now()
);
create index if not exists messages_chat_idx on messages(chat_id);

create table if not exists bookmarks (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  ayah_id     integer not null references ayahs(id),
  note        text,
  created_at  timestamptz not null default now(),
  unique (user_id, ayah_id)
);

create table if not exists highlights (
  user_id     uuid not null references auth.users(id) on delete cascade,
  ayah_id     integer not null references ayahs(id),
  color       text not null default 'gold',
  primary key (user_id, ayah_id)
);

create table if not exists journal (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  type        text not null default 'reflection' check (type in ('reflection','dua')),
  content     text not null,
  ayah_ref    integer references ayahs(id),
  created_at  timestamptz not null default now()
);

-- Daily content (one row per day) — populated by an Edge Function cron.
create table if not exists daily_content (
  day             date primary key,
  ayah_id         integer not null references ayahs(id),
  reflection_text text
);

-- ============================================================================
-- RAG RETRIEVAL FUNCTION
-- Returns the top-k ayat closest to a query embedding (cosine similarity).
-- Called from the Vercel /api/chat endpoint.
-- ============================================================================
create or replace function match_ayahs(
  query_embedding vector(1536),
  match_count int default 6
)
returns table (
  ayah_id         integer,
  surah_id        smallint,
  number_in_surah smallint,
  text            text,
  similarity      float
)
language sql stable
as $$
  select
    e.ayah_id,
    a.surah_id,
    a.number_in_surah,
    e.content as text,
    1 - (e.embedding <=> query_embedding) as similarity
  from ayah_embeddings e
  join ayahs a on a.id = e.ayah_id
  order by e.embedding <=> query_embedding
  limit match_count;
$$;

-- ============================================================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- ============================================================================
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', null))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

-- Content: public read-only. Writes happen with the service-role key (seed),
-- which bypasses RLS, so no write policies are needed.
alter table surahs           enable row level security;
alter table ayahs            enable row level security;
alter table translations     enable row level security;
alter table tafsir           enable row level security;
alter table reciters         enable row level security;
alter table audio            enable row level security;
alter table ayah_embeddings  enable row level security;
alter table themes           enable row level security;
alter table figures          enable row level security;
alter table daily_content    enable row level security;

do $$
declare t text;
begin
  foreach t in array array[
    'surahs','ayahs','translations','tafsir','reciters','audio',
    'themes','figures','daily_content'
  ] loop
    execute format(
      'drop policy if exists "public read %1$s" on %1$s;
       create policy "public read %1$s" on %1$s for select using (true);', t);
  end loop;
end $$;
-- Note: ayah_embeddings has no public SELECT policy — it is only read through
-- the SECURITY-DEFINER match_ayahs() function, keeping vectors private.

-- User-owned tables: owner-only access.
alter table profiles    enable row level security;
alter table chats       enable row level security;
alter table messages    enable row level security;
alter table bookmarks   enable row level security;
alter table highlights  enable row level security;
alter table journal     enable row level security;

drop policy if exists "own profile" on profiles;
create policy "own profile" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own chats" on chats;
create policy "own chats" on chats
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own messages" on messages;
create policy "own messages" on messages
  for all using (
    exists (select 1 from chats c where c.id = messages.chat_id and c.user_id = auth.uid())
  ) with check (
    exists (select 1 from chats c where c.id = messages.chat_id and c.user_id = auth.uid())
  );

drop policy if exists "own bookmarks" on bookmarks;
create policy "own bookmarks" on bookmarks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own highlights" on highlights;
create policy "own highlights" on highlights
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own journal" on journal;
create policy "own journal" on journal
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================================
-- Done. Next: run the seed script (scripts/) to load Qur'an content + embeddings.
-- ============================================================================
