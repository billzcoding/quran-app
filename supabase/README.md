# Supabase

The database layer: content tables, user tables, pgvector for RAG, and RLS.

## Setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** → paste all of `schema.sql` → **Run**.
   (Enables `vector` + `pg_trgm`, creates every table, the `match_ayahs()`
   retrieval function, the new-user trigger, and all RLS policies.)
3. Enable auth providers under **Authentication → Providers**:
   - **Email** (on by default)
   - **Apple** — add your Apple Service ID + key for Sign in with Apple.
4. Grab your keys from **Project Settings → API**:
   - `Project URL` and `anon` key → the mobile app (`mobile/.env`)
   - `service_role` key → the seed scripts + Vercel server (never ship to the app)

## Security model

- **Content tables** (`surahs`, `ayahs`, `translations`, `tafsir`, `audio`,
  `themes`, `figures`, `daily_content`) are public-read. They're written only by
  the seed script using the service-role key (which bypasses RLS).
- **`ayah_embeddings`** has *no* public read policy — vectors are only reached
  through the `SECURITY DEFINER` `match_ayahs()` function, called server-side.
- **User tables** (`profiles`, `chats`, `messages`, `bookmarks`, `highlights`,
  `journal`) are strictly owner-only via `auth.uid()` policies.
- A trigger auto-creates a `profiles` row on signup.

## Regenerate TypeScript types (optional)

```bash
supabase gen types typescript --project-id <your-id> > ../mobile/src/types/database.ts
```
