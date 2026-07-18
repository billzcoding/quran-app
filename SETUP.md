# Setup — Qur'an Chat App

End-to-end setup for the four packages. Order matters: **Supabase → scripts → server → mobile.**

Prerequisites: Node 18+, an iPhone with **Expo Go** or a dev build, a Supabase
account, a Vercel account, and an OpenAI API key.

---

## 1. Supabase (database + auth)

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor** → paste all of [`supabase/schema.sql`](./supabase/schema.sql) → **Run**.
3. **Authentication → Providers**: keep **Email** on; add **Apple** (Service ID + key) for Sign in with Apple.
4. **Project Settings → API** — copy:
   - `Project URL`
   - `anon` public key → mobile
   - `service_role` secret key → scripts + server (never the app)

---

## 2. Content pipeline (seed the Qur'an) — Phase 1

```bash
cd scripts
npm install
cp .env.example .env      # fill SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, OPENAI_API_KEY
npm run seed              # ~6,236 ayahs + translation + transliteration + audio
npm run embeddings        # generates pgvector embeddings (few cents on OpenAI)
```

Verify in Supabase: `select count(*) from ayahs;` → **6236**, and
`select count(*) from ayah_embeddings;` → **6236**.

Change translation/reciter by editing `TRANSLATION_EDITION` / `RECITER_EDITION`
in `.env` (e.g. `en.pickthall`, `ar.husary`).

---

## 3. Server (Vercel API) — health + AI chat

```bash
cd ../server
npm install
cp .env.example .env      # SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, OPENAI_API_KEY
npm run dev               # local: http://localhost:3000/api/health
# deploy:
npx vercel deploy --prod  # set the same env vars in the Vercel dashboard
```

Test: open `/api/health` → `{ "ok": true, "service": "quran-chat-api", ... }`.

---

## 4. Mobile (Expo iOS app) — Phase 0

```bash
cd ../mobile
npm install
cp .env.example .env      # EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY,
                          # EXPO_PUBLIC_API_BASE_URL (your Vercel URL)
npm run fonts             # optional: download the Amiri mushaf font
npx expo start --dev-client
```

Scan the QR with your iPhone. On the **Chat** tab you should see a green dot and
"API connected" — that confirms the app ↔ Vercel wiring. The **Read** tab lists
all 114 surahs from Supabase once seeded.

> **Sign in with Apple** is native — it works in a dev build / TestFlight, not in
> the web preview. Use **Skip for now** or email during development.

---

## What runs today (Phases 0 + 1)

- Expo app on device: onboarding welcome → auth → 5-tab shell (Today, Chat, Read,
  Explore, Profile), dark theme, design system, animations.
- Supabase: full schema, RLS, auth, pgvector, `match_ayahs()` RAG function.
- Vercel: `/api/health` (wired to the app) and a functional `/api/chat` RAG endpoint.
- Content pipeline: the whole Qur'an + translation + transliteration + audio +
  embeddings loaded into Supabase.

See [`docs/ROADMAP.md`](./docs/ROADMAP.md) for Phases 2–6.

---

## Troubleshooting

- **"API offline" on Chat tab** → check `EXPO_PUBLIC_API_BASE_URL` and that the
  server is deployed/running.
- **Read tab shows "No surahs loaded"** → run `npm run seed`.
- **Metro can't find a module** → `rm -rf node_modules && npm install`, then
  `npx expo start -c` (clears cache).
- **Arabic looks plain** → run `npm run fonts` and re-enable `useFonts` in
  `app/_layout.tsx`.
