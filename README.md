# Qur'an Chat App

An AI-powered conversational app for Muslims — ask anything about the Qur'an and get grounded, cited answers. North star: Bible Chat.

**Stack (as required):** React Native (Expo) · Supabase · Vercel.

This repo is a monorepo with four parts:

```
quran-app/
├── mobile/     → Expo (React Native) app — the iOS app
├── server/     → Vercel serverless API (AI chat, health)
├── supabase/   → Postgres schema, pgvector, RLS policies
└── scripts/    → One-time content seed + embeddings pipeline
```

> **Status:** Phase 0 (Foundations) and Phase 1 (Content pipeline) are implemented.
> See `SETUP.md` for step-by-step setup, and `docs/ROADMAP.md` for what comes next.

## Quick start (TL;DR)

```bash
# 1. Supabase — create a project, then run the schema
#    Paste supabase/schema.sql into the Supabase SQL editor and run it.

# 2. Content pipeline — seed the Qur'an + embeddings (one time)
cd scripts && npm install && cp .env.example .env   # fill in keys
npm run seed          # pulls Qur'an text/translations/audio into Supabase
npm run embeddings    # generates pgvector embeddings for RAG

# 3. Server — deploy the API to Vercel (or run locally)
cd ../server && npm install && cp .env.example .env
npm run dev           # local, or: vercel deploy

# 4. Mobile — run on your iPhone
cd ../mobile && npm install && cp .env.example .env
npx expo start --dev-client
```

Full details in **[SETUP.md](./SETUP.md)**.
