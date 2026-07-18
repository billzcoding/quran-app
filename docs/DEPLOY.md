# Deploy & wire the AI chat (Phases 2–3)

The chat is now a real RAG pipeline using **your** stack: Gemini embeddings
(`gemini-embedding-001`, 3072 dims) stored on `ayahs.embedding`, retrieved via
`match_ayahs`, and answered by Gemini — streamed through Vercel.

Do these three things in order.

## 1. Update the database function

In the Supabase SQL editor, run:

```
supabase/migrations/002_match_ayahs_gemini.sql
```

This replaces `match_ayahs` so it searches `ayahs.embedding` (3072-dim) and
returns each hit's Arabic + English translation. (The 3072-dim column can't be
ivfflat/hnsw-indexed — pgvector caps at 2000 dims — so it does a sequential scan.
Fine for the ~1,000 embedded ayat in the MVP.)

## 2. Deploy the API to Vercel

```bash
cd server
npm install
npx vercel            # first run: link/create the project
npx vercel deploy --prod
```

In the Vercel dashboard → Project → Settings → Environment Variables, add:

| Variable | Value |
|---|---|
| `SUPABASE_URL` | your project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | service-role key (server only) |
| `GEMINI_API_KEY` | your Gemini key |
| `GEMINI_EMBED_MODEL` | `gemini-embedding-001` (must match how ayat were embedded) |
| `GEMINI_CHAT_MODEL` | `gemini-1.5-flash` |

Redeploy after setting vars. Test: open `https://<your-app>.vercel.app/api/health`
→ `{ "ok": true, env: { supabase: true, gemini: true } }`.

CORS is enabled on both endpoints, so the Expo web build can call them.

## 3. Point the app at the deployed API

In `mobile/.env`:

```
EXPO_PUBLIC_API_URL=https://<your-app>.vercel.app
```

Restart Expo (`npx expo start -c --web`). Open the **Chat** tab, tap a suggested
question — you should see a streamed, cited answer. Tapping a citation chip
(e.g. `2:255`) opens that ayah in the reader.

> Model notes: `gemini-1.5-flash` is fast and free-tier friendly. If you hit
> Gemini rate limits, answers will error in-chat — wait and retry, or switch
> `GEMINI_CHAT_MODEL`.

## What's now working (Phases 2 + 3)

- **AI Chat:** streaming RAG answers, Surah:Ayah citation chips, chat history
  saved to Supabase for signed-in users.
- **Reader:** tap any surah → ayahs with Arabic + translation + transliteration,
  per-ayah recitation playback, bookmarks, and deep-linking from chat citations.
