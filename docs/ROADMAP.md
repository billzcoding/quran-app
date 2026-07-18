# Build Roadmap

Phases, not fixed days — compress as you go. **Phases 0 and 1 are done.**

## ✅ Phase 0 — Foundations
- [x] Expo (TypeScript) + Expo Router + NativeWind, dark-first, runs on device
- [x] Design system: tokens, typography, Button, Card, Screen
- [x] Supabase project + schema + RLS + Apple/email auth
- [x] Vercel `/api/health` wired to the app (status shown on Chat tab)

## ✅ Phase 1 — Content pipeline
- [x] Seed script: Qur'an (Arabic + translation + transliteration) + 1 reciter's audio → Supabase
- [x] Embeddings script: pgvector embeddings + `match_ayahs()` retrieval function
- [x] Bonus: functional `/api/chat` RAG endpoint (grounded, cited, non-sectarian)

## ✅ Phase 2 — Qur'an Reader
- [x] Surah detail screen (`surah/[id]`): ayah list (Arabic + translation + transliteration)
- [x] Per-ayah recitation playback (`expo-av`), bookmark toggle, cited-ayah highlight
- [x] Deep-link route target for chat citations (`/surah/2?ayah=255`)
- [ ] Ayah bottom sheet + share-as-image (nice-to-have, deferred)

## ✅ Phase 3 — AI Chat (centerpiece)
- [x] Streaming conversation UI (web + native-safe fetch)
- [x] Tappable Surah:Ayah citation chips → open in reader
- [x] Persist chats/messages to Supabase for signed-in users
- [x] Suggested prompts wired to start a conversation
- [x] RAG rewired to Gemini embeddings (3072) + `match_ayahs` on `ayahs.embedding`
- [ ] Chat history list screen (deferred)

## ✅ Phase 4 — Onboarding + Home
- [x] Full personalization quiz (language → translation → reciter → goals → life moment → "building your plan" animation)
- [x] Write profile to Supabase after auth
- [x] Home: real ayah-of-the-day + daily reflection (deterministic daily pick from Supabase)
- [x] Chat answers render markdown (headings, bold, quotes, lists)
- [ ] Streak logic + daily-content Edge Function cron (deferred)

## ✅ Phase 5 — Signature extras
- [x] Prayer Times + Qibla (`expo-location` + Aladhan API) — auto-location, next-prayer countdown, compass (local bearing calc)
- [x] Ayah Finder (keyword search over translations) — also powers the theme cards
- [x] Themes wired (each opens the Finder with a preset query)
- [x] Prophets & figures screen (stories + lessons + read links)
- [x] Quiz / trivia (`/trivia`) with scoring
- [ ] Du'a / reflection journal (deferred)

## Phase 6 — Polish + verify + Loom
- [ ] Animation/haptics pass, empty/error/loading states
- [ ] Device test of every flow
- [ ] Record the Loom (see plan §11)

## Deliberately deferred (talk about in the Loom)
Quiz/gamification, push notifications, home-screen widget, paywall (RevenueCat),
referral, offline mode, Android, i18n, content admin/CMS, answer-quality evals
and moderation.

## Key decisions to explain in the Loom
1. **RAG grounding** — answers come from Qur'an vectors in Supabase, cited by
   Surah:Ayah, streamed via Vercel. The Islamic analog of "trained only on Scripture."
2. **Non-sectarian, no-fatwa** safety prompt — domain respect (`server/lib/prompt.ts`).
3. **Design system first** — dark, Arabic-first, motion-rich, because UI/UX is a hard criterion.
4. **Own the content** — seed once into Supabase instead of hitting public APIs live (fast, offline-friendly, no rate limits).
